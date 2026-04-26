const TelegramBot = require('node-telegram-bot-api');
const nodemailer = require('nodemailer');
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// ── Config from env ──────────────────────────────────────────────────────────
const {
  TELEGRAM_TOKEN,
  ALLOWED_TELEGRAM_IDS = '',
  SMTP_HOST,
  SMTP_PORT = '587',
  SMTP_USER,
  SMTP_PASS,
  FROM_EMAIL,
  FROM_NAME = 'Reels Bot',
  MISSION_EMAILS = '',
  EMAIL_SUBJECT = 'A reel for you 📱',
  EMAIL_BODY = 'Sent with love from home.',
  DOWNLOAD_DIR = '/tmp/downloads',
  MAX_ATTACHMENT_MB = '24',
} = process.env;

const REQUIRED = ['TELEGRAM_TOKEN', 'SMTP_HOST', 'SMTP_USER', 'SMTP_PASS', 'FROM_EMAIL'];
const missing = REQUIRED.filter(k => !process.env[k]);
if (missing.length) {
  console.error(`Missing required env vars: ${missing.join(', ')}`);
  process.exit(1);
}

const allowedIds = ALLOWED_TELEGRAM_IDS.split(',').map(s => s.trim()).filter(Boolean);
const defaultEmails = MISSION_EMAILS.split(',').map(s => s.trim()).filter(Boolean);
const maxAttachmentBytes = parseFloat(MAX_ATTACHMENT_MB) * 1024 * 1024;

if (!defaultEmails.length) {
  console.warn('⚠️  No MISSION_EMAILS configured. Users must include an email in each message.');
}
if (!allowedIds.length) {
  console.warn('⚠️  No ALLOWED_TELEGRAM_IDS set. ANY Telegram user who finds this bot can use it.');
}

fs.mkdirSync(DOWNLOAD_DIR, { recursive: true });

// ── Telegram bot (polling) ───────────────────────────────────────────────────
const bot = new TelegramBot(TELEGRAM_TOKEN, { polling: true });

// ── Email transporter ────────────────────────────────────────────────────────
const mailer = nodemailer.createTransport({
  host: SMTP_HOST,
  port: parseInt(SMTP_PORT),
  secure: parseInt(SMTP_PORT) === 465,
  auth: { user: SMTP_USER, pass: SMTP_PASS },
});

// ── Helpers ──────────────────────────────────────────────────────────────────
const URL_RE = /https?:\/\/\S+/;
const EMAIL_RE = /[\w.+-]+@[\w-]+\.[\w.-]+/g;

function extractUrl(text) {
  const m = text.match(URL_RE);
  return m ? m[0] : null;
}

function extractEmails(text) {
  return text.match(EMAIL_RE) || [];
}

function ytdlpVersion() {
  try {
    return execSync('yt-dlp --version', { timeout: 10_000 }).toString().trim();
  } catch {
    return 'unknown';
  }
}

function updateYtdlp() {
  // Installed via pip so we can self-update at runtime
  execSync('pip3 install -U --break-system-packages --no-cache-dir yt-dlp', {
    timeout: 120_000,
    stdio: 'inherit',
  });
}

function downloadOnce(url) {
  const outTemplate = path.join(DOWNLOAD_DIR, '%(title).100s-%(id)s.%(ext)s');

  // Resolve the eventual filename first so we know what to attach.
  const filename = execSync(
    `yt-dlp --no-warnings --print filename -o "${outTemplate}" "${url}"`,
    { timeout: 30_000 }
  ).toString().trim();

  // Then actually download it.
  execSync(
    `yt-dlp --no-warnings -o "${outTemplate}" "${url}"`,
    { timeout: 600_000, maxBuffer: 100 * 1024 * 1024 }
  );

  if (!fs.existsSync(filename)) {
    throw new Error(`Download finished but file not found at ${filename}`);
  }
  return filename;
}

async function sendEmail(filePath, recipients) {
  await mailer.sendMail({
    from: FROM_NAME ? `"${FROM_NAME}" <${FROM_EMAIL}>` : FROM_EMAIL,
    to: recipients.join(', '),
    subject: EMAIL_SUBJECT,
    text: EMAIL_BODY,
    attachments: [{ filename: path.basename(filePath), path: filePath }],
  });
}

function cleanup(filePath) {
  try {
    if (filePath && fs.existsSync(filePath)) fs.unlinkSync(filePath);
  } catch (e) {
    console.warn('Cleanup failed:', e.message);
  }
}

function shortError(err) {
  return (err.message || String(err)).split('\n').slice(0, 3).join('\n').slice(0, 500);
}

// ── Message handler ──────────────────────────────────────────────────────────
bot.on('message', async (msg) => {
  const chatId = msg.chat.id;
  const userId = String(msg.from?.id || '');
  const text = msg.text?.trim() || '';

  // Authorization gate
  if (allowedIds.length && !allowedIds.includes(userId)) {
    await bot.sendMessage(
      chatId,
      `🚫 You are not authorized to use this bot.\n\nYour Telegram ID is: ${userId}\nAsk the bot owner to add it to ALLOWED_TELEGRAM_IDS.`
    );
    console.log(`Rejected message from unauthorized user ${userId}`);
    return;
  }

  if (!text) return;

  // Help
  if (text === '/start' || text === '/help') {
    const lines = [
      '👋 Send me a video link (Instagram reel, TikTok, YouTube, etc.) and I will email it.',
      '',
      `📬 Default recipients: ${defaultEmails.length ? defaultEmails.join(', ') : '(none configured)'}`,
      '',
      '✏️ To send to a different email instead, just include it in your message:',
      '    https://instagram.com/reel/xyz grandma@example.com',
      '',
      'You can include multiple emails to send to several people at once.',
    ];
    await bot.sendMessage(chatId, lines.join('\n'));
    return;
  }

  const url = extractUrl(text);
  if (!url) return; // ignore non-URL chatter silently

  // If the user included email(s), use those instead of the defaults.
  // Strip the URL out first so we don't pull anything weird out of it.
  const textWithoutUrl = text.replace(url, '');
  const customEmails = extractEmails(textWithoutUrl);
  const recipients = customEmails.length ? customEmails : defaultEmails;

  if (!recipients.length) {
    await bot.sendMessage(
      chatId,
      '❌ No recipient email configured. Either set MISSION_EMAILS in .env or include an email address in your message.'
    );
    return;
  }

  console.log(`[${new Date().toISOString()}] Download: ${url} → ${recipients.join(', ')}`);

  let filePath;
  try {
    await bot.sendMessage(chatId, '⬇️ Downloading...');

    // First attempt
    try {
      filePath = downloadOnce(url);
    } catch (firstErr) {
      console.error('First download attempt failed:', firstErr.message);
      const oldVersion = ytdlpVersion();
      await bot.sendMessage(
        chatId,
        `⚠️ yt-dlp failed (was on ${oldVersion}).\nError: ${shortError(firstErr)}\n\n🔄 Updating yt-dlp and retrying...`
      );

      try {
        updateYtdlp();
      } catch (updateErr) {
        await bot.sendMessage(chatId, `❌ Could not update yt-dlp: ${shortError(updateErr)}`);
        throw firstErr;
      }

      const newVersion = ytdlpVersion();
      const versionNote = newVersion === oldVersion
        ? `(already on latest: ${newVersion})`
        : `${oldVersion} → ${newVersion}`;
      await bot.sendMessage(chatId, `✅ yt-dlp updated ${versionNote}. Retrying download...`);

      // Retry — if this throws, it bubbles up to the outer catch and the user is told.
      filePath = downloadOnce(url);
    }

    // Size check (most missionary email systems cap attachments small)
    const stats = fs.statSync(filePath);
    const sizeMB = stats.size / (1024 * 1024);
    if (stats.size > maxAttachmentBytes) {
      await bot.sendMessage(
        chatId,
        `❌ File is ${sizeMB.toFixed(1)} MB which is over the ${MAX_ATTACHMENT_MB} MB limit.\n` +
        `Most missionary email systems reject anything bigger. Try a shorter clip.`
      );
      return;
    }

    await bot.sendMessage(chatId, `📧 Emailing (${sizeMB.toFixed(1)} MB) to ${recipients.join(', ')}...`);
    await sendEmail(filePath, recipients);
    await bot.sendMessage(chatId, '✅ Sent!');
  } catch (err) {
    console.error('Error:', err);
    await bot.sendMessage(chatId, `❌ Failed: ${shortError(err)}`);
  } finally {
    cleanup(filePath);
  }
});

bot.on('polling_error', (err) => console.error('Polling error:', err.message));

console.log(`Bot started. yt-dlp ${ytdlpVersion()}`);
console.log(`Authorized users: ${allowedIds.length ? allowedIds.join(', ') : 'ANY (not restricted)'}`);
console.log(`Default recipients: ${defaultEmails.join(', ') || '(none)'}`);
