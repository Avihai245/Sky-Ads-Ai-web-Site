# The film behind the opening

The flight above the clouds on the home page is not stock footage: it is drawn by one WebGL shader (`sky.html`), frame by frame, and packed into a 14 second film that starts again without a jump.

```bash
cd scripts/sky-film
node render.mjs 1280 960 0 0 408 24 n43     # night, for wide screens (1 instead of the first 0 draws the day film of the light mode)
node render.mjs 540 960 0 0 408 24 n916     # night, for phones
CRF=25 VCRF=34 bash loop.sh n43 night 1280  # -> night.mp4 and night.webm
CRF=26 VCRF=35 bash loop.sh n916 night-s 540
```

The files go to `public/media/` as `sky-<night|day>[-s]-v2.<webm|mp4>`, and frame 72 of each wide film is its still picture (`.webp`), which the page shows until the film plays.
After a change, raise the number in the names (v3) in `src/styles/wow.css` and `src/scripts/sky-video.ts`: the files are cached for a year.
