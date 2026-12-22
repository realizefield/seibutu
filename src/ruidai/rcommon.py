# 類題ファイル共通の小道具（ruidai1.py, ruidai5〜10.py で使う）
def L(t): return ('', t)
def S(t): return ('sq', t)
def O(t): return ('opt', t)
def RAW(h): return ('raw', h)
def tb(head,rows):
    h=''.join(f'<th>{x}</th>' for x in head)
    r=''.join('<tr>'+''.join(f'<td>{c}</td>' for c in row)+'</tr>' for row in rows)
    return f'<div style="overflow-x:auto"><table class="tb"><thead><tr>{h}</tr></thead><tbody>{r}</tbody></table></div>'
def maker(R):
    def q(id,title,unit,kind,body,ans,kai,links): R.append(dict(id=id,title=title,unit=unit,kind=kind,body=body,ans=ans,kai=kai,links=links))
    return q

# 解説へのリンク。LK('K1-2#s3','8-6#s1') のように書くと、単元ページの見出しからリンク名を作る
import glob, os, re
_ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
def LK(*refs):
    out = []
    for ref in refs:
        unit, sec = ref.split('#')
        path = [p for p in glob.glob(os.path.join(_ROOT, unit + '_*.html')) if '-0_akasheet' not in p and '-0_nyushi' not in p][0]
        page = open(path, encoding='utf-8').read()
        m = re.search(r'<section[^>]*id="%s"[^>]*>.*?<h2[^>]*>(.*?)</h2>' % sec, page, re.S)
        title = re.sub(r'<rt>.*?</rt>', '', m.group(1))
        title = re.sub(r'^\s*\d+\s*', '', re.sub(r'<[^>]+>', '', title)).strip()
        out.append((os.path.basename(path) + '#' + sec, f'{unit} {title}'))
    return out
