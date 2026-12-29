set -e
for i in $(seq -w 0 16); do echo "file 'out/$i.mp4'"; done > lista.txt
ffmpeg -v error -y -f concat -safe 0 -i lista.txt -i final.wav -map 0:v -map 1:a -c:v libx264 -preset fast -crf 18 -maxrate 14M -bufsize 28M -profile:v high -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 256k -movflags +faststart -shortest v01.mp4
