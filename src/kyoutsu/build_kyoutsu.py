# 共通テスト対策編の「回」をつくる。使い方: python3 build_kyoutsu.py 1 （生物。kai1.py を読み、T1_kyoutsu-ruidai.html を書く）
#   生物基礎は python3 build_kyoutsu.py K1 （kaiK1.py を読む。題・ファイル名・時間・満点は kaiK1.py のはじめに書く）
import html, importlib, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..', '..')
sys.path.insert(0, HERE)
K = sys.argv[1]
M = importlib.import_module('kai' + K)
TITLE = getattr(M, 'TITLE', f'共通テスト対策 第{K}回（類題）')
OUT = getattr(M, 'OUT', f'T{K}_kyoutsu-ruidai.html')
HUB = getattr(M, 'HUB', 'T0_kyoutsu-taisaku.html')
MIN = getattr(M, 'MIN', 60)      # 時間（分）
FULL = getattr(M, 'FULL', 100)   # 満点
LEAD = getattr(M, 'LEAD', '5つの大問・25問・100点満点。はじめて見る実験でも、表や図をよく見れば手がかりがあります。1問ずつ、あわてずに進めよう。')
base = open(os.path.join(ROOT, 'src', 'base.html'), encoding='utf-8').read()
head = re.sub(r'<title>.*?</title>', f'<title>{TITLE}｜高校生物プログラム</title>', base.split('<body>', 1)[0])
MARU = '①②③④⑤⑥⑦⑧'
KANJI = '一二三四五六七'

qs, secs, no = [], [], 0
for i, d in enumerate(M.D, 1):
    h, toi, ten = '', 0, 0
    for kind, x in d['items']:
        if kind != 'q':
            h += f'<div class="bun">{x}</div>'
            continue
        no += 1; toi += 1; pt = x.get('pt', 4); ten += pt
        assert 1 <= x['a'] <= len(x['ch']), x['q']
        figonly = all(c in MARU for c in x['ch'])  # 図の番号をそのまま選ぶ問い
        ch = ''.join(f'<button type="button" role="radio" aria-checked="false" data-c="{k}"><b class="mn">{MARU[k-1]}</b>'
                     + (f'<span>図の{c}</span>' if figonly else f'<span>{c}</span>') + '</button>' for k, c in enumerate(x['ch'], 1))
        links = ''.join(f'<a class="go" href="{u}">{html.escape(n)} →</a>' for u, n in x['links'])
        steps = ''.join(f'<li>{s}</li>' for s in x['steps'])
        h += f'''<article class="mq" id="m{no}" data-n="{no}"><div class="mh"><h3>問{toi}</h3><span class="mno">解答番号 {no}</span><span class="tag">{x['power']}</span></div>
<div class="mt">{x['q']}</div>
<details class="hint"><summary>考え方のヒントを見る</summary><ol>{steps}</ol></details>
<div class="mc" role="radiogroup" aria-label="解答番号{no}の選択肢">{ch}</div>
<button type="button" class="btn ck" disabled>答え合わせ</button>
<div class="mk2" hidden><p class="res" role="status"></p><p class="kai"><b>解説</b>　{x['kai']}</p><ol class="st">{steps}</ol><div class="links"><span class="note">単元にもどって確かめる：</span>{links}</div></div></article>'''
        qs.append(dict(a=x['a'], t=pt, d=i, p=x['power'], l=x['links']))
    secs.append(f'<section id="d{i}"><p class="bunya">{d["bunya"]}</p><h2>第{i}問　{d["title"]}</h2><p class="note">{toi}問・{ten}点</p>{h}</section>')
assert sum(q['t'] for q in qs) == FULL, sum(q['t'] for q in qs)
tabs = ''.join(f'<a class="tab" href="#d{i}">第{i}問</a>' for i in range(1, len(M.D) + 1)) + '<a class="tab red" href="#kekka">結果</a>'

css = '''<style>
.nai{color:var(--red);text-decoration:underline;text-underline-offset:4px;margin:0 2px}
.bunya{display:inline-block;margin:0 0 6px;font-size:14px;font-weight:700;padding:2px 12px;border-radius:999px;background:var(--mark)}
.cap2{margin:10px 0 0;font-weight:700;font-size:15px}.opt{padding-left:1em}
.figs{overflow-x:auto}
@media(max-width:560px){.fig .cap::after{content:"（図は指で横に動かすと、右側も見られます）";display:block;font-weight:700}}
.mode{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:12px;margin:18px 0}
.mode button{text-align:left;font:inherit;color:var(--ink);background:var(--bg);border:2px solid var(--line);border-radius:14px;padding:14px 16px;cursor:pointer}
.mode button b{display:block;font:700 20px "Zen Maru Gothic",sans-serif;color:var(--green)}
.mode button[aria-pressed=true]{border-color:var(--green);background:var(--paper)}
.mq{border:2px solid var(--line);border-radius:16px;padding:14px 16px;margin:18px 0;scroll-margin-top:130px}
.mh{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center}.mh h3{margin:0;font-size:21px;color:var(--green)}
.mno,.tag{font-size:13px;padding:2px 10px;border-radius:999px;border:1px solid var(--line)}.mno{background:var(--paper);font-weight:700}
.mt{margin:8px 0;font-weight:700}.mt .fig{font-weight:400}
.mc{display:grid;gap:8px;margin:10px 0}
.mc button{display:flex;gap:10px;text-align:left;align-items:baseline;min-height:48px;padding:9px 14px;border-radius:12px;border:2px solid var(--line);background:var(--bg);color:var(--ink);font:16px/1.7 "BIZ UDPGothic",sans-serif;cursor:pointer}
.mc button:hover{border-color:var(--green)}.mc button:focus-visible,.mode button:focus-visible{outline:3px solid var(--green);outline-offset:2px}
.mc button[aria-checked=true]{border-color:var(--green);background:var(--paper);box-shadow:inset 6px 0 0 var(--green)}
.mc button.ok{border-color:var(--green);background:var(--green);color:var(--bg)}.mc button.ng{border-color:var(--red);box-shadow:inset 6px 0 0 var(--red)}
.mc button:disabled{cursor:default;opacity:1}
.btn:disabled{opacity:.45;cursor:default}
.hint{margin:8px 0}.hint summary{cursor:pointer;color:var(--green);font-weight:700;min-height:44px;display:flex;align-items:center}
.hint summary::before{content:"＋";margin-right:6px}.hint[open] summary::before{content:"−"}
.hint ol,.st{margin:4px 0 10px;padding-left:1.6em}
.mk2{background:var(--paper);border-radius:12px;padding:12px 14px;margin-top:12px}
.res{font:900 20px "Zen Maru Gothic",sans-serif;margin:0 0 4px}.res.o{color:var(--green)}.res.x{color:var(--red)}
.kai{margin:6px 0}.links{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.links .go,.back .go{white-space:normal;flex:0 1 auto;min-height:44px}
.bar{position:sticky;bottom:0;z-index:6;background:var(--bg);border-top:2px solid var(--line);padding:8px 0}
.bar .wrap{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center}.bar .tm{font:900 20px "Zen Maru Gothic",sans-serif;font-variant-numeric:tabular-nums}
.bar .btn{margin-left:auto}
body[data-mode=honban]:not(.done) .hint,body[data-mode=honban] .ck,.done .hint,.done .ck,.done .bar{display:none}
body:not([data-mode=honban]) .tm{display:none}
.big{font:900 44px/1.2 "Zen Maru Gothic",sans-serif;color:var(--green);margin:6px 0}
.back{list-style:none;padding:0;display:grid;gap:8px}.back li{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.meter{height:12px;border-radius:9px;background:var(--line);overflow:hidden;min-width:90px}.meter i{display:block;height:100%;background:var(--green)}
#warn{color:var(--red);font-weight:700}
@media print{nav.tabs,.bar,.mode,.hint,.ck,#kekka{display:none!important}.mq{break-inside:avoid}}
</style>'''

js = r'''<script>
{
const Q=__Q__,KEY="kyoutsu_v2___K__",LIM=__MIN__*60*1000;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],MARU="①②③④⑤⑥⑦⑧";
let S={mode:"renshu",ans:{},seen:{},start:0,done:false,used:0};
try{S=Object.assign(S,JSON.parse(localStorage.getItem(KEY)||"{}"))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const el=n=>$("#m"+n);
function paint(n){
  const q=Q[n-1],box=el(n),open=S.done||S.seen[n],a=S.ans[n];
  box.querySelectorAll(".mc button").forEach(b=>{const c=+b.dataset.c;b.setAttribute("aria-checked",c===a);b.disabled=!!open;b.classList.toggle("ok",!!open&&c===q.a);b.classList.toggle("ng",!!open&&c===a&&c!==q.a)});
  box.querySelector(".ck").disabled=!a||!!open;
  const k=box.querySelector(".mk2");k.hidden=!open;
  if(open){const r=k.querySelector(".res"),ok=a===q.a;r.className="res "+(ok?"o":"x");r.textContent=ok?`○ 正解！　＋${q.t}点`:(a?"× おしい。":"まだ答えていません。")+"正解は "+MARU[q.a-1]}
}
function bar(){const n=Object.keys(S.ans).length;$("#cnt").textContent=`答えた数 ${n}／${Q.length}`}
function tick(){
  if(S.mode!=="honban"||S.done||!S.start)return;
  const r=S.start+LIM-Date.now(),s=Math.max(0,Math.ceil(r/1000));
  $("#tm").textContent=r>0?`のこり ${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`:"__MIN__分たちました。採点しよう";
}
function rate(ns){return ns.filter(n=>S.ans[n]===Q[n-1].a).length}
const pts=ns=>ns.reduce((s,n)=>s+Q[n-1].t,0);
function kekka(){
  const box=$("#kbody");
  const all=Q.map((_,i)=>i+1),seen=all.filter(n=>S.done||S.seen[n]);
  if(!seen.length){box.innerHTML='<p>問題をとくと、ここに点数と、もどるとよい単元が出ます。</p>';return}
  const row=(name,ns)=>{const g=ns.filter(n=>seen.includes(n)),o=rate(g);return !g.length?"":`<tr><td>${name}</td><td>${o}／${g.length}問</td><td><div class="meter"><i style="width:${g.length?o/g.length*100:0}%"></i></div></td></tr>`};
  const by=(k,v)=>all.filter(n=>Q[n-1][k]===v);
  const ds=[...new Set(Q.map(q=>q.d))],ps=[...new Set(Q.map(q=>q.p))];
  const miss=seen.filter(n=>S.ans[n]!==Q[n-1].a);
  const m=new Map();miss.forEach(n=>Q[n-1].l.forEach(([u,t])=>{if(!m.has(u))m.set(u,{t,n:[]});m.get(u).n.push(n)}));
  const top=[...m].sort((a,b)=>b[1].n.length-a[1].n.length).slice(0,8);
  box.innerHTML=`<p class="big">${pts(seen.filter(n=>S.ans[n]===Q[n-1].a))}点<span style="font-size:20px"> ／ ${S.done?"__FULL__点":pts(seen)+"点（答え合わせした分）"}</span></p>`
  +(S.done&&S.mode==="honban"?`<p>かかった時間：約${Math.max(1,Math.round(S.used/60000))}分（本番は__MIN__分__MEMO__）</p>`:"")
  +`<div style="overflow-x:auto"><table class="tb"><thead><tr><th>大問</th><th>正解</th><th></th></tr></thead><tbody>${ds.map(d=>row("第"+d+"問",by("d",d))).join("")}</tbody></table>
  <table class="tb"><thead><tr><th>問われた力</th><th>正解</th><th></th></tr></thead><tbody>${ps.map(p=>row(p,by("p",p))).join("")}</tbody></table></div>`
  +(top.length?`<h3>ここにもどると、次は取れます</h3><ul class="back">${top.map(([u,v])=>`<li><a class="go" href="${u}">${v.t} →</a><span class="note">解答番号 ${v.n.map(n=>`<a href="#m${n}">${n}</a>`).join("・")}</span></li>`).join("")}</ul>`
  :"<p><b>ぜんぶ正解です。</b>自信をもって次へ進もう。</p>");
}
function draw(){document.body.dataset.mode=S.mode;document.body.classList.toggle("done",S.done);
  $$(".mode button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.m===S.mode));
  Q.forEach((_,i)=>paint(i+1));bar();tick();kekka()}
function reset(mode){S={mode,ans:{},seen:{},start:mode==="honban"?Date.now():0,done:false,used:0};$("#warn").textContent="";$$(".hint").forEach(d=>d.open=false);save();draw()}
function grade(force){
  const rest=Q.length-Object.keys(S.ans).length;
  if(rest&&!force){$("#warn").textContent=`まだ答えていない問題が${rest}問あります。`;$("#grade").textContent="このまま採点する";$("#grade").dataset.f="1";return}
  S.used=S.start?Date.now()-S.start:0;S.done=true;save();draw();$("#kekka").scrollIntoView();
}
$$(".mode button").forEach(b=>b.addEventListener("click",()=>{reset(b.dataset.m);$("#d1").scrollIntoView()}));
$$(".mq").forEach(box=>{const n=+box.dataset.n;
  box.querySelectorAll(".mc button").forEach(b=>b.addEventListener("click",()=>{S.ans[n]=+b.dataset.c;$("#warn").textContent="";$("#grade").textContent="採点する";delete $("#grade").dataset.f;save();paint(n);bar()}));
  box.querySelector(".ck").addEventListener("click",()=>{S.seen[n]=1;save();paint(n);kekka()});
});
$("#grade").addEventListener("click",e=>grade(!!e.currentTarget.dataset.f));
$("#again").addEventListener("click",()=>{reset(S.mode);scrollTo(0,0)});
setInterval(tick,1000);draw();
}
</script>'''.replace('__Q__', json.dumps(qs, ensure_ascii=False)).replace('__K__', K).replace('__MIN__', str(MIN)).replace('__FULL__', str(FULL)).replace('__MEMO__', '' if MIN == 60 else 'がめやす')

body = f'''<header class="top"><div class="wrap">
<div class="crumb"><a href="index.html" style="color:inherit">目次</a> ／ <a href="{HUB}" style="color:inherit">共通テスト対策</a></div>
<h1>{TITLE}</h1>
<p>{LEAD}</p>
</div></header>
<nav class="tabs" aria-label="大問"><div class="wrap">{tabs}</div></nav>
{css}
<main class="wrap">
<div class="mode" role="group" aria-label="練習のしかた">
<button type="button" data-m="renshu"><b>練習モード</b>1問ずつ答え合わせ。ヒントを見ながら、時間を気にせずとけます。まずはこちらから。</button>
<button type="button" data-m="honban"><b>本番モード</b>{MIN}分のタイマーつき。ヒントなしでとき、最後にまとめて採点します。</button>
</div>
<p class="note">答えはこの端末に残るので、途中でやめても続きからできます。モードをえらび直すと、はじめからになります。</p>
{''.join(secs)}
<section id="kekka"><h2>結果</h2><div id="kbody"></div><div class="tool"><button type="button" class="btn" id="again">はじめからやり直す</button><a class="go" style="min-height:44px" href="{HUB}">解き方のコツを見る →</a></div></section>
</main>
<div class="bar"><div class="wrap"><span class="tm" id="tm"></span><span id="cnt"></span><span id="warn" role="status"></span><button type="button" class="btn fill" id="grade">採点する</button></div></div>
<footer class="wrap">江原予備校 高校生物プログラム ／ {TITLE}　※共通テストの出題傾向をもとに本教材で作成したオリジナルの類題です。実験の数値は、練習のためにつくったものです。</footer>
{js}
</body>
</html>
'''
out = os.path.join(ROOT, OUT)
open(out, 'w', encoding='utf-8').write(head + '<body>\n' + body)
from collections import Counter
print(out, no, '問', Counter(q['a'] for q in qs), Counter(q['p'] for q in qs))
