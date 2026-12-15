import os, struct, zlib, shutil, subprocess

OUT = 'public'
C1 = (43, 111, 240)
C2 = (16, 185, 129)
DARK = (11, 15, 23)
RED = (239, 68, 68)
TILES = [(112, 112, 0.96), (272, 112, 0.55), (112, 272, 0.55)]
SCALE = {'round': 1.0, 'maskable': 0.9, 'apple': 0.92}
SVG_NAMES = {'round': 'icon.svg', 'maskable': 'icon-maskable.svg', 'apple': 'icon-apple.svg'}
JOBS = [
    ('icon-192.png', 192, 'round'), ('icon-512.png', 512, 'round'), ('icon-maskable-512.png', 512, 'maskable'),
    ('apple-touch-icon.png', 180, 'apple'), ('favicon-32.png', 32, 'round'), ('favicon-16.png', 16, 'round')
]


def svg_doc(mode):
    rect = '<rect width="512" height="512" rx="112" fill="url(#g)"/>' if mode == 'round' else '<rect width="512" height="512" fill="url(#g)"/>'
    s = SCALE[mode]
    open_g = '<g>' if s == 1.0 else '<g transform="translate(256 256) scale(%s) translate(-256 -256)">' % s
    tiles = ''.join('<rect x="%d" y="%d" width="128" height="128" rx="32" fill="#ffffff" opacity="%s"/>' % (x, y, a) for x, y, a in TILES)
    mine = '<circle cx="336" cy="336" r="56" fill="#0b0f17"/><circle cx="336" cy="336" r="22" fill="#ef4444"/>'
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">'
            '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2b6ff0"/>'
            '<stop offset="1" stop-color="#10b981"/></linearGradient></defs>' + rect + open_g + tiles + mine + '</g></svg>\n')


def inside_rr(u, v, x, y, w, h, r):
    px = abs(u - (x + w / 2.0)) - (w / 2.0 - r)
    py = abs(v - (y + h / 2.0)) - (h / 2.0 - r)
    qx = px if px > 0 else 0.0
    qy = py if py > 0 else 0.0
    return qx * qx + qy * qy <= r * r


def render(size, mode, n):
    scale = SCALE[mode]
    rounded = mode == 'round'
    inv = 512.0 / (size * n)
    rows = []
    for j in range(size):
        row = bytearray(size * 4)
        for i in range(size):
            sr = sg = sb = sa = 0.0
            for sy in range(n):
                v = (j * n + sy + 0.5) * inv
                for sx in range(n):
                    u = (i * n + sx + 0.5) * inv
                    if rounded and not inside_rr(u, v, 0, 0, 512, 512, 112):
                        continue
                    t = (u + v) / 1024.0
                    r = C1[0] + (C2[0] - C1[0]) * t
                    g = C1[1] + (C2[1] - C1[1]) * t
                    b = C1[2] + (C2[2] - C1[2]) * t
                    cu = 256 + (u - 256) / scale
                    cv = 256 + (v - 256) / scale
                    hit = False
                    for tx, ty, al in TILES:
                        if inside_rr(cu, cv, tx, ty, 128, 128, 32):
                            r += (255 - r) * al
                            g += (255 - g) * al
                            b += (255 - b) * al
                            hit = True
                            break
                    if not hit:
                        dx = cu - 336
                        dy = cv - 336
                        d2 = dx * dx + dy * dy
                        if d2 <= 3136:
                            r, g, b = DARK
                            if d2 <= 484:
                                r, g, b = RED
                    sr += r
                    sg += g
                    sb += b
                    sa += 1.0
            o = i * 4
            if sa > 0:
                row[o] = int(sr / sa + 0.5)
                row[o + 1] = int(sg / sa + 0.5)
                row[o + 2] = int(sb / sa + 0.5)
                row[o + 3] = int(255.0 * sa / (n * n) + 0.5)
        rows.append(bytes(row))
    return rows


def write_png(path, size, rows):
    raw = b''.join(b'\x00' + r for r in rows)

    def chunk(tag, data):
        c = struct.pack('>I', len(data)) + tag + data
        return c + struct.pack('>I', zlib.crc32(tag + data) & 0xffffffff)

    png = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', size, size, 8, 6, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(raw, 9)) + chunk(b'IEND', b'')
    with open(path, 'wb') as f:
        f.write(png)


def pure(name, size, mode):
    n = 3 if size >= 400 else 4 if size >= 150 else 8
    write_png(os.path.join(OUT, name), size, render(size, mode, n))


def main():
    os.makedirs(OUT, exist_ok=True)
    for mode, fname in SVG_NAMES.items():
        with open(os.path.join(OUT, fname), 'w') as f:
            f.write(svg_doc(mode))
    shutil.copyfile(os.path.join(OUT, 'icon.svg'), os.path.join(OUT, 'favicon.svg'))
    engine = 'pure'
    try:
        import cairosvg
        engine = 'cairosvg'
    except Exception:
        if shutil.which('rsvg-convert'):
            engine = 'rsvg'
    print('Engine:', engine)
    for name, size, mode in JOBS:
        dest = os.path.join(OUT, name)
        src = os.path.join(OUT, SVG_NAMES[mode])
        done = False
        try:
            if engine == 'cairosvg':
                cairosvg.svg2png(url=src, write_to=dest, output_width=size, output_height=size)
                done = True
            elif engine == 'rsvg':
                subprocess.run(['rsvg-convert', '-w', str(size), '-h', str(size), src, '-o', dest], check=True)
                done = True
        except Exception as err:
            print('Engine failed for', name, err)
        if not done:
            print('Rendering', name, '(pure Python, please wait)')
            pure(name, size, mode)
    print('--- verify ---')
    ok = True
    for name in ['icon.svg', 'favicon.svg', 'icon-maskable.svg'] + [j[0] for j in JOBS]:
        p = os.path.join(OUT, name)
        good = os.path.exists(p) and os.path.getsize(p) > 100
        if good and name.endswith('.png'):
            with open(p, 'rb') as f:
                head = f.read(24)
            good = head[:8] == b'\x89PNG\r\n\x1a\n'
        print('OK ' if good else 'MISSING ', name)
        ok = ok and good
    print('All icons generated.' if ok else 'Some icons are missing.')


main()
