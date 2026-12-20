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
