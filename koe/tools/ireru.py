#!/usr/bin/env python3
"""四国めたんのポップ解説を、台本のある全単元のページに入れる（何度動かしても同じ結果になる）。
使い方: python3 koe/tools/ireru.py"""
import glob, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MARK = '<!-- 四国めたんのポップ解説 -->'
# 「詳しく知る」（動く回路図）のボタン data-kairo があるページだけに足す
KAIRO = '<link rel="stylesheet" href="koe/kairo/kairo.css">\n<script src="koe/kairo/kairo.js"></script>\n'

def tags(unit):
    return (MARK + '\n<link rel="stylesheet" href="koe/koe.css">\n<script src="koe/goku.js"></script>\n'
            '<script src="koe/data/%s.js"></script>\n<script src="koe/koe.js" data-unit="%s"></script>\n' % (unit, unit))

def ireru(html, unit):
    """</body> の直前に読みこみの行を入れる。台本のない単元はそのまま返す"""
    html = re.sub(re.escape(MARK) + r'\n(?:<(?:link|script)[^\n]*\n)+', '', html)
    if not os.path.exists(os.path.join(ROOT, 'koe', 'data', unit + '.js')): return html
    i = html.rindex('</body>')
    return html[:i] + tags(unit) + (KAIRO if ' data-kairo=' in html else '') + html[i:]

if __name__ == '__main__':
    n = 0
    for f in sorted(glob.glob(os.path.join(ROOT, 'koe', 'data', '*.js'))):
        unit = os.path.basename(f)[:-3]
        pages = [p for p in glob.glob(os.path.join(ROOT, unit + '_*.html')) if not re.search(r'akasheet-matome|nyushi-ruidai|sougou-mondai', p)]
        assert len(pages) == 1, (unit, pages)
        s = open(pages[0], encoding='utf-8', newline='').read(); t = ireru(s, unit)
        if t != s: open(pages[0], 'w', encoding='utf-8', newline='').write(t)
        n += 1
    print(n, '単元に入っています')
