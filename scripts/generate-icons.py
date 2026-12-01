#!/usr/bin/env python3
"""
Low Life Legends™ — generate PWA icons from the brand palette.
Stdlib only (zlib + struct) — no PIL required.
Writes: public/icons/icon-192.png, icon-512.png, icon-512-maskable.png
"""
import math
import os
import struct
import zlib

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'icons')
os.makedirs(OUT, exist_ok=True)

# Exact brand palette (RGBA)
DEEP_PETROL = (13, 59, 82, 255)
NIGHT_ALLEY = (7, 30, 43, 255)
INK = (8, 9, 12, 255)
VOLT = (255, 230, 0, 255)
MAGENTA = (255, 20, 138, 255)
CYAN = (0, 212, 255, 255)
SILVER = (184, 188, 194, 255)
WHITE = (255, 255, 255, 255)


def make_png(width, height, rgba_rows):
    """Build a valid RGBA PNG from a list of flat row bytearrays."""
    raw = b''.join(b'\x00' + bytes(row) for row in rgba_rows)
    def chunk(tag, data):
        c = tag + data
        return struct.pack('>I', len(data)) + c + struct.pack('>I', zlib.crc32(c) & 0xffffffff)
    sig = b'\x89PNG\r\n\x1a\n'
    ihdr = struct.pack('>IIBBBBB', width, height, 8, 6, 0, 0, 0)
    return sig + chunk(b'IHDR', ihdr) + chunk(b'IDAT', zlib.compress(raw, 6)) + chunk(b'IEND', b'')


def make_icon(size, kind='normal'):
    cx, cy = size / 2.0, size / 2.0
    scale = 0.78 if kind == 'maskable' else 0.92
    rows = []
    for y in range(size):
        row = bytearray(size * 4)
        ny = (y - cy) / (size * 0.5 * scale)
        for x in range(size):
            nx = (x - cx) / (size * 0.5 * scale)
            dist = math.hypot(nx, ny)
            # Base dark background
            r, g, b, a = NIGHT_ALLEY
            if dist < 0.92:
                r, g, b, a = DEEP_PETROL
            if dist < 0.85 and abs(dist - 0.82) < 0.03:
                r, g, b, a = CYAN
            # Teardrop / Drip silhouette in center
            # Upper cone + lower circle
            in_drop = False
            if -0.55 <= ny <= 0.15:
                half_w = (ny + 0.55) * 0.52
                if abs(nx) <= half_w:
                    in_drop = True
            elif 0.15 < ny <= 0.55:
                if math.hypot(nx, ny - 0.18) <= 0.365:
                    in_drop = True
            if in_drop:
                r, g, b, a = VOLT if (nx + ny) < 0.15 else MAGENTA
            # Inner highlight
            if math.hypot(nx + 0.1, ny - 0.15) < 0.09:
                r, g, b, a = WHITE
            if kind != 'maskable':
                outer_d = math.hypot(x - cx, y - cy) / (size * 0.5)
                if outer_d > 0.96:
                    a = int(255 * max(0.0, 1.0 - (outer_d - 0.96) / 0.04))
            idx = x * 4
            row[idx] = r
            row[idx + 1] = g
            row[idx + 2] = b
            row[idx + 3] = a
        rows.append(row)
    return rows


def render_png(size, kind, name):
    rows = make_icon(size, kind)
    png = make_png(size, size, rows)
    path = os.path.join(OUT, name)
    with open(path, 'wb') as f:
        f.write(png)
    print('wrote', path, len(png), 'bytes')


if __name__ == '__main__':
    render_png(512, 'normal', 'icon-512.png')
    render_png(192, 'normal', 'icon-192.png')
    render_png(512, 'maskable', 'icon-512-maskable.png')
    print('done')
