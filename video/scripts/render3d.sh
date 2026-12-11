#!/usr/bin/env bash
# Render video 3D (WebGL, lambat ~15 menit) lalu kompres: scripts/render3d.sh S11-034 ...
set -e
cd "$(dirname "$0")/.."
mkdir -p out/raw out/shorts
for id in "$@"; do
  p=$((10#${id:1:2})); n=$((10#${id:4:3}))
  npx remotion render src/index.js "Short3D-$id" "out/raw/$id-3d.mp4" --gl=angle --concurrency=4 --log=error
  ffmpeg -v error -y -i "out/raw/$id-3d.mp4" -c:v libx264 -preset medium -crf 26 -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart "out/shorts/Paket $p - Soal No $n - Pembahasan Video 3D.mp4"
  echo "selesai $id"
done
