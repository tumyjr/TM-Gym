"""Draw the TM-Gym launcher icon and splash images.

One master drawing (dark tile, volt dumbbell) is rendered at every size Android
needs. Run from the project root:

    python scripts/make-icons.py
"""

from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
RES = ROOT / "android" / "app" / "src" / "main" / "res"

PAGE = (10, 12, 17, 255)
VOLT = (195, 245, 63, 255)
INK = (238, 242, 249, 255)


def draw_mark(size: int, *, tile: bool, round_tile: bool, inset: float) -> Image.Image:
    """The dumbbell. `inset` is the free space around it, as a fraction of size."""
    scale = 4
    s = size * scale
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    if tile or round_tile:
        if round_tile:
            d.ellipse([0, 0, s - 1, s - 1], fill=PAGE)
        else:
            d.rounded_rectangle([0, 0, s - 1, s - 1], radius=int(s * 0.22), fill=PAGE)

    # Icon box inside the canvas.
    pad = s * inset
    box = s - 2 * pad
    cx, cy = s / 2, s / 2

    def rect(x0, y0, x1, y1, r, color):
        d.rounded_rectangle(
            [cx + x0 * box, cy + y0 * box, cx + x1 * box, cy + y1 * box],
            radius=int(r * box),
            fill=color,
        )

    # Bar
    rect(-0.31, -0.075, 0.31, 0.075, 0.06, VOLT)
    # Inner plates
    rect(-0.375, -0.19, -0.225, 0.19, 0.06, INK)
    rect(0.225, -0.19, 0.375, 0.19, 0.06, INK)
    # Outer plates
    rect(-0.49, -0.13, -0.365, 0.13, 0.045, INK)
    rect(0.365, -0.13, 0.49, 0.13, 0.045, INK)

    return img.resize((size, size), Image.LANCZOS)


def write_png(img: Image.Image, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    img.save(path, "PNG", optimize=True)
    print(f"{path.relative_to(ROOT)}  {img.size[0]}x{img.size[1]}")


def main() -> None:
    densities = {"mdpi": 48, "hdpi": 72, "xhdpi": 96, "xxhdpi": 144, "xxxhdpi": 192}
    foreground = {"mdpi": 108, "hdpi": 162, "xhdpi": 216, "xxhdpi": 324, "xxxhdpi": 432}

    # Legacy square and round launcher icons.
    for name, px in densities.items():
        write_png(draw_mark(px, tile=True, round_tile=False, inset=0.04), RES / f"mipmap-{name}" / "ic_launcher.png")
        write_png(draw_mark(px, tile=True, round_tile=True, inset=0.11), RES / f"mipmap-{name}" / "ic_launcher_round.png")

    # Adaptive foreground: transparent canvas, art inside the 72dp safe circle.
    for name, px in foreground.items():
        write_png(draw_mark(px, tile=False, round_tile=False, inset=0.17), RES / f"mipmap-{name}" / "ic_launcher_foreground.png")

    # Splash: dark page with the mark centred, same pixel size as the current files.
    for path in sorted(RES.glob("drawable-*/splash.png")):
        current = Image.open(path).size
        w, h = current
        canvas = Image.new("RGBA", (w, h), PAGE)
        mark_px = int(min(w, h) * 0.34)
        mark = draw_mark(mark_px, tile=False, round_tile=False, inset=0.05)
        canvas.alpha_composite(mark, ((w - mark_px) // 2, (h - mark_px) // 2))
        write_png(canvas, path)


if __name__ == "__main__":
    main()
