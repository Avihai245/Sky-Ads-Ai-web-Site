# Draws the bank of clouds the opening film melts into: clouds.py out.webp. It repeats sideways without a seam and is solid white at its foot.
import sys, numpy as np
from PIL import Image, ImageFilter
W, H = 2000, 400; rng = np.random.default_rng(7)
def noise(cx, cy, n):
    out = np.zeros((H, W))
    for o in range(n):
        X, Y = cx * 2 ** o, cy * 2 ** o; g = rng.random((Y + 2, X)); x = np.arange(W) / W * X; y = np.arange(H) / H * Y
        x0, y0 = x.astype(int), y.astype(int); fx, fy = x - x0, (y - y0)[:, None]; fx, fy = fx ** 3 * (fx * (6 * fx - 15) + 10), fy ** 3 * (fy * (6 * fy - 15) + 10); x1 = (x0 + 1) % X
        out += ((g[y0][:, x0] * (1 - fx) + g[y0][:, x1] * fx) * (1 - fy) + (g[y0 + 1][:, x0] * (1 - fx) + g[y0 + 1][:, x1] * fx) * fy - .5) * .55 ** o
    return out
# the edges of the puffs are bent by noise, so no circle shows
yy, xx = np.mgrid[0:H, 0:W].astype(float); xx = xx + noise(26, 6, 5) * 58; yy = yy + noise(26, 6, 5) * 58
col, al = np.full((H, W, 3), 255.), np.zeros((H, W)); lo, hi = np.array([188, 208, 234.]), np.array([255, 255, 255.])
puffs = []
for row, (base, n, r0, r1) in enumerate([(150, 15, 60, 104), (205, 20, 60, 96), (262, 26, 60, 92)]):
    for i in range(n): puffs.append((row, (i + rng.uniform(-.4, .4)) * W / n, base + rng.uniform(-34, 30), rng.uniform(r0, r1)))
for row, cx, cy, r in puffs:
    dx = (xx - cx + W / 2) % W - W / 2; dy = yy - cy; d = np.hypot(dx, dy) / r
    a = np.clip((1 - d) / .42, 0, 1); a = a * a * (3 - 2 * a); lit = np.clip(.72 - dy / r * .62 - dx / r * .18 + row * .1, 0, 1)[..., None]; c = lo + (hi - lo) * lit
    col = col * (1 - a[..., None]) + c * a[..., None]; al = al + (1 - al) * a
y = np.linspace(0, H, H)[:, None]; k = np.clip((y - 185) / 95, 0, 1); k = k * k * (3 - 2 * k); al = al + (1 - al) * k; m = np.clip((y - 200) / 170, 0, 1)[..., None]; col = col * (1 - m) + 255 * m
im = Image.fromarray(np.dstack([col, al * 255]).clip(0, 255).astype('uint8'), 'RGBA').filter(ImageFilter.GaussianBlur(1.1)); im.save(sys.argv[1], quality=74, method=6)
