# 共通テスト対策編の図（SVG）。色は明るめ、大事な所は黄色の光（class="key"）
INK = 'var(--ink)'
SUB = 'var(--sub)'
C = ['#1f7ae0', '#e8590c', '#12a06a', '#a14bd6']

def t(x, y, s, size=15, anchor='middle', fill=INK, extra=''):
    return f'<text x="{x}" y="{y}" font-size="{size}" text-anchor="{anchor}" fill="{fill}" {extra}>{s}</text>'

def ln(x1, y1, x2, y2, stroke=INK, w=2, extra=''):
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{stroke}" stroke-width="{w}" {extra}/>'

def fig(w, h, body, cap, label):
    # 横に長い図は、スマホでは横スクロールにして文字が小さくなりすぎないようにする
    return (f'<div class="fig"><div class="figs"><svg viewBox="0 0 {w} {h}" role="img" aria-label="{label}" '
            f'style="min-width:{min(w, 520)}px">{body}</svg></div><div class="cap">{cap}</div></div>')

def keitouju():
    """第1問 問1：系統樹の選択肢4つ"""
    def one(ox, oy, no, order, m):
        xs = [ox + 45 + i * 60 for i in range(4)]
        top, s = oy + 48, t(ox + 12, oy + 28, no, 20, 'middle', INK, 'font-weight="700"')
        for x, n in zip(xs, order):
            s += t(x, oy + 38, n, 17, 'middle', INK, 'font-weight="700"')
        node = {i: (xs[i], top) for i in range(4)}
        for k, (a, b, y) in enumerate(m):
            (xa, ya), (xb, yb) = node[a], node[b]
            Y = oy + y
            s += f'<path d="M{xa} {ya}V{Y}H{xb}V{yb}" fill="none" stroke="{C[2]}" stroke-width="4" stroke-linejoin="round"/>'
            node[4 + k] = ((xa + xb) / 2, Y)
        x, y = node[6]
        return s + ln(x, y, x, oy + 160, C[2], 4)
    hashigo = [(0, 1, 75), (4, 2, 105), (5, 3, 135)]
    b = one(10, 0, '①', 'ABCD', [(0, 1, 80), (2, 3, 105), (4, 5, 135)])
    b += one(300, 0, '②', 'ABCD', hashigo)
    b += one(10, 180, '③', 'ACBD', hashigo)
    b += one(300, 180, '④', 'CDAB', hashigo)
    return fig(570, 350, b, '下の1本の線が共通の祖先。枝が分かれる所が、種が分かれた時を表す（枝の長さは正確ではない）', '系統樹の選択肢4つ')

def sanso():
    """第2問 図1：ミトコンドリアの酸素消費"""
    X = lambda m: 80 + m * 65
    Y = lambda v: 300 - v
    b = ''
    for v in range(0, 251, 50):
        b += ln(80, Y(v), 535, Y(v), 'var(--line)', 1.5) + t(72, Y(v) + 5, v, 14, 'end')
    for m in range(0, 8):
        b += ln(X(m), 50, X(m), 300, 'var(--line)', 1.5) + t(X(m), 320, m, 14)
    b += ln(80, 40, 80, 300) + ln(80, 300, 545, 300)
    pts = [(0, 250), (2, 240), (4, 140), (6, 130), (7, 80)]
    b += '<polyline class="key" points="' + ' '.join(f'{X(m)},{Y(v)}' for m, v in pts) + f'" fill="none" stroke="{C[0]}" stroke-width="5" stroke-linejoin="round"/>'
    for m, v, s in [(2, 240, 'ADP 300 nmol'), (6, 130, 'ADP 150 nmol')]:
        b += ln(X(m), Y(v) - 32, X(m), Y(v) - 10, C[1], 3) + f'<path d="M{X(m)-6} {Y(v)-14}L{X(m)} {Y(v)-3}L{X(m)+6} {Y(v)-14}z" fill="{C[1]}"/>'
        b += t(X(m) + (10 if m == 2 else -10), Y(v) - 16, s, 15, 'start' if m == 2 else 'end', INK, 'font-weight="700"')
    b += t(310, 345, '時間（分）', 15) + t(20, 14, '容器の中のO₂（nmol）', 15, 'start')
    return fig(560, 355, f'<g transform="translate(0,4)">{b}</g>', '図1　ミトコンドリアを入れた容器の中のO₂の量の変化', '酸素の量のグラフ。0分250、2分240、4分140、6分130、7分80')

def hyouteki():
    """第3問 図2：転写調節領域とGFP"""
    rows = [('ア', 'abc', 100, 5), ('イ', '-bc', 20, 5), ('ウ', 'a-c', 100, 90), ('エ', 'ab-', 0, 0)]
    col = {'a': C[0], 'b': C[1], 'c': C[2]}
    b = t(140, 26, 'つないだDNA', 15) + t(385, 26, '光の強さ（相対値）', 15)
    for i, (n, d, x, y) in enumerate(rows):
        Y = 46 + i * 62
        b += t(18, Y + 26, n, 18, 'middle', INK, 'font-weight="700"') + ln(38, Y + 20, 262, Y + 20, SUB, 2)
        for k, ch in enumerate(d):
            if ch != '-':
                b += f'<rect x="{44+k*48}" y="{Y+5}" width="42" height="30" rx="5" fill="{col[ch]}"/>' + t(65 + k * 48, Y + 26, ch, 17, 'middle', '#fff', 'font-weight="700"')
            else:
                b += f'<rect x="{44+k*48}" y="{Y+5}" width="42" height="30" rx="5" fill="var(--bg)" stroke="{SUB}" stroke-dasharray="4 4"/>' + t(65 + k * 48, Y + 25, 'なし', 13, 'middle', SUB)
        b += f'<rect x="192" y="{Y+5}" width="64" height="30" rx="5" fill="#b8f0a0" stroke="#3f9b2a"/>' + t(224, Y + 26, 'GFP', 15, 'middle', '#1b3d12', 'font-weight="700"')
        for v, yy, c, nm in [(x, Y, C[3], '神経'), (y, Y + 23, '#e0a100', '表皮')]:
            b += t(316, yy + 15, nm, 13, 'end') + f'<rect x="322" y="{yy+2}" width="{v*1.5}" height="17" fill="{c}"/>' + t(328 + v * 1.5, yy + 16, v, 14, 'start')
    b += ln(322, 42, 322, 288)
    return fig(520, 295, b, '図2　つないだDNAと、神経・表皮になる細胞での光の強さ', '4種類のDNAと光の強さ。ア神経100表皮5、イ神経20表皮5、ウ神経100表皮90、エ神経0表皮0')

def denki():
    """第3問 図3：遺伝子Mと電気泳動"""
    b = t(15, 26, '遺伝子M', 15, 'start', INK, 'font-weight="700"')
    x = 20
    for n, L, ex in [('エキソン1', 300, 1), ('', 400, 0), ('エキソン2', 200, 1), ('', 600, 0), ('エキソン3', 500, 1)]:
        w = L * 0.25
        if ex:
            b += f'<rect x="{x}" y="58" width="{w}" height="30" fill="{C[0]}"/>' + t(x + w / 2, 50, n, 13)
        else:
            b += ln(x, 73, x + w, 73, SUB, 4)
        b += t(x + w / 2, 110, L, 14)
        x += w
    b += t(270, 134, '（数字は塩基対の数。両はしの矢印はプライマー）', 13, 'middle', SUB)
    b += ln(20, 96, 38, 96, C[1], 3) + f'<path d="M36 91L46 96L36 101z" fill="{C[1]}"/>' + ln(520, 96, 502, 96, C[1], 3) + f'<path d="M504 91L494 96L504 101z" fill="{C[1]}"/>'
    import math
    Y = lambda bp: 215 + (math.log(2500) - math.log(bp)) * 115
    b += f'<rect x="150" y="185" width="330" height="195" rx="8" fill="#24324a"/>'
    for i, n in enumerate(['目印', '核のDNA', '神経', '表皮']):
        b += t(190 + i * 82, 172, n, 14)
    for bp in (2000, 1000, 800, 500):
        b += f'<rect x="165" y="{Y(bp)-3}" width="50" height="6" fill="#cfd8e6"/>' + t(140, Y(bp) + 5, bp, 14, 'end')
    for i, bp in ((1, 2000), (2, 1000), (3, 800)):
        b += f'<rect class="key" x="{165+i*82}" y="{Y(bp)-4}" width="50" height="8" fill="#fff3a0"/>'
    b += t(60, 172, '塩基対', 14)
    return fig(540, 390, b, '図3　遺伝子Mのつくり（上）と、電気泳動の結果（下）', '電気泳動の結果。核のDNA2000、神経1000、表皮800塩基対')

def katsudou():
    """第4問 問3：活動電位の選択肢4つ"""
    def curve(ox, oy, rest, peak):
        Y = lambda v: oy + 95 - v * 0.75
        x = ox + 45
        return (f'M{x} {Y(rest)}H{x+45}C{x+60} {Y(rest)} {x+62} {Y(peak)} {x+72} {Y(peak)}'
                f'S{x+88} {Y(rest-8)} {x+104} {Y(rest-8)}S{x+125} {Y(rest)} {x+190} {Y(rest)}')
    b = ''
    for ox, oy, no, r, p in [(0, 0, '①', -40, 40), (270, 0, '②', -70, 65), (0, 190, '③', -70, 10), (270, 190, '④', -90, 40)]:
        b += t(ox + 14, oy + 26, no, 20, 'middle', INK, 'font-weight="700"')
        b += ln(ox + 45, oy + 30, ox + 45, oy + 172)
        for v in (40, 0, -70):
            y = oy + 95 - v * 0.75
            b += t(ox + 40, y + 5, f'{v:+d}' if v > 0 else str(v).replace('-', '−'), 13, 'end') + ln(ox + 45, y, ox + 240, y, 'var(--line)', 1.5)
        b += f'<path d="{curve(ox, oy, -70, 40)}" fill="none" stroke="{SUB}" stroke-width="2.5" stroke-dasharray="6 5"/>'
        b += f'<path d="{curve(ox, oy, r, p)}" fill="none" stroke="{C[1]}" stroke-width="4"/>'
    return fig(530, 375, b, '点線：ふつうの液のとき　オレンジの実線：Na⁺を減らした液のとき（縦は膜電位 mV、横は時間）', '活動電位の選択肢4つ')

def meian():
    """第4問 図4：明期と暗期の条件"""
    X = lambda h: 60 + h * 18
    rows = [('ア', [(0, 13, 1), (13, 24, 0)], '○'), ('イ', [(0, 15, 1), (15, 24, 0)], '×'), ('ウ', [(0, 8, 1), (8, 24, 0)], '×'),
            ('エ', [(0, 8, 1), (8, 24, 0)], '？'), ('オ', [(0, 6, 1), (6, 24, 0)], '？'), ('カ', [(0, 12, 1), (12, 24, 0)], '？')]
    br = {'ウ': (16, 1), 'エ': (12, 1), 'オ': (15, 1), 'カ': (6, 0)}
    b = t(535, 24, '花芽', 14)
    for h in range(0, 25, 4):
        b += t(X(h), 24, h, 13)
    for i, (n, seg, r) in enumerate(rows):
        y = 36 + i * 42
        b += t(28, y + 21, n, 17, 'middle', INK, 'font-weight="700"')
        for a, e, l in seg:
            b += f'<rect x="{X(a)}" y="{y}" width="{(e-a)*18}" height="28" fill="{"#ffe27a" if l else "#33415f"}" stroke="{SUB}"/>'
        if n in br:
            h, l = br[n]
            b += f'<rect x="{X(h)-3}" y="{y-3}" width="6" height="34" fill="{"#ff5a3c" if l else "#33415f"}"/>'
        b += t(535, y + 21, r, 18, 'middle', INK, 'font-weight="700"')
    b += t(276, 305, '時間（時間）　黄色＝明期　紺色＝暗期', 14)
    b += t(276, 326, '赤い線＝暗期の途中の短い光　明期の中の紺色の線＝短い暗やみ', 14)
    return fig(565, 335, b, '図4　植物Pに毎日くり返した光の条件と、花芽ができたか（○できた　×できない）', '光の条件。ア暗期11時間で花芽あり、イ暗期9時間でなし、ウ暗期16時間を8時間目の光で中断しなし、エ暗期16時間を4時間目で中断、オ暗期18時間を9時間目で中断、カ明期12時間の途中に短い暗やみと暗期12時間')
