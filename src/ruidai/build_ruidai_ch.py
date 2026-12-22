# 使い方: python3 build_ruidai_ch.py 出力.html 章番号（ruidai{章}.py を読む）
import json,re,html,sys
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import importlib
CH=sys.argv[2]
M=importlib.import_module('ruidai'+CH)
R=M.R
TITLE=getattr(M,'TITLE',f'{M.NAME} 入試問題（類題）')
base=open('/home/user/seibutu/src/base.html',encoding='utf-8').read()
head=re.sub(r'<title>.*?</title>',f'<title>{TITLE}｜高校生物プログラム</title>',base.split('<body>',1)[0])
def fmt(t):
    t=html.escape(t)
    t=re.sub(r'\^\(([^)]*)\)',r'<sup>\1</sup>',t)
    t=re.sub(r'_\(\(([^)]*)\)\)',r'<span class="ul">(\1)</span>',t)
    t=re.sub(r'_\(([^)]*)\)',r'<span class="ul">\1</span>',t)
    return t
units=M.UNITS
cards=[]
for a in R:
    pid='q'+a['id'];body=[]
    for cls,t in a['body']:
        body.append(t if cls=='raw' else f'<p class="{cls}">{t}</p>')
    kind=a['kind']
    ans=''.join(f'<li><b>{html.escape(l)}</b> <button class="bl" data-a="{html.escape(x)}"></button></li>' for l,x in a['ans'])
    links=''.join(f'<a class="go" href="{h}">{html.escape(t)} →</a>' for h,t in a['links'])
    cards.append(f'''<article class="pq" id="{pid}" data-unit="{a['unit']}" data-kind="{kind}">
<div class="pqh"><h2>{html.escape(a['title'])}</h2><span class="tag">{a['unit']}</span><span class="tag k">{kind}</span></div>
<div class="pbody">{''.join(body)}</div>
<div class="pans"><div class="pah"><b>解答</b><button class="btn sm" data-peel="{pid}">この問題の答えをはがす</button></div><ul class="al">{ans}</ul>
<p class="kai"><b>解説</b>　{html.escape(a['kai'])}</p>
<div class="links"><span class="note">わからないときは解説へ：</span>{links}</div></div>
</article>''')
body=f'''<header class="top"><div class="wrap">
<div class="crumb"><a href="index.html" style="color:inherit">目次</a> ／ {M.CRUMB}</div>
<h1>{TITLE}</h1>
<p>{M.LEAD}</p>
</div></header>
<nav class="tabs" aria-label="分野"><div class="wrap" id="chips"></div></nav>
<main class="wrap">
<style>
.tb{{width:100%;border-collapse:collapse;margin:10px 0;font-size:14px}}.tb th,.tb td{{border:1px solid var(--line);padding:6px 8px;text-align:left}}.tb thead th{{background:var(--paper)}}
.pq{{border:2px solid var(--line);border-radius:16px;padding:16px 18px;margin:18px 0;background:var(--bg)}}
.pqh{{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center}}.pqh h2{{font-size:clamp(19px,3.4vw,24px);margin:0;flex:1 1 260px}}
.tag{{font-size:13px;padding:2px 10px;border-radius:999px;background:var(--paper);border:1px solid var(--line)}}.tag.k{{color:var(--sub)}}
.src{{font-size:13px;color:var(--sub);width:100%}}
.pbody p{{margin:8px 0}}.pbody p.sq{{font-weight:700;margin-top:12px}}.pbody p.opt{{padding-left:1.2em;color:var(--ink)}}
.ul{{text-decoration:underline;font-size:.85em}}
.pf{{margin:10px 0;text-align:center}}.pf img{{max-width:100%;height:auto;background:#fff;border-radius:8px;padding:6px}}
.pans{{margin-top:14px;background:var(--paper);border-radius:12px;padding:12px 14px}}
.pah{{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between}}.btn.sm{{min-height:40px;font-size:14px;padding:6px 12px}}
.al{{margin:8px 0;padding-left:0;list-style:none}}.al li{{margin:6px 0;line-height:1.9}}
.al .bl{{min-width:3em;text-align:left;white-space:normal}}
.pq .go{{flex:0 1 auto;white-space:normal}}
.kai{{font-size:15px}}.links{{display:flex;flex-wrap:wrap;gap:8px;align-items:center}}
.chipb{{cursor:pointer;background:var(--bg)}}.chipb[aria-pressed=true]{{background:var(--green);border-color:var(--green);color:var(--bg)}}
.pq[hidden]{{display:none}}
.flow{{background:var(--paper);border:2px dashed var(--line);border-radius:12px;padding:10px 14px;margin:10px 0;line-height:2}}
.pf svg .key{{filter:drop-shadow(0 0 4px #ffd93d)}}
</style>
<div class="tool" style="margin-top:16px"><button class="btn fill" id="peelAll">ぜんぶの答えをはがす（隠す）</button><span class="note" style="align-self:center">答えの部分をタップすると、1つずつはがしたり、もどしたりできます。</span></div>
{''.join(cards)}
</main>
<footer class="wrap">江原予備校 高校生物プログラム ／ {TITLE}　※入試頻出テーマをもとに本教材で作成したオリジナルの類題です。</footer>
<script>
{{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const U={json.dumps(["すべて"]+units,ensure_ascii=False)};
$("#chips").innerHTML=U.map((u,i)=>`<button class="tab chipb" data-u="${{i}}" aria-pressed="${{i===0}}">${{u}}</button>`).join("");
$$(".chipb").forEach(b=>b.addEventListener("click",()=>{{$$(".chipb").forEach(x=>x.setAttribute("aria-pressed",x===b));const u=U[+b.dataset.u];$$(".pq").forEach(q=>q.hidden=!(u==="すべて"||q.dataset.unit===u))}}));
$$(".bl").forEach(b=>{{b.textContent=b.dataset.a;b.classList.add("open");b.addEventListener("click",()=>{{b.classList.toggle("open");sync()}})}});
const lbl=(bs,s)=>bs.some(b=>b.classList.contains("open"))?s+"答えをはがす":s+"答えをもどす";
function sync(){{$$("[data-peel]").forEach(btn=>btn.textContent=lbl($$("#"+btn.dataset.peel+" .bl"),"この問題の"));$("#peelAll").textContent=lbl($$(".bl"),"ぜんぶの")+($$(".bl").some(b=>b.classList.contains("open"))?"（隠す）":"")}}
$$("[data-peel]").forEach(btn=>btn.addEventListener("click",()=>{{const bs=$$("#"+btn.dataset.peel+" .bl");const hide=bs.some(b=>b.classList.contains("open"));bs.forEach(b=>b.classList.toggle("open",!hide));sync()}}));
$("#peelAll").addEventListener("click",()=>{{const hide=$$(".bl").some(b=>b.classList.contains("open"));$$(".bl").forEach(b=>b.classList.toggle("open",!hide));sync()}});
}}
</script>
</body>
</html>'''
open(sys.argv[1],'w',encoding='utf-8').write(head+'<body>\n'+body)
