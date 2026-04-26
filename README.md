# 📱 Missionary Reels Bot

A little Telegram bot that lets you (and other approved family members) send Instagram reels, TikToks, YouTube clips, and other short videos straight to a missionary's email — without anyone having to fiddle with downloads or attachments.

**How it works in one picture:**

```
You text a link to a Telegram bot
        │
        ▼
   Bot downloads the video
        │
        ▼
   Bot emails it to the missionary
        │
        ▼
   Bot deletes the video
```

Nothing is saved long-term. Every video is sent and then thrown away.

---

## What you'll need

Before you start, make sure you have:

- **A computer that can stay on.** This can be your home laptop, a desktop, or anything else. The bot only works while the computer is running.
- **A Telegram account** for you (and one for anyone else who'll send videos).
- **An email account** to send from. Gmail works great and is what this guide uses.
- **The missionary's email address.** (For LDS missionaries this usually ends in `@missionary.org`.)
- **About 30 minutes** for first-time setup.

You do **not** need to know how to code. You'll copy and paste a few things, that's it.

---

## Setup, step by step

### Step 1 — Install Docker Desktop

Docker is the program that runs the bot. Think of it as a little box that contains everything the bot needs.

- **Mac:** Go to <https://www.docker.com/products/docker-desktop/> and click "Download for Mac." Open the downloaded file and drag Docker into Applications. Then open Docker from your Applications folder.
- **Windows:** Same link, click "Download for Windows." Run the installer and accept the defaults. Restart your computer when it asks. Then open Docker Desktop from the Start menu.
- **Linux:** Install Docker Engine using the instructions at <https://docs.docker.com/engine/install/>.

When Docker Desktop is running, you'll see a little whale icon in your menu bar (Mac) or system tray (Windows). **Wait until the whale stops animating** — that means Docker is ready.

> 💡 You'll never actually open Docker Desktop again after this. You just need it running in the background.

---

### Step 2 — Create your Telegram bot

1. Open Telegram (on your phone or at <https://web.telegram.org>).
2. In the search box, type `@BotFather` and tap on the official one (it has a blue checkmark).
3. Tap **Start**.
4. Send the message: `/newbot`
5. BotFather will ask for a name. This is the display name — anything is fine, like `Sister Warner Reels`.
6. Then it'll ask for a username. This must end in `bot`. Try something like `sister_warner_reels_bot`. If it's taken, try another.
7. BotFather will reply with a long token that looks like this:
   ```
   7891234567:AAEhBP-ABcDeFgHiJkLmNoPqRsTuVwXyZ12
   ```
8. **Copy that token and save it somewhere.** You'll paste it into the config file in Step 6.

> ⚠️ Treat this token like a password. Don't share it. Anyone with it can control your bot.

---

### Step 3 — Find your Telegram user ID

The bot needs to know which Telegram users are allowed to send it videos. Otherwise random strangers could send junk to the missionary.

1. In Telegram, search for `@userinfobot` and tap **Start**.
2. It'll immediately reply with your info, including a line like:
   ```
   Id: 123456789
   ```
3. **Save that number.** That's your Telegram user ID.

If other family members will use the bot too, have each of them message `@userinfobot` and send you their ID. You'll list them all together (separated by commas) in the config later.

---

### Step 4 — Get a Gmail App Password

For security, Gmail won't let other programs use your real password. Instead, you generate a special-purpose "App Password" just for this bot.

1. Make sure your Gmail account has **2-Step Verification** turned on. If it doesn't, go to <https://myaccount.google.com/security> and turn it on first.
2. Once 2-Step is on, go to <https://myaccount.google.com/apppasswords>.
3. Where it says "App name," type `Reels Bot` and click **Create**.
4. Google will show you a **16-character password** with spaces, like:
   ```
   abcd efgh ijkl mnop
   ```
5. **Copy that password.** Save it somewhere temporarily — you'll paste it in Step 6. (You can ignore the spaces; they don't matter.)

> 💡 Not using Gmail? Most email providers offer something similar. Search "[your provider] SMTP app password" for instructions.

---

### Step 5 — Download the bot files

Download the project folder (this whole bundle of files). Save it somewhere easy to find, like your Desktop or Documents folder. When unzipped, you should have a folder named `missionary-reels-bot` containing files like `Dockerfile`, `index.js`, `.env.example`, and so on.

---

### Step 6 — Fill in the config file

1. Open the `missionary-reels-bot` folder.
2. Find the file named `.env.example`.
3. **Make a copy of it and rename the copy to just `.env`** (with the dot in front, no `.example` part).
   - On Mac: right-click → Duplicate → rename to `.env`. Mac may warn you about hiding the file — say yes.
   - On Windows: right-click → Copy, then Paste, then rename to `.env`. (You may need to enable "File name extensions" in the View menu first.)
4. Open `.env` in a plain text editor (TextEdit on Mac, Notepad on Windows).
5. Fill in each value after the `=` sign. Don't add quotes, don't add spaces around the `=`.

Here's what a filled-in `.env` looks like:

```
TELEGRAM_TOKEN=7891234567:AAEhBP-ABcDeFgHiJkLmNoPqRsTuVwXyZ12
ALLOWED_TELEGRAM_IDS=123456789,987654321

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=mom.warner@gmail.com
SMTP_PASS=abcdefghijklmnop
FROM_EMAIL=mom.warner@gmail.com
FROM_NAME=Mom

MISSION_EMAILS=sister.warner@missionary.org

EMAIL_SUBJECT=A reel for you 📱
EMAIL_BODY=Sent with love from home.
MAX_ATTACHMENT_MB=24
```

**Things to double-check:**
- `TELEGRAM_TOKEN` is the long string from Step 2.
- `ALLOWED_TELEGRAM_IDS` lists everyone in Step 3, comma-separated, no spaces.
- `SMTP_USER` and `FROM_EMAIL` are usually the same — your Gmail address.
- `SMTP_PASS` is the App Password from Step 4 (you can leave the spaces in or take them out).
- `MISSION_EMAILS` is the missionary's email. For multiple missionaries, separate with commas: `sister.warner@missionary.org,elder.smith@missionary.org`

Save the file.

---

### Step 7 — Start the bot

1. Open a terminal:
   - **Mac:** Press `Cmd + Space`, type `Terminal`, hit Enter.
   - **Windows:** Press the Windows key, type `PowerShell`, hit Enter.
2. Navigate to the project folder. If you put it on your Desktop, type:
   ```
   cd ~/Desktop/missionary-reels-bot
   ```
   (On Windows: `cd $HOME\Desktop\missionary-reels-bot`)

   Press Enter. The line should now show that folder name.
3. Start the bot:
   ```
   docker compose up -d --build
   ```
   Press Enter. The first time will take a few minutes (it's downloading and assembling everything). When it finishes, you'll see something like:
   ```
   ✔ Container missionary-reels-bot  Started
   ```
4. **You're done!** The bot is running.

---

## Using the bot

1. In Telegram, search for the bot username you made in Step 2 (e.g. `@sister_warner_reels_bot`).
2. Tap **Start**.
3. Paste any video link (Instagram reel, TikTok, YouTube short, Facebook video, X/Twitter video, etc.) and send.

The bot will reply as it goes:
```
⬇️ Downloading...
📧 Emailing (3.2 MB) to sister.warner@missionary.org...
✅ Sent!
```

### Sending to a different email just this once

Include an email address in your message and the bot will use that **instead** of the default:

```
https://instagram.com/reel/xyz grandma@example.com
```

You can include several emails to send to a few people at once:

```
https://instagram.com/reel/xyz aunt@example.com uncle@example.com
```

### Sending to multiple missionaries always

Put both addresses in `MISSION_EMAILS` in your `.env` file:
```
MISSION_EMAILS=sister.warner@missionary.org,elder.smith@missionary.org
```
Then restart the bot (see "Managing the bot" below).

---

## Managing the bot

All commands run from inside the `missionary-reels-bot` folder in the terminal.

| What you want | Command |
|---|---|
| See what the bot is doing | `docker compose logs -f` (press `Ctrl+C` to stop watching) |
| Stop the bot | `docker compose down` |
| Start it again | `docker compose up -d` |
| Apply changes to `.env` | `docker compose up -d` (it'll pick up the new values) |
| Rebuild after editing code | `docker compose up -d --build` |
| Update to a newer version of the bot | Replace the files, then `docker compose up -d --build` |

The bot starts automatically when your computer boots, as long as Docker Desktop is set to start at login (it does by default).

---

## Troubleshooting

### The bot doesn't reply at all
- Make sure Docker Desktop is running (whale icon visible).
- Run `docker compose logs -f` and look for error messages.
- The most common problem is a typo in the `.env` file — double-check `TELEGRAM_TOKEN` especially.

### "You are not authorized to use this bot"
- The bot is telling you your Telegram ID. Add that ID to `ALLOWED_TELEGRAM_IDS` in `.env`, then run `docker compose up -d` to restart.

### The video downloads but the email never arrives
- Check the missionary's spam folder.
- Make sure `SMTP_PASS` is the **App Password** from Step 4, not your real Gmail password.
- Watch the logs (`docker compose logs -f`) when you try to send — any SMTP errors will show up there.

### "File is too big" error
- Most missionary email systems (especially `@missionary.org`) reject attachments over about 5 MB. The bot defaults to 24 MB to give a buffer. You can lower `MAX_ATTACHMENT_MB` in `.env` if videos keep bouncing.
- For long videos, try a shorter clip or a different source.

### "yt-dlp failed" — but the bot retried and succeeded
- That's working as intended. Instagram, TikTok, and YouTube break things constantly. When a download fails, the bot updates the video-downloader tool to the latest version and tries again. You'll see a message like "Updated yt-dlp to 2026.04.20. Retrying..."

### "yt-dlp failed" — and the retry also failed
- Some links genuinely can't be downloaded (private accounts, age-restricted content, removed videos). The bot will tell you the specific error.
- If it keeps happening for everything, run `docker compose up -d --build` to rebuild from scratch.

---

## How it works (the short technical version)

- **Telegram side:** Uses the official Bot API via long-polling, so no public webhook or domain is needed.
- **Download side:** [yt-dlp](https://github.com/yt-dlp/yt-dlp) is installed via `pip` so the bot can self-update it at runtime when a site changes.
- **Email side:** Standard SMTP via [nodemailer](https://nodemailer.com).
- **Storage:** Videos are downloaded to `/tmp/downloads` inside the container and deleted immediately after sending. Nothing is mounted to the host.
- **Container:** Single Node 20 + Python 3 + ffmpeg image. Runs on ~100 MB of RAM at idle, capped at 1 GB during downloads.

---

## Privacy & security notes

- **Allowlist your users.** If `ALLOWED_TELEGRAM_IDS` is empty, anyone who guesses or finds your bot's username can use it. Always set this.
- **Your Telegram bot token is a credential.** Don't share it, don't commit it to a public repo, don't paste it in a screenshot.
- **Your Gmail App Password is a credential.** Same deal. If you ever leak it, revoke it at <https://myaccount.google.com/apppasswords> and generate a new one.
- **The bot does not log video contents.** It does log URLs and recipient emails to the container's stdout (visible via `docker compose logs`). If you don't want that, redirect logs to `/dev/null` in the compose file.
