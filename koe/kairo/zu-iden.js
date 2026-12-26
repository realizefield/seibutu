/* 遺伝の動く図（kairo.js が、遺伝を開くときに読みこむ）
   青い染色体＝父から、ピンクの染色体＝母から。黄色い帯＝優性の遺伝子、白い帯＝劣性の遺伝子 */
(function(){
"use strict";
var K=window.KAIRO_KIT,at=K.at,tx=K.tx,g=K.g,eyes=K.eyes,arrow=K.arrow,pill=K.pill,FIG=K.FIG;
var DAD=["#74c0fc","#1864ab"],MOM=["#ffa8c5","#c2255c"];

/* ---------- 部品の絵 ---------- */
function lab(x,y,t,col,size){return '<g class="b">'+pill(x,y,t,col||"#1e293b","#fff",size||12)+"</g>";}
function band(y,t,w){var d=t.charAt(0)<"a";return '<rect x="'+(-w/2-1)+'" y="'+(y-8)+'" width="'+(w+2)+'" height="16" rx="3" fill="'+(d?"#ffd43b":"#fff")+'" stroke="#495057" stroke-width="1.3"/>'+tx(0,y+4.5,t,13,"#1e293b");}
/* 染色体1本。genes=[[位置,"A"],…]　cut＝そこから下の色をかえる（組換え） */
function rod(x,y,h,c,genes,cut,c2){var w=17,s='<rect x="'+-w/2+'" y="'+-h/2+'" width="'+w+'" height="'+h+'" rx="8.5" fill="'+c[0]+'" stroke="'+c[1]+'" stroke-width="2"/>';
  if(cut!=null)s+='<path d="M'+-w/2+" "+cut+" H"+w/2+" V"+(h/2-8.5)+" a8.5 8.5 0 0 1 "+-w+' 0z" fill="'+c2[0]+'" stroke="'+c2[1]+'" stroke-width="2"/>';
  return at(x,y,s+(genes||[]).map(function(q){return band(q[0],q[1],w);}).join(""));}
/* 複製したあとの染色体（2本がくっついている） */
function dup(x,y,h,c,genes,k){return at(x,y,rod(-9,0,h,c,genes)+rod(9,0,h,c,genes)+'<circle r="5" fill="'+c[1]+'"/>',k);}
function round(x,y,r,s){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#fff" stroke="#f0a35e" stroke-width="3"/>'+(s||"");}
/* エンドウの種子：wr＝しわ、gr＝緑 */
function pea(x,y,k,wr,gr){var f=gr?"#8ce99a":"#ffe066",s=gr?"#2b8a3e":"#e8a200";
  return at(x,y,(wr?'<path d="M-15 -5 Q-14 -14 -6 -12 Q0 -18 6 -12 Q15 -13 14 -4 Q19 2 13 7 Q12 15 4 12 Q-2 18 -7 12 Q-16 12 -14 4 Q-19 0 -15 -5z" fill="'+f+'" stroke="'+s+'" stroke-width="2.2"/><path d="M-9 -7 q3 3 0 6 M9 -8 q-3 3 1 6 M-3 10 q3 -3 6 0" fill="none" stroke="'+s+'" stroke-width="1.6"/>':'<circle r="16" fill="'+f+'" stroke="'+s+'" stroke-width="2.2"/><ellipse cx="-6" cy="-7" rx="4" ry="2.6" fill="#fff" opacity=".8"/>')+eyes(0,-1),k);}
function gam(x,y,t,c,r){return at(x,y,'<circle r="'+(r||17)+'" fill="'+(c?c[0]:"#fff")+'" stroke="'+(c?c[1]:"#868e96")+'" stroke-width="2.4"/>'+tx(0,6,t,t.length>1?15:18));}
function fly(x,y,red,male){var e=red?"#fa5252":"#fff";return at(x,y,'<ellipse cx="-16" cy="6" rx="16" ry="8" fill="#e7f5ff" stroke="#74a9cf" stroke-width="1.4" transform="rotate(-28 -16 6)"/><ellipse cx="16" cy="6" rx="16" ry="8" fill="#e7f5ff" stroke="#74a9cf" stroke-width="1.4" transform="rotate(28 16 6)"/><ellipse cy="12" rx="10" ry="17" fill="#f3c98b" stroke="#a0622d" stroke-width="2"/>'+(male?'<path d="M-9 18 H9 Q8 29 0 29 Q-8 29 -9 18z" fill="#6b4423"/>':'<path d="M-9 10 H9 M-9 18 H9" stroke="#a0622d" stroke-width="2.4"/>')+'<circle cy="-11" r="11" fill="#f3c98b" stroke="#a0622d" stroke-width="2"/><circle cx="-8" cy="-13" r="7" fill="'+e+'" stroke="#a51d1d" stroke-width="2"/><circle cx="8" cy="-13" r="7" fill="'+e+'" stroke="#a51d1d" stroke-width="2"/>');}
/* X染色体・Y染色体（t＝のっている遺伝子） */
function xc(x,y,t,c){return rod(x,y,46,c,t?[[-8,t]]:[])+tx(x,y+36,t?"X":"Y",12.5,c[1]);}
function yc(x,y){return rod(x,y+8,28,DAD)+tx(x,y+36,"Y",12.5,DAD[1]);}
function cellbox(x,y,w,h,f){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="6" fill="'+(f||"#fff")+'" stroke="#adb5bd" stroke-width="1.6"/>';}

/* ---------- 図 ---------- */
FIG.g1=function(){return {h:350,svg:
  '<rect width="400" height="350" fill="#fffdf5"/>'+
  g("cell",round(120,104,88)+tx(196,34,"からだの細胞",13,"#a0622d","start"),"i_cell")+
  g("dad",rod(94,104,104,DAD)+tx(88,174,"父から",12.5,DAD[1]),"i_hom")+g("mom",rod(146,104,104,MOM)+tx(152,174,"母から",12.5,MOM[1]),"i_hom")+
  g("loc",'<path d="M76 84 H214" stroke="#e67700" stroke-width="2.5" stroke-dasharray="5 4"/>'+tx(220,80,"同じ場所＝遺伝子座",13.5,"#a34700","start")+tx(220,100,"A と a は 対立遺伝子",13.5,"#a34700","start"),"i_loc")+
  g("gene",at(94,104,band(-20,"A",17))+at(146,104,band(-20,"a",17)),"i_gene")+
  g("dom",pill(302,136,"A：丸くする（優性）","#ffe066","#5c3d00",13)+pill(302,166,"a：しわにする（劣性）","#f1f3f5","#1e293b",13),"i_dom")+
  [["AA",0,"ホモ"],["Aa",0,"ヘテロ"],["aa",1,"ホモ"]].map(function(q,i){var x=70+i*130;return g("t"+(i+1),'<rect x="'+(x-58)+'" y="204" width="116" height="138" rx="14" fill="#fff" stroke="'+(q[1]?"#adb5bd":"#f0b429")+'" stroke-width="2.4"/>'+rod(x-14,236,42,DAD,[[-2,q[0].charAt(0)]])+rod(x+14,236,42,MOM,[[-2,q[0].charAt(1)]])+tx(x,274,q[0]+"（"+q[2]+"）",14)+pea(x-20,306,.95,q[1])+tx(x+4,311,q[1]?"しわ":"丸",15,"#1e293b","start")+tx(x,336,q[1]?"〔a〕":"〔A〕",12.5,"#495057"),"i_type");}).join(""),
  move:{fd:[rod(0,0,104,DAD),"M-20 60 L94 104",1000],fm:[rod(0,0,104,MOM),"M300 40 L146 104",1000]},flow:{}};};
FIG.g2=function(){var G=[[-8,"A"]],H=[[-8,"a"]];
  function dna(x,y,n){return pill(x,y,n,"#e7f5ff","#0b3d6e",13);}
  return {h:384,svg:'<rect width="400" height="384" fill="#fffdf5"/>'+
  g("c1",round(200,66,56),"i_cell")+g("one",rod(182,66,58,DAD,G)+rod(218,66,58,MOM,H),"i_hom")+g("two",dup(176,66,58,DAD,G)+dup(224,66,58,MOM,H),"i_dup")+
  g("pair",dup(182,66,58,DAD,G)+dup(218,66,58,MOM,H)+lab(320,42,"二価染色体","#a34700",13)+tx(320,72,"相同染色体が ならぶ",12.5,"#a34700"),"i_pair")+
  g("d2",dna(70,40,"DNA量 2"),"i_dna")+g("d4",dna(70,72,"複製して 4"),"i_dna")+
  g("ar1",arrow("M170 122 L132 146","#f08c00",5)+arrow("M230 122 L268 146","#f08c00",5)+lab(200,144,"第一分裂","#1c7ed6",13),"i_d1")+
  g("c2",round(110,196,44,dup(110,196,56,DAD,G))+round(290,196,44,dup(290,196,56,MOM,H)),"i_c2")+
  g("half",tx(200,192,"相同染色体が",12.5,"#1e293b")+tx(200,210,"分かれる",12.5,"#1e293b")+dna(200,236,"2"),"i_dna")+
  g("ar2",arrow("M94 242 L74 268","#f08c00",5)+arrow("M126 242 L146 268","#f08c00",5)+arrow("M274 242 L254 268","#f08c00",5)+arrow("M306 242 L326 268","#f08c00",5)+lab(200,274,"第二分裂","#2b8a3e",13),"i_d2")+
  g("c4",[[58,DAD,G],[152,DAD,G],[248,MOM,H],[342,MOM,H]].map(function(q){return round(q[0],310,33,rod(q[0],310,44,q[1],[[-4,q[2][0][1]]]));}).join(""),"i_c4")+
  g("end",tx(200,366,"細胞が 4個できる。A と a は 1：1",14,"#c92a2a")+dna(200,322,"1"),"i_c4"),
  move:{s1:[dup(0,0,56,DAD,G),"M182 66 L110 196",1300],s2:[dup(0,0,56,MOM,H),"M218 66 L290 196",1300],q1:[rod(0,0,44,DAD,[[-4,"A"]]),"M102 196 L58 310",1200],q2:[rod(0,0,44,DAD,[[-4,"A"]]),"M118 196 L152 310",1200],q3:[rod(0,0,44,MOM,[[-4,"a"]]),"M282 196 L248 310",1200],q4:[rod(0,0,44,MOM,[[-4,"a"]]),"M298 196 L342 310",1200]},flow:{}};};
FIG.g3=function(){var X=150,Y=226;
  function sq(i,j,t,wr){var x=X+j*88,y=Y+i*66;return g("s"+(i*2+j+1),cellbox(x,y,88,66,wr?"#f1f3f5":"#fff9db")+tx(x+26,y+39,t,17)+pea(x+62,y+33,.95,wr),"i_f2");}
  return {h:376,svg:'<rect width="400" height="376" fill="#fffdf5"/>'+
  g("p",tx(20,38,"親",14,"#495057")+pea(112,32,1.1)+tx(112,68,"AA",15)+tx(200,40,"×",22,"#868e96")+pea(288,32,1.1,1)+tx(288,68,"aa",15),"i_p")+
  g("gm",gam(150,94,"A",null,14)+gam(250,94,"a",null,14)+arrow("M124 72 L136 84","#adb5bd",3)+arrow("M276 72 L264 84","#adb5bd",3)+tx(306,99,"配偶子",12.5,"#495057"),"i_gam")+
  g("f1",tx(20,140,"F₁",15,"#495057")+arrow("M164 102 L186 118","#adb5bd",3)+arrow("M236 102 L214 118","#adb5bd",3)+pea(200,138,1.1)+tx(250,144,"Aa",16)+tx(276,144,"すべて丸",13,"#a34700","start"),"i_f1")+
  g("self",tx(20,176,"F₁どうしを かけ合わせる",13,"#1e293b","start"),"i_f1")+
  g("head",gam(194,206,"A",DAD,14)+gam(282,206,"a",DAD,14)+gam(130,259,"A",MOM,14)+gam(130,325,"a",MOM,14)+tx(20,206,"F₂",15,"#495057"),"i_gam")+
  sq(0,0,"AA")+sq(0,1,"Aa")+sq(1,0,"Aa")+sq(1,1,"aa",1)+
  g("ratio",pill(58,262,"丸 3：しわ 1","#ffe066","#8a2b00",14),"i_f2")+g("ratio2",tx(58,300,"AA：Aa：aa",13,"#1e293b")+tx(58,320,"＝1：2：1",14,"#1e293b"),"i_f2"),
  move:{ga:[gam(0,0,"A",null,14),"M112 40 L150 94",900],gb:[gam(0,0,"a",null,14),"M288 40 L250 94",900],fa:[gam(0,0,"A",null,14),"M150 94 L194 138",900],fb:[gam(0,0,"a",null,14),"M250 94 L206 138",900]},flow:{}};};
FIG.g4=function(){return {h:330,svg:'<rect width="400" height="330" fill="#fffdf5"/><g class="tbl"></g><g class="bars"></g>',move:{},flow:{}};};
FIG.g5=function(){var A=[[0,"A"]],a=[[0,"a"]],B=[[0,"B"]],b=[[0,"b"]];
  function way(x,flip){return round(x,176,54)+dup(x-28,162,44,DAD,A,.86)+dup(x+28,162,44,MOM,a,.86)+dup(x-28,206,28,flip?MOM:DAD,flip?b:B,.86)+dup(x+28,206,28,flip?DAD:MOM,flip?B:b,.86)+'<path d="M'+x+' 126 V226" stroke="#f08c00" stroke-width="2" stroke-dasharray="4 4"/>';}
  function out(x,p,q,c,d,t){return round(x,290,36)+rod(x-12,286,40,c,[[0,p]])+rod(x+12,288,28,d,[[0,q]])+'<g class="b">'+pill(x,340,t,"#1e293b","#fff",14)+"</g>";}
  return {h:384,svg:'<rect width="400" height="384" fill="#fffdf5"/>'+
  g("c",round(200,56,50)+rod(172,54,44,DAD,A)+rod(192,54,44,MOM,a)+rod(212,54,28,DAD,B)+rod(230,54,28,MOM,b)+tx(262,40,"AaBb",16,"#1e293b","start")+tx(262,60,"別々の染色体＝独立",12.5,"#a34700","start"),"i_ind")+
  g("w1",arrow("M160 92 L126 116","#adb5bd",4)+way(100,0)+tx(20,116,"ならび方①",12.5,"#1c7ed6","start"),"i_way")+
  g("w2",arrow("M240 92 L274 116","#adb5bd",4)+way(300,1)+tx(380,116,"ならび方②",12.5,"#1c7ed6","end"),"i_way")+
  g("o1",out(50,"A","B",DAD,DAD,"AB"),"i_g4")+g("o4",out(148,"a","b",MOM,MOM,"ab"),"i_g4")+g("o2",out(252,"A","b",DAD,MOM,"Ab"),"i_g4")+g("o3",out(350,"a","B",MOM,DAD,"aB"),"i_g4")+
  g("ratio",tx(200,374,"AB：Ab：aB：ab ＝ 1：1：1：1",15.5,"#c92a2a"),"i_g4"),
  move:{m1:[rod(0,0,40,DAD,A),"M76 162 L38 286",1100],m2:[rod(0,0,28,DAD,B),"M76 206 L62 288",1100],m3:[rod(0,0,40,DAD,A),"M276 162 L240 286",1100],m4:[rod(0,0,28,MOM,b),"M276 206 L264 288",1100]},flow:{}};};
FIG.g6=function(){var T=["AB","Ab","aB","ab"],s="",i,j,cls={AB:[],Ab:[],aB:[],ab:[]};
  function has(p,q,c){return p.indexOf(c)>=0||q.indexOf(c)>=0;}
  for(i=0;i<4;i++)for(j=0;j<4;j++){var p=T[i],q=T[j],wr=!has(p.charAt(0),q.charAt(0),"A"),gr=!has(p.charAt(1),q.charAt(1),"B"),x=62+j*62,y=50+i*62;
    cls[(wr?"a":"A")+(gr?"b":"B")].push(cellbox(x,y,62,62,wr?(gr?"#f1f3f5":"#fff0e0"):(gr?"#e6fcf0":"#fff9db"))+pea(x+31,y+31,1.05,wr,gr));}
  function cnt(y,wr,gr,n,t){return pea(334,y,.8,wr,gr)+tx(354,y+7,n,20,"#c92a2a","start")+tx(334,y+27,t,11.5,"#1e293b");}
  return {h:310,svg:'<rect width="400" height="310" fill="#fffdf5"/>'+
  g("head",T.map(function(t,i){return gam(93+i*62,28,t,DAD,17)+gam(38,81+i*62,t,MOM,17);}).join(""),"i_g4")+
  g("AB",cls.AB.join("")+cnt(60,0,0,"9","丸・黄"),"i_9")+g("Ab",cls.Ab.join("")+cnt(120,0,1,"3","丸・緑"),"i_9")+g("aB",cls.aB.join("")+cnt(180,1,0,"3","しわ・黄"),"i_9")+g("ab",cls.ab.join("")+cnt(240,1,1,"1","しわ・緑"),"i_9"),move:{},flow:{}};};
FIG.g7=function(){var U=-30,L=26,h=110;
  function r(x,y,c,p,q,cut,c2){return rod(x,y,h,c,[[U,p],[L,q]],cut,c2);}
  return {h:372,svg:'<rect width="400" height="372" fill="#fffdf5"/>'+
  g("one",r(182,78,DAD,"A","B")+r(218,78,MOM,"a","b")+tx(250,56,"AとBが 同じ染色体",13,"#a34700","start")+tx(250,76,"＝ 連鎖",15,"#c92a2a","start"),"i_link")+
  g("two",r(155,78,DAD,"A","B")+r(174,78,DAD,"A","B")+r(226,78,MOM,"a","b")+r(245,78,MOM,"a","b"),"i_dup")+
  g("x",r(155,78,DAD,"A","B")+r(245,78,MOM,"a","b")+at(0,0,'<path d="M180 32 V68 C180 84 220 84 220 100 V126" fill="none" stroke="#1864ab" stroke-width="19" stroke-linecap="round"/><path d="M180 32 V68 C180 84 220 84 220 100 V126" fill="none" stroke="#74c0fc" stroke-width="15" stroke-linecap="round"/><path d="M220 32 V68 C220 84 180 84 180 100 V126" fill="none" stroke="#c2255c" stroke-width="19" stroke-linecap="round"/><path d="M220 32 V68 C220 84 180 84 180 100 V126" fill="none" stroke="#ffa8c5" stroke-width="15" stroke-linecap="round"/>'+at(180,48,band(0,"A",17))+at(220,48,band(0,"a",17))+at(220,110,band(0,"B",17))+at(180,110,band(0,"b",17)))+lab(320,72,"乗換え","#e8590c",14)+tx(320,102,"一部が入れかわる",12.5,"#a34700"),"i_x")+
  g("swap",r(155,78,DAD,"A","B")+r(180,78,DAD,"A","b",-2,MOM)+r(220,78,MOM,"a","B",-2,DAD)+r(245,78,MOM,"a","b")+tx(322,84,"まん中の2本が変わった",11.5,"#a34700"),"i_x")+
  g("ar",[[155,58],[180,152],[220,248],[245,342]].map(function(p){return arrow("M"+p[0]+" 142 L"+p[1]+" 172","#adb5bd",4);}).join(""))+
  g("n1",round(58,226,45,at(58,226,r(0,0,DAD,"A","B"),.72)),"i_g4")+g("n2",round(342,226,45,at(342,226,r(0,0,MOM,"a","b"),.72)),"i_g4")+
  g("r1",round(152,226,45,at(152,226,r(0,0,DAD,"A","b",-2,MOM),.72))+lab(152,292,"Ab","#e8590c",14),"i_rec")+g("r2",round(248,226,45,at(248,226,r(0,0,MOM,"a","B",-2,DAD),.72))+lab(248,292,"aB","#e8590c",14),"i_rec")+
  g("nn",lab(58,292,"AB","#1c7ed6",14)+lab(342,292,"ab","#1c7ed6",14),"i_g4")+
  g("rec",'<path d="M106 312 H294" stroke="#e8590c" stroke-width="3"/>'+tx(200,330,"組換え（少ない）",13.5,"#c2410c"),"i_rec")+
  g("ratio",tx(200,360,"AB：Ab：aB：ab ＝ n：1：1：n",15.5,"#c92a2a"),"i_rec"),
  move:{},flow:{}};};
/* 組換え価：左に染色体、右に検定交雑の子100個体 */
var N4=["AB","Ab","aB","ab"];
function bars4(v){return N4.map(function(t,i){var x=196+i*50,h=v[i]*3.4,re=i===1||i===2;return '<rect x="'+(x-17)+'" y="'+(208-h)+'" width="34" height="'+h+'" rx="4" fill="'+(re?"#ffa94d":"#74c0fc")+'" stroke="'+(re?"#d9480f":"#1864ab")+'" stroke-width="1.8"/>'+tx(x,202-h,v[i],15,re?"#c2410c":"#0b3d6e")+tx(x,226,"〔"+t+"〕",12.5);}).join("")+'<path d="M172 208 H372" stroke="#495057" stroke-width="2"/>';}
function dist(r){var d=8+r*2.5;return at(64,0,rod(-20,130,190,DAD,[[-78,"A"],[-78+d+8,"B"]])+rod(20,130,190,MOM,[[-78,"a"],[-78+d+8,"b"]])+'<path d="M42 52 V'+(60+d)+'" stroke="#e67700" stroke-width="3"/><path d="M36 52 H48 M36 '+(60+d)+' H48" stroke="#e67700" stroke-width="3"/>'+tx(48,62+d/2,"距離",12.5,"#a34700","start"));}
FIG.g8=function(){return {h:330,svg:'<rect width="400" height="330" fill="#fffdf5"/>'+
  g("cr",tx(200,24,"AaBb × aabb（検定交雑）の子 100個体",14),"i_test")+
  g("chr",dist(10),"i_link")+g("bars",bars4([45,5,5,45]),"i_test")+g("re",'<rect x="222" y="164" width="98" height="70" rx="12" fill="none" stroke="#e8590c" stroke-width="3"/>'+tx(271,154,"組換え",13.5,"#c2410c"),"i_rec")+
  g("fo",'<rect x="20" y="246" width="360" height="74" rx="14" fill="#fff" stroke="#e8590c" stroke-width="2.4"/>'+tx(200,272,"組換え価 ＝ 組換えの数 ÷ 全体の数 × 100",14)+tx(200,304,"(5＋5) ÷ 100 × 100 ＝ 10％",19,"#c92a2a"),"i_val")+
  '<g class="sim"></g>',move:{},flow:{}};};
FIG.g9=function(){
  function cross(n,o){ /* o: 母の遺伝子, 父の遺伝子 */
    var mo=o[0],fa=o[1],R=function(t){return t==="W";};
    return g(n+"p",fly(80,42,R(mo))+xc(124,38,mo,MOM)+xc(146,38,mo,MOM)+tx(80,96,(R(mo)?"赤眼":"白眼")+"の雌",13.5)+tx(200,46,"×",22,"#868e96")+fly(254,42,R(fa),1)+xc(302,38,fa,DAD)+yc(326,38)+tx(258,96,(R(fa)?"赤眼":"白眼")+"の雄",13.5),"i_fly")+
    g(n+"d",'<rect x="16" y="196" width="176" height="140" rx="16" fill="#fff" stroke="#f0b429" stroke-width="2.4"/>'+tx(104,216,"娘（雌）",13.5,"#a34700")+fly(60,252,R(mo)||R(fa))+xc(114,254,mo,MOM)+xc(146,254,fa,DAD)+tx(104,324,"すべて"+(R(mo)||R(fa)?"赤眼":"白眼"),15,"#c92a2a"),"i_fly")+
    g(n+"s",'<rect x="208" y="196" width="176" height="140" rx="16" fill="#fff" stroke="#f0b429" stroke-width="2.4"/>'+tx(296,216,"息子（雄）",13.5,"#a34700")+fly(252,252,R(mo),1)+xc(306,254,mo,MOM)+yc(338,254)+tx(296,324,"すべて"+(R(mo)?"赤眼":"白眼"),15,"#c92a2a"),"i_fly");}
  return {h:350,svg:'<rect width="400" height="350" fill="#fffdf5"/>'+
  g("in",xc(150,60,"W",MOM)+xc(190,60,"W",MOM)+tx(170,126,"雌：Xが2本",14)+xc(262,60,"W",DAD)+yc(302,60)+tx(282,126,"雄：Xは1本だけ",14)+tx(90,62,"X染色体に",12.5,"#a34700")+tx(90,80,"のっている",12.5,"#a34700"),"i_x1")+
  g("law",at(200,190,'<rect x="-180" y="-34" width="360" height="124" rx="16" fill="#fff" stroke="#e8590c" stroke-width="2.4"/>')+tx(200,188,"息子の X は、かならず 母 から",18,"#c92a2a")+tx(200,222,"W：赤眼（優性）　w：白眼（劣性）",14.5)+tx(200,252,"雄は 1つの遺伝子で 眼の色が決まる",14.5),"i_x1")+
  cross("a",["w","W"])+cross("b",["W","w"])+
  g("mo",arrow("M140 104 C160 150 250 160 292 190","#c2255c",5)+arrow("M122 104 L112 190","#c2255c",5),"i_x1")+g("fa",arrow("M300 104 C260 140 180 150 146 190","#1864ab",5)+arrow("M332 104 L340 190","#1864ab",4,"6 5"),"i_x1"),move:{},flow:{}};};

/* ---------- 自分で動かす：かけ合わせ ---------- */
function row(o,title){var d=o.el("div","krrow","<span>"+title+"</span>");o.box.appendChild(d);return d;}
K.PLAY.kakeawase=function(o){
  var G=["AA","Aa","aa"],p=["Aa","Aa"],n=[0,0],tbl=o.fig.querySelector(".tbl"),bar=o.fig.querySelector(".bars"),last=[];
  function kids(){var r=[];p[1].split("").forEach(function(m){p[0].split("").forEach(function(f){r.push([f,m].sort().join(""));});});return r;}
  function draw(){
    var k=kids(),w=k.filter(function(t){return t==="aa";}).length,s="",X=84,Y=74;
    s+=tx(170,20,"親1（"+p[0]+"）",13.5,DAD[1])+tx(30,66,"親2",13.5,MOM[1])+tx(30,84,"（"+p[1]+"）",13.5,MOM[1]);
    p[0].split("").forEach(function(t,i){s+=gam(X+40+i*80,48,t,DAD,15);});p[1].split("").forEach(function(t,i){s+=gam(X-22,Y+34+i*68,t,MOM,15);});
    k.forEach(function(t,i){var x=X+i%2*80,y=Y+(i>>1)*68,a=t==="aa";s+=cellbox(x,y,80,68,a?"#f1f3f5":"#fff9db")+tx(x+24,y+40,t,16)+pea(x+56,y+34,.9,a);});
    s+=pill(164,236,"予想　丸："+"しわ ＝ "+(w===0?"すべて丸":w===4?"すべてしわ":(4-w)/(w===2?2:1)+"："+w/(w===2?2:1)),"#ffe066","#8a2b00",14);
    tbl.innerHTML=s;
    var all=n[0]+n[1],b=tx(326,20,"まいた種子 "+all+"個",13);
    [["丸",0],["しわ",1]].forEach(function(q,i){var h=all?n[i]/all*170:0,x=296+i*62;b+='<rect x="'+(x-20)+'" y="'+(214-h)+'" width="40" height="'+h+'" rx="4" fill="'+(i?"#ced4da":"#ffd43b")+'" stroke="#868e96" stroke-width="1.6"/>'+tx(x,208-h,n[i],16,"#c92a2a")+pea(x,238,.8,q[1])+tx(x,266,q[0],13);});
    b+='<path d="M270 214 H384" stroke="#495057" stroke-width="2"/>';
    b+=tx(20,274,"いま出た種子",12.5,"#495057","start");last.slice(-12).forEach(function(a,i){b+=pea(32+i*30,302,.8,a);});
    bar.innerHTML=b;
  }
  function choose(i,title){var d=row(o,title);G.forEach(function(t){var b=o.el("button","",t);b.setAttribute("aria-label",title+"を "+t+" にする");b.setAttribute("aria-pressed",p[i]===t);b.onclick=function(){p[i]=t;n=[0,0];last=[];[].forEach.call(d.querySelectorAll("button"),function(x){x.setAttribute("aria-pressed",x===b);});say.innerHTML="表を見て、丸としわの比を<b>予想</b>してから、種子をまこう。";draw();};d.appendChild(b);});}
  choose(0,"親1");choose(1,"親2");
  var d=row(o,"種子"),say=o.el("p","krsay","はじめは Aa × Aa。まず「1つぶ」を何回かおして、そのあと「100つぶ」をおしてみよう。");say.setAttribute("aria-live","polite");
  function sow(c){var k=kids(),i;for(i=0;i<c;i++){var a=k[Math.floor(Math.random()*4)]==="aa"?1:0;n[a]++;last.push(a);}last=last.slice(-12);draw();
    var all=n[0]+n[1],w=k.filter(function(t){return t==="aa";}).length;
    say.innerHTML=w===0?"優性の遺伝子 A がかならず入るので、<b>すべて丸</b>になります。":w===4?"A がないので、<b>すべてしわ</b>です。":all<20?"少ないうちは、比が<b>ばらつきます</b>。1つぶごとに、くじ引きだからです。":"丸：しわ ＝ <b>"+(n[1]?(n[0]/n[1]).toFixed(2):n[0])+"：1</b>。数がふえるほど、予想の "+(w===1?"3：1":"1：1")+" に近づきます。";}
  [[1,"1つぶ"],[10,"10つぶ"],[100,"100つぶ"]].forEach(function(q){var b=o.el("button","",q[1]+"まく");b.onclick=function(){sow(q[0]);};d.appendChild(b);});
  o.box.appendChild(say);draw();
};
/* ---------- 自分で動かす：遺伝子の距離と組換え価 ---------- */
K.PLAY.kyori=function(o){
  var sim=o.fig.querySelector(".sim"),d=row(o,"距離"),i=o.el("input"),say=o.el("p","krsay");
  ["chr","bars","re","fo"].forEach(function(n){o.cue("-"+n,false);});
  i.type="range";i.min=0;i.max=50;i.step=2;i.value=10;i.setAttribute("aria-label","AとBの距離");d.appendChild(i);o.box.appendChild(say);
  function draw(){
    var r=+i.value,a=(100-r)/2,b=r/2;i.setAttribute("aria-valuetext","組換え価 "+r+"パーセント");
    sim.innerHTML=dist(r)+bars4([a,b,b,a])+'<rect x="20" y="246" width="360" height="74" rx="14" fill="#fff" stroke="#e8590c" stroke-width="2.4"/>'+tx(200,272,"("+b+"＋"+b+") ÷ 100 × 100",15)+tx(200,304,"組換え価 "+r+"％",20,"#c92a2a");
    say.innerHTML=r===0?"ぴったりくっついていると、<b>組換えは起こりません</b>（完全連鎖）。Ab と aB は 0 です。":r>=50?"とても遠いと 1：1：1：1。<b>独立と見分けがつきません</b>。組換え価は、これより大きくなりません。":r<=20?"近いので、間で乗換えが<b>起こりにくい</b>。オレンジ（組換え）は少なめです。":"遠いほど、間で乗換えが<b>起こりやすい</b>。オレンジ（組換え）がふえました。";
  }
  i.oninput=draw;draw();
};

/* ---------- タップで出る説明 ---------- */
var I={
cell:["からだの細胞","染色体を2本1組でもつ（2n）。"],hom:["相同染色体","形と大きさが同じ2本。1本は父から、もう1本は母から受けつぐ。"],gene:["遺伝子","形や性質を決める情報。図では、染色体の上の帯。"],loc:["遺伝子座と対立遺伝子","染色体の決まった場所が遺伝子座。同じ場所にある、型のちがう遺伝子が、対立遺伝子。"],dom:["優性・劣性","Aa のときに現れるほうが優性（顕性）、かくれるほうが劣性（潜性）。すぐれている、という意味ではない。"],type:["遺伝子型と表現型","遺伝子の組み合わせが遺伝子型（AAなど）。目に見える形質が表現型（〔A〕など）。"],
dup:["複製された染色体","同じものが2本くっついた形。A の複製は A、a の複製は a。"],pair:["二価染色体","相同染色体がならんでくっついた（対合した）もの。"],dna:["細胞1個のDNA量","G₁期の体細胞を2とすると、複製で4、第一分裂で2、第二分裂で1になる。"],d1:["第一分裂","相同染色体どうしが分かれる。染色体の数が半分になる。"],d2:["第二分裂","くっついていた2本（染色分体）が分かれる。その前に、DNAの複製はない。"],c2:["第一分裂のあと","染色体はもう1本ずつ（n）。まだ2本がくっついた形。"],c4:["配偶子になる細胞","染色体は1本ずつ（n）。A をもつものと、a をもつものが、2個ずつ。"],
p:["純系の親","AA と aa。何代かけ合わせても、同じ形質が出る。"],gam:["配偶子","卵や精子（花粉の中の精細胞）。遺伝子を1つずつもつ。"],f1:["雑種第一代（F₁）","純系どうしの子。すべて Aa で、すべて丸。"],f2:["雑種第二代（F₂）","F₁どうしの子。丸：しわ＝3：1。"],
ind:["独立","A と B が、別々の染色体にあること。"],way:["染色体のならび方","どちら向きにならぶかは偶然。①と②は、同じ割合で起こる。"],g4:["配偶子の種類","AaBb からは、AB・Ab・aB・ab の4種類。"],9:["F₂の表現型","丸・黄 9、丸・緑 3、しわ・黄 3、しわ・緑 1。"],
link:["連鎖","2つの遺伝子が、同じ染色体にあること。いっしょに動く。"],x:["乗換え","第一分裂の前期に、相同染色体の一部が入れかわること。"],rec:["組換え","乗換えの結果、遺伝子の組み合わせが変わること。"],test:["検定交雑","劣性ホモ（aabb）とかけ合わせること。子の表現型の比が、そのまま配偶子の比になる。"],val:["組換え価","組換えを起こした配偶子の割合。0％以上、50％未満。"],
fly:["ショウジョウバエ","モーガンが遺伝の研究に使ったハエ。ふつうは赤眼で、白眼は劣性。"],x1:["X染色体と性","雌は XX、雄は XY。息子は、X を母から、Y を父から受けつぐ。"]
};
Object.keys(I).forEach(function(k){K.INFO["i_"+k]=I[k];});
K.FILL.g2={pair:["二価染色体","性染色体","染色分体"],ar1:["第一分裂","第二分裂","体細胞分裂"],ar2:["第二分裂","第一分裂","受精"]};
K.FILL.g7={x:["乗換え","受精","複製"],r1:["Ab（組換え）","AB","ab"],r2:["aB（組換え）","AB","ab"]};
K.FILLHIDE.g2=["one","two","d2","d4"];K.FILLHIDE.g7=["one","two","swap"];
})();
