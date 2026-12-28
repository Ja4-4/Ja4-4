"""Draw the exploded joint on graph paper. Run with Python 3.9 or newer."""
import random
from pathlib import Path
from math import cos, sin, pi
OUT = Path(__file__).resolve().parent
OUT.mkdir(exist_ok=True, parents=True)
K = '#0a101d'
I = '#161d34'
N = '#283751'
C = '#a8eef2'
W = '#fff5dd'
A = '#f2b05b'
R = '#e05248'
M = '#ab5260'
Y = '#ffdc84'
P = '#766184'
B = '#518ca6'


def number(x):
    return '%g' % round(x, 2)


def add(s):
    L.append(s)


def group(t='', att=''):
    add(f'''<g transform="{t or 'translate(0)'}" {att}>''')


def end():
    add('</g>')


def path(d, c='none', edge='none', w=1, extra=''):
    add(f'<path d="{d}" fill="{c}" stroke="{edge}" stroke-width="{w}" {extra}/>')


def stroke(d, c=K, w=1, extra=''):
    path(d, 'none', c, w, extra)


def circle(x, y, r, c, edge='none', w=1):
    add(f'<circle cx="{number(x)}" cy="{number(y)}" r="{number(r)}" fill="{c}" stroke="{edge}" stroke-width="{w}"/>')


def rectangle(x, y, w, h, c, edge='none', sw=1, r=0):
    add(f'<rect x="{number(x)}" y="{number(y)}" width="{number(w)}" height="{number(h)}" rx="{r}" fill="{c}" stroke="{edge}" stroke-width="{sw}"/>')


def segment(x, y, a, b, c, w=1):
    stroke('M%s %sL%s %s' % tuple(map(number, (x, y, a, b))), c, w)


def polygon(ps, c, stroke='none', sw=1):
    path('M' + ' '.join((number(x) + ' ' + number(y) for x, y in ps)) + 'Z', c, stroke, sw)


def url(n):
    return 'url(#' + n + ')'


def grad(n, colors, rad=False, coords=''):
    tag = 'radialGradient' if rad else 'linearGradient'
    if not rad and (not coords):
        coords = 'x2="0" y2="1"'
    add(f'<{tag} id="{n}" {coords}>')
    for i, c in enumerate(colors):
        if type(c) == tuple:
            c, alpha = c
        else:
            alpha = 1
        add(f'<stop offset="{i / (len(colors) - 1):.3f}" stop-color="{c}" stop-opacity="{alpha}"/>')
    add(f'</{tag}>')


def start(h, title, sky, seed=12):
    """Start a new print with the common palette and texture definitions."""
    global L, rng, U
    L = []
    rng = random.Random(seed)
    U = rng.uniform
    add(f'<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="{h}" viewBox="0 0 1200 {h}" stroke-linejoin="round" stroke-linecap="round"><title>{title}</title>')
    add('<defs>')
    grad('sky', sky)
    grad('arc', ['#fffef6', ('#a9faff', 0.85), ('#52ccff', 0.42), ('#9491fc', 0.12), ('#7994f7', 0)], True)
    grad('amber', [('#fff2a5', 1), ('#ff992d', 0.58), ('#ff6254', 0.15), ('#ff6254', 0)], True)
    grad('steel', ['#172035', '#658498', '#bde3e4', '#476783', '#263754', '#101429'])
    grad('brass', ['#643644', '#b06943', '#f2c468', '#713832'])
    grad('ocean', ['#d6ffff', '#55aec5', '#2e5784', '#1d3155', '#141a33'])
    for n, col, sz, r in [('dots', K, 5, 1.25), ('grain', W, 4, 0.57), ('gold', Y, 5, 0.85)]:
        add(f'<pattern id="{n}" width="{sz}" height="{sz}" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">')
        circle(sz / 2, sz / 2, r, col)
        add('</pattern>')
    add('<pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(33)"><path d="M1 0V5" stroke="#0c1122" stroke-width="1.5"/></pattern>')
    add('</defs>')
    rectangle(0, 0, 1200, h, url('sky'))


def save(name):
    add('</svg>')
    (OUT / (name + '.svg')).write_bytes(('\n'.join(L) + '\n').encode('utf-8'))


def texture(x, y, w, h, n=1200):
    group(att='opacity=".19"')
    bits = [[], []]
    for i in range(n):
        bits[i % 2].append('M%s %sh%s' % (number(U(x, x + w)), number(U(y, y + h)), number(U(0.2, 1.6))))
    for b, c in zip(bits, [K, W]):
        stroke(''.join(b), c, 0.8)
    end()


def sketch():
    start(343, 'Sketchbook — an exploded study of the arm joint on the cover', ['#e9d5ac', '#f2e6cb', '#eddbbd'], 901)
    for i in range(12, 1200, 22):
        segment(i, 0, i, 343, '#c7c6b5', 0.63)
    for i in range(12, 343, 22):
        segment(0, i, 1200, i, '#c7c6b5', 0.63)
    deep = '#263851'
    red = '#a33330'
    paper = '#f7edcd'

    def label(x, y, v, size=17, color=deep):
        add(f'<text x="{x}" y="{y}" fill="{color}" font-family="monospace" font-size="{size}">{v}</text>')

    def disc(x, r, d, color):
        outline = f'M{x} {-r}h{d}a{r * 0.39} {r} 0 0 1 0 {2 * r}h{-d}Z'
        path(outline, color, deep, 2)
        path(outline, url('hatch'), 'none', 0, 'opacity=".5"')
        stroke(f'M{x + 4} {-r * 0.88}h{d} M{x + 10} {-r * 0.84}h{d}', deep, 0.85)
        stroke(f'M{x} {r * 0.91}h{d} M{x} {r * 0.83}h{d}', deep, 1.6)
        ell(x, r, paper)

    def ell(x, r, c='none', edge=deep, sw=1.7):
        add(f'<ellipse cx="{x}" cy="0" rx="{r * 0.39}" ry="{r}" fill="{c}" stroke="{edge}" stroke-width="{sw}"/>')

    def studs(x, r, cnt=12):
        for i in range(cnt):
            z = i * 2 * pi / cnt
            group('translate(' + number(x + r * 0.39 * sin(z)) + ' ' + number(r * cos(z)) + ')')
            ell(0, 5, deep)
            ell(1.2, 3, paper, deep, 0.7)
            end()
    group('translate(106 191) rotate(-6)')
    for dy in [-83, -51, 0, 51, 83]:
        stroke(f'M-43 {dy}H690', deep, 0.82, 'stroke-dasharray="9 6 1 6"')
    disc(540, 104, 63, '#cb8457')
    ell(540, 97, '#c66643')
    ell(540, 91, paper)
    ell(540, 68)
    ell(540, 54, '#a29476')
    ell(546, 50, deep)
    studs(540, 82)
    disc(435, 75, 24, '#af886c')
    ell(435, 65, deep)
    ell(435, 56, paper)
    ell(435, 47, '#bd7950')
    ell(440, 44, deep)
    studs(435, 60, 10)
    disc(331, 44, 109, '#aab6b3')
    ell(331, 38)
    ell(331, 30, '#a5a39a')
    ell(331, 21, deep)
    disc(240, 68, 32, '#85a0a2')
    ell(240, 63)
    ell(240, 39, deep)
    ell(244, 33, paper)
    for i in range(12):
        z = i * pi / 6
        group('translate(' + number(240 + 19.7 * sin(z)) + ' ' + number(51 * cos(z)) + ')')
        ell(0, 9, deep)
        ell(-1.4, 6, '#bcac8f')
        end()
    disc(133, 102, 15, '#bf5c43')
    ell(133, 96, '#d88250')
    ell(133, 68, paper)
    ell(133, 63, deep)
    ell(138, 57, paper)
    studs(133, 82)
    disc(38, 61, 23, '#905047')
    ell(38, 56, '#d2784f')
    ell(38, 46, paper)
    ell(38, 30, '#ada986')
    ell(38, 24)
    studs(38, 38, 6)
    disc(-22, 26, 7, '#77867e')
    ell(-22, 21, deep)
    stroke('M-52 0H682', red, 0.95, 'stroke-dasharray="10 3 2 3"')
    end()
    for x, y, tx, ty, t in [(46, 48, 137, 159, 'end cap'), (257, 40, 248, 91, 'bolt circle'), (438, 34, 477, 120, 'shaft'), (196, 314, 231, 230, 'cover ring'), (352, 304, 345, 206, 'bearing'), (588, 292, 684, 212, 'housing')]:
        stroke(f'M{x} {(y - 16 if y > 255 else y + 6)}h{len(t) * 10}L{tx} {ty}', deep, 1.2)
        circle(tx, ty, 3, red)
        label(x, y, t)
    stroke('M818 28V314', deep, 1, 'stroke-dasharray="5 3"')
    group('translate(1004 168)')
    for r, c in [(115, paper), (110, '#c16a47'), (105, paper), (82, red), (74, deep), (68, paper), (52, '#b8aaa0'), (46, paper), (29, deep), (20, paper)]:
        circle(0, 0, r, c, deep, 2)
    for i in range(12):
        group('rotate(' + str(i * 30) + ')')
        circle(0, -93, 6, deep)
        circle(0, -93, 4, paper)
        stroke('M0 -84V-101M-8 -93H8', deep, 0.66)
        circle(0, -60, 5, deep)
        end()
    stroke('M-151 0H151M0 -132V130', red, 1, 'stroke-dasharray="10 4 1 4"')
    stroke('M0 -120A120 120 0 0 1 60 -103.9 M0 0L69 -119', red, 1.6)
    label(26, -123, '30°', 18, red)
    end()
    label(873, 316, '12 holes / 360 degrees', 17)
    texture(0, 0, 1200, 343, 3200)
    save('joint')


if __name__ == '__main__':
    sketch()
