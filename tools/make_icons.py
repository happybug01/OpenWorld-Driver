#!/usr/bin/env python3
"""Genere les icones PNG du logo OpenWorld Driver (pure Python, sans PIL).

Usage : python3 tools/make_icons.py
Produit :
  - icons/logo-192.png, icons/logo-512.png (web / manifest / apple-touch-icon)
  - android-webview/app/src/main/res/mipmap-*/ic_launcher.png (+ _round)
"""

import math
import os
import struct
import zlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

BG = (13, 27, 42)
GOLD = (255, 213, 79)
GOLD_DARK = (255, 179, 0)
WHITE = (224, 224, 224)


def new_canvas(size):
    return [[(0, 0, 0, 0) for _ in range(size)] for _ in range(size)]


def blend(px, color, a):
    if a <= 0:
        return px
    r, g, b, pa = px
    if pa == 0:
        return (color[0], color[1], color[2], int(a * 255))
    na = a + pa / 255.0 * (1 - a)
    if na <= 0:
        return (0, 0, 0, 0)
    r = (color[0] * a + r * (pa / 255.0) * (1 - a)) / na
    g = (color[1] * a + g * (pa / 255.0) * (1 - a)) / na
    b = (color[2] * a + b * (pa / 255.0) * (1 - a)) / na
    return (int(r), int(g), int(b), int(na * 255))


def fill_rounded_rect(img, size, radius, color):
    for y in range(size):
        for x in range(size):
            cx = min(max(x + 0.5, radius), size - radius)
            cy = min(max(y + 0.5, radius), size - radius)
            d = math.hypot(x + 0.5 - cx, y + 0.5 - cy)
            if d <= radius:
                img[y][x] = (color[0], color[1], color[2], 255)


def draw_disc(img, size, cx, cy, r, color, ring=False, ring_w=0):
    for y in range(size):
        for x in range(size):
            d = math.hypot(x + 0.5 - cx, y + 0.5 - cy)
            if ring:
                if r - ring_w <= d <= r:
                    img[y][x] = blend(img[y][x], color, 1.0)
            elif d <= r:
                img[y][x] = blend(img[y][x], color, 1.0)


def draw_line(img, size, x0, y0, x1, y1, w, color):
    length = math.hypot(x1 - x0, y1 - y0) or 1.0
    steps = int(length * 2) + 1
    for i in range(steps + 1):
        t = i / steps
        px = x0 + (x1 - x0) * t
        py = y0 + (y1 - y0) * t
        draw_disc(img, size, px, py, w / 2.0, color)


def draw_logo(size):
    img = new_canvas(size)
    fill_rounded_rect(img, size, size * 0.22, BG)
    c = size / 2.0
    ring_r = size * 0.30
    ring_w = size * 0.085
    draw_disc(img, size, c, c, ring_r + ring_w / 2, GOLD, ring=True, ring_w=ring_w)
    sw = size * 0.078
    draw_line(img, size, c, c, c, c + ring_r, sw, GOLD)
    draw_line(img, size, c, c, c - ring_r * 0.866, c - ring_r * 0.5, sw, GOLD)
    draw_line(img, size, c, c, c + ring_r * 0.866, c - ring_r * 0.5, sw, GOLD)
    draw_disc(img, size, c, c, size * 0.09, GOLD)
    draw_disc(img, size, c, c, size * 0.04, BG)
    y = size * 0.845
    dash = size * 0.05
    gap = size * 0.028
    x = size * 0.16
    while x < size * 0.84:
        draw_line(img, size, x, y, min(x + dash, size * 0.84), y, size * 0.022, WHITE)
        x += dash + gap
    return img


def write_png(path, img, size):
    raw = bytearray()
    for row in img:
        raw.append(0)
        for (r, g, b, a) in row:
            raw += bytes((r, g, b, a))

    def chunk(tag, data):
        c = struct.pack('>I', len(data)) + tag + data
        c += struct.pack('>I', zlib.crc32(tag + data) & 0xffffffff)
        return c

    png = b'\x89PNG\r\n\x1a\n'
    png += chunk(b'IHDR', struct.pack('>IIBBBBB', size, size, 8, 6, 0, 0, 0))
    png += chunk(b'IDAT', zlib.compress(bytes(raw), 9))
    png += chunk(b'IEND', b'')
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'wb') as f:
        f.write(png)
    print('ecrit:', path, len(png), 'octets')


def main():
    web = [(192, 'icons/logo-192.png'), (512, 'icons/logo-512.png')]
    for size, rel in web:
        write_png(os.path.join(ROOT, rel), draw_logo(size), size)

    mipmaps = {'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}
    for density, size in mipmaps.items():
        base = os.path.join(ROOT, 'android-webview/app/src/main/res', 'mipmap-' + density)
        img = draw_logo(size)
        write_png(os.path.join(base, 'ic_launcher.png'), img, size)
        write_png(os.path.join(base, 'ic_launcher_round.png'), img, size)


if __name__ == '__main__':
    main()
