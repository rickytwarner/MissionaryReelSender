FROM node:20-slim

# Python + ffmpeg are needed for yt-dlp.
# We install yt-dlp via pip (not apt) so the bot can self-update it at runtime.
RUN apt-get update && apt-get install -y --no-install-recommends \
      python3 \
      python3-pip \
      ffmpeg \
      ca-certificates \
    && rm -rf /var/lib/apt/lists/*

RUN pip3 install --no-cache-dir --break-system-packages yt-dlp

WORKDIR /app

COPY package*.json ./
RUN npm install --omit=dev

COPY index.js ./

RUN mkdir -p /tmp/downloads
ENV DOWNLOAD_DIR=/tmp/downloads

CMD ["node", "index.js"]
