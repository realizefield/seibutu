/* 四国めたんのポップ解説（音声：VOICEVOX 四国めたん）
   - 単元のはじめの「解説を聞く」：声に合わせて板書・図・語句カードがポップで出る。途中に3択の問い
   - 本文の点線の言葉をタップ：意味が小さなポップで出る
   台本データは data/単元番号.js の window.KAISETSU、語句の意味は goku.js の window.GOKU
   （どちらも koe/tools/build_koe.py が作る） */
(function(){
"use strict";
var ME=document.currentScript,UNIT=ME.getAttribute("data-unit"),S=window.KAISETSU||[],GOKU=window.GOKU||[],MAIN=document.querySelector("main");
if(!MAIN||!S.length)return;
var RATES=[[1,"ふつう"],[0.8,"ゆっくり"],[1.25,"はやい"]],RKEY="kogen_seibutu_koe_rate";
function el(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;}
function esc(t){return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;");}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}
var rate=0;try{rate=+localStorage.getItem(RKEY)||0;}catch(e){}
if(!RATES[rate])rate=0;
/* 単元名（ふりがなは取る） */
var NAME=(function(){var h=document.querySelector("header h1");if(!h)return document.title;h=h.cloneNode(true);[].forEach.call(h.querySelectorAll("rt,rp"),function(x){x.remove();});return h.textContent.trim();})();
/* 節の図：説明用のSVGを先に選び、なければイラスト。穴うめのボタンは文字に変える */
function figure(n){
  var sec=n&&document.getElementById("s"+n),list=sec?[].slice.call(sec.querySelectorAll(".fig")):[];
  var f=list.filter(function(x){return x.querySelector("svg");})[0]||list.filter(function(x){return x.querySelector("img");})[0];
  if(!f)return null;
  f=f.cloneNode(true);f.removeAttribute("id");
  [].forEach.call(f.querySelectorAll("button,input,select"),function(b){if(b.classList.contains("bl"))b.replaceWith(b.textContent);else b.remove();});
  [].forEach.call(f.querySelectorAll("img"),function(i){i.loading="eager";});
  return f;
}
function zoom(f){
  var z=el("div","kzoom");z.appendChild(f.cloneNode(true));z.appendChild(el("button","kbtn","✕ 閉じる"));
  z.onclick=function(){z.remove();};document.body.appendChild(z);z.querySelector("button").focus();
}

/* ---- 大きなポップ ---- */
var opened=false;
function open(){
  if(opened)return;opened=true;hideTip();
  var back=document.activeElement,ov=el("div","kov"),P=el("div","kpop");
  P.setAttribute("role","dialog");P.setAttribute("aria-modal","true");P.setAttribute("aria-label",NAME+"のポップ解説");
  P.innerHTML='<div class="khd"><div class="kava">めたん</div><div class="ktt">'+esc(NAME)+'</div><button class="kbtn g" data-x>✕ 閉じる</button></div>'+
    '<div class="kscroll"><div class="kboard"></div><div class="kfig"></div><div class="kterms"></div><div class="kqa" aria-live="polite"></div><div class="klast"></div></div>'+
    '<div class="kft"><div class="ksub"></div><div class="kline"><b></b></div><div class="kctl"><button class="kbtn" data-p>▶ 再生</button><button class="kbtn g" data-b>◀ 前</button><button class="kbtn g" data-n>次 ▶</button><button class="kbtn g" data-r></button><span class="kno"></span></div><div class="kcredit">音声：VOICEVOX 四国めたん</div></div>';
  ov.appendChild(P);document.body.appendChild(ov);
  var oldOver=document.body.style.overflow;document.body.style.overflow="hidden";
  function $(s){return P.querySelector(s);}
  var scr=$(".kscroll"),bd=$(".kboard"),fig=$(".kfig"),tm=$(".kterms"),qa=$(".kqa"),last=$(".klast"),sub=$(".ksub"),bar=$(".kline b"),pb=$("[data-p]");
  var au=new Audio(),cur=0,playing=false,waiting=false,ended=false,solved={},token=0,timer=0;
  au.preload="auto";
  function src(i){return "koe/audio/"+UNIT+"_"+i+".mp3?v="+S[i].v;}
  function setPlay(on){playing=on;P.classList.toggle("play",on);pb.textContent=on?"⏸ 一時停止":(ended&&cur===S.length-1?"↻ もう一度":"▶ 再生");}
  function subtitle(p){var t=S[cur].say,n=Math.round(t.length*p);sub.innerHTML=esc(t.slice(0,n))+'<span class="rest">'+esc(t.slice(n))+"</span>";bar.style.width=Math.round(p*100)+"%";}
  function stop(){token++;clearTimeout(timer);au.pause();if(window.speechSynthesis)speechSynthesis.cancel();}
  function terms(){var seen={},r=[];S.forEach(function(s){(s.t||[]).forEach(function(t){if(!seen[t[0]]){seen[t[0]]=1;r.push(t);}});});return r;}
  function draw(){
    tm.removeAttribute("data-c");
    var L=[],i,s=S[cur];
    /* 板書は4行たまったら消して、新しく書きはじめる */
    for(i=0;i<=cur;i++)if(S[i].b){if(L.length>=4)L=[];L.push([S[i].b,i]);}
    bd.innerHTML=L.map(function(x){return '<div class="kln'+(x[1]===cur?" now pop":"")+'">'+x[0]+"</div>";}).join("");
    /* 問いの場面では、図に答えが書いてあることがあるので出さない */
    var key=s.q||!s.s?"":String(s.s);
    if(fig.getAttribute("data-f")!==key){
      fig.innerHTML="";fig.setAttribute("data-f",key);
      var F=key&&figure(s.s);
      if(F){F.title="タップすると大きく見られます";F.onclick=function(){zoom(F);};fig.appendChild(F);}
    }
    tm.innerHTML=(s.t||[]).map(function(t){return '<div class="kcard"><b>'+t[0]+"</b>"+t[1]+"</div>";}).join("");
    qa.innerHTML="";last.innerHTML="";
    if(cur===S.length-1)finish();
    $(".kno").textContent=(cur+1)+" / "+S.length;
    $("[data-b]").disabled=cur===0;$("[data-n]").disabled=cur===S.length-1;
    scr.scrollTop=0;
  }
  function finish(){
    var r=terms(),h=r.length?'<div class="ktbl"><h3>📋 この単元の重要語句</h3><table><tbody>'+r.map(function(x){return "<tr><th>"+x[0]+"</th><td>"+x[1]+"</td></tr>";}).join("")+"</tbody></table></div>":"";
    last.innerHTML=h+'<div class="kend"><button class="kbtn" data-to="renshu">✏️ 練習問題をとく</button><button class="kbtn g" data-to="akasheet">🟥 赤シートで確かめる</button></div>';
    [].forEach.call(last.querySelectorAll("[data-to]"),function(b){
      var id=b.getAttribute("data-to");
      if(!document.getElementById(id)){b.remove();return;}
      b.onclick=function(){close();document.getElementById(id).scrollIntoView();};
    });
  }
  function ask(){
    var q=S[cur].q;waiting=true;setPlay(false);
    var b=el("div","kq",'<div class="kask">🤔 '+q.ask+'</div><div class="kopts"></div><div class="kmsg"></div>'),box=b.querySelector(".kopts"),msg=b.querySelector(".kmsg");
    shuffle(q.opts.map(function(x,i){return i;})).forEach(function(i){
      var o=el("button","",q.opts[i]);
      o.onclick=function(){
        if(!waiting)return;
        if(i===0){o.className="ok";msg.className="kmsg ok";msg.textContent="⭕ 正解です！";waiting=false;solved[cur]=1;var t=++token;timer=setTimeout(function(){if(t===token)go(cur+1,true);},1100);}
        else{o.className="ng";msg.className="kmsg";msg.innerHTML="💡 "+q.hint;}
      };
      box.appendChild(o);
    });
    qa.innerHTML="";qa.appendChild(b);
    b.scrollIntoView({block:"nearest"});
  }
  function done(){
    ended=true;subtitle(1);
    if(S[cur].q&&!solved[cur]){ask();return;}
    if(cur<S.length-1){var t=token;timer=setTimeout(function(){if(t===token)go(cur+1,true);},550);}
    else setPlay(false);
  }
  /* mp3 が読めないときは、ブラウザの読み上げで代わりに話す */
  function fallback(){
    var t=token,fin=function(){if(t===token)done();};
    if(!window.speechSynthesis){timer=setTimeout(fin,Math.max(2000,S[cur].say.length*160));return;}
    var x=new SpeechSynthesisUtterance(S[cur].say);x.lang="ja-JP";x.rate=RATES[rate][0];x.onend=fin;x.onerror=fin;window.__koeU=x;
    timer=setTimeout(function(){if(t===token){speechSynthesis.resume();speechSynthesis.speak(x);}},120);
  }
  function play(fresh){
    var t=++token;ended=false;setPlay(true);
    if(fresh){au.src=src(cur);subtitle(0);}
    au.playbackRate=RATES[rate][0];
    au.onended=function(){if(t===token)done();};
    au.onerror=function(){if(t===token)fallback();};
    var pr=au.play();
    if(pr&&pr.catch)pr.catch(function(e){if(t!==token)return;if(e&&e.name==="NotAllowedError"){token++;setPlay(false);}});
    if(fresh&&S[cur+1]){var n=new Audio();n.preload="auto";n.src=src(cur+1);}
  }
  function go(i,auto){
    if(i<0||i>=S.length)return;
    stop();cur=i;waiting=false;ended=false;draw();
    if(auto)play(true);
    else{au.src=src(cur);subtitle(1);setPlay(false);if(S[cur].q&&!solved[cur])ask();}
  }
  /* 小さい画面では、話の半ばで語句カードが見えるところまで送る（自分で動かした人には何もしない） */
  function toTerms(){
    if(scr.scrollTop>2||!tm.firstChild||tm.getAttribute("data-c")===String(cur))return;
    tm.setAttribute("data-c",cur);
    var d=tm.getBoundingClientRect().bottom-scr.getBoundingClientRect().bottom;
    if(d>4)scr.scrollBy({top:Math.min(d+8,tm.getBoundingClientRect().top-scr.getBoundingClientRect().top-8),behavior:"smooth"});
  }
  au.ontimeupdate=function(){if(playing&&au.duration){var r=au.currentTime/au.duration;subtitle(Math.min(1,r*1.06));if(r>0.5&&cur<S.length-1)toTerms();}};
  pb.onclick=function(){
    if(playing){stop();setPlay(false);return;}
    if(ended&&cur===S.length-1){solved={};go(0,true);return;}
    if(waiting){go(cur,true);return;}
    play(!(au.src&&au.currentTime>0&&!au.ended));
  };
  $("[data-b]").onclick=function(){go(cur-1,playing);};
  $("[data-n]").onclick=function(){go(cur+1,playing||waiting);};
  function rlabel(){$("[data-r]").textContent="速さ："+RATES[rate][1];}
  $("[data-r]").onclick=function(){rate=(rate+1)%RATES.length;try{localStorage.setItem(RKEY,rate);}catch(e){}au.playbackRate=RATES[rate][0];rlabel();};
  function key(e){
    if(e.key==="Escape"){var z=document.querySelector(".kzoom");if(z)z.remove();else close();}
    else if(e.key==="Tab"&&!document.querySelector(".kzoom")){var f=[].filter.call(P.querySelectorAll("button"),function(b){return !b.disabled;}),a=f[0],y=f[f.length-1];
      if(e.shiftKey&&document.activeElement===a){e.preventDefault();y.focus();}else if(!e.shiftKey&&document.activeElement===y){e.preventDefault();a.focus();}}
  }
  function close(){stop();au.removeAttribute("src");ov.remove();document.body.style.overflow=oldOver;document.removeEventListener("keydown",key);opened=false;if(back&&back.isConnected)back.focus({preventScroll:true});}
  $("[data-x]").onclick=close;ov.onclick=function(e){if(e.target===ov)close();};
  document.addEventListener("keydown",key);
  rlabel();pb.focus();go(0,true);
}

/* ---- 語句の小さなポップ（同じ言葉が何度も出るときは、この単元→同じ章→ほかの章の順に選ぶ） ---- */
var DIC=Object.create(null),CH=function(u){return u.split("-")[0];},near=function(u){return u===UNIT?3:CH(u)===CH(UNIT)?2:(u.charAt(0)==="K")===(UNIT.charAt(0)==="K")?1:0;};
GOKU.forEach(function(x){
  var w=x[0].replace(/<[^>]*>/g,"").replace(/（[^）]*）|\([^)]*\)/g,"").trim(),old=DIC[w];
  if(w.length<2||!old||near(x[2])>near(old[2])){if(w.length>1)DIC[w]=x;}
});
var WORDS=Object.keys(DIC).sort(function(a,b){return b.length-a.length;}),
  RE=WORDS.length?new RegExp(WORDS.map(function(w){return w.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");}).join("|"),"g"):null;
var tip=null;
function hideTip(){if(tip){tip.remove();tip=null;}}
function showTip(w){
  var x=DIC[w];hideTip();if(!x)return;
  tip=el("div","ktip",'<b>💬 '+x[0]+'</b><div class="km">'+x[1]+'</div><button aria-label="説明を閉じる">✕</button>');
  tip.setAttribute("role","status");tip.querySelector("button").onclick=hideTip;document.body.appendChild(tip);
}
/* 言葉の前後につながる字があるときは、別の長い言葉の一部なので印をつけない */
var KANJI=/[一-龠々]/,KANA=/[ァ-ヶー]/,ABC=/[A-Za-z0-9]/;
function joined(a,b){return !!a&&!!b&&[KANJI,KANA,ABC].some(function(r){return r.test(a)&&r.test(b);});}
function mark(sec,seen){
  if(!RE)return;
  [].forEach.call(sec.querySelectorAll("p,li,td,.point"),function(root){
    var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),n,list=[];
    while(n=w.nextNode())if(!n.parentNode.closest("button,a,rt,rp,svg,h1,h2,h3,.kterm,.bl,.rs,.fig,.lbl"))list.push(n);
    list.forEach(function(n){
      var t=n.nodeValue,i=0,m,f=null;RE.lastIndex=0;
      while(m=RE.exec(t)){
        var z=m.index+m[0].length;
        if(seen[m[0]]||joined(t.charAt(m.index-1),m[0].charAt(0))||joined(m[0].slice(-1),t.charAt(z)))continue;
        seen[m[0]]=1;f=f||document.createDocumentFragment();
        f.appendChild(document.createTextNode(t.slice(i,m.index)));
        var s=el("span","kterm");s.textContent=m[0];s.tabIndex=0;s.setAttribute("role","button");f.appendChild(s);i=z;
      }
      if(f){f.appendChild(document.createTextNode(t.slice(i)));n.parentNode.replaceChild(f,n);}
    });
  });
}
document.addEventListener("click",function(e){
  var t=e.target.closest?e.target:null;if(!t)return;
  var k=t.closest(".kterm");if(k){showTip(k.textContent);return;}
  if(tip&&!t.closest(".ktip"))hideTip();
});
document.addEventListener("keydown",function(e){
  if(e.key==="Escape")hideTip();
  if((e.key==="Enter"||e.key===" ")&&e.target.classList&&e.target.classList.contains("kterm")){e.preventDefault();showTip(e.target.textContent);}
});

/* ---- ページに入れる ---- */
var b=el("div","kbar",'<div class="kava">めたん</div><div class="kt">🔊 四国めたんのポップ解説<small>声に合わせて、黒板・図・大事な言葉がポップで出ます（'+S.length+'場面）。本文の点線の言葉をタップすると、意味が出ます。</small></div><button class="kbtn">▶ 解説を聞く</button><div class="kcredit">音声：VOICEVOX 四国めたん</div>');
b.querySelector("button").onclick=open;
MAIN.insertBefore(b,MAIN.firstChild);
[].forEach.call(MAIN.querySelectorAll("section[id]"),function(s){if(/^s\d+$/.test(s.id))mark(s,{});});
})();
