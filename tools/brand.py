"""Gera os PNGs da marca (favicon, ícones, imagem social) a partir dos SVGs do Brand Kit.

O PyMuPDF não pinta gradientes de SVG, então o símbolo é renderizado como máscara e
recebe o gradiente oficial (mesmas paradas e direção do SVG) por cima.

Uso: python -I tools/brand.py   (requer Pillow e PyMuPDF)
"""
import os
import re
from pathlib import Path

import pymupdf
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
BRAND = ROOT / "assets" / "brand"
OUT = ROOT / "assets" / "icons"

STOPS = [(0, "#1769F5"), (.27, "#168BFA"), (.49, "#19C65B"), (.68, "#F9D522"), (.84, "#FF762D"), (1, "#F12D55")]
INK = "#171B24"


def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def render(svg: str, width: int) -> Image.Image:
    doc = pymupdf.open(stream=svg.encode(), filetype="svg")
    page = doc[0]
    zoom = width / page.rect.width
    pix = page.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom), alpha=True)
    return Image.frombytes("RGBA", (pix.width, pix.height), pix.samples)


def gradient(size, box, x1, y1, x2, y2) -> Image.Image:
    """Gradiente linear em coordenadas da caixa do objeto (objectBoundingBox)."""
    w, h = size
    l, t, r, b = box
    ax, ay = l + x1 * (r - l), t + y1 * (b - t)
    bx, by = l + x2 * (r - l), t + y2 * (b - t)
    dx, dy = bx - ax, by - ay
    den = dx * dx + dy * dy
    img = Image.new("RGB", size)
    px = img.load()
    cols = [(o, rgb(c)) for o, c in STOPS]
    for y in range(h):
        for x in range(w):
            u = max(0.0, min(1.0, ((x - ax) * dx + (y - ay) * dy) / den))
            for (o0, c0), (o1, c1) in zip(cols, cols[1:]):
                if u <= o1:
                    k = (u - o0) / (o1 - o0) if o1 > o0 else 0
                    px[x, y] = tuple(round(a + (b2 - a) * k) for a, b2 in zip(c0, c1))
                    break
    return img


def branded(svg_file: str, width: int, vec) -> Image.Image:
    """Renderiza um SVG do kit com o gradiente aplicado no símbolo."""
    svg = (BRAND / svg_file).read_text(encoding="utf-8")
    shape_only = re.sub(r"<text.*?</text>", "", svg, flags=re.S).replace('fill="url(#g)"', 'fill="#000"').replace('fill="url(#playGradient)"', 'fill="#000"')
    text_only = re.sub(r"<path[^>]*/>", "", svg)
    mask = render(shape_only, width).getchannel("A")
    base = render(text_only, width)
    box = mask.getbbox()
    grad = gradient(mask.size, box, *vec).convert("RGBA")
    grad.putalpha(mask)
    base.alpha_composite(grad)
    return base


SYMBOL_VEC = (.08, .9, .92, .12)
LOCKUP_VEC = (0, 1, 1, 0)


def symbol_on(size: int, pad: float, bg=None) -> Image.Image:
    sym = branded("pietro-labs-symbol.svg", 1024, SYMBOL_VEC)
    sym = sym.crop(sym.getchannel("A").getbbox())
    inner = round(size * (1 - 2 * pad))
    s = inner / max(sym.size)
    sym = sym.resize((max(1, round(sym.width * s)), max(1, round(sym.height * s))), Image.LANCZOS)
    canvas = Image.new("RGBA", (size, size), bg or (0, 0, 0, 0))
    canvas.alpha_composite(sym, ((size - sym.width) // 2, (size - sym.height) // 2))
    return canvas


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    symbol_on(32, .04).save(OUT / "favicon-32.png")
    symbol_on(180, .16, (255, 255, 255, 255)).convert("RGB").save(OUT / "apple-touch-icon.png")
    symbol_on(192, .14, (255, 255, 255, 255)).save(OUT / "icon-192.png")
    symbol_on(512, .14, (255, 255, 255, 255)).save(OUT / "icon-512.png")
    symbol_on(512, .26, (255, 255, 255, 255)).save(OUT / "icon-maskable-512.png")

    # Imagem social 1200x630: símbolo + "Pietro Labs" (Inter) + "Pietro Store", fundo branco.
    # A fonte Inter (OFL) não fica no repositório: passe o caminho do TTF em INTER_TTF.
    font = os.environ.get("INTER_TTF")
    if not font:
        print("INTER_TTF não definido: og-image.png não foi gerada.")
        return
    og = Image.new("RGBA", (1200, 630), (255, 255, 255, 255))
    d = ImageDraw.Draw(og)
    bold = ImageFont.truetype(font, 112); bold.set_variation_by_axes([32, 700])
    reg = ImageFont.truetype(font, 112); reg.set_variation_by_axes([32, 400])
    small = ImageFont.truetype(font, 40); small.set_variation_by_axes([32, 500])
    sym = symbol_on(200, 0)
    w1 = d.textlength("Pietro", font=bold); gap = 28; w2 = d.textlength("Labs", font=reg)
    total = sym.width + 44 + w1 + gap + w2
    x = (1200 - total) / 2; y = 200
    og.alpha_composite(sym, (round(x), y))
    tx = x + sym.width + 44; base = y + 150
    d.text((tx, base), "Pietro", font=bold, fill=INK, anchor="ls")
    d.text((tx + w1 + gap, base), "Labs", font=reg, fill="#737B87", anchor="ls")
    d.text((600, 500), "Pietro Store · apps Android independentes", font=small, fill="#737B87", anchor="ms")
    og.convert("RGB").save(OUT / "og-image.png", optimize=True)
    print("ok:", sorted(p.name for p in OUT.iterdir()))


if __name__ == "__main__":
    main()
