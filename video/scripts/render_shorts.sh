#!/usr/bin/env bash
# Render semua video Shorts lalu kompres (resolusi tetap 1080x1920).
set -e
cd "$(dirname "$0")/.."
mkdir -p out/shorts out/raw
for id in "$@"; do
  p=$((10#${id:1:2})); n=$((10#${id:4:3}))
  npx remotion render src/index.js "Short-$id" "out/raw/$id.mp4" --concurrency=4 --log=error
  ffmpeg -v error -y -i "out/raw/$id.mp4" -c:v libx264 -preset slow -crf 22 -pix_fmt yuv420p \
    -c:a aac -b:a 96k -movflags +faststart "out/shorts/Paket $p - Soal No $n - Pembahasan Video.mp4"
  echo "selesai $id"
done
