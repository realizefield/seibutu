# 生物基礎の共通テスト対策の図（zu.py の小道具を使う）
from zu import t, ln, fig, INK, SUB, C

def _curve(pts):
    """点をなめらかにつなぐ（傾きは前後の点から。行きすぎないように山と谷では水平にする）"""
    n = len(pts)
    def m(i):
        if i in (0, n - 1): 
            j = 1 if i == 0 else n - 1
            return (pts[j][1] - pts[j-1][1]) / (pts[j][0] - pts[j-1][0])
        a = (pts[i][1] - pts[i-1][1]) / (pts[i][0] - pts[i-1][0]); b = (pts[i+1][1] - pts[i][1]) / (pts[i+1][0] - pts[i][0])
        return 0 if a * b <= 0 else 2 * a * b / (a + b)
    s = f'M{pts[0][0]:.1f} {pts[0][1]:.1f}'
    for i in range(n - 1):
        (x0, y0), (x1, y1) = pts[i], pts[i+1]; d = (x1 - x0) / 3
        s += f'C{x0+d:.1f} {y0+m(i)*d:.1f} {x1-d:.1f} {y1-m(i+1)*d:.1f} {x1:.1f} {y1:.1f}'
    return s

def _line(pts, c, dash=''):
    return f'<path d="{_curve(pts)}" fill="none" stroke="{c}" stroke-width="4" {f"stroke-dasharray={chr(34)}{dash}{chr(34)}" if dash else ""}/>'

def kettou():
    b = ''
    T = [0, 1, 2, 3, 4]
    data = [('血糖値（mg/100 mL）', 300, 100, {'P': [90, 135, 110, 95, 90], 'Q': [190, 280, 290, 260, 235], 'R': [150, 230, 240, 205, 175]}),
            ('インスリンの濃度（相対値）', 90, 30, {'P': [8, 50, 28, 12, 8], 'Q': [2, 3, 3, 3, 2], 'R': [22, 62, 74, 52, 34]})]
    st = {'P': (C[2], ''), 'Q': (C[1], '9 5'), 'R': (C[0], '3 4')}
    for k, (ttl, mx, step, d) in enumerate(data):
        ox = 50 + k * 285
        X = lambda h: ox + h * 50
        Y = lambda v: 235 - v / mx * 180
        b += t(ox - 36, 26, ttl, 14, 'start', INK, 'font-weight="700"')
        for v in range(0, mx + 1, step):
            b += ln(ox, Y(v), ox + 200, Y(v), 'var(--line)', 1.5) + t(ox - 6, Y(v) + 5, v, 13, 'end')
        for h in T: b += t(X(h), 254, h, 13)
        b += ln(ox, 45, ox, 235) + ln(ox, 235, ox + 205, 235) + t(ox + 100, 274, '食事をしてからの時間（時間）', 13)
        for n, v in d.items():
            b += _line([(X(h), Y(q)) for h, q in zip(T, v)], *st[n]) + t(X(4) + 14, Y(v[4]) + (-3 if k and n == 'P' else 5), n, 16, 'middle', st[n][0], 'font-weight="700"')
    return fig(560, 282, b, '図1　食事のあとの血糖値（左）とインスリンの濃度（右）', '血糖値はPが正常、QとRは高い。インスリンはPが食後にふえ、Qはほとんど出ず、RはPより多い')

def koutai():
    X = lambda d: 70 + d * 6.2
    Y = lambda v: 250 - v * 50
    b = ''
    for v, s in enumerate(['1', '10', '100', '1000']):
        b += ln(70, Y(v), 505, Y(v), 'var(--line)', 1.5) + t(63, Y(v) + 5, s, 13, 'end')
    for d in range(0, 71, 10): b += t(X(d), 270, d, 13)
    b += ln(70, 50, 70, 250) + ln(70, 250, 510, 250)
    b += _line([(X(5), Y(0)), (X(10), Y(.7)), (X(16), Y(1.35)), (X(26), Y(1)), (X(40), Y(.55))], C[3])
    b += _line([(X(40), Y(.55)), (X(43), Y(1.6)), (X(48), Y(3.1)), (X(55), Y(3.2)), (X(68), Y(2.9))], C[1])
    b += _line([(X(45), Y(0)), (X(50), Y(.7)), (X(56), Y(1.35)), (X(68), Y(.95))], C[0], '8 5')
    b += t(X(16), Y(1.35) - 12, 'Xに対する抗体', 14) + t(X(66), Y(3.2) - 8, 'ア', 19, 'middle', C[1], 'font-weight="700"') + t(X(62), Y(1.35) - 6, 'イ', 19, 'middle', C[0], 'font-weight="700"')
    for d, s in [(0, '1回目の注射'), (40, '2回目の注射')]:
        b += ln(X(d), 284, X(d), 296, C[1], 3) + f'<path d="M{X(d)-6} 287L{X(d)} 276L{X(d)+6} 287z" fill="{C[1]}"/>' + t(X(d) + (0 if d else 10), 314, s, 14)
    b += t(460, 292, '日数（日）', 13) + t(20, 26, '抗体の量（相対値）', 14, 'start')
    return fig(530, 322, b, '図2　血液中の抗体の量の変化（縦の目もりは1つ上がるごとに10倍）', '1回目のあとXへの抗体が少しでき、2回目のあとアは速く大量に、イは1回目と同じようにゆっくり少しふえる')

def kougousei():
    X = lambda v: 75 + v * 14
    Y = lambda v: 210 - v * 14
    b = ''
    for v in range(-4, 13, 4):
        b += ln(75, Y(v), 505, Y(v), 'var(--line)', 1.5) + t(67, Y(v) + 5, str(v).replace('-', '−'), 13, 'end')
    for v in range(5, 31, 5):
        b += ln(X(v), Y(0) - 4, X(v), Y(0) + 4, INK, 2) + t(X(v), 292, v, 13)
    b += ln(75, 35, 75, 275) + ''.join(ln(X(v), 275, X(v), 35, 'var(--line)', 1) for v in range(5, 31, 5)) + ln(75, Y(0), 510, Y(0))
    you = [(0, -4), (5, -1.5), (10, 1), (15, 3.5), (20, 6), (25, 8.3), (30, 10)]
    inn = [(0, -1), (2, 0), (5, 1.5), (10, 3), (15, 3.6), (20, 3.8), (30, 3.8)]
    b += _line([(X(a), Y(c)) for a, c in you], C[1]) + _line([(X(a), Y(c)) for a, c in inn], C[0], '9 5')
    b += t(X(28), Y(10.2), '樹木K', 16, 'middle', C[1], 'font-weight="700"') + t(X(28), Y(4.6), '樹木L', 16, 'middle', C[0], 'font-weight="700"')
    b += t(15, 24, 'CO₂の吸収速度（相対値）', 14, 'start') + t(300, 316, '光の強さ（森の外の明るさを100とした値）', 14)
    return fig(530, 324, b, '図3　樹木K・Lの幼木の葉における、光の強さとCO₂の吸収速度（マイナスは放出）', '樹木Kは光8で吸収と放出がつりあい、強い光で大きく吸収する。樹木Lは光2でつりあい、弱い光でも吸収するが大きくはならない')
