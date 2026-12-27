# The opening film

Six brand clips (Paris from above, a Paris cafe, a Manhattan street, a crowd with phones, Tokyo, Tel Aviv), 1280x720, five seconds each.

1. `python3 cut.py l` makes `bg-l.mp4`, `python3 cut.py p` makes `bg-w.mp4` for phones, scaled to 1020x1080.
2. Each cut is saved to `public/media` as AV1 (`.av1.mp4`) and as H.264 (`.mp4`), the phone cut also as HEVC (`.hevc.mp4`, for iPhones), without sound, and its first frame as `.webp`.
3. After a change, raise the number in the file names there and in `src/components/Film.astro`: the files are cached for a year.

`clouds.py out.webp` draws the bank of clouds under the film (`public/media/clouds-v1.webp`).
