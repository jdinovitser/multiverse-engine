#!/usr/bin/env python3
"""Generate the Multiverse Engine machine illustration.

Pure Python standard library writes SVG frames; ImageMagick renders them to
PNG and assembles a looping GIF. Conceptual architecture art only.

Usage (from repo root):
  python3 artifacts/multiverse-engine/scripts/engine-machine/generate.py
Frames go to generated-artifacts/engine-machine/ (git-ignored).
"""
import math, os, subprocess, shutil

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..', '..'))
OUT_DIR = os.path.join(ROOT, 'artifacts', 'multiverse-engine', 'public', 'images')
WORK = os.path.join(ROOT, 'generated-artifacts', 'engine-machine')
W, H, N = 960, 600, 24
FONT = "DejaVu Sans, sans-serif"
MONO = "DejaVu Sans Mono, monospace"

# Palette from the three app identities
INK = '#120b1f'; BRASS = '#e4bc70'; BRASS_D = '#8a6630'; VIOLET = '#593780'
LIME = '#c8f53b'; MAGENTA = '#ee4fb0'; EMBER = '#da8051'; JADE = '#3fcf9b'
CREAM = '#f6eddd'; STEEL = '#3a3150'; STEEL_L = '#6c5f8c'


def gear(cx, cy, r, teeth, ang, fill, stroke, hole=0.35):
    pts = []
    for i in range(teeth * 4):
        a = ang + i * math.pi * 2 / (teeth * 4)
        rr = r if (i % 4) in (1, 2) else r * 0.82
        pts.append(f"{cx + rr * math.cos(a):.1f},{cy + rr * math.sin(a):.1f}")
    spokes = ''.join(
        f'<line x1="{cx:.1f}" y1="{cy:.1f}" x2="{cx + r*0.62*math.cos(ang+k*math.pi/3):.1f}" '
        f'y2="{cy + r*0.62*math.sin(ang+k*math.pi/3):.1f}" stroke="{stroke}" stroke-width="{max(2, r*0.09):.1f}"/>'
        for k in range(6))
    return (f'<polygon points="{" ".join(pts)}" fill="{fill}" stroke="{stroke}" stroke-width="2"/>'
            f'<circle cx="{cx}" cy="{cy}" r="{r*0.66:.1f}" fill="none" stroke="{stroke}" stroke-width="2" opacity=".7"/>'
            + spokes +
            f'<circle cx="{cx}" cy="{cy}" r="{r*hole*0.5:.1f}" fill="{INK}" stroke="{BRASS}" stroke-width="2"/>')


def pulses(path_pts, t, color, count=3, size=6):
    """Sparks travelling along a polyline."""
    segs, total = [], 0.0
    for (x1, y1), (x2, y2) in zip(path_pts, path_pts[1:]):
        L = math.hypot(x2 - x1, y2 - y1); segs.append((x1, y1, x2, y2, L)); total += L
    out = []
    for k in range(count):
        d = ((t + k / count) % 1.0) * total
        for x1, y1, x2, y2, L in segs:
            if d <= L:
                f = d / L; x = x1 + (x2 - x1) * f; y = y1 + (y2 - y1) * f
                out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{size*2.2}" fill="{color}" opacity=".25"/>'
                           f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{size}" fill="{color}"/>'
                           f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{size*0.45}" fill="{CREAM}"/>')
                break
            d -= L
    return ''.join(out)


def pipe(pts, color, width=16):
    p = ' '.join(f'{x},{y}' for x, y in pts)
    return (f'<polyline points="{p}" fill="none" stroke="{STEEL}" stroke-width="{width+8}" stroke-linejoin="round" stroke-linecap="round"/>'
            f'<polyline points="{p}" fill="none" stroke="{color}" stroke-width="{width}" stroke-linejoin="round" stroke-linecap="round" opacity=".35"/>'
            f'<polyline points="{p}" fill="none" stroke="{CREAM}" stroke-width="2" stroke-linejoin="round" opacity=".35" transform="translate(0,-4)"/>')


def label(x, y, text, color, sub=None, anchor='middle'):
    w = max(len(text) * 13 + 28, (len(sub) * 8.4 + 28) if sub else 0)
    x0 = x - w / 2 if anchor == 'middle' else x
    cx = x0 + w / 2
    h = 52 if sub else 34
    s = (f'<rect x="{x0:.0f}" y="{y}" width="{w:.0f}" height="{h}" rx="8" fill="{INK}" stroke="{color}" stroke-width="2.5"/>'
         f'<text x="{cx:.0f}" y="{y+24}" font-family="{FONT}" font-weight="bold" font-size="20" fill="{color}" text-anchor="middle">{text}</text>')
    if sub:
        s += f'<text x="{cx:.0f}" y="{y+43}" font-family="{MONO}" font-size="13" fill="{CREAM}" opacity=".85" text-anchor="middle">{sub}</text>'
    return s


def frame(i):
    t = i / N
    a = t * math.pi * 2
    glow = 0.55 + 0.45 * math.sin(a)
    s = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">',
         '<defs>'
         f'<radialGradient id="bg" cx="50%" cy="42%" r="75%"><stop offset="0" stop-color="#2c1a46"/><stop offset=".6" stop-color="#170e28"/><stop offset="1" stop-color="{INK}"/></radialGradient>'
         f'<radialGradient id="core" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="{CREAM}"/><stop offset=".35" stop-color="{BRASS}"/><stop offset=".7" stop-color="{JADE}" stop-opacity=".6"/><stop offset="1" stop-color="{VIOLET}" stop-opacity="0"/></radialGradient>'
         f'<linearGradient id="metal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{STEEL_L}"/><stop offset=".5" stop-color="{STEEL}"/><stop offset="1" stop-color="#1e1630"/></linearGradient>'
         f'<linearGradient id="brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4d99a"/><stop offset=".5" stop-color="{BRASS}"/><stop offset="1" stop-color="{BRASS_D}"/></linearGradient>'
         f'<radialGradient id="portal" cx="50%" cy="55%" r="60%"><stop offset="0" stop-color="#f0d8ff"/><stop offset=".4" stop-color="#8f5cc9"/><stop offset="1" stop-color="#1c0f30"/></radialGradient>'
         f'<linearGradient id="flask" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{MAGENTA}" stop-opacity=".5"/><stop offset="1" stop-color="{LIME}"/></linearGradient>'
         f'<linearGradient id="press" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3a874"/><stop offset="1" stop-color="#8f4527"/></linearGradient>'
         '</defs>',
         f'<rect width="{W}" height="{H}" fill="url(#bg)"/>']
    # blueprint grid + stars
    for gx in range(0, W, 40):
        s.append(f'<line x1="{gx}" y1="0" x2="{gx}" y2="{H}" stroke="{STEEL_L}" stroke-width="1" opacity=".08"/>')
    for gy in range(0, H, 40):
        s.append(f'<line x1="0" y1="{gy}" x2="{W}" y2="{gy}" stroke="{STEEL_L}" stroke-width="1" opacity=".08"/>')
    for k in range(40):
        x = (k * 197) % W; y = (k * 113) % 420
        tw = 0.5
        s.append(f'<circle cx="{x}" cy="{y}" r="1.4" fill="{CREAM}" opacity="{tw:.2f}"/>')

    # Outer "Multiverse Engine" cabinet frame
    s.append(f'<rect x="20" y="20" width="{W-40}" height="{H-40}" rx="26" fill="none" stroke="{BRASS}" stroke-width="2" opacity=".55"/>')
    s.append(f'<rect x="30" y="30" width="{W-60}" height="{H-60}" rx="20" fill="none" stroke="{BRASS}" stroke-width="1" stroke-dasharray="2 8" opacity=".5"/>')
    for x, y in ((44, 44), (W-44, 44), (44, H-44), (W-44, H-44)):
        s.append(f'<circle cx="{x}" cy="{y}" r="6" fill="url(#brass)" stroke="{INK}" stroke-width="2"/>')

    # ---------- shared Possibility Engine core (centre-left) ----------
    cx, cy = 400, 270
    # back gears
    s.append(gear(cx - 120, cy + 95, 46, 12, a, '#2a2040', BRASS_D))
    s.append(gear(cx + 118, cy + 100, 38, 10, -a * 1.2, '#2a2040', BRASS_D))
    # pipes to apps
    p_left = [(cx - 70, cy), (230, cy), (230, 200), (170, 200)]
    p_right = [(cx + 70, cy), (560, cy), (560, 200), (610, 200)]
    s.append(pipe(p_left, BRASS)); s.append(pipe(p_right, LIME))
    # core housing
    s.append(f'<rect x="{cx-92}" y="{cy-120}" width="184" height="250" rx="30" fill="url(#metal)" stroke="{BRASS}" stroke-width="3"/>')
    for k in range(7):
        yy = cy - 100 + k * 34
        s.append(f'<circle cx="{cx-80}" cy="{yy}" r="3" fill="{BRASS}"/><circle cx="{cx+80}" cy="{yy}" r="3" fill="{BRASS}"/>')
    # rune ring rotating
    s.append(f'<circle cx="{cx}" cy="{cy}" r="72" fill="{INK}" stroke="{BRASS}" stroke-width="3"/>')
    for k in range(16):
        ang = a * 0.5 + k * math.pi / 8
        x1 = cx + 62 * math.cos(ang); y1 = cy + 62 * math.sin(ang)
        x2 = cx + 70 * math.cos(ang + 0.12); y2 = cy + 70 * math.sin(ang + 0.12)
        s.append(f'<path d="M{x1:.1f} {y1:.1f} L{x2:.1f} {y2:.1f} M{x1:.1f} {y1:.1f} l4 -4" stroke="{BRASS}" stroke-width="2.4" fill="none"/>')
    s.append(f'<circle cx="{cx}" cy="{cy}" r="54" fill="none" stroke="{JADE}" stroke-width="1.5" stroke-dasharray="6 6" transform="rotate({-t*360:.1f} {cx} {cy})"/>')
    s.append(gear(cx, cy, 44, 14, -a, '#3d2d5c', BRASS))
    s.append(f'<circle cx="{cx}" cy="{cy}" r="{30 + 8*glow:.1f}" fill="url(#core)" opacity="{0.7+0.3*glow:.2f}"/>')
    s.append(f'<circle cx="{cx}" cy="{cy}" r="9" fill="{CREAM}"/>')
    # tesla coils on top
    for dx in (-50, 50):
        bx = cx + dx
        s.append(f'<rect x="{bx-7}" y="{cy-170}" width="14" height="52" fill="url(#brass)" stroke="{INK}"/>')
        for k in range(5):
            s.append(f'<ellipse cx="{bx}" cy="{cy-160+k*9}" rx="12" ry="3" fill="none" stroke="{EMBER}" stroke-width="2"/>')
        s.append(f'<circle cx="{bx}" cy="{cy-176}" r="10" fill="url(#brass)" stroke="{INK}" stroke-width="2"/>')
    # arc between coils (flickering zigzag)
    pts = [(cx - 40, cy - 176)]
    for k in range(1, 8):
        jitter = 9 * math.sin(a * 3 + k * 2.1 + i)
        pts.append((cx - 40 + k * 10, cy - 176 + jitter))
    pts.append((cx + 40, cy - 176))
    s.append(f'<polyline points="{" ".join(f"{x:.1f},{y:.1f}" for x, y in pts)}" fill="none" stroke="{JADE}" stroke-width="{2+2*glow:.1f}" opacity=".9"/>')
    s.append(f'<polyline points="{" ".join(f"{x:.1f},{y:.1f}" for x, y in pts)}" fill="none" stroke="{CREAM}" stroke-width="1"/>')
    # core nameplate
    s.append(f'<rect x="{cx-86}" y="{cy+82}" width="172" height="38" rx="6" fill="{INK}" stroke="{BRASS}" stroke-width="2"/>')
    s.append(f'<text x="{cx}" y="{cy+99}" font-family="{FONT}" font-weight="bold" font-size="14" fill="{BRASS}" text-anchor="middle">POSSIBILITY ENGINE</text>')
    s.append(f'<text x="{cx}" y="{cy+114}" font-family="{MONO}" font-size="11" fill="{CREAM}" text-anchor="middle">shared · local</text>')

    # ---------- App 1: What If? portal (left) ----------
    px, py = 120, 200
    s.append(f'<path d="M{px-62} {py+80} V{py-20} A62 70 0 0 1 {px+62} {py-20} V{py+80} Z" fill="url(#brass)" stroke="{INK}" stroke-width="3"/>')
    s.append(f'<path d="M{px-46} {py+76} V{py-16} A46 54 0 0 1 {px+46} {py-16} V{py+76} Z" fill="url(#portal)"/>')
    for k in range(3):
        rr = 10 + ((t * 40 + k * 14) % 42)
        op = max(0, 1 - rr / 52)
        s.append(f'<ellipse cx="{px}" cy="{py+18}" rx="{rr:.1f}" ry="{rr*1.25:.1f}" fill="none" stroke="{CREAM}" stroke-width="2" opacity="{op:.2f}"/>')
    s.append(f'<text x="{px}" y="{py+30}" font-family="{FONT}" font-size="34" font-weight="bold" fill="{CREAM}" text-anchor="middle" opacity="{0.5+0.5*glow:.2f}">?</text>')
    s.append(pulses(list(reversed(p_left)), t, BRASS))
    s.append(label(px, py + 100, 'What If?', BRASS, 'APP 1 · /explore'))

    # ---------- App 2: Make It Weird flask (right of core) ----------
    fx, fy = 680, 200
    s.append(f'<path d="M{fx-18} {fy-70} V{fy-20} L{fx-62} {fy+66} Q{fx-66} {fy+80} {fx-50} {fy+80} H{fx+50} Q{fx+66} {fy+80} {fx+62} {fy+66} L{fx+18} {fy-20} V{fy-70} Z" fill="#241838" stroke="{LIME}" stroke-width="3"/>')
    lvl = fy + 10 + 6 * math.sin(a)
    s.append(f'<path d="M{fx-46} {lvl+24:.1f} Q{fx} {lvl+8*math.sin(a*2):.1f} {fx+46} {lvl+24:.1f} L{fx+60} {fy+66} Q{fx+62} {fy+78} {fx+50} {fy+78} H{fx-50} Q{fx-62} {fy+78} {fx-60} {fy+66} Z" fill="url(#flask)" opacity=".9"/>')
    for k in range(5):
        by = fy + 70 - ((t * 120 + k * 26) % 130)
        bx = fx - 20 + k * 10 + 6 * math.sin(a + k)
        if by > fy - 66:
            s.append(f'<circle cx="{bx:.1f}" cy="{by:.1f}" r="{3+k%3*2}" fill="none" stroke="{MAGENTA if k%2 else LIME}" stroke-width="2"/>')
    s.append(f'<rect x="{fx-24}" y="{fy-80}" width="48" height="12" rx="4" fill="{MAGENTA}"/>')
    # weirdness dial
    s.append(f'<circle cx="{fx+90}" cy="{fy-30}" r="24" fill="{INK}" stroke="{LIME}" stroke-width="3"/>')
    da = -math.pi * 0.8 + (0.5 + 0.5 * math.sin(a)) * math.pi * 1.6 - math.pi / 2
    s.append(f'<line x1="{fx+90}" y1="{fy-30}" x2="{fx+90+18*math.cos(da):.1f}" y2="{fy-30+18*math.sin(da):.1f}" stroke="{MAGENTA}" stroke-width="4" stroke-linecap="round"/>')
    s.append(pulses(p_right, t, LIME))
    s.append(label(fx, fy + 100, 'Make It Weird', LIME, 'APP 2 · /create'))

    # ---------- App 3: Comic Lab — separate local press (bottom right) ----------
    cxp, cyp = 760, 440
    s.append(f'<rect x="{cxp-150}" y="{cyp-62}" width="300" height="140" rx="16" fill="#1d1626" stroke="{EMBER}" stroke-width="3"/>')
    s.append(f'<text x="{cxp-136}" y="{cyp-44}" font-family="{MONO}" font-size="11" fill="{EMBER}">OWN ENGINE · BROWSER-ONLY</text>')
    s.append(gear(cxp - 100, cyp + 20, 30, 9, a * 1.5, '#3a2430', EMBER))
    s.append(gear(cxp - 54, cyp + 44, 20, 7, -a * 2.2, '#3a2430', EMBER))
    # press roller + comic pages sliding out
    s.append(f'<rect x="{cxp-30}" y="{cyp-28}" width="70" height="22" rx="11" fill="url(#press)" stroke="{INK}" stroke-width="2"/>')
    off = (t * 120) % 120
    for k in range(2):
        ox = cxp - 20 + ((off + k * 60) % 120)
        op = 1 - ((off + k * 60) % 120) / 140
        s.append(f'<g opacity="{op:.2f}"><rect x="{ox:.1f}" y="{cyp+0}" width="56" height="70" fill="{CREAM}" stroke="{INK}" stroke-width="2"/>'
                 f'<rect x="{ox+5:.1f}" y="{cyp+5}" width="21" height="28" fill="{EMBER}" opacity=".7"/>'
                 f'<rect x="{ox+30:.1f}" y="{cyp+5}" width="21" height="28" fill="{VIOLET}" opacity=".6"/>'
                 f'<rect x="{ox+5:.1f}" y="{cyp+37}" width="46" height="28" fill="#a0ac89"/>'
                 f'<ellipse cx="{ox+38:.1f}" cy="{cyp+44}" rx="11" ry="6" fill="{CREAM}" stroke="{INK}"/></g>')
    s.append(label(cxp, cyp + 86, 'Comic Lab', EMBER, 'APP 3 · /comic-lab/'))

    # Family bracket (membership, not a data pipe)
    s.append(f'<path d="M{cx} {cy+130} V{cyp+10} H{cxp-150}" fill="none" stroke="{EMBER}" stroke-width="2" stroke-dasharray="1 7" stroke-linecap="round" opacity=".7"/>')
    s.append(f'<text x="{(cx+cxp-150)/2+20:.0f}" y="{cyp+2}" font-family="{MONO}" font-size="11" fill="{EMBER}" text-anchor="middle">same collection · separate engine</text>')

    # ---------- Kiro: development preparation (top-right blueprint, dashed) ----------
    kx, ky = 740, 66
    s.append(f'<path d="M{kx-140} {ky-24} h280 v52 h-220 Z" fill="#14233a" stroke="#7fb3e6" stroke-width="2" stroke-dasharray="7 6"/>')
    s.append(f'<text x="{kx}" y="{ky-2}" font-family="{FONT}" font-weight="bold" font-size="15" fill="#a9d0f5" text-anchor="middle">Kiro · specs prepared</text>')
    s.append(f'<text x="{kx}" y="{ky+18}" font-family="{MONO}" font-size="11" fill="#a9d0f5" opacity=".85" text-anchor="middle">development preparation · not runtime</text>')
    dash_off = -t * 26
    s.append(f'<path d="M{kx-140} {ky} H{cx+20} V{cy-190}" fill="none" stroke="#7fb3e6" stroke-width="2" stroke-dasharray="8 8" stroke-dashoffset="{dash_off:.1f}" opacity=".75"/>')

    # title plate
    s.append(f'<text x="60" y="78" font-family="{FONT}" font-weight="bold" font-size="26" fill="{CREAM}">MULTIVERSE ENGINE</text>')
    s.append(f'<text x="60" y="98" font-family="{MONO}" font-size="12" fill="{BRASS}">conceptual architecture · three apps</text>')

    # floating sparks around core
    for k in range(10):
        ang = a + k * 0.63
        r = 96 + 18 * math.sin(a * 2 + k)
        s.append(f'<circle cx="{cx + r*math.cos(ang):.1f}" cy="{cy + r*math.sin(ang)*0.7:.1f}" r="2.2" fill="{[BRASS, LIME, JADE][k%3]}" opacity=".85"/>')

    s.append('</svg>')
    return ''.join(s)


def main():
    shutil.rmtree(WORK, ignore_errors=True)
    os.makedirs(WORK); os.makedirs(OUT_DIR, exist_ok=True)
    pngs = []
    for i in range(N):
        svg = os.path.join(WORK, f'f{i:02d}.svg'); png = svg[:-4] + '.png'
        open(svg, 'w').write(frame(i))
        subprocess.run(['magick', svg, png], check=True)
        pngs.append(png)
    # static fallback: frame 0 SVG copied verbatim
    open(os.path.join(OUT_DIR, 'engine-machine.svg'), 'w').write(frame(6))
    gif = os.path.join(OUT_DIR, 'engine-machine.gif')
    subprocess.run(['magick', '-delay', '8', '-loop', '0', *pngs, '-resize', '720x450', '-dither', 'None', '-fuzz', '3%',
                    '-colors', '64', '-layers', 'Optimize', gif], check=True)
    for f in ('engine-machine.gif', 'engine-machine.svg'):
        print(f, os.path.getsize(os.path.join(OUT_DIR, f)), 'bytes')
    print('frames', N)


if __name__ == '__main__':
    main()
