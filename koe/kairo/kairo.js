/* 「詳しく知る」：呼吸・光合成・免疫・遺伝の図が、四国めたんの声に合わせて動く解説（音声：VOICEVOX 四国めたん）
   - ページの <button data-kairo="kokyu" data-ch="章の番号"> で開く
   - せりふと図の合図は kokyu.js・kougousei.js・meneki.js・iden.js（koe/tools/kairo/ の台本から build_kairo.py が作る）
   - 図は下の FIG（免疫は zu-meneki.js、遺伝は zu-iden.js。開くときに読みこむ）。g(名前,…) で作った部品に、台本の合図（+ ! > ~ など）で動きをつける */
(function(){
"use strict";
var BASE=document.currentScript.src.replace(/[^\/]*$/,"");
var RATES=[[1,"ふつう"],[0.8,"ゆっくり"],[1.25,"はやい"]],RKEY="kogen_seibutu_koe_rate";
var TITLE={kokyu:"呼吸の回路図",kougousei:"光合成の回路図",meneki:"免疫のしくみ",iden:"遺伝のしくみ"},COUNT={kokyu:["ATP","NADH","FADH₂","CO₂"],kougousei:["O₂","ATP","NADPH","糖"],meneki:[],iden:[]};
var ZU={meneki:"zu-meneki.js",iden:"zu-iden.js"}; /* 図を別のファイルに分けたもの */
var NEXT={kokyu:["kougousei","🌱 "],kougousei:["kokyu","🔥 "],meneki:["iden","🧬 "],iden:["meneki","🛡️ "]};
var PLAY={}; /* 自分で動かす場面（台本の P）。PLAY[名前](道具) */
var STILL=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;

/* ---------- 部品の絵 ---------- */
function at(x,y,s,k){return '<g transform="translate('+x+' '+y+')'+(k?" scale("+k+")":"")+'">'+s+"</g>";}
function tx(x,y,s,size,col,anc){return '<text x="'+x+'" y="'+y+'" font-size="'+(size||13)+'" fill="'+(col||"#1e293b")+'" text-anchor="'+(anc||"middle")+'">'+s+"</text>";}
/* 部品：name は合図の名前、p はタップしたときの説明（INFO）の名前 */
function g(name,s,p){return '<g class="it" data-i="'+name+'"'+(p?' data-p="'+p+'"':"")+">"+s+"</g>";}
function fixed(p,s){return '<g data-p="'+p+'">'+s+"</g>";}
function balls(n,x,y,o){o=o||{};var r=o.r||7,d=r*2-1,s="",i,x0=x-(n-1)*d/2;
  for(i=0;i<n;i++)s+='<circle cx="'+(x0+i*d)+'" cy="'+y+'" r="'+r+'" fill="#3b4754" stroke="#fff" stroke-width="1.2"/><circle cx="'+(x0+i*d-r*.3)+'" cy="'+(y-r*.35)+'" r="'+r*.25+'" fill="#fff" opacity=".7"/>';
  function P(px){return '<circle cx="'+px+'" cy="'+y+'" r="'+r+'" fill="#ffd43b" stroke="#e8a200" stroke-width="1.2"/>'+tx(px,y+r*.55,"P",r*1.45,"#7a4b00");}
  if(o.p)s+=P(x0-d);if(o.pp)s+=P(x0+(n-1)*d+d);return s;}
function atp(x,y,n,dead){return at(x,y,'<rect x="-23" y="-12" width="46" height="24" rx="7" fill="'+(dead?"#e9ecef":"#ffd43b")+'" stroke="'+(dead?"#868e96":"#e67700")+'" stroke-width="2"/><rect x="23" y="-5" width="4" height="10" rx="1.5" fill="'+(dead?"#868e96":"#e67700")+'"/>'+tx(0,5,dead?"ADP":"ATP",14,dead?"#495057":"#b02a00")+(n?tx(31,5,"×"+n,14,"#1e293b","start"):""));}
function truck(x,y,label,n,empty){var c={"NADH":"#1c7ed6","FADH₂":"#0c8599","NADPH":"#7048e8"}[label]||"#adb5bd",w=label.length>4?52:44;
  return at(x,y,'<rect class="b" x="'+(-w/2-6)+'" y="-13" width="'+w+'" height="21" rx="4" fill="'+(empty?"#fff":c)+'" stroke="'+(empty?"#868e96":c)+'" stroke-width="2"/>'+tx(-6,3,label,12.5,empty?"#495057":"#fff")+
  '<path d="M'+(w/2-6)+' -8 h8 l6 7 v9 h-14z" fill="'+(empty?"#ced4da":"#ff922b")+'"/><circle cx="'+(-w/2+4)+'" cy="10" r="4.5" fill="#343a40"/><circle cx="'+(w/2-2)+'" cy="10" r="4.5" fill="#343a40"/>'+(n?tx(w/2+11,4,"×"+n,13,"#1e293b","start"):""));}
function cloud(x,y,t){return at(x,y,'<path class="b" d="M-21 9 a9 9 0 0 1 2-17 a13 13 0 0 1 24-3 a10 10 0 0 1 14 10 a6 6 0 0 1-2 10z" fill="#dee2e6" stroke="#868e96" stroke-width="1.6"/>'+tx(0,5,t||"CO₂",12.5,"#343a40"));}
function o2(x,y){return at(x,y,'<g class="b"><circle cx="-8" cy="0" r="12" fill="#ff8787" stroke="#e03131" stroke-width="1.6"/><circle cx="8" cy="0" r="12" fill="#ff8787" stroke="#e03131" stroke-width="1.6"/></g>'+tx(0,5,"O₂",13,"#7d0b0b"));}
function h2o(x,y){return at(x,y,'<path class="b" d="M0 -19 C10 -6 15 0 15 7 a15 12 0 0 1-30 0 C-15 0 -10 -6 0 -19z" fill="#74c0fc" stroke="#1c7ed6" stroke-width="1.6"/>'+tx(0,10,"H₂O",11.5,"#0b3d6e"));}
function hion(x,y){return at(x,y,'<circle r="9" fill="#ffa8c5" stroke="#e64980" stroke-width="1.4"/>'+tx(0,4,"H⁺",10,"#8a0f42"));}
function elec(x,y){return at(x,y,'<circle r="7.5" fill="#4dabf7" stroke="#1864ab" stroke-width="1.4"/>'+tx(0,3.5,"e⁻",9.5,"#fff"));}
function sun(x,y,k){var s="",i;for(i=0;i<8;i++)s+='<path d="M0 -20 v-8" stroke="#ffb300" stroke-width="4" stroke-linecap="round" transform="rotate('+i*45+')"/>';return at(x,y,s+'<circle r="16" fill="#ffe066" stroke="#ffb300" stroke-width="2"/>'+eyes(0,-1),k||1);}
function photon(x,y){return at(x,y,'<circle r="6" fill="#fff3bf" stroke="#ffb300" stroke-width="2.5"/>');}
function sugar(x,y,t){return at(x,y,'<path d="M-15 0 L-8 -12 H8 L15 0 L8 12 H-8z" fill="#ffc078" stroke="#e8590c" stroke-width="2"/>'+tx(0,5,"糖",13,"#7a2e00")+(t?tx(0,27,t,12):""));}
function eyes(x,y,sad){return '<circle cx="'+(x-5)+'" cy="'+y+'" r="1.8" fill="#1e293b"/><circle cx="'+(x+5)+'" cy="'+y+'" r="1.8" fill="#1e293b"/><path d="M'+(x-4)+" "+(y+(sad?8:4))+" q4 "+(sad?-4:4)+' 8 0" fill="none" stroke="#1e293b" stroke-width="1.6" stroke-linecap="round"/>';}
function box(x,y,w,h,col,s,k){return '<rect class="b" x="'+(x-w/2)+'" y="'+(y-h/2)+'" width="'+w+'" height="'+h+'" rx="10" fill="'+col+'" stroke="'+(k||"#fff")+'" stroke-width="2"/>'+s;}
/* 物質の札（名前と炭素の玉） */
function node(x,y,w,name,n,col,extra){return box(x,y,w,38,"#fff",tx(x,y-4,name,12.5,"#1e293b")+balls(n,x-(extra?10:0),y+10,{r:5.5})+(extra?tx(x+n*5.5+2,y+14,extra,12,"#c92a2a","start"):""),col);}
var AN=0;
function arrow(d,col,w,dash){var id="kra"+(++AN);return '<defs><marker id="'+id+'" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="'+(w>5?2.6:3.6)+'" markerHeight="'+(w>5?2.6:3.6)+'" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="'+col+'"/></marker></defs><path d="'+d+'" fill="none" stroke="'+col+'" stroke-width="'+(w||4)+'"'+(dash?' stroke-dasharray="'+dash+'"':"")+' marker-end="url(#'+id+')"/>';}
function pill(x,y,t,bg,col,size){size=size||13;var w=0,i;for(i=0;i<t.length;i++)w+=t.charCodeAt(i)<256?.62:1;w=w*size+18;return '<rect x="'+(x-w/2)+'" y="'+(y-size*.95)+'" width="'+w+'" height="'+size*1.9+'" rx="'+size*.95+'" fill="'+bg+'"/>'+tx(x,y+size*.36,t,size,col);}
function cross(x,y,r){return at(x,y,'<circle r="'+r+'" fill="#fff" stroke="#e03131" stroke-width="3"/><path d="M'+-r*.5+" "+-r*.5+" L"+r*.5+" "+r*.5+" M"+r*.5+" "+-r*.5+" L"+-r*.5+" "+r*.5+'" stroke="#e03131" stroke-width="4" stroke-linecap="round"/>');}
function arc(cx,cy,r,a,b){function p(t){t=t*Math.PI/180;return (cx+r*Math.cos(t)).toFixed(1)+" "+(cy+r*Math.sin(t)).toFixed(1);}return "M"+p(a)+" A"+r+" "+r+" 0 "+(b-a>180?1:0)+" 1 "+p(b);}
/* くるくる回るATP合成酵素（up＝頭が上） */
function synth(x,y,up){var s='<rect x="-19" y="-30" width="38" height="60" rx="13" fill="#b197fc" stroke="#7048e8" stroke-width="2"/><rect x="-5" y="'+(up?-52:30)+'" width="10" height="22" fill="#9775fa"/><g transform="translate(0 '+(up?-66:66)+')"><circle r="23" fill="#d0bfff" stroke="#7048e8" stroke-width="2"/><g class="rot" data-rot="down">';
  for(var i=0;i<3;i++)s+='<ellipse cx="0" cy="-12" rx="7" ry="9" fill="#9775fa" transform="rotate('+i*120+')"/>';
  return at(x,y,s+"</g></g>"+eyes(0,up?6:-10)+tx(0,up?46:106,"ATP合成酵素",11.5,"#3b1f8f"));}
function crowd(list){return list.map(function(p){return hion(p[0],p[1]);}).join("");}

/* ---------- 図 ---------- */
/* svg：絵　move：1回だけの動き {絵, 道, ミリ秒}　flow：くり返しの動き {絵, 道, 個数, 1周ミリ秒} */
var FIG={};
FIG.k1=function(){return {h:330,svg:
  '<rect x="4" y="4" width="392" height="322" rx="26" fill="#fff9e6" stroke="#ffd8a8" stroke-width="3"/>'+tx(18,318,"細胞質基質",13,"#a0622d","start")+
  fixed("mito",'<rect x="146" y="58" width="246" height="262" rx="60" fill="#ffe3cf" stroke="#f08c4a" stroke-width="4"/><path d="M206 76 H330 Q376 76 376 124 V262 Q376 304 332 304 H290 V268 Q290 260 282 260 Q274 260 274 268 V304 H206 Q162 304 162 262 V214 H188 Q196 214 196 206 Q196 198 188 198 H162 V124 Q162 76 206 76z" fill="#fff4ec" stroke="#f08c4a" stroke-width="4"/>'+tx(270,50,"ミトコンドリア",13,"#b04a10"))+
  g("glc",balls(6,62,32)+tx(62,57,"グルコース",13),"glc")+g("bat",atp(132,32),"atp")+
  g("st1",arrow("M62 64 V86","#adb5bd",4)+box(75,114,118,46,"#2b9e67",tx(75,110,"① 解糖系",15,"#fff")+tx(75,128,"細胞質基質",11.5,"#fff")),"st1")+
  g("st2",arrow("M136 122 C166 128 180 150 200 172","#adb5bd",4)+'<circle class="b" cx="236" cy="196" r="36" fill="#fff" stroke="#f08c00" stroke-width="7" stroke-dasharray="15 6"/>'+tx(236,193,"② クエン",13,"#a34700")+tx(236,209,"酸回路",13,"#a34700"),"st2")+
  g("st3",box(312,102,122,46,"#1c7ed6",tx(312,98,"③ 電子伝達系",14.5,"#fff")+tx(312,116,"内膜",11.5,"#fff")),"st3")+
  g("tr1",truck(84,166,"NADH"),"nadh")+g("tr2",truck(322,206,"NADH")+truck(322,240,"FADH₂"),"nadh")+
  g("big",at(298,152,atp(-14,0)+tx(22,6,"どっと！",13,"#c92a2a","start"),1),"atp")+
  g("co2",arrow("M212 226 C190 250 170 262 132 262","#868e96",3)+cloud(102,264),"co2")+g("o2",arrow("M360 32 L340 74","#e03131",3)+o2(362,22),"o2"),
  move:{pack:[atp(0,0),"M62 32 H132",700],go1:[balls(6,0,0),"M62 40 V112",800],go2:[balls(3,0,0),"M136 122 C166 128 180 150 200 172",800],car1:[truck(0,0,"NADH"),"M84 166 C140 160 200 110 260 104",1500],car2:[truck(0,0,"NADH"),"M322 206 L312 118",1300]},flow:{}};};
FIG.k2=function(){
  function side(x,o){return balls(3,x,186,o)+tx(x,210,"グリセルアルデヒドリン酸",11.5);}
  return {h:372,svg:
  g("glc",balls(6,200,28,{r:9})+tx(200,54,"グルコース（炭素6個）",13),"glc")+
  g("fbp",arrow("M200 60 V84","#adb5bd",4)+balls(6,200,102,{r:9,p:1,pp:1})+tx(200,127,"両はしにリン酸がついた形",12.5),"fbp")+
  g("use",atp(64,60,2)+arrow("M112 70 C132 78 136 84 138 92","#e67700",3)+tx(64,88,"先に使う",12.5,"#c92a2a"),"use")+
  g("gap",arrow("M186 134 L128 168","#adb5bd",4)+arrow("M214 134 L272 168","#adb5bd",4)+side(108,{r:9,p:1})+side(292,{r:9,pp:1}),"gap")+
  g("pyr",arrow("M108 218 V300","#2b9e67",5)+arrow("M292 218 V300","#2b9e67",5)+balls(3,108,320,{r:9})+balls(3,292,320,{r:9})+tx(108,346,"ピルビン酸",13)+tx(292,346,"ピルビン酸",13),"pyr")+
  g("nad",truck(48,238,"NADH")+truck(352,238,"NADH"),"nadh")+g("make",atp(42,276,2)+atp(334,276,2),"atp")+
  g("net",pill(200,250,"もうけ 2ATP","#ffd43b","#8a2b00",15),"net")+g("noo",pill(200,286,"酸素はいらない","#fff0f0","#c92a2a",12.5),"noo"),
  move:{pay:[atp(0,0),"M64 60 L150 98",800,2],split:[balls(3,0,0,{r:9,p:1}),"M200 104 L108 186",700],load:[elec(0,0),"M108 200 L52 236",700,2],earn:[atp(0,0),"M108 250 L48 276",700,2]},flow:{}};};
FIG.k3=function(){var cx=200,cy=236,r=92,O="#f08c00";return {h:392,svg:
  '<circle cx="200" cy="236" r="92" fill="#fffaf0" stroke="#ffd8a8" stroke-width="9"/>'+[-88,2,62,120,182].map(function(a){return arrow(arc(cx,cy,r,a-9,a+4),O,6);}).join("")+
  fixed("st2",tx(200,234,"クエン酸",16,"#a34700")+tx(200,254,"回路",16,"#a34700"))+
  '<g class="fly" pointer-events="none"></g>'+g("two",pill(322,112,"グルコース1個で2周","#ffe8cc","#a34700",12),"two")+
  g("pyr",node(58,46,98,"ピルビン酸",3,"#2b9e67"),"pyr")+
  g("ace",arrow("M110 46 H176","#adb5bd",4)+node(232,46,108,"アセチルCoA",2,"#1c7ed6")+arrow("M232 68 C232 100 220 120 206 136","#1c7ed6",4),"ace")+
  g("co2a",arrow("M140 50 V72","#868e96",3)+cloud(142,88),"co2")+g("nada",arrow("M140 42 V30","#1c7ed6",3)+truck(142,16,"NADH"),"nadh")+
  g("oaa",node(114,184,108,"オキサロ酢酸",4,O),"oaa")+g("cit",node(284,184,100,"クエン酸",6,O),"cit")+
  g("kg",node(290,286,116,"α-ケトグルタル酸",5,O),"kg")+g("suc",node(200,336,96,"コハク酸",4,O),"suc")+g("mal",node(110,286,100,"リンゴ酸など",4,O),"mal")+
  g("co2b",arrow("M294 232 C314 230 326 226 336 222","#868e96",3)+cloud(362,218),"co2")+g("nadb",truck(360,250,"NADH"),"nadh")+
  g("co2c",arrow("M262 312 C284 326 300 332 312 332","#868e96",3)+cloud(338,332),"co2")+g("nadc",truck(364,366,"NADH"),"nadh")+g("atp",arrow("M254 318 L262 356","#e67700",3)+atp(272,372),"atp")+
  g("fad",arrow("M140 312 C120 328 104 334 92 338","#0c8599",3)+truck(58,342,"FADH₂"),"fadh2")+g("nadd",arrow("M106 236 H74","#1c7ed6",3)+truck(38,236,"NADH"),"nadh"),
  move:{offa:[cloud(0,0),"M58 50 L142 88",800],join:[balls(2,0,0),"M232 60 C232 100 220 120 200 144 L284 184",1300],t1:[balls(6,0,0),arc(cx,cy,r,-34,33),1200],offb:[balls(1,0,0),"M292 236 L362 218",700],t2:[balls(5,0,0),arc(cx,cy,r,33,90),1200],offc:[balls(1,0,0),"M252 312 L338 332",700],t3:[balls(4,0,0),arc(cx,cy,r,90,147),1100],t4:[balls(4,0,0),arc(cx,cy,r,147,214),1100]},
  flow:{ring:[balls(2,0,0),arc(cx,cy,r,-90,269),3,6000]}};};
FIG.k4=function(){var P="M62 150 C90 166 116 142 152 150 S212 166 240 150",C=[];
  [[22,34],[48,58],[82,36],[108,62],[136,38],[166,62],[196,36],[224,60],[256,40],[282,64],[310,38],[376,44],[20,72],[196,78],[312,72]].forEach(function(p){C.push(p);});
  function pump(x,c){return '<rect x="'+(x-22)+'" y="106" width="44" height="78" rx="18" fill="'+c+'" stroke="#1b7f50" stroke-width="2"/>'+eyes(x,124);}
  return {h:372,svg:
  '<rect width="400" height="118" fill="#ffe3ec"/><rect y="118" width="400" height="54" fill="#ffc9a0"/><rect y="172" width="400" height="200" fill="#fff8f0"/>'+
  tx(10,18,"膜間（外膜と内膜のあいだ）",12.5,"#a61e4d","start")+tx(296,164,"内膜",12.5,"#8a3d00")+tx(10,362,"マトリックス",12.5,"#8a5a2b","start")+
  g("pump",pump(62,"#69db9b")+pump(152,"#69db9b")+pump(240,"#69db9b")+'<rect x="94" y="150" width="32" height="34" rx="12" fill="#66d9e8" stroke="#0c8599" stroke-width="2"/><path d="'+P+'" fill="none" stroke="#1864ab" stroke-width="2.5" stroke-dasharray="4 4"/>',"pump")+
  g("syn",synth(350,146),"syn")+g("crowd",crowd(C),"crowd")+
  g("nadh",arrow("M56 212 V190","#1c7ed6",3)+truck(48,228,"NADH"),"nadh")+g("fadh2",arrow("M112 250 V190","#0c8599",3)+truck(112,266,"FADH₂"),"fadh2")+
  g("o2",arrow("M232 212 L236 190","#e03131",3)+o2(216,226),"o2")+g("h2o",arrow("M226 242 V262","#1c7ed6",3)+h2o(226,286),"h2o")+
  g("adp",atp(286,250,0,1)+tx(286,276,"＋リン酸",11.5),"adp")+g("atpn",atp(336,326)+tx(336,356,"最大34ATP",14,"#c92a2a"),"atp")+
  g("noo2",cross(216,226,15)+tx(216,256,"O₂なし",13,"#c92a2a"),"noo2")+
  g("jam",[62,82,102,122,142,162,182,202,222,240].map(function(x,i){return elec(x,150+(i%2?5:-4));}).join("")+pill(150,92,"電子がつまった！","#fff","#c92a2a",13),"jam")+
  g("stop",cross(350,212,17),"stop")+g("full",pill(92,294,"トラックが空になれない","#fff0f0","#c92a2a",12)+truck(58,324,"NADH")+truck(126,324,"NADH"),"full"),
  move:{come:[truck(0,0,"NADH"),"M-40 228 H48",900],come2:[truck(0,0,"FADH₂"),"M20 330 L112 266",900],up:[hion(0,0),"M62 210 V60",1000,3]},
  flow:{e:[elec(0,0),P,4,3200],h:[hion(0,0),["M62 206 V58","M152 206 V58","M240 206 V58"],2,2000],down:[hion(0,0),"M350 50 V212",3,1800],atp:[atp(0,0),"M350 214 L340 314",1,1500],o:[elec(0,0),"M240 156 L220 222",1,1100]}};};
FIG.k5=function(){function row(i,y,col,t,a,b,n){return g("r"+i,'<rect x="10" y="'+y+'" width="380" height="58" rx="14" fill="#fff" stroke="'+col+'" stroke-width="3"/>'+tx(22,y+21,t,14.5,col,"start")+a+tx(378,y+38,n,24,"#c92a2a","end"),"st"+i);}
  return {h:330,svg:tx(376,20,"ATP",14,"#c92a2a","end")+
  row(1,28,"#2b9e67","① 解糖系",truck(52,72,"NADH",2),"","2")+
  row(2,94,"#d9730d","② クエン酸回路（入り口もふくむ）",truck(52,138,"NADH",8)+truck(156,138,"FADH₂",2),"","2")+
  row(3,160,"#1c7ed6","③ 電子伝達系",tx(22,206,"NADH 10×3＝30　FADH₂ 2×2＝4",13.5,"#1e293b","start"),"","34")+
  g("sum",'<rect x="60" y="228" width="280" height="42" rx="21" fill="#ffe066" stroke="#f08c00" stroke-width="2"/>'+tx(200,256,"2 ＋ 2 ＋ 34 ＝ 38 ATP",19,"#8a2b00"),"sum")+
  g("eq",tx(200,294,"C₆H₁₂O₆ ＋ 6O₂ ＋ 6H₂O",14.5)+tx(200,316,"→ 6CO₂ ＋ 12H₂O ＋ エネルギー",14.5),"eqk"),move:{},flow:{}};};
FIG.p1=function(){function disc(y){return '<rect x="74" y="'+y+'" width="96" height="17" rx="8.5" fill="#40c057" stroke="#2b8a3e" stroke-width="2"/>';}
  return {h:352,svg:
  fixed("chl",'<rect x="16" y="66" width="368" height="190" rx="88" fill="#e6f9e9" stroke="#37b24d" stroke-width="5"/>'+tx(200,60,"葉緑体",14,"#2b8a3e"))+
  g("sun",sun(40,36),"sun")+
  g("thy",disc(122)+disc(141)+disc(160)+disc(179)+tx(122,112,"チラコイド",14,"#2b8a3e"),"thy")+
  g("cal",'<circle class="b" cx="288" cy="160" r="38" fill="#fff" stroke="#7048e8" stroke-width="7" stroke-dasharray="15 6"/>'+tx(288,157,"カルビン・",11.5,"#4b2bb0")+tx(288,172,"ベンソン回路",10.5,"#4b2bb0")+tx(272,111,"ストロマ",14,"#2b8a3e"),"cal")+
  g("go",arrow("M176 130 H242","#e67700",4)+at(206,92,atp(0,-6)+truck(3,18,"NADPH"),.82),"nadph")+g("back",arrow("M242 194 H176","#868e96",4)+at(209,216,atp(0,0,0,1)+tx(0,27,"NADP⁺",12.5,"#495057"),.85),"nadp")+
  g("h2o",arrow("M86 280 L104 204","#1c7ed6",3)+h2o(82,296),"h2o")+g("o2",arrow("M136 204 L150 270","#e03131",3)+o2(154,290),"o2out")+
  g("co2",arrow("M340 42 L322 122","#868e96",3)+cloud(338,28),"co2in")+g("sugar",arrow("M300 206 L312 270","#e8590c",3)+sugar(318,290),"sugar")+
  g("eq",'<rect x="14" y="318" width="372" height="28" rx="16" fill="#fff3bf"/>'+tx(200,337,"6CO₂＋12H₂O＋光 → C₆H₁₂O₆＋6O₂＋6H₂O",14),"eqp"),
  move:{},flow:{light:[photon(0,0),"M58 56 L90 98",3,1500],send:[atp(0,0),"M176 130 H242",1,1500],ret:[atp(0,0,0,1),"M242 194 H176",1,1500]}};};
FIG.p2=function(){var C=[[30,250],[54,276],[96,256],[118,282],[148,262],[176,284],[204,258],[234,280],[262,256],[288,280],[312,254],[200,300],[262,300],[330,284],[376,262]];
  return {h:350,svg:
  '<rect width="400" height="128" fill="#f1fbf2"/><rect y="128" width="400" height="58" fill="#8ce99a"/><rect y="186" width="400" height="164" fill="#d8f5dc"/>'+
  tx(10,342,"チラコイドの内側",12.5,"#2b6e3b","start")+tx(300,118,"ストロマ",12.5,"#2b6e3b")+tx(292,178,"膜",12.5,"#1f6b30")+
  g("sun",sun(28,34,.85),"sun")+
  g("ps2",'<rect x="44" y="118" width="58" height="80" rx="20" fill="#2f9e44" stroke="#1b5e2a" stroke-width="2"/>'+tx(73,146,"光化学系",11.5,"#fff")+tx(73,166,"Ⅱ",17,"#fff")+eyes(73,178),"ps2")+
  g("cyt",'<rect x="136" y="124" width="42" height="68" rx="16" fill="#ffc078" stroke="#d9730d" stroke-width="2"/>'+eyes(157,140)+tx(157,208,"電子のリレー",11.5,"#6b2f00"),"cyt")+
  g("ps1",'<rect x="210" y="118" width="58" height="80" rx="20" fill="#2f9e44" stroke="#1b5e2a" stroke-width="2"/>'+tx(239,146,"光化学系",11.5,"#fff")+tx(239,166,"Ⅰ",17,"#fff")+eyes(239,178),"ps1")+
  g("syn",synth(352,156,1),"syn")+
  g("h2o",h2o(72,232),"h2o")+g("o2",arrow("M54 236 H40","#e03131",3)+o2(22,214),"o2out")+g("crowd",crowd(C),"crowd2")+
  g("nadp",truck(196,28,"NADP⁺",0,1),"nadp")+g("nadph",arrow("M224 28 H240","#7048e8",3)+truck(276,28,"NADPH"),"nadph")+
  g("atpn",atp(348,26),"atp"),
  move:{jump:[elec(0,0),"M73 150 C74 110 84 84 104 74",900,2],oo:[o2(0,0),"M72 232 L22 214",900],last:[elec(0,0),"M239 130 C236 90 210 60 198 36",900,2]},
  flow:{l2:[photon(0,0),"M46 52 L70 120",2,1100],l1:[photon(0,0),"M52 42 L230 118",3,1500],w:[elec(0,0),"M72 222 V176",1,1100],e1:[elec(0,0),"M84 140 C100 112 126 128 156 140 S200 160 224 156",3,2400],h:[hion(0,0),"M157 84 V246",2,1900],e2:[elec(0,0),"M240 128 C238 96 220 60 206 38",1,1300],down:[hion(0,0),"M352 262 V92",3,1800],atp:[atp(0,0),"M352 88 L348 30",1,1500]}};};
FIG.p3=function(){var cx=196,cy=206,r=94,V="#7048e8";return {h:384,svg:
  '<circle cx="196" cy="206" r="94" fill="#faf7ff" stroke="#d0bfff" stroke-width="9"/>'+[-90,28,152].map(function(a){return arrow(arc(cx,cy,r,a-9,a+4),V,6);}).join("")+
  fixed("cal",tx(196,204,"カルビン・",15,"#4b2bb0")+tx(196,224,"ベンソン回路",15,"#4b2bb0"))+
  '<g class="fly" pointer-events="none"></g>'+g("co2",cloud(196,24,"CO₂")+tx(224,30,"×6",14,"#1e293b","start")+arrow("M196 42 V64","#868e96",3),"co2in")+
  g("rbc",'<rect x="154" y="70" width="84" height="38" rx="17" fill="#ffa94d" stroke="#d9730d" stroke-width="2"/>'+tx(196,86,"ルビスコ",13,"#5c2600")+eyes(196,94),"rbc")+
  g("rubp",node(84,150,150,"リブロースビスリン酸",5,V,"×6"),"rubp")+g("pga",node(316,150,148,"ホスホグリセリン酸",3,V,"×12"),"pga")+g("gap",node(196,308,170,"グリセルアルデヒドリン酸",3,V,"×12"),"gap")+
  g("use1",at(338,210,atp(-20,0,12))+truck(326,244,"NADPH",12)+arrow("M294 226 H278","#e67700",3),"use1")+
  g("sugar",arrow("M282 318 C300 326 310 332 318 340","#e8590c",4)+sugar(340,350)+tx(364,355,"2個分",12,"#1e293b","start"),"sugar")+
  g("use2",atp(38,244,6)+arrow("M88 244 H106","#e67700",3)+tx(52,274,"10個 → 6個",12.5,"#c92a2a"),"use2"),
  move:{"in":[cloud(0,0),"M196 24 V88",800],c1:[balls(6,0,0),arc(cx,cy,r,-90,-37),1200],pay1:[atp(0,0),"M326 210 L284 230",900,2],c2:[balls(3,0,0),arc(cx,cy,r,-37,88),1500],out:[balls(3,0,0),"M250 312 L340 350",900,2],pay2:[atp(0,0),"M38 244 L104 236",900],c3:[balls(5,0,0),arc(cx,cy,r,92,215),1500]},
  flow:{ring:[balls(3,0,0),arc(cx,cy,r,-90,269),3,6000]}};};
FIG.px=function(){var L="M112 92 C150 46 250 46 288 92",R="M288 168 C250 214 150 214 112 168";
  function bar(n,x,col,t){return '<g data-i="b'+n+'"><rect x="'+x+'" y="236" width="70" height="92" rx="6" fill="#fff" stroke="#ced4da" stroke-width="2"/><rect class="lv" data-lv="'+n+'" x="'+(x+4)+'" y="238" width="62" height="90" fill="'+col+'" style="transform:scaleY(.5)"/>'+tx(x+35,344,t+"の量",13)+"</g>";}
  return {h:352,svg:'<rect width="400" height="352" fill="#f4fbf5"/>'+
  g("run",arrow(L,"#7048e8",6)+arrow(R,"#7048e8",6)+cloud(200,28)+tx(200,82,"CO₂がくっつく",13)+at(200,206,atp(-34,0)+truck(34,0,"NADPH"),.9)+tx(200,172,"ATP・NADPHでもどる",12.5))+
  '<g class="fly" pointer-events="none"></g>'+node(74,130,132,"RuBP（炭素5個）",5,"#1c7ed6")+node(326,130,132,"PGA（炭素3個）",3,"#e8590c")+bar("rubp",70,"#74c0fc","RuBP")+bar("pga",260,"#ffa94d","PGA")+
  g("dark",'<rect x="330" y="8" width="64" height="26" rx="13" fill="#343a40"/>'+tx(362,26,"光なし",13,"#ffe066"))+g("noco2",cross(200,28,17)+tx(236,33,"CO₂なし",13,"#c92a2a","start"))+
  g("cut1",cross(152,60,14))+g("cut2",cross(244,199,14)),
  move:{},flow:{loop:[balls(3,0,0),L+" L326 130 L288 168 C250 214 150 214 112 168",4,5200],half1:[balls(3,0,0),L,2,2600],half2:[balls(3,0,0),R,2,2600],light:[photon(0,0),"M392 20 L240 196",3,1700]}};};

/* ---------- タップで出る説明 ---------- */
var INFO={
glc:["グルコース","炭素が6個つながった糖。ごはんやパンのでんぷんが、消化されてできる。"],atp:["ATP","細胞が使う、エネルギーの電池。使うとADPとリン酸に分かれる。"],mito:["ミトコンドリア","膜が2枚ある。内膜はひだになっていて、電子伝達系をたくさん並べられる。"],
st1:["① 解糖系","細胞質基質で、グルコースをピルビン酸2個に分ける。差し引き2ATP。"],st2:["② クエン酸回路","マトリックスで回る反応。炭素はCO₂になって出ていき、電子はトラックにのる。"],st3:["③ 電子伝達系","内膜で、トラックの電子を使ってATPをつくる。最大34ATP。"],
nadh:["NADH","水素と電子をのせたトラック。電子伝達系で荷物をおろすと、空のNAD⁺にもどる。"],fadh2:["FADH₂","NADHとは別の型のトラック。リレーのとちゅうから電子をわたすので、できるATPは少なめ。"],co2:["CO₂（二酸化炭素）","はずれた炭素が、酸素と結びついた形。吐く息にふくまれる。"],o2:["O₂（酸素）","電子の最後の受けとり役。電子とH⁺を受けとって水になる。"],h2o:["H₂O（水）","水素と酸素からできている物質。"],
fbp:["リン酸が2つついた糖","フルクトースビスリン酸という。ATPからリン酸をもらい、割れやすくなった形。名前より「準備ができた形」と覚えよう。"],use:["先に使う2ATP","商売の元手と同じ。先に2つ出して、あとで4つかせぐ。"],gap:["炭素3個の物質","グリセルアルデヒドリン酸（GAP）。左右に1個ずつできる。"],pyr:["ピルビン酸","炭素3個。酸素があれば、ミトコンドリアへ進む。"],net:["差し引き2ATP","できた4 − 使った2 ＝ 2。"],noo:["酸素はいらない","酸素がないときは、この続きが発酵になる。"],
ace:["アセチルCoA","炭素2個の部品に、運び役のCoAがついたもの。脂肪も、これになって回路に入る。"],oaa:["オキサロ酢酸","炭素4個。アセチルCoAの受け皿。一周すると、またできる。"],cit:["クエン酸","炭素6個。レモンのすっぱさのもとでもある。"],kg:["α-ケトグルタル酸","炭素5個。1個ぶんがCO₂になって出ていったあとの形。"],suc:["コハク酸","炭素4個。CO₂が2個出たあとの形。"],mal:["リンゴ酸など","炭素4個。コハク酸 → フマル酸 → リンゴ酸と、形を変えながら進む。"],two:["2周する","グルコース1個からピルビン酸が2個できるので、回路は2周する。図のCO₂やNADHは、1周ぶん。"],
pump:["膜のタンパク質","電子を受けわたすときのエネルギーで、H⁺をくみ上げるポンプ。水色はFADH₂の荷物の受けとり口。"],syn:["ATP合成酵素","H⁺が通ると回り、ADPとリン酸をくっつけてATPにする。"],crowd:["膜間のH⁺","くみ上げられてこくなっている。うすいマトリックスへもどろうとする。"],crowd2:["チラコイドの内側のH⁺","水の分解と、電子のリレーでたまる。こいので、外のストロマへ出ようとする。"],adp:["ADPとリン酸","使い終わった電池。くっつけ直すと、またATPになる。"],
noo2:["酸素がない","電子を受けとる役がいない。"],jam:["電子がつまる","ゴールがいないので、手前から順に動けなくなる。"],stop:["ATPができない","H⁺がたまらないと、酵素は回らない。"],full:["荷物がおろせない","空のNAD⁺が足りなくなり、クエン酸回路も進めない。酵母などは、発酵でNAD⁺を取りもどす。"],sum:["最大38ATP","教科書で使う理論上の最大の数。実際の細胞では、もう少し少ない。"],eqk:["呼吸全体の反応式","3つの駅を1行にまとめた式。"],
chl:["葉緑体","植物の細胞にある、光合成の場所。"],sun:["光","クロロフィルがおもに赤と青の光を吸収する。"],thy:["チラコイド","平たいふくろ。膜で光を受けとり、ATPとNADPHをつくる。"],cal:["カルビン・ベンソン回路","ストロマで、CO₂から糖をつくる回路。"],nadph:["NADPH","電子と水素をのせたトラック。糖をつくるときに使う。"],nadp:["NADP⁺","荷物をおろした空のトラック。チラコイドで、また荷物をのせる。"],o2out:["O₂（酸素）","水が分解されて出てくる。CO₂から出るのではない。"],co2in:["CO₂（二酸化炭素）","気孔から取りこまれ、糖の炭素になる。"],sugar:["糖（有機物）","グリセルアルデヒドリン酸2個分（炭素6個）で、グルコース1個分になる。"],eqp:["光合成全体の反応式","2つの工場のはたらきを、1行にまとめた式。"],
ps2:["光化学系Ⅱ","先にはたらく。水から電子をもらうので、酸素が出る。"],ps1:["光化学系Ⅰ","あとにはたらく。電子をもう一度元気にして、NADP⁺へわたす。"],cyt:["電子のリレー（電子伝達系）","電子を受けわたしながら、H⁺を内側へ運ぶ。"],
rubp:["リブロースビスリン酸（RuBP）","炭素5個。CO₂の受け皿。"],pga:["ホスホグリセリン酸（PGA）","炭素3個。CO₂を取りこんで最初にできる。"],rbc:["ルビスコ","CO₂をRuBPにくっつける酵素。地球でいちばん多いタンパク質ともいわれる。"],use1:["12ATPと12NADPH","チラコイドから届いたもの。光がないと届かない。"],use2:["6ATP","炭素3個×10個を、炭素5個×6個に組みかえるために使う。"]
};
var FILL={ /* 穴うめ：正解とほかの候補 */
k1:{st1:["解糖系","発酵","クエン酸回路"],st2:["クエン酸回路","解糖系","カルビン・ベンソン回路"],st3:["電子伝達系","解糖系","光化学系"],co2:["二酸化炭素（CO₂）","酸素（O₂）","水（H₂O）"],o2:["酸素（O₂）","二酸化炭素（CO₂）","窒素（N₂）"]},
k3:{ace:["アセチルCoA","グルコース","乳酸"],cit:["クエン酸","ピルビン酸","コハク酸"],oaa:["オキサロ酢酸","クエン酸","ピルビン酸"],co2b:["CO₂（炭素が1個はずれる）","O₂","H₂O"],fad:["FADH₂","ATP","NADPH"]},
p1:{thy:["チラコイド","ストロマ","クリステ"],cal:["カルビン・ベンソン回路","クエン酸回路","解糖系"],h2o:["水（H₂O）","酸素（O₂）","二酸化炭素（CO₂）"],o2:["酸素（O₂）","二酸化炭素（CO₂）","窒素（N₂）"],co2:["二酸化炭素（CO₂）","酸素（O₂）","水（H₂O）"]},
p3:{rubp:["リブロースビスリン酸","クエン酸","ピルビン酸"],pga:["ホスホグリセリン酸","オキサロ酢酸","リブロースビスリン酸"],gap:["グリセルアルデヒドリン酸","リブロースビスリン酸","クロロフィル"],rbc:["ルビスコ","ATP合成酵素","カタラーゼ"],use1:["ATPとNADPH","O₂とH₂O","NADHとFADH₂"]}};
/* 穴うめのときに出さない部品 */
var FILLHIDE={k1:["bat"],k3:["two"],p1:["eq"],p3:[]};
window.KAIRO_KIT={at:at,tx:tx,g:g,fixed:fixed,eyes:eyes,arrow:arrow,pill:pill,cross:cross,FIG:FIG,INFO:INFO,FILL:FILL,FILLHIDE:FILLHIDE,PLAY:PLAY};

/* ---------- 画面 ---------- */
function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e;}
function esc(t){return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;");}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}
var opened=false;
function load(name,cb){
  if(window.KAIRO&&KAIRO[name]){cb();return;}
  var list=(ZU[name]?[ZU[name]]:[]).concat(name+".js");
  (function next(){
    if(!list.length){cb();return;}
    var s=document.createElement("script");s.src=BASE+list.shift();s.onload=next;s.onerror=function(){opened=false;};document.head.appendChild(s);
  })();
}
function open(name,ch){if(opened||!TITLE[name])return;opened=true;load(name,function(){show(name,ch);});}
function show(name,ch){
  var D=KAIRO[name],S=D.steps,back=document.activeElement,rate=0;
  try{rate=+localStorage.getItem(RKEY)||0;}catch(e){}if(!RATES[rate])rate=0;
  var ov=el("div","kov"),P=el("div","kpop krpop");
  P.setAttribute("role","dialog");P.setAttribute("aria-modal","true");P.setAttribute("aria-label",TITLE[name]+"の動く解説");
  P.innerHTML='<div class="khd"><div class="kava">めたん</div><div class="ktt">'+TITLE[name]+'<small>図の部品をタップすると、説明が出ます</small></div><button class="kbtn g" data-x>✕ 閉じる</button></div>'+
    '<div class="krtabs"></div><div class="krbody"><div class="kboard"></div><div class="krstage"></div><div class="krside"><div class="krcount"></div><div class="krx"></div><div class="kqa" aria-live="polite"></div><div class="kterms"></div></div></div>'+
    '<div class="kft"><div class="ksub"></div><div class="kline"><b></b></div><div class="kctl"><button class="kbtn" data-p>▶ 再生</button><button class="kbtn g" data-b>◀ 前</button><button class="kbtn g" data-n>次 ▶</button><button class="kbtn g" data-r></button><span class="kno"></span></div><div class="kcredit">音声：VOICEVOX 四国めたん</div></div>';
  ov.appendChild(P);document.body.appendChild(ov);
  var oldOver=document.body.style.overflow;document.body.style.overflow="hidden";
  function $(s){return P.querySelector(s);}
  var stage=$(".krstage"),body=$(".krbody"),bd=$(".kboard"),qa=$(".kqa"),tm=$(".kterms"),xs=$(".krx"),cnt=$(".krcount"),sub=$(".ksub"),bar=$(".kline b"),pb=$("[data-p]"),tabs=$(".krtabs");
  var au=new Audio(),cur=-1,playing=false,ended=false,waiting=false,solved={},token=0,timer=0,cueAt=0,noAudio=false,fakeT=0;
  var fig=null,figName="",F=null,flows={},moves=[],later=[],num={},clock=0,last=0,raf=0,alive=true;
  au.preload="auto";

  /* 図を用意する */
  function setFig(n){
    if(figName===n&&fig)return;
    figName=n;F=FIG[n]();stage.innerHTML='<svg viewBox="0 0 400 '+F.h+'" role="group" aria-label="'+TITLE[name]+'"></svg>';
    fig=stage.firstChild;fig.style.setProperty("--ar",(400/F.h).toFixed(3));fig.innerHTML=F.svg+(F.svg.indexOf('class="fly"')<0?'<g class="fly" pointer-events="none"></g>':"");
    [].forEach.call(fig.querySelectorAll("[data-p]"),function(e){var i=INFO[e.getAttribute("data-p")];if(!i){e.removeAttribute("data-p");return;}e.setAttribute("tabindex","0");e.setAttribute("role","button");e.setAttribute("aria-label",i[0]);});
    [].forEach.call(fig.querySelectorAll("text"),function(t){t.setAttribute("pointer-events","none");});
  }
  function item(n){return fig.querySelector('[data-i="'+n+'"]');}
  function reset(){
    [].forEach.call(fig.querySelectorAll(".it"),function(e){e.classList.remove("on","new","hot");});
    [].forEach.call(fig.querySelectorAll(".hot"),function(e){e.classList.remove("hot");});
    [].forEach.call(fig.querySelectorAll(".qm"),function(e){e.remove();});
    fig.querySelector(".fly").innerHTML="";flows={};moves=[];later=[];
  }
  /* 動く玉や電池を、道（path）にそって動かす */
  function track(d){var p=document.createElementNS("http://www.w3.org/2000/svg","path");p.setAttribute("d",d);return {p:p,len:p.getTotalLength()};}
  function sprite(svg){var e=document.createElementNS("http://www.w3.org/2000/svg","g");e.innerHTML=svg;fig.querySelector(".fly").appendChild(e);return e;}
  function put(e,t,k,op){var q=t.p.getPointAtLength(t.len*k);e.setAttribute("transform","translate("+q.x.toFixed(1)+" "+q.y.toFixed(1)+")");e.setAttribute("opacity",op);}
  function flow(n){
    if(flows[n]||!F.flow[n])return;
    var f=F.flow[n],list=[];
    [].concat(f[1]).forEach(function(d,j){var t=track(d);for(var i=0;i<f[2];i++)list.push({e:sprite(f[0]),t:t,o:i/f[2]+j*.13});});
    flows[n]={list:list,ms:f[3]};
  }
  function unflow(n){if(flows[n]){flows[n].list.forEach(function(x){x.e.remove();});delete flows[n];}}
  function move(n){
    var m=F.move[n];if(!m||STILL)return;
    var t=track(m[1]);for(var i=0;i<(m[3]||1);i++)moves.push({e:sprite(m[0]),t:t,s:clock+i*260,ms:m[2]});
  }
  /* 動きが終わってから部品を出す（合図 &） */
  function showItem(n,live){var e=item(n);if(e){e.classList.add("on");e.classList.toggle("new",!!live);}}
  function showLater(n){var t=clock;moves.forEach(function(m){t=Math.max(t,m.s+m.ms);});later.push({n:n,t:t});}
  function frame(now){
    if(!alive)return;raf=requestAnimationFrame(frame);
    var dt=Math.min(60,now-last);last=now;
    if(noAudio&&playing){fakeT+=dt/1000*RATES[rate][0];tick(fakeT);}
    /* 一時停止のときは図も止める。話し終わったあとは動かしておく */
    if(!playing&&!ended&&!waiting)return;
    if(!STILL)clock+=dt;
    Object.keys(flows).forEach(function(n){var f=flows[n];f.list.forEach(function(x){var k=(clock/f.ms+x.o)%1;put(x.e,x.t,k,Math.min(1,k*8,(1-k)*8).toFixed(2));});});
    moves=moves.filter(function(m){var k=(clock-m.s)/m.ms;if(k>=1){m.e.remove();return false;}if(k<0){m.e.setAttribute("opacity",0);return true;}k=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;put(m.e,m.t,k,1);return true;});
    later=later.filter(function(x){if(clock<x.t-60)return true;showItem(x.n,true);return false;});
    [].forEach.call(fig.querySelectorAll(".rot"),function(r){if(flows[r.getAttribute("data-rot")])r.setAttribute("transform","rotate("+(clock*.24%360).toFixed(0)+")");});
  }
  /* 合図を図に反映する。live＝いま話している（動きもつける） */
  function cue(str,live){
    if(!str)return;var hot=null;
    str.split(" ").forEach(function(c){
      var k=c.charAt(0),n=c.slice(1),e;
      if(k==="+"||k==="-"){e=item(n);if(!e)return;e.classList.toggle("on",k==="+");e.classList.toggle("new",k==="+"&&live);if(k==="-")e.classList.remove("hot");}
      else if(k==="&"){if(live&&!STILL)showLater(n);else showItem(n,false);}
      else if(k==="!"){hot=hot||[];if(n)hot.push(n);}
      else if(k===">"){if(live)move(n);}
      else if(k==="~"){if(n.charAt(0)==="-")unflow(n.slice(1));else flow(n);}
      else if(k==="%"){var a=n.split("="),b=fig.querySelector('[data-lv="'+a[0]+'"]');if(b)b.style.transform="scaleY("+a[1]/100+")";}
    });
    if(hot){[].forEach.call(fig.querySelectorAll(".hot"),function(e){e.classList.remove("hot");});hot.forEach(function(n){var e=item(n);if(e)e.classList.add("hot");});}
  }
  function counts(upto,cues){ /* upto より前の場面すべてと、いまの場面の cues 個めまでを足す */
    var r={};COUNT[name].forEach(function(k){r[k]=0;});
    function add(str){(str.match(/#[^ ]+/g)||[]).forEach(function(m){var x=/^#(.+?)([+-]\d+)$/.exec(m);r[x[1]]+=+x[2];});}
    for(var i=0;i<=upto;i++)S[i].cues.forEach(function(c,j){if(i<upto||j<cues)add(c[2]);});
    return r;
  }
  function drawCount(){
    var s=S[cur];if(s.x||s.f||s.fig==="px"||!COUNT[name].length){cnt.innerHTML="";num={};return;}
    var r=counts(cur,cueAt);
    cnt.innerHTML="<i>"+(name==="kokyu"?"グルコース1個で":"糖（グルコース）1個分で")+"</i>"+COUNT[name].map(function(k){return '<span class="'+(num[k]!=null&&num[k]!==r[k]?"up":"")+'">'+k+" "+r[k]+"</span>";}).join("");
    num=r;
  }
  function tick(t){
    var s=S[cur],hit=false;
    while(cueAt<s.cues.length&&t>=s.cues[cueAt][0]-.05){cue(s.cues[cueAt][2],true);cueAt++;hit=true;}
    if(hit)drawCount();
    /* 字幕は区切りごとに、声の時間に合わせて進める */
    var i=Math.max(0,cueAt-1),a=s.cues[i],b=s.cues[i+1]||[s.dur,s.say.length],k=Math.max(0,Math.min(1,(t-a[0])/Math.max(.1,b[0]-a[0]-.15))),n=Math.round(a[1]+(b[1]-a[1])*k);
    sub.innerHTML=esc(s.say.slice(0,n))+'<span class="rest">'+esc(s.say.slice(n))+"</span>";bar.style.width=Math.min(100,t/s.dur*100)+"%";
    if(noAudio&&t>=s.dur&&playing){done();}
  }
  function flush(){var s=S[cur];while(cueAt<s.cues.length)cue(s.cues[cueAt++][2],false);later.forEach(function(x){showItem(x.n,false);});later=[];sub.textContent=s.say;bar.style.width="100%";drawCount();}
  function setPlay(v){playing=v;P.classList.toggle("play",v);pb.textContent=v?"⏸ 一時停止":(ended?"↻ もう一度":"▶ 再生");}
  function stop(){token++;clearTimeout(timer);au.pause();if(window.speechSynthesis)speechSynthesis.cancel();}
  function draw(){
    var s=S[cur],i=cur;
    closeTip();setFig(s.fig);reset();cueAt=0;
    if(s.f)cue([].map.call(fig.querySelectorAll(".it"),function(e){return e.getAttribute("data-i");}).filter(function(n){return FILLHIDE[s.fig].indexOf(n)<0;}).map(function(n){return "+"+n;}).join(" "),false);
    else if(!s.x){ /* 同じ章で同じ図の、前の場面までの状態にする（実験の場面は、それぞれ最初から） */
      while(i>0&&S[i-1].ch===s.ch&&S[i-1].fig===s.fig&&!S[i-1].x)i--;
      for(;i<cur;i++)S[i].cues.forEach(function(c){cue(c[2],false);});
    }
    bd.innerHTML=s.b?'<div class="kln now pop">'+s.b+"</div>":"";bd.style.display=s.b?"":"none";
    tm.innerHTML=(s.t||[]).map(function(t){return '<div class="kcard"><b>'+t[0]+"</b>"+t[1]+"</div>";}).join("");
    qa.innerHTML="";xs.innerHTML="";
    if(s.x)S.forEach(function(o,j){if(o.x&&o.ch===s.ch){var b=el("button","",esc(o.x));b.setAttribute("aria-pressed",j===cur);b.onclick=function(){go(j,true);xs.querySelector("[aria-pressed=true]").focus();};xs.appendChild(b);}});
    if(s.f)fill(s);
    if(s.w)PLAY[s.w]({fig:fig,box:xs,el:el,cue:cue,item:item});
    [].forEach.call(tabs.children,function(b,j){b.setAttribute("aria-current",j===s.ch);if(j===s.ch){var d=b.offsetLeft-tabs.offsetLeft;tabs.scrollTo({left:d-40,behavior:STILL?"auto":"smooth"});}});
    $(".kno").textContent=(cur+1)+" / "+S.length;$("[data-b]").disabled=cur===0;$("[data-n]").disabled=cur===S.length-1;
    drawCount();body.scrollTop=0;
  }
  function ask(){
    var q=S[cur].q;waiting=true;setPlay(false);
    var b=el("div","kq",'<div class="kask">🤔 '+q.ask+'</div><div class="kopts"></div><div class="kmsg"></div>'),msg=b.querySelector(".kmsg");
    shuffle([0,1,2]).forEach(function(i){
      var o=el("button","",q.opts[i]);
      o.onclick=function(){
        if(!waiting)return;
        if(i===0){o.className="ok";msg.className="kmsg ok";msg.textContent="⭕ 正解です！";waiting=false;solved[cur]=1;ended=true;var t=++token;timer=setTimeout(function(){if(t===token)go(cur+1,true);},1100);}
        else{o.className="ng";msg.className="kmsg";msg.innerHTML="💡 "+q.hint;}
      };b.querySelector(".kopts").appendChild(o);
    });
    qa.innerHTML="";qa.appendChild(b);b.scrollIntoView({block:"nearest"});
  }
  /* 部品の位置（図の座標） */
  function boxOf(e){var b=e.getBoundingClientRect(),m=fig.getScreenCTM();return {x:(b.left-m.e)/m.a,y:(b.top-m.f)/m.d,width:b.width/m.a,height:b.height/m.d};}
  /* 穴うめ：部品を？でかくし、タップして答えをえらぶ */
  function fill(s){
    var left=s.f.length,A=FILL[s.fig],sel=null;
    qa.innerHTML='<div class="kq"><div class="kask">✏️ 図の「？」をタップしよう（のこり <span>'+left+'</span>）</div><div class="kropt"></div><div class="kmsg"></div></div>';
    var box=qa.querySelector(".kropt"),msg=qa.querySelector(".kmsg"),cntEl=qa.querySelector(".kask span");
    s.f.forEach(function(n,i){
      var e=item(n),tgt=n==="use1"?e:e.querySelector(".b")||e,r=boxOf(tgt),q=document.createElementNS("http://www.w3.org/2000/svg","g");
      q.setAttribute("class","qm");q.setAttribute("tabindex","0");q.setAttribute("role","button");q.setAttribute("aria-label","？ "+(i+1));q.style.cursor="pointer";
      /* 炭素の玉はヒントとして見せておく */
      var carbon=/^(ace|cit|oaa|rubp|pga|gap)$/.test(n),h=carbon?20:r.height;
      q.innerHTML='<rect x="'+(r.x-1)+'" y="'+(r.y-1)+'" width="'+(r.width+2)+'" height="'+(h+2)+'" rx="10" fill="#fff3bf" stroke="#f08c00" stroke-width="2.5" stroke-dasharray="5 3"/>'+tx(r.x+r.width/2,r.y+h/2+6,"？",17,"#c2410c");
      function pick(){
        sel=n;msg.textContent="";[].forEach.call(fig.querySelectorAll(".qm.hot"),function(x){x.classList.remove("hot");});q.classList.add("hot");box.innerHTML="";
        shuffle([0,1,2]).forEach(function(k){var b=el("button","",esc(A[n][k]));b.onclick=function(){
          if(sel!==n)return;
          if(k){b.className="ng";msg.className="kmsg";msg.textContent="💡 おしい！ もう一度、図の流れを見てみよう。";return;}
          q.remove();e.classList.add("new");left--;cntEl.textContent=left;box.innerHTML="";sel=null;msg.className="kmsg ok";
          var i2=INFO[e.getAttribute("data-p")];msg.textContent="⭕ "+A[n][0]+(i2?"："+i2[1]:"");
          if(!left){msg.textContent="🎉 完成です！ 流れを声に出して、説明してみよう。";if(cur===S.length-1)fin();}
        };box.appendChild(b);});
        qa.scrollIntoView({block:"nearest"});
      }
      q.onclick=function(ev){ev.stopPropagation();pick();};q.onkeydown=function(ev){if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();pick();}};
      fig.appendChild(q);
    });
  }
  function fin(){
    var o=NEXT[name][0],b=el("div","kend",'<button class="kbtn" data-o>'+NEXT[name][1]+TITLE[o]+'も見る</button><button class="kbtn g" data-c>本文にもどる</button>');
    b.querySelector("[data-o]").onclick=function(){close();open(o,0);};b.querySelector("[data-c]").onclick=close;qa.appendChild(b);
  }
  function done(){
    ended=true;flush();var s=S[cur],t=token;
    if(s.q&&!solved[cur]){ask();return;}
    /* 実験・自分で動かす場面・穴うめは、自分でさわる時間なので先へ進まない */
    if(s.x||s.f||s.w||cur===S.length-1){setPlay(false);return;}
    timer=setTimeout(function(){if(t===token)go(cur+1,true);},700);
  }
  function src(i){return BASE+"audio/"+name+"_"+i+".mp3?v="+S[i].v;}
  function play(fresh){
    var t=++token;ended=false;setPlay(true);last=performance.now();
    if(fresh){noAudio=false;fakeT=0;au.src=src(cur);cueAt=0;}
    if(noAudio){return;}
    au.playbackRate=RATES[rate][0];
    au.onended=function(){if(t===token)done();};
    /* 音声が読めないときは、字幕と図だけを同じ時間で進め、ブラウザの読み上げで話す */
    au.onerror=function(){if(t!==token)return;noAudio=true;if(window.speechSynthesis){var u=new SpeechSynthesisUtterance(S[cur].say);u.lang="ja-JP";speechSynthesis.speak(u);}};
    var pr=au.play();
    if(pr&&pr.catch)pr.catch(function(e){if(t===token&&e&&e.name==="NotAllowedError"){token++;setPlay(false);}});
    if(fresh&&S[cur+1]){var n=new Audio();n.preload="auto";n.src=src(cur+1);}
  }
  function go(i,auto){
    if(i<0||i>=S.length)return;
    stop();cur=i;waiting=false;ended=false;draw();
    if(auto)play(true);else{ended=true;flush();setPlay(false);if(S[cur].q&&!solved[cur])ask();}
  }
  function sync(){if(playing&&!noAudio&&!au.paused&&au.duration)tick(au.currentTime);if(alive)setTimeout(sync,40);}
  /* 部品の説明 */
  function closeTip(){var t=stage.querySelector(".krtip");if(t)t.remove();}
  function tip(e){
    var i=INFO[e.getAttribute("data-p")];closeTip();if(!i||S[cur].f&&fig.querySelector(".qm"))return;
    if(playing){stop();setPlay(false);}
    var t=el("div","krtip","<b>💬 "+i[0]+"</b>"+i[1]+'<button class="c" aria-label="説明を閉じる">✕</button>');t.setAttribute("role","status");t.querySelector("button").onclick=closeTip;
    var r=e.getBoundingClientRect(),q=stage.getBoundingClientRect();
    if(r.top+r.height/2>q.top+q.height/2){t.style.bottom="auto";t.style.top="8px";}
    stage.appendChild(t);
  }
  stage.addEventListener("click",function(ev){if(ev.target.closest(".krtip"))return;var e=ev.target.closest("[data-p]");if(e)tip(e);else closeTip();});
  stage.addEventListener("keydown",function(ev){var e=ev.target.closest("[data-p]");if(e&&(ev.key==="Enter"||ev.key===" ")){ev.preventDefault();tip(e);}});
  D.chapters.forEach(function(c,i){var b=el("button","",(i+1)+" "+c.title);b.onclick=function(){go(c.at,true);};tabs.appendChild(b);});
  pb.onclick=function(){
    if(playing){stop();setPlay(false);return;}
    closeTip();
    if(ended||waiting||!au.src){go(cur,true);return;}
    play(false);
  };
  $("[data-b]").onclick=function(){go(cur-1,true);};$("[data-n]").onclick=function(){go(cur+1,true);};
  function rlabel(){$("[data-r]").textContent="速さ："+RATES[rate][1];}
  $("[data-r]").onclick=function(){rate=(rate+1)%RATES.length;try{localStorage.setItem(RKEY,rate);}catch(e){}au.playbackRate=RATES[rate][0];rlabel();};
  function key(e){
    if(e.key==="Escape"){if(stage.querySelector(".krtip"))closeTip();else close();}
    else if(e.key==="Tab"){var f=[].filter.call(P.querySelectorAll("button,[tabindex='0']"),function(b){return !b.disabled&&b.getClientRects().length&&getComputedStyle(b).visibility!=="hidden";}),a=f[0],y=f[f.length-1];
      if(e.shiftKey&&document.activeElement===a){e.preventDefault();y.focus();}else if(!e.shiftKey&&document.activeElement===y){e.preventDefault();a.focus();}}
  }
  function close(){alive=false;cancelAnimationFrame(raf);stop();au.removeAttribute("src");ov.remove();document.body.style.overflow=oldOver;document.removeEventListener("keydown",key);opened=false;if(back&&back.isConnected)back.focus({preventScroll:true});}
  $("[data-x]").onclick=close;ov.onclick=function(e){if(e.target===ov)close();};
  document.addEventListener("keydown",key);
  rlabel();pb.focus();go(D.chapters[ch]?D.chapters[ch].at:0,true);last=performance.now();raf=requestAnimationFrame(frame);sync();
}
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-kairo]");if(b)open(b.getAttribute("data-kairo"),+b.getAttribute("data-ch")||0);});
})();
