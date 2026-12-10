import sys
OLD1='$$(".bl").forEach(b=>{b.textContent=b.dataset.a;b.setAttribute("aria-label","答えを見る");b.addEventListener("click",()=>{b.classList.toggle("open")})});'
OLD2='$$("[data-all]").forEach(btn=>btn.addEventListener("click",()=>{const bs=$$("#"+btn.dataset.all+" .bl");const show=bs.some(b=>!b.classList.contains("open"));bs.forEach(b=>b.classList.toggle("open",show));btn.textContent=show?"答えを隠す":"この節の答えをぜんぶ見る"}));'
NEW='''/* 穴埋め：はじめは答えが入っている。はがして（隠して）練習する */
const lbl=bs=>bs.some(b=>b.classList.contains("open"))?"この節の答えをはがす（隠す）":"この節の答えをもどす";
$$(".bl").forEach(b=>{b.textContent=b.dataset.a;b.classList.add("open");b.setAttribute("aria-label","タップで答えを隠す・出す");b.addEventListener("click",()=>{b.classList.toggle("open");const sec=b.closest("section");const btn=sec&&sec.querySelector("[data-all]");if(btn)btn.textContent=lbl([...sec.querySelectorAll(".bl")]);syncAll()})});
$$("[data-all]").forEach(btn=>{const bs=()=>$$("#"+btn.dataset.all+" .bl");btn.textContent=lbl(bs());btn.addEventListener("click",()=>{const hide=bs().some(b=>b.classList.contains("open"));bs().forEach(b=>b.classList.toggle("open",!hide));btn.textContent=lbl(bs());syncAll()})});
const allBox=document.createElement("div");allBox.className="tool";allBox.style.marginTop="16px";
allBox.innerHTML='<button class="btn fill" id="peelAll">ぜんぶの答えをはがす（隠す）</button><span class="note" style="align-self:center">まず答えを読んで覚え、次にはがして言えるか試そう。[　]をタップすると1つずつはがせます。</span>';
const firstSec=document.querySelector("main section");if(firstSec)firstSec.parentNode.insertBefore(allBox,firstSec);
const peel=document.getElementById("peelAll");
function syncAll(){if(!peel)return;const any=$$(".bl").some(b=>b.classList.contains("open"));peel.textContent=any?"ぜんぶの答えをはがす（隠す）":"ぜんぶの答えをもどす";$$("[data-all]").forEach(btn=>{btn.textContent=lbl($$("#"+btn.dataset.all+" .bl"))})}
if(peel)peel.addEventListener("click",()=>{const any=$$(".bl").some(b=>b.classList.contains("open"));$$(".bl").forEach(b=>b.classList.toggle("open",!any));syncAll()});'''
for p in sys.argv[1:]:
    s=open(p,encoding='utf-8').read()
    assert OLD1 in s and OLD2 in s,p
    s=s.replace(OLD1,NEW).replace(OLD2,'')
    open(p,'w',encoding='utf-8').write(s)
