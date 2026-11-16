#!/usr/bin/env python3
"""
Low Life Legends™ — asset sync utility.
Syncs the 3 brand logos into the storefront so the image uploader starts
with the real official files instead of placeholders.

Usage:
  python3 scripts/asset-sync.py            # uses ./assets/logo/ by default
  python3 scripts/asset-sync.py --dir ./my-logos
  python3 scripts/asset-sync.py --list

Outputs:
  assets/brand-assets.js   — ready to include in index.html (data URIs)
"""
import argparse
import base64
import os

BRAND_ASSETS = [
    { 'id': 'drip-logo', 'file': 'diabetic-life-drip-logo.png', 'label': 'DIABETIC LIFE™ Drip Logo' },
    { 'id': 'wordmark',  'file': 'low-life-legends-arched.png', 'alt': 'low-life-legends-arched.svg', 'label': 'LOW LIFE LEGENDS™ Arched Wordmark' },
    { 'id': 'mascot',    'file': 'lil-drip-mascot-crest.png',   'label': 'LIL DRIP™ Mascot Crest' },
]

DEFAULT_DIR = os.path.join('assets', 'logo')


def to_data_uri(path):
    with open(path, 'rb') as f:
        raw = f.read()
    # Detect actual mime from magic bytes or extension
    if raw.startswith(b'\xff\xd8\xff'):
        mime = 'image/jpeg'
    elif raw.startswith(b'\x89PNG'):
        mime = 'image/png'
    elif raw.lstrip().startswith(b'<svg') or path.lower().endswith('.svg'):
        mime = 'image/svg+xml'
    else:
        ext = os.path.splitext(path)[1].lower()
        mime = {'.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
                '.gif': 'image/gif', '.svg': 'image/svg+xml', '.webp': 'image/webp'}.get(ext, 'image/png')
    b64 = base64.b64encode(raw).decode('ascii')
    return f'data:{mime};base64,{b64}'


def resolve_path(directory, asset):
    primary = os.path.join(directory, asset['file'])
    if os.path.exists(primary):
        return primary
    if 'alt' in asset:
        alt = os.path.join(directory, asset['alt'])
        if os.path.exists(alt):
            return alt
    return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--dir', default=DEFAULT_DIR, help='folder holding the 3 brand files')
    ap.add_argument('--out', default='assets/brand-assets.js', help='output JS path')
    ap.add_argument('--list', action='store_true', help='just list what is found')
    args = ap.parse_args()

    if args.list:
        print(f'Scanning {args.dir} ...')
        for a in BRAND_ASSETS:
            p = resolve_path(args.dir, a)
            status = f'FOUND ({os.path.getsize(p)} bytes)' if p else 'MISSING'
            print(f"  {a['id']:12s} {status}  {a['file']}")
        return

    lines = [
        '// AUTO-GENERATED — do not edit by hand. Run: python3 scripts/asset-sync.py',
        '/* Low Life Legends™  •  brand asset loader */',
        'window.BRAND_ASSETS_DATA = {',
    ]
    any_found = False
    for a in BRAND_ASSETS:
        p = resolve_path(args.dir, a)
        if p:
            uri = to_data_uri(p)
            lines.append(f"  '{a['id']}': '{uri}', // {a['label']}")
            any_found = True
        else:
            lines.append(f"  // '{a['id']}': MISSING — {a['file']}  (upload via Sprayer dropzone)")
    lines.append('};')
    lines.append('')
    os.makedirs(os.path.dirname(args.out), exist_ok=True)
    with open(args.out, 'w', encoding='utf-8') as f:
        f.write('\n'.join(lines))
    print(f'Wrote {args.out}')
    if not any_found:
        print('WARNING: no brand files found. Uploads via the dropzone will be needed.')
    else:
        print('Brand images embedded as data URIs — drag-and-drop upload now shows real logos.')


if __name__ == '__main__':
    main()
