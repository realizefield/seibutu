#!/usr/bin/env python3
"""テキスト（印刷用PDF）の「閲覧」「印刷」ボタンを、PDFのある全単元のページに入れる（何度動かしても同じ結果になる）。
使い方: python3 text/tools/ireru.py"""
import glob, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MARK = '<!-- 印刷用テキストのボタン -->'

def ireru_text(html, unit):
    """</body> の直前に読みこみの行を入れる。PDFのない単元はそのまま返す"""
    html = re.sub(re.escape(MARK) + r'\n<script[^\n]*\n', '', html)
    if not os.path.exists(os.path.join(ROOT, 'text', unit + '_text.pdf')): return html
    i = html.rindex('</body>')
    return html[:i] + MARK + '\n<script src="text/insatsu.js" data-unit="%s"></script>\n' % unit + html[i:]

if __name__ == '__main__':
    n = 0
    for f in sorted(glob.glob(os.path.join(ROOT, 'text', '*_text.pdf'))):
        unit = os.path.basename(f)[:-len('_text.pdf')]
        pages = [p for p in glob.glob(os.path.join(ROOT, unit + '_*.html')) if not re.search(r'akasheet-matome|nyushi-ruidai|sougou-mondai', p)]
        assert len(pages) == 1, (unit, pages)
        s = open(pages[0], encoding='utf-8', newline='').read(); t = ireru_text(s, unit)
        if t != s: open(pages[0], 'w', encoding='utf-8', newline='').write(t)
        n += 1
    print(n, '単元に入っています')
