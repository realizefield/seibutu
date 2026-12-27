"""index.html の各単元の下に、テキストPDF・確認問題PDF・解答PDFのリンクを入れる（何回動かしてもよい）。"""
import re
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
p = ROOT / 'index.html'
s = p.read_text(encoding='utf-8')
s = re.sub(r'<p class="kk">.*?</p>', '', s)
n = 0
def add(m):
    global n
    i = m.group(2)
    if not (ROOT / 'kakunin' / f'{i}_mondai.pdf').exists():
        return m.group(0)
    n += 1
    t = f'確認問題 {i}'
    text = (f'<a href="text/{i}_text.pdf" target="_blank" rel="noopener" aria-label="テキスト {i} を閲覧（PDF）">📘 テキスト閲覧</a>'
            f'<a href="text/{i}_text.pdf" target="_blank" rel="noopener" data-insatsu="text/{i}_text.pdf" aria-label="テキスト {i} を印刷（A4のPDF）">🖨 テキスト印刷</a>'
            if (ROOT / 'text' / f'{i}_text.pdf').exists() else '')
    return (m.group(1) + f'<p class="kk">{text}<a href="kakunin/{i}_mondai.pdf" target="_blank" rel="noopener" aria-label="{t}（A4裏表のPDF）">📄 確認問題（A4裏表）</a>'
            f'<a class="ka" href="kakunin/{i}_kaitou.pdf" target="_blank" rel="noopener" aria-label="{t} の解答（PDF）">解答</a></p>')
s = re.sub(r'(<a class="u" href="(K?\d+-\d+)_(?!akasheet|nyushi|sougou)[^"]*\.html".*?</a>)', add, s)
if '.kk{' not in s:
    s = s.replace('</style>', '.kk{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 4px 4px}\n.kk a{display:inline-flex;align-items:center;min-height:40px;padding:4px 14px;border:1.5px solid var(--green);border-radius:20px;color:var(--green);background:var(--bg);text-decoration:none;font-size:15px;font-weight:700}\n.kk a.ka{border-color:light-dark(#d4142a,#ff8a96);color:light-dark(#d4142a,#ff8a96)}\n.kk a:hover,.kk a:focus-visible{background:var(--paper);outline:2px solid currentColor}\n@media print{.kk{display:none}}\n</style>', 1)
if 'id="kk-note"' not in s:
    s = s.replace('<main>\n', '<main>\n<p id="kk-note" class="note" style="border:2px solid var(--line);border-radius:14px;padding:10px 16px;margin:0"><b>📄 単元別 確認問題（PDF）</b>　プログラムで練習したら、紙で力だめし。各単元の下のボタンで開き、そのまま印刷できます。A4用紙・<b>両面印刷（長い辺でとじる）</b>・倍率100％がおすすめです。</p>\n', 1)
if 'id="tx-note"' not in s:
    s = s.replace('<p id="kk-note"', '<p id="tx-note" class="note" style="border:2px solid var(--line);border-radius:14px;padding:10px 16px;margin:0 0 10px"><b>📘 単元別 テキスト（PDF）</b>　解説・図・赤シートまとめを、紙で読めるようにしたものです。赤い字は、赤シートを重ねて覚えられます。A4用紙・カラー印刷がおすすめです。</p>\n<p id="kk-note"', 1)
if 'text/insatsu.js' not in s:
    s = s.replace('</body>', '<script src="text/insatsu.js"></script>\n</body>', 1)
p.write_text(s, encoding='utf-8')
print(n, '単元にリンクを入れました')
