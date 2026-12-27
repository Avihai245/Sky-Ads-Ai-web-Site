# The opening film

Six brand clips (Paris from above, a Paris cafe, a Manhattan street, a crowd with phones, Tokyo, Tel Aviv), 1280x720, five seconds each.

1. `python3 cut.py l` makes `bg-l.mp4`, `python3 cut.py p` makes `bg-p.mp4` for phones.
2. Each cut is saved to `public/media` twice, as AV1 (`.av1.mp4`) and as H.264 (`.mp4`), without sound, and its first frame as `.webp`.
3. After a change, raise the number in the file names (v2) there and in `src/components/Film.astro`: the files are cached for a year.
