/* 免疫の動く図（kairo.js が、免疫を開くときに読みこむ）
   赤い三角＝抗原。三角のくぼみをもつ受容体・抗体だけが、ぴったり合う */
(function(){
"use strict";
var K=window.KAIRO_KIT,at=K.at,tx=K.tx,g=K.g,fixed=K.fixed,eyes=K.eyes,arrow=K.arrow,pill=K.pill,cross=K.cross,FIG=K.FIG;

/* ---------- 部品の絵 ---------- */
/* 名札（穴うめでは、ここが？になる） */
function lab(x,y,t,col,size){return '<g class="b">'+pill(x,y,t,col||"#1e293b","#fff",size||12)+"</g>";}
function ag(x,y,k,a){return '<path d="M-6 0 L0 -11 L6 0z" fill="#ff6b6b" stroke="#c92a2a" stroke-width="1.4" transform="translate('+x+' '+y+') rotate('+(a||0)+') scale('+(k||1)+')"/>';}
function germ(x,y,k){return at(x,y,ag(-12,-11)+ag(6,-11)+ag(21,0,1,90)+ag(-3,11,1,180)+ag(-21,0,1,-90)+'<rect x="-22" y="-12" width="44" height="24" rx="12" fill="#a9e34b" stroke="#5c940d" stroke-width="2"/><circle cx="-6" cy="-2" r="2" fill="#1e293b"/><circle cx="6" cy="-2" r="2" fill="#1e293b"/><path d="M-10 -7 l6 2 M10 -7 l-6 2 M-4 6 q4 -4 8 0" fill="none" stroke="#1e293b" stroke-width="1.6" stroke-linecap="round"/>',k);}
function virus(x,y,k){var s="",i;for(i=0;i<6;i++)s+=ag(0,-9,.7,0).replace('transform="','transform="rotate('+i*60+') ');return at(x,y,s+'<circle r="10" fill="#e599f7" stroke="#9c36b5" stroke-width="1.8"/><circle cx="-3" cy="-1" r="1.5" fill="#1e293b"/><circle cx="3" cy="-1" r="1.5" fill="#1e293b"/>',k);}
function cell(x,y,r,f,s,extra){return at(x,y,(extra||"")+'<circle r="'+r+'" fill="'+f+'" stroke="'+s+'" stroke-width="2.4"/>'+eyes(0,-2));}
/* 受容体：上に開いた三角のくぼみ（kind で形をかえる） */
function rec(r,a,kind){var p={tri:"M-9 0 V-13 L-7 -13 L0 -3 L7 -13 L9 -13 V0z",sq:"M-9 0 V-13 H-6 V-4 H6 V-13 H9 V0z",ro:"M-9 0 V-13 H-7 A7 8 0 0 0 7 -13 H9 V0z"}[kind||"tri"];
  return '<path d="'+p+'" fill="#ffd43b" stroke="#b36b00" stroke-width="1.4" transform="rotate('+(a||0)+') translate(0 '+(-r+3)+')"/>';}
function mac(x,y,k){return at(x,y,'<path d="M-34 4 C-40 -16 -24 -34 -7 -29 C5 -40 29 -31 29 -13 C42 -4 38 20 22 25 C13 38 -9 34 -16 27 C-31 29 -38 18 -34 4z" fill="#ffc078" stroke="#e8590c" stroke-width="2.4"/><ellipse cx="-9" cy="12" rx="11" ry="8" fill="#ff922b" opacity=".6"/>'+eyes(2,-6),k);}
function den(x,y,k){var s="",i;for(i=0;i<8;i++)s+='<path d="M0 0 L0 -33" stroke="#7048e8" stroke-width="11" stroke-linecap="round" transform="rotate('+(i*45+12)+')"/>';for(i=0;i<8;i++)s+='<path d="M0 0 L0 -33" stroke="#b197fc" stroke-width="7" stroke-linecap="round" transform="rotate('+(i*45+12)+')"/>';
  return at(x,y,s+'<circle r="19" fill="#b197fc" stroke="#7048e8" stroke-width="2"/><circle r="17" fill="#b197fc"/>'+eyes(0,-2),k);}
function neu(x,y,k){return at(x,y,'<circle r="17" fill="#fff0f6" stroke="#e64980" stroke-width="2.2"/><circle cx="-6" cy="7" r="4.5" fill="#9775fa"/><circle cx="0" cy="9" r="4.5" fill="#9775fa"/><circle cx="6" cy="7" r="4.5" fill="#9775fa"/>'+eyes(0,-5),k);}
function nk(x,y){return cell(x,y,19,"#ffa8a8","#e03131");}
function thel(x,y,r,kind,a){r=r||20;return cell(x,y,r,"#8ce99a","#2b8a3e",rec(r,a||0,kind));}
function tkil(x,y,r,a){r=r||20;return cell(x,y,r,"#ff8787","#c92a2a",rec(r,a||0));}
function bcell(x,y,r,a){r=r||20;return cell(x,y,r,"#74c0fc","#1864ab",rec(r,a||0));}
function star(x,y){return '<path d="M0 -8 L2.4 -2.6 L8 -2 L3.8 1.9 L5 7.6 L0 4.6 L-5 7.6 L-3.8 1.9 L-8 -2 L-2.4 -2.6z" fill="#ffd43b" stroke="#e67700" stroke-width="1.2" transform="translate('+x+' '+y+')"/>';}
function ab(x,y,a,k){return '<g transform="translate('+x+' '+y+') rotate('+(a||0)+') scale('+(k||1)+')"><path d="M0 17 V2 L-9 -9 M0 2 L9 -9" fill="none" stroke="#1971c2" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M-8 -8 L-12 -13 M8 -8 L12 -13" stroke="#ffd43b" stroke-width="5" stroke-linecap="round"/></g>';}
function dot(c){return '<circle r="4.5" fill="'+(c||"#fab005")+'" stroke="#e67700" stroke-width="1.2"/>';}
function plasma(x,y){return at(x,y,'<ellipse rx="25" ry="20" fill="#4dabf7" stroke="#1864ab" stroke-width="2.4"/><path d="M9 -8 q8 8 0 16 M14 -6 q6 6 0 12" fill="none" stroke="#1864ab" stroke-width="1.6"/>'+eyes(-5,-2));}
/* 組織の細胞（ill＝ウイルスに感染） */
function body(x,y,ill){return at(x,y,'<rect x="-30" y="-27" width="60" height="54" rx="13" fill="'+(ill?"#ffe3e3":"#fff4e6")+'" stroke="'+(ill?"#fa5252":"#f0a35e")+'" stroke-width="2.4"/>'+(ill?virus(-14,12,.7)+virus(13,14,.7)+eyes(0,-10,1)+ag(0,-27):eyes(0,-6)));}
function curve(d,c,w){return '<path class="dr" pathLength="1" d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+(w||5)+'" stroke-linecap="round"/>';}
/* のびる線のグラフは、ふくらむ動きをつけない */
function gd(n,s,p){return g(n,s,p).replace('class="it"','class="it nd"');}

/* ---------- 図 ---------- */
FIG.m1=function(){return {h:340,svg:
  '<rect width="400" height="78" fill="#eef7ff"/><rect y="78" width="400" height="32" fill="#ffd8b5"/><rect y="110" width="400" height="104" fill="#fff4e6"/><rect y="214" width="400" height="126" fill="#e9f7ef"/>'+tx(8,17,"からだの外",12.5,"#1864ab","start")+
  g("germs",germ(70,46)+germ(200,38)+germ(326,48),"m_germ")+
  g("w1",'<path d="M0 94 H400" stroke="#f0a35e" stroke-width="30" stroke-dasharray="38 3"/>'+lab(200,94,"① 物理的・化学的防御","#b04a10",13.5),"m_w1")+
  g("w2",mac(56,170,.85)+neu(128,176)+nk(186,176)+lab(300,142,"② 自然免疫","#e8590c",15)+tx(300,172,"見つけたら すぐ食べる",12.5,"#7a2e00"),"m_w2")+
  g("w3",thel(44,282,19)+bcell(98,282,19)+tkil(152,282,19)+ab(204,280,-12)+ab(234,286,14)+lab(316,246,"③ 獲得免疫","#2b8a3e",15)+tx(316,278,"相手を見分けて",12.5,"#1f5c30")+tx(316,296,"ねらいうち",12.5,"#1f5c30"),"m_w3")+
  g("mem",star(316,320)+tx(330,325,"覚える",13,"#b04a10","start"),"m_mem"),
  move:{bounce:[germ(0,0),"M200 38 V72 L250 20",1100],"in":[germ(0,0),"M326 48 L250 176",1100],in2:[germ(0,0),"M200 38 L262 280",1500]},flow:{}};};
FIG.m2=function(){return {h:372,svg:
  '<rect width="400" height="52" fill="#eef7ff"/><rect y="52" width="400" height="320" fill="#fff4e6"/><path d="M0 52 H168 L182 84 H0z M400 52 H232 L218 84 H400z" fill="#ffd8b5" stroke="#f0a35e" stroke-width="2"/>'+tx(200,24,"きず口",13,"#c92a2a")+tx(8,44,"皮膚",12,"#b04a10","start")+
  g("red",'<ellipse cx="190" cy="160" rx="150" ry="82" fill="#ff8787" opacity=".32"/>'+pill(306,106,"炎症：赤い・はれる・熱い","#fff0f0","#c92a2a",12),"m_en")+
  fixed("m_ves",'<rect x="-6" y="308" width="412" height="54" rx="27" fill="#ffc9c9" stroke="#e03131" stroke-width="3"/>'+tx(60,341,"血管",13,"#a51d1d"))+
  g("bac",germ(170,122)+germ(222,142),"m_germ")+
  g("mac",mac(82,152)+lab(82,204,"マクロファージ","#d9480f"),"m_mac")+
  g("neu0",neu(150,335)+neu(208,335),"m_neu")+g("neu",neu(152,246)+neu(206,250)+lab(180,284,"好中球","#c2255c"),"m_neu")+
  g("den",den(318,176,.95)+lab(318,226,"樹状細胞","#5f3dc4"),"m_den")+
  g("frag",ag(318,142,1.4)+tx(332,140,"抗原",12.5,"#c92a2a","start"),"m_ag")+
  g("go",arrow("M346 246 C370 262 376 276 380 298","#7048e8",5)+tx(296,262,"リンパ節へ",13.5,"#5f3dc4"),"m_ln")+
  g("nk",'<rect x="20" y="226" width="264" height="74" rx="14" fill="#fff" stroke="#e03131" stroke-width="2"/>'+nk(52,258)+arrow("M78 258 H100","#e03131",4)+at(134,262,body(0,0,1),.95)+lab(224,250,"NK細胞","#c92a2a",13)+tx(224,282,"感染細胞をこわす",12.5,"#a51d1d"),"m_nk"),
  move:{enter:[germ(0,0),"M200 6 V104 L186 130",1000,2],eat:[germ(0,0),"M170 122 L84 152",900],out:[neu(0,0),"M150 335 L170 246",1000,2],eatd:[germ(0,0),"M222 142 L318 176",900]},
  flow:{cy:[dot(),["M104 170 C120 220 130 270 136 312","M110 160 C160 210 196 260 214 312"],2,1900]}};};
FIG.m3=function(){return {h:372,svg:
  '<rect x="5" y="5" width="390" height="362" rx="60" fill="#f3f0ff" stroke="#b197fc" stroke-width="4"/>'+tx(200,29,"リンパ節",14,"#5f3dc4")+
  g("den",den(82,150,1.25)+lab(82,214,"樹状細胞","#5f3dc4"),"m_den")+
  g("frag",'<rect x="119" y="143" width="20" height="14" rx="4" fill="#d0bfff" stroke="#7048e8" stroke-width="1.6"/>'+ag(139,150,1.5,90)+tx(140,122,"抗原の断片",12.5,"#c92a2a"),"m_te")+
  g("t1",thel(282,72,20,"sq",-90),"m_th")+g("t2",thel(330,112,20,"ro",-90),"m_th")+g("no1",cross(306,58,9)+cross(354,98,9))+
  g("t3",thel(248,150,22,"tri",-90)+lab(302,168,"ヘルパーT細胞","#2b8a3e"),"m_th")+
  g("fit",thel(186,150,22,"tri",-90)+pill(204,190,"ぴったり！","#ffe066","#8a2b00",13),"m_te")+
  g("many",[[150,240],[192,232],[234,240],[172,272],[214,272]].map(function(p){return thel(p[0],p[1],16,"tri");}).join("")+pill(326,250,"活性化して ふえる","#d3f9d8","#1f5c30",12.5),"m_th")+
  g("toB",arrow("M158 296 L116 322","#1c7ed6",5)+bcell(90,336,18)+tx(116,346,"B細胞へ",13,"#1864ab","start"),"m_b")+
  g("toK",arrow("M220 296 L244 316","#c92a2a",5)+tkil(264,334,18)+tx(288,340,"キラーT細胞へ",12.5,"#a51d1d","start"),"m_tk"),
  move:{come:[den(0,0,1.25),"M-20 330 C20 280 40 200 82 150",1500],meet:[thel(0,0,22,"tri",-90),"M248 150 H186",900],split:[thel(0,0,16,"tri"),"M186 160 L192 236",800,3]},
  flow:{cy:[dot(),["M160 290 L104 326","M218 290 L250 320"],2,1300]}};};
FIG.m4=function(){return {h:380,svg:
  '<rect width="400" height="380" fill="#f1f8ff"/>'+
  g("b",bcell(66,62,25,60)+lab(66,106,"B細胞","#1864ab",13),"m_b")+g("cat",germ(122,30,.9),"m_germ")+
  g("th",thel(306,62,25,"tri",-90)+lab(306,106,"ヘルパーT細胞","#2b8a3e",13),"m_th")+
  g("go",arrow("M262 66 H112","#fab005",5)+tx(190,86,"活性化せよ！",13,"#a34700"),"m_cy")+
  g("many",arrow("M66 122 V138","#1c7ed6",4)+[38,80,122,164].map(function(x){return bcell(x,166,16);}).join("")+tx(190,160,"どんどんふえる",12.5,"#1864ab","start"),"m_b")+
  g("mem",arrow("M182 180 C220 190 260 176 300 176","#e67700",3)+bcell(328,176,17)+star(343,163)+lab(328,206,"記憶細胞","#d9730d",12),"m_mem")+
  g("pla",arrow("M80 186 V204","#1c7ed6",4)+plasma(52,228)+plasma(112,228)+lab(82,262,"形質細胞","#1864ab",13),"m_pla")+
  g("abs",ab(162,222,40)+ab(192,242,70)+ab(166,262,100)+lab(236,216,"抗体","#1971c2",13),"m_ab")+
  g("enemy",germ(196,318)+germ(248,336),"m_germ")+
  g("bind",ab(196,290,180,.9)+ab(162,316,90,.9)+ab(218,352,30,.9)+ab(283,338,-90,.9)+ab(248,308,180,.9)+pill(90,350,"抗原抗体反応","#ffe066","#8a2b00",13),"m_kk")+
  g("mac",mac(354,296)+lab(349,346,"マクロファージ","#d9480f"),"m_mac")+g("yum",tx(352,256,"食べやすい！",13,"#d9480f"),"m_mac"),
  move:{shoot:[ab(0,0,90),"M130 236 C180 240 200 270 214 306",1000,4],eat:[germ(0,0)+ab(0,-28,180,.9),"M262 334 L352 300",900]},
  flow:{cy:[dot(),"M276 58 H100",3,1500],ab:[ab(0,0,90,.8),["M132 226 C200 222 240 250 262 300","M132 236 C176 250 196 270 206 296"],2,2000]}};};
FIG.m5=function(){return {h:372,svg:
  '<rect width="400" height="372" fill="#fff8f5"/>'+
  g("den",den(52,54,.95)+ag(86,54,1.2,90)+lab(52,102,"樹状細胞","#5f3dc4"),"m_den")+
  g("k",tkil(132,54,22,-90)+lab(150,102,"キラーT細胞","#c92a2a",12.5),"m_tk")+
  g("th",thel(324,54,22)+lab(324,102,"ヘルパーT細胞","#2b8a3e"),"m_th")+g("go",arrow("M290 54 H172","#fab005",5)+tx(230,42,"ふえろ！",13,"#a34700"),"m_cy")+
  g("many",arrow("M132 118 V132","#c92a2a",4)+[60,106,152,198].map(function(x){return tkil(x,160,17,180);}).join("")+tx(224,164,"どんどんふえる",12.5,"#a51d1d","start"),"m_tk")+
  g("mem",tkil(360,186,17)+star(375,173)+lab(350,216,"記憶細胞","#d9730d"),"m_mem")+
  g("tis",body(48,312)+body(200,312)+body(352,312)+tx(14,358,"からだの細胞",12.5,"#8a5a2b","start"),"m_body")+
  g("ill",body(124,312,1)+body(276,312,1)+lab(200,355,"ウイルスに感染した細胞","#c92a2a",12),"m_ill")+
  g("hit",tkil(124,254,19,180)+tkil(276,254,19,180),"m_tk")+
  g("bang",[124,276].map(function(x){return at(x,312,'<path d="M0 -36 L9 -16 L30 -22 L20 -3 L36 12 L14 13 L10 34 L-3 17 L-22 28 L-18 8 L-37 0 L-18 -9 L-24 -28 L-7 -18z" fill="#ffe066" stroke="#f08c00" stroke-width="2.5"/>'+tx(0,5,"こわす",12.5,"#c92a2a"));}).join(""),"m_ill")+
  g("cant",ab(38,240,150,.9)+ab(66,234,200,.9)+tx(8,268,"抗体は、細胞の中に入れない",12,"#1864ab","start"),"m_ab"),
  move:{inv:[virus(0,0),"M20 220 L124 312",1000,2],inv2:[virus(0,0),"M380 230 L276 312",1000,2],rush:[tkil(0,0,17,180),"M106 160 L124 250",900],rush2:[tkil(0,0,17,180),"M198 160 L276 250",900]},
  flow:{cy:[dot(),"M298 54 H168",3,1400]}};};
function axes(h,yl){return '<rect width="400" height="'+h+'" fill="#fbfdff"/><path d="M44 24 V'+(h-46)+' H386" fill="none" stroke="#495057" stroke-width="2.5"/>'+tx(8,16,yl,12.5,"#1e293b","start")+tx(384,h-10,"時間 →",12.5,"#1e293b","end");}
FIG.m6=function(){return {h:310,svg:axes(310,"血液中の抗体の量（多いほど上）")+
  g("i1",arrow("M70 284 V268","#c92a2a",4)+tx(70,300,"1回目の感染",12.5,"#c92a2a"),"m_i1")+
  gd("c1",curve("M70 262 H112 C132 262 136 216 156 216 C176 216 180 252 210 254","#4dabf7",6)+tx(156,206,"一次応答",14,"#1864ab"),"m_r1")+
  g("lag",'<path d="M72 248 H118" stroke="#e67700" stroke-width="3"/><path d="M72 242 v12 M118 242 v12" stroke="#e67700" stroke-width="3"/>'+tx(95,238,"準備中",12.5,"#a34700"),"m_lag")+
  g("mem",bcell(176,150,15)+star(189,139)+tkil(212,150,15)+star(225,139)+tx(194,184,"記憶細胞が残る",12.5,"#a34700"),"m_mem")+
  g("i2",arrow("M238 284 V268","#c92a2a",4)+tx(238,300,"2回目の感染",12.5,"#c92a2a"),"m_i2")+
  gd("c2",curve("M210 254 H242 C262 254 262 54 286 54 C310 54 320 120 380 138","#1c7ed6",7)+tx(346,46,"二次応答",15,"#0b3d6e")+tx(354,72,"速い！ 多い！",13.5,"#c92a2a"),"m_r2"),
  move:{},flow:{}};};
FIG.mx=function(){
  var V="#fa5252",A="#1c7ed6";
  function v(n,d){return gd(n,curve(d,V,6));}function a(n,d){return gd(n,curve(d,A,5));}
  return {h:326,svg:axes(326,"からだの中の量（多いほど上）")+
  '<rect x="46" y="36" width="340" height="84" fill="#ffe3e3" opacity=".75"/><path d="M46 120 H386" stroke="#fa5252" stroke-width="2" stroke-dasharray="6 5"/>'+tx(54,54,"ここから上は発病",12.5,"#c92a2a","start")+
  tx(60,308,"感染",13,"#c92a2a")+arrow("M60 296 V284","#c92a2a",4)+
  tx(172,308,"━ 病原体",13,V,"start")+tx(250,308,"━ 抗体",13,A,"start")+
  v("v1","M60 278 C120 276 130 62 190 60 C240 60 246 262 300 276 H376")+a("a1","M60 278 H150 C200 276 214 150 260 146 C310 146 340 176 376 190")+
  v("v2","M60 278 C90 276 96 206 116 206 C138 206 140 276 166 278 H376")+a("a2","M60 270 H80 C104 270 110 66 142 64 C190 66 260 110 376 130")+
  v("v3","M60 278 C110 276 120 142 150 136 C180 132 190 262 224 276 H376")+a("a3","M150 278 V96 C200 120 260 236 376 262")+
  v("v4","M60 278 C120 276 130 80 200 58 C260 42 320 42 376 42")+a("a4","M60 278 H200 C260 276 300 268 376 266")+
  g("sick",at(300,88,'<circle r="22" fill="#ffc9c9" stroke="#c92a2a" stroke-width="2"/>'+eyes(0,-3,1))+tx(300,24,"発病する",14,"#c92a2a"))+
  g("ok",at(346,176,'<circle r="22" fill="#d3f9d8" stroke="#2b8a3e" stroke-width="2"/>'+eyes(0,-3))+tx(346,214,"軽くすむ",14,"#2b8a3e"))+
  g("mem",bcell(69,172,14)+star(81,162)+tx(48,200,"記憶細胞",12,"#a34700","start"))+g("vac",pill(232,176,"前にワクチンをうった","#d3f9d8","#1f5c30",12.5))+
  g("inj",arrow("M150 310 V286","#1c7ed6",4)+pill(230,92,"抗体を注射","#d0ebff","#0b3d6e",13))+
  g("noT",thel(262,178,20)+cross(262,178,14)+tx(262,220,"ヘルパーT細胞が減少",13,"#c92a2a")),
  move:{},flow:{}};};

/* ---------- 自分で動かす：合うB細胞をさがす ---------- */
var SH={tri:"L-10 0 L0 13 L10 0",sq:"L-8 0 V12 H8 V0",ro:"L-9 0 A9 11 0 0 0 9 0",w:"L-11 0 L-6 12 L0 2 L6 12 L11 0",sl:"L-9 0 V13 L9 0",st:"L-9 0 V13 H0 V6 H9 V0"};
var KIND=Object.keys(SH);
function bump(k){return '<path d="M0 0 '+SH[k]+'z" fill="#ff6b6b" stroke="#c92a2a" stroke-width="1.4"/>';}
function socket(k,x,y){return at(x,y,'<path d="M-17 0 '+SH[k]+' L17 0 V19 H-17z" fill="#ffd43b" stroke="#b36b00" stroke-width="1.6"/>');}
FIG.m7=function(){return {h:350,svg:'<rect width="400" height="350" fill="#f1f8ff"/>'+tx(200,24,"この抗原に合う受容体は？",15,"#1e293b")+'<g class="foe"></g><g class="bs"></g><g class="res"></g>',move:{},flow:{}};};
K.PLAY.sagasu=function(o){
  var fig=o.fig,foe=fig.querySelector(".foe"),bs=fig.querySelector(".bs"),res=fig.querySelector(".res"),kind,win=0,miss,lastKind;
  var say=o.el("p","krsay"),again=o.el("button","","🦠 別の病原体で、もう1回");
  say.setAttribute("aria-live","polite");o.box.appendChild(say);o.box.appendChild(again);
  function foeAt(x,y){return at(x,y,'<rect x="-46" y="-32" width="92" height="33" rx="16" fill="#a9e34b" stroke="#5c940d" stroke-width="2.4"/>'+eyes(0,-19,1)+'<path d="M-11 -26 l7 3 M11 -26 l-7 3" stroke="#1e293b" stroke-width="1.8" stroke-linecap="round"/>'+bump(kind));}
  function start(){
    do{kind=KIND[Math.floor(Math.random()*KIND.length)];}while(kind===lastKind);lastKind=kind;miss=0;
    var order=KIND.slice().sort(function(){return Math.random()-.5;});
    foe.innerHTML=foeAt(200,82);res.innerHTML="";bs.innerHTML="";
    say.innerHTML="B細胞は、1個につき1種類の受容体だけ。病原体の<b>赤い出っぱり（抗原）</b>と、形が合うB細胞をタップしよう。";
    order.forEach(function(k,i){
      var x=74+i%3*126,y=172+Math.floor(i/3)*98,e=document.createElementNS("http://www.w3.org/2000/svg","g");
      e.setAttribute("class","tap");e.setAttribute("tabindex","0");e.setAttribute("role","button");e.setAttribute("aria-label","B細胞 "+(i+1));
      e.innerHTML=cell(x,y+18,27,"#74c0fc","#1864ab")+socket(k,x,y-22);
      e.onclick=function(){pick(k,x,y,e);};e.onkeydown=function(ev){if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();pick(k,x,y,e);}};
      bs.appendChild(e);
    });
  }
  function pick(k,x,y,e){
    if(res.innerHTML)return;
    if(k!==kind){miss++;if(!e.querySelector(".ng"))e.insertAdjacentHTML("beforeend",'<g class="ng">'+cross(x+26,y-2,10)+"</g>");say.innerHTML="形が合わないので、このB細胞は<b>反応しません</b>。出っぱりと、くぼみの形を見くらべよう。";return;}
    win++;bs.innerHTML="";foe.innerHTML=foeAt(200,82);
    var s=cell(200,122,27,"#74c0fc","#1864ab")+socket(kind,200,82),i;
    for(i=0;i<5;i++)s+=cell(56+i*72,212,18,"#74c0fc","#1864ab")+at(56+i*72,186,socket(kind,0,0),.62);
    for(i=0;i<7;i++)s+=at(38+i*54,286,'<path d="M0 26 V12 L-10 0 M0 12 L10 0" fill="none" stroke="#1971c2" stroke-width="5" stroke-linecap="round"/>'+at(-12,-12,socket(kind,0,0),.52)+at(12,-12,socket(kind,0,0),.52));
    res.innerHTML=s+tx(200,166,"↓ 合ったB細胞だけが ふえる",13.5,"#1864ab")+tx(200,254,"↓ 同じ形の抗体を たくさん出す",13.5,"#1864ab")+tx(200,336,"この抗体は、この抗原だけにくっつく",13,"#c92a2a");
    say.innerHTML="⭕ <b>ぴったり！</b> 合ったB細胞だけがふえて、同じ形の抗体を出します。"+(miss?"ほかのB細胞は、反応しませんでした。":"一発正解です。")+"（見つけた数："+win+"）";
  }
  again.onclick=start;start();
};

/* ---------- タップで出る説明 ---------- */
var I={
germ:["病原体","からだに入って病気を起こす細菌やウイルスなど。赤い三角は、免疫が目印にする抗原。"],w1:["① 物理的・化学的防御","皮膚の角質層、粘膜、繊毛、涙のリゾチーム、胃酸など。まず、中に入れない。"],w2:["② 自然免疫","生まれつきのしくみ。相手をくわしく区別せず、すぐに食べたり、こわしたりする。"],w3:["③ 獲得免疫","抗原ごとに、合うリンパ球がはたらく。時間はかかるが、強くて、相手を覚える。"],mem:["記憶細胞","前に出会った抗原に合うリンパ球が、長く残ったもの。次は、すぐにふえてはたらく。"],
en:["炎症","血管が広がり、白血球が集まって起こる。赤くはれて熱をもつのは、たたかっているしるし。"],ves:["血管","マクロファージなどの知らせで広がり、好中球が外へ出やすくなる。"],mac:["マクロファージ","大きな食細胞。食べるだけでなく、サイトカインで仲間を呼ぶ。抗体がついた相手は、もっと食べやすい。"],neu:["好中球","いちばん数の多い白血球。血管からかけつけて、さかんに食べる。"],den:["樹状細胞","枝のような突起をもつ食細胞。食べた病原体の断片を、T細胞に見せる伝令役。"],ag:["抗原","免疫が目印にする物質。図では赤い三角。"],ln:["リンパ節","リンパ球がたくさん集まる場所。ここで、獲得免疫が始まる。"],nk:["NK細胞","ナチュラルキラー細胞。感染細胞や、がん細胞を見つけてこわす。自然免疫のなかま。"],
te:["抗原提示","樹状細胞が、抗原の断片をMHC抗原というお皿にのせて、T細胞に見せること。"],th:["ヘルパーT細胞","免疫の司令塔。B細胞やキラーT細胞、マクロファージを元気にする。"],b:["B細胞","骨髄で育つリンパ球。1個が、1種類の抗原だけを見分ける。"],tk:["キラーT細胞","感染した細胞を、直接こわすリンパ球。"],cy:["サイトカイン","免疫の細胞が、連絡に使うタンパク質。インターロイキンなど。"],
pla:["形質細胞（抗体産生細胞）","B細胞がふえて変身したもの。抗体を大量に出す。"],ab:["抗体","免疫グロブリンという、Y字形のタンパク質。先の部分が、合う抗原だけにくっつく。"],kk:["抗原抗体反応","抗体が抗原にくっつくこと。毒を弱めたり、食べられやすくしたりする。"],body:["からだの細胞","感染していない細胞は、攻撃されない。"],ill:["感染した細胞","中でウイルスがふえている。表面に出た抗原の断片が、目印になる。"],
i1:["1回目の感染","合うリンパ球はまだ少しだけ。ふえるのに時間がかかる。"],r1:["一次応答","1回目の反応。はたらきだすまで、1週間ほどかかる。"],lag:["準備の時間","抗原提示から、リンパ球がふえて、抗体が出るまでの時間。"],i2:["2回目の感染","同じ抗原が、もう一度入ってきたとき。"],r2:["二次応答","記憶細胞がすぐにふえるので、速くて、抗体も多い。"]
};
Object.keys(I).forEach(function(k){K.INFO["m_"+k]=I[k];});
K.FILL.m4={b:["B細胞","キラーT細胞","好中球"],th:["ヘルパーT細胞","NK細胞","B細胞"],pla:["形質細胞（抗体産生細胞）","樹状細胞","マクロファージ"],abs:["抗体","サイトカイン","リゾチーム"],mem:["記憶細胞","好中球","感染した細胞"]};
K.FILL.m5={den:["樹状細胞","B細胞","NK細胞"],k:["キラーT細胞","B細胞","好中球"],th:["ヘルパーT細胞","キラーT細胞","マクロファージ"],mem:["記憶細胞","形質細胞","樹状細胞"]};
K.FILLHIDE.m4=[];K.FILLHIDE.m5=["bang","cant"];
})();
