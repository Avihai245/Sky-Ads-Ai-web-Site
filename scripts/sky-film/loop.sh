# loop2.sh <frames dir> <out base> <width> : frames 0..N-1 become a film of N-X frames whose last X frames dissolve into the first X, so it starts again without a jump
D=$1; O=$2; WID=${3:-1280}; N=${N:-408}; X=${X:-72}; A=$((N-2*X)); B=$((N-X)); S=$(python3 -c "print($X/24)")
F="[0:v]trim=end_frame=$A,setpts=PTS-STARTPTS[a];[0:v]trim=start_frame=$A:end_frame=$B,setpts=PTS-STARTPTS[tail];[1:v]trim=end_frame=$X,setpts=PTS-STARTPTS[head];[tail][head]blend=all_expr='A*(1-T/$S)+B*(T/$S)'[x];[a][x]concat=n=2:v=1,scale=$WID:-2:flags=lanczos,format=yuv420p[v]"
ffmpeg -loglevel error -y -framerate 24 -start_number $X -i $D/%04d.png -framerate 24 -start_number 0 -i $D/%04d.png -filter_complex "$F" -map "[v]" -an -c:v libx264 -preset veryslow -crf ${CRF:-25} -profile:v high -movflags +faststart -g 48 $O.mp4
ffmpeg -loglevel error -y -framerate 24 -start_number $X -i $D/%04d.png -framerate 24 -start_number 0 -i $D/%04d.png -filter_complex "$F" -map "[v]" -an -c:v libvpx-vp9 -b:v 0 -crf ${VCRF:-34} -row-mt 1 -deadline good -cpu-used 2 -g 48 $O.webm
ls -la $O.mp4 $O.webm | awk '{print $5, $9}'
