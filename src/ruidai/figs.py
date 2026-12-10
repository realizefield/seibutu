# 類題用のオリジナル図（SVG）。明るい色＋重要部分を黄色で強調。
import math
G='#1fb070';O='#ff9b3d';B='#4d8dff';P='#a074f5';R='#ff3b4e';Y='#ffd93d';INK='#2b2b2b'
FONT='font-family="Hiragino Sans,Meiryo,sans-serif"'

def svg(w,h,body,label):
    return (f'<figure class="pf"><svg viewBox="0 0 {w} {h}" role="img" aria-label="{label}" {FONT} '
            f'style="max-width:{w}px;width:100%;height:auto;background:#fff;border-radius:10px">{body}</svg></figure>')

def lab(x,y,t,ax,ay,size=15,anchor='middle',col=INK):
    """ラベル t を (x,y) に置き、(ax,ay) へ引き出し線を引く"""
    return (f'<line x1="{x}" y1="{y-5}" x2="{ax}" y2="{ay}" stroke="#555" stroke-width="1.2"/>'
            f'<circle cx="{ax}" cy="{ay}" r="2.5" fill="#555"/>'
            f'<text x="{x}" y="{y}" font-size="{size}" text-anchor="{anchor}" fill="{col}" font-weight="700">{t}</text>')

def txt(x,y,t,size=14,anchor='middle',col=INK,w=400):
    return f'<text x="{x}" y="{y}" font-size="{size}" text-anchor="{anchor}" fill="{col}" font-weight="{w}">{t}</text>'

def ept(cx,cy,rx,ry,deg):
    a=math.radians(deg);return (round(cx+rx*math.cos(a),1),round(cy+ry*math.sin(a),1))

def mito(cx,cy,rx=120,ry=62):
    s=f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="#fff4e6" stroke="{O}" stroke-width="4"/>'
    s+=f'<ellipse cx="{cx}" cy="{cy}" rx="{rx-13}" ry="{ry-13}" fill="#ffe0e6" stroke="{R}" stroke-width="3"/>'
    for i,dx in enumerate([-72,-36,0,36,72]):
        top=(i%2==0)
        h=ry-13-8
        y0=cy-(ry-13) if top else cy+(ry-13)-h*0.95
        hh=h*0.95+4
        if top: y0-=4
        s+=f'<rect x="{cx+dx-5}" y="{y0:.1f}" width="10" height="{hh:.1f}" rx="5" fill="#fff4e6" stroke="{R}" stroke-width="3"/>'
    # 内膜の線を上から重ね直してつなぎ目を消す
    return s

def chloro(cx,cy,rx=125,ry=64):
    s=f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="#f2fff7" stroke="{G}" stroke-width="4"/>'
    s+=f'<ellipse cx="{cx}" cy="{cy}" rx="{rx-9}" ry="{ry-9}" fill="#dff7e9" stroke="{G}" stroke-width="2.5"/>'
    stacks=[(-72,6),(-20,-14),(30,10),(80,-6)]
    for dx,dy in stacks:
        for k in range(4):
            s+=f'<rect x="{cx+dx-17}" y="{cy+dy-16+k*8}" width="34" height="7" rx="3.5" fill="#7fd6a4" stroke="#0f8a52" stroke-width="1.3"/>'
    for (a,b) in zip(stacks,stacks[1:]):
        s+=f'<line x1="{cx+a[0]+17}" y1="{cy+a[1]}" x2="{cx+b[0]-17}" y2="{cy+b[1]}" stroke="#0f8a52" stroke-width="2"/>'
    return s

def fig_ex1():
    b=mito(150,110)+chloro(450,110)
    b+=txt(150,205,'（P）',16,w=700)+txt(450,205,'（Q）',16,w=700)
    b+=lab(70,30,'a',150-72,110-28)          # クリステ
    b+=lab(235,30,'b',150+50,110+10)           # マトリックス
    b+=lab(330,30,'c',450-20,110-14)           # グラナ（積み重なり）
    b+=lab(560,30,'d',450+50,110+40)           # ストロマ
    b+=lab(560,190,'e',450+80+10,110-6+3)      # チラコイド（1枚）
    return svg(600,215,b,'2つの細胞小器官PとQの模式図')

def fig_34():
    cx,cy=230,120
    b=mito(cx,cy,150,78)
    b+=lab(40,30,'ア',cx-55,cy+5)                       # マトリックス
    p=ept(cx,cy,150-13,78-13,200);b+=lab(30,200,'イ',*p) # 内膜
    p=ept(cx,cy,150-6,78-6,-30);b+=lab(420,30,'ウ',*p)   # 膜間
    p=ept(cx,cy,150,78,20);b+=lab(430,200,'エ',*p)       # 外膜
    return svg(460,225,b,'ミトコンドリアの断面の模式図')

def flask(x,label,liquid):
    s=f'<path d="M{x-12} 60 v40 l-48 90 q-4 12 10 12 h100 q14 0 10 -12 l-48 -90 v-40 z" fill="#eef6ff" stroke="{B}" stroke-width="3"/>'
    for i in range(7):
        s+=f'<ellipse cx="{x-36+i*12}" cy="{194-(i%2)*6}" rx="6" ry="4" fill="#e8c27a" stroke="#a87b2f"/>'
    s+=f'<rect x="{x-9}" y="130" width="18" height="26" rx="2" fill="#fff" stroke="#888"/><rect x="{x-8}" y="142" width="16" height="13" fill="{"#c9b6ff" if liquid=="KOH" else "#bfe3ff"}"/>'
    s+=f'<line x1="{x}" y1="100" x2="{x}" y2="130" stroke="#888" stroke-width="1.5"/>'
    s+=f'<rect x="{x-16}" y="50" width="32" height="14" rx="3" fill="#b57b4a"/>'
    s+=f'<path d="M{x} 50 V30 H{x+110}" fill="none" stroke="#666" stroke-width="3"/>'
    s+=f'<line x1="{x+40}" y1="24" x2="{x+40}" y2="36" stroke="#999"/><line x1="{x+60}" y1="24" x2="{x+60}" y2="36" stroke="#999"/><line x1="{x+80}" y1="24" x2="{x+80}" y2="36" stroke="#999"/><line x1="{x+100}" y1="24" x2="{x+100}" y2="36" stroke="#999"/>'
    s+=f'<rect x="{x+86}" y="26" width="10" height="8" rx="3" fill="{R}"/>'
    s+=txt(x,236,label,16,w=700)
    s+=txt(x+60,144,'水酸化カリウム水溶液' if liquid=='KOH' else '水',13,'start')
    s+=f'<line x1="{x+58}" y1="140" x2="{x+10}" y2="146" stroke="#555"/>'
    return s

def fig_flask(l1,l2,label):
    b=flask(110,l1,'KOH')+flask(400,l2,'W')
    b+=txt(300,20,'着色液の位置で気体の増減を読む',13,col='#555')
    b+=lab(250,220,'発芽種子',400-30,190,13)
    return svg(560,245,b,label)

def smooth(pts):
    d=f'M{pts[0][0]:.1f} {pts[0][1]:.1f}'
    for i in range(len(pts)-1):
        p0=pts[i-1] if i>0 else pts[i];p1=pts[i];p2=pts[i+1];p3=pts[i+2] if i+2<len(pts) else p2
        c1=(p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6);c2=(p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6)
        d+=f' C{c1[0]:.1f} {c1[1]:.1f} {c2[0]:.1f} {c2[1]:.1f} {p2[0]:.1f} {p2[1]:.1f}'
    return d

def fig_41():
    X=lambda nm:50+(nm-400)*0.8; Yv=lambda v:220-v*160
    b=f'<line x1="50" y1="220" x2="300" y2="220" stroke="#333"/><line x1="50" y1="220" x2="50" y2="50" stroke="#333"/>'
    for nm in (400,500,600,700):
        b+=f'<line x1="{X(nm)}" y1="220" x2="{X(nm)}" y2="225" stroke="#333"/>'+txt(X(nm),240,str(nm),12)
    b+=txt(175,258,'光の波長（nm）',13)+f'<text x="20" y="140" font-size="13" transform="rotate(-90 20 140)" text-anchor="middle">光の吸収率</text>'
    curves={'ア':(O,[(400,.3),(425,.55),(450,.85),(478,.8),(500,.4),(520,.06),(545,0),(700,0)]),
            'イ':(G,[(400,.45),(430,1),(450,.55),(480,.15),(550,.05),(600,.12),(640,.35),(662,.8),(680,.3),(700,.05)]),
            'ウ':(B,[(400,.25),(430,.45),(455,.95),(475,.5),(500,.1),(560,.05),(600,.1),(625,.25),(645,.56),(660,.25),(680,.05),(700,.02)])}
    lp={'ア':(505,.62),'イ':(675,.82),'ウ':(615,.48)}
    for k,(c,pts) in curves.items():
        b+=f'<path d="{smooth([(X(a),Yv(v)) for a,v in pts])}" fill="none" stroke="{c}" stroke-width="3"/>'
        b+=txt(X(lp[k][0]),Yv(lp[k][1]),k,15,col=c,w=700)
    b+=txt(175,30,'図1 吸収スペクトル',14,w=700)
    # 図2 薄層クロマトグラフィー
    ox=400;o_y=280;cm=22
    b+=f'<rect x="{ox-45}" y="40" width="90" height="260" rx="4" fill="#fafafa" stroke="#999"/>'
    b+=f'<line x1="{ox-45}" y1="{o_y}" x2="{ox+45}" y2="{o_y}" stroke="#999" stroke-dasharray="4 3"/>'
    b+=f'<line x1="{ox-45}" y1="{o_y-10*cm}" x2="{ox+45}" y2="{o_y-10*cm}" stroke="{B}" stroke-dasharray="4 3"/>'
    b+=txt(ox+52,o_y+4,'原点',12,'start')+txt(ox+52,o_y-10*cm+4,'展開液の先端',12,'start')
    spots=[('p',9.5,'#ff9b3d'),('q',7.6,'#ffd93d'),('r',7.0,'#2aa889'),('s',6.2,'#a6d35a')]
    for n,d,c in spots:
        yy=o_y-d*cm
        b+=f'<ellipse cx="{ox}" cy="{yy}" rx="13" ry="5" fill="{c}" stroke="#666" stroke-width=".8"/>'+txt(ox-24,yy+5,n,14,'end',w=700)
    # ものさし
    rx_=ox+120
    b+=f'<line x1="{rx_}" y1="{o_y}" x2="{rx_}" y2="{o_y-10*cm}" stroke="#333"/>'
    for n,d,c in spots+[('',10.0,'')]:
        yy=o_y-d*cm
        b+=f'<line x1="{rx_-4}" y1="{yy}" x2="{rx_+4}" y2="{yy}" stroke="#333"/>'+txt(rx_+8,yy+4,f'{d:.1f} cm',11,'start')
    b+=txt(rx_+8,o_y+4,'0',11,'start')
    b+=txt(ox+30,30,'図2 薄層クロマトグラフィー',14,w=700)
    return svg(580,310,b,'光合成色素の吸収スペクトルと薄層クロマトグラフィーの結果')

def fig_42():
    cx,cy,r=280,130,80
    b=f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{G}" stroke-width="4"/>'
    for deg in (45,165,285):
        x,y=ept(cx,cy,r,r,deg);a=math.radians(deg)
        tx,ty=-math.sin(a),math.cos(a)
        b+=f'<path d="M{x-8*tx-6*math.cos(a)} {y-8*ty-6*math.sin(a)} L{x+8*tx} {y+8*ty} L{x-8*tx+6*math.cos(a)} {y-8*ty+6*math.sin(a)}" fill="none" stroke="{G}" stroke-width="4"/>'
    nodes={'（X）':(-90,'C₅'),'（Y）':(30,'C₃'),'（Z）':(150,'C₃')}
    for k,(deg,c) in nodes.items():
        x,y=ept(cx,cy,r,r,deg)
        b+=f'<rect x="{x-34}" y="{y-17}" width="68" height="34" rx="10" fill="#fff" stroke="{O}" stroke-width="3"/>'+txt(x,y+5,f'{k} {c}',14,w=700)
    x,y=ept(cx,cy,r,r,-30);b+=f'<line x1="{x+70}" y1="{y-40}" x2="{x+6}" y2="{y-4}" stroke="{B}" stroke-width="3" marker-end="url(#ah)"/>'+txt(x+76,y-44,'CO₂',15,'start',B,700)+txt(x+34,y+16,'①',15,w=700)
    x,y=ept(cx,cy,r,r,90);b+=f'<rect x="{x+20}" y="{y+18}" width="120" height="28" rx="8" fill="#fff7cc" stroke="{Y}" stroke-width="3" class="keybox"/>'+txt(x+80,y+37,'ATP・NADPH',14,w=700)+f'<line x1="{x+30}" y1="{y+18}" x2="{x+10}" y2="{y+4}" stroke="#999" stroke-width="2"/>'
    x2,y2=ept(cx,cy,r,r,90);b+=txt(x2+52,y2-10,'②',15,w=700)
    x,y=ept(cx,cy,r,r,150);b+=f'<line x1="{x-30}" y1="{y+14}" x2="{x-80}" y2="{y+50}" stroke="{P}" stroke-width="3" marker-end="url(#ah)"/>'+txt(x-84,y+68,'有機物（スクロースなど）へ',13,'middle',P,700)+txt(x-40,y+46,'③',15,w=700)
    x,y=ept(cx,cy,r,r,210);b+=txt(x-24,y,'④',15,w=700)+txt(x-24,y+18,'ATP',12,col='#666')
    b='<defs><marker id="ah" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 z" fill="#555"/></marker></defs>'+b
    return svg(500,265,b,'カルビン・ベンソン回路の模式図')

def fig_43():
    b='<defs><marker id="ah3" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 z" fill="#555"/></marker></defs>'
    b+='<rect x="20" y="40" width="580" height="80" fill="#e9f8ff"/>'+txt(30,62,'X側',15,'start',w=700)
    b+='<rect x="20" y="160" width="580" height="80" fill="#f5efff"/>'+txt(30,232,'Y側',15,'start',w=700)
    b+='<rect x="20" y="120" width="580" height="40" fill="#fff3d6"/>'
    for y in (124,156):
        b+=f'<line x1="20" y1="{y}" x2="600" y2="{y}" stroke="#d9a441" stroke-width="2"/>'
    comps=[('A',130,G),('B',250,'#8aa4c8'),('C',370,G)]
    for n,x,c in comps:
        b+=f'<rect x="{x-32}" y="100" width="64" height="80" rx="18" fill="{c}" opacity=".9" stroke="#2b6" stroke-width="1"/>'+txt(x,146,n,18,col='#fff',w=700)
    b+=f'<rect x="488" y="110" width="44" height="60" rx="8" fill="{O}"/><circle cx="510" cy="88" r="26" fill="{O}"/>'+txt(510,94,'D',18,col='#fff',w=700)
    for x in (130,370):
        b+=f'<path d="M{x-60} 20 L{x-36} 60" stroke="{Y}" stroke-width="6" stroke-linecap="round" class="key"/>'+txt(x-70,18,'光',13,col='#b38a00',w=700)
    b+=f'<path d="M130 210 q-40 20 -70 0" fill="none" stroke="#555" stroke-width="2.5" marker-end="url(#ah3)"/>'+txt(95,252,'①',16,w=700)
    b+=f'<path d="M165 140 H215 M285 140 H335" stroke="{R}" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#ah3)"/>'+txt(250,198,'②（破線）',13,col=R,w=700)
    b+=f'<path d="M370 70 q40 -30 80 -10" fill="none" stroke="#555" stroke-width="2.5" marker-end="url(#ah3)"/>'+txt(420,40,'③',16,w=700)
    b+=f'<path d="M545 80 q30 -10 45 10" fill="none" stroke="#555" stroke-width="2.5" marker-end="url(#ah3)"/>'+txt(575,62,'④',16,w=700)
    b+=f'<path d="M520 230 V190" stroke="#777" stroke-width="2" marker-end="url(#ah3)"/>'+txt(540,236,'H⁺',13,'start')
    return svg(620,262,b,'膜にある光合成の反応系の模式図')

def fig_50():
    X=lambda d:60+d*24; Yv=lambda v:220-v*160
    b=f'<line x1="60" y1="220" x2="400" y2="220" stroke="#333"/><line x1="60" y1="220" x2="60" y2="50" stroke="#333"/><line x1="400" y1="220" x2="400" y2="50" stroke="#333"/>'
    for d in range(0,15,2):
        b+=f'<line x1="{X(d)}" y1="220" x2="{X(d)}" y2="225" stroke="#333"/>'+txt(X(d),240,str(d),12)
    b+=txt(230,258,'培養日数（日）',13)
    b+=f'<text x="28" y="135" font-size="13" transform="rotate(-90 28 135)" text-anchor="middle" fill="{B}" font-weight="700">酵母の数（相対値）</text>'
    b+=f'<text x="430" y="135" font-size="13" transform="rotate(-90 430 135)" text-anchor="middle" fill="{O}" font-weight="700">エタノール濃度（相対値）</text>'
    yeast=[(d,1/(1+math.exp(-(d-4.2)*1.1))*0.95+0.03) for d in [0,1,2,3,4,5,6,7,8,9,10,12,14]]
    alc=[(0,0),(4,0),(5,.04),(6,.14),(8,.36),(10,.58),(12,.76),(14,.9)]
    b+=f'<path d="{smooth([(X(d),Yv(v)) for d,v in yeast])}" fill="none" stroke="{B}" stroke-width="3.5"/>'
    b+=f'<path d="{smooth([(X(d),Yv(v)) for d,v in alc])}" fill="none" stroke="{O}" stroke-width="3.5" stroke-dasharray="8 5"/>'
    b+=txt(X(2.2),Yv(.75),'酵母の数',13,col=B,w=700)+txt(X(10.5),Yv(.35),'エタノール',13,col=O,w=700)
    return svg(460,265,b,'酵母の数とエタノール濃度の変化のグラフ')

def mini(x,y,w,h,pts,name):
    s=f'<line x1="{x}" y1="{y+h}" x2="{x+w}" y2="{y+h}" stroke="#333"/><line x1="{x}" y1="{y+h}" x2="{x}" y2="{y}" stroke="#333"/>'
    s+=f'<path d="{smooth([(x+a*w,y+h-v*h) for a,v in pts])}" fill="none" stroke="{G}" stroke-width="3"/>'
    s+=txt(x+w/2,y-8,name,15,w=700)+txt(x+w/2,y+h+16,'処理温度 0 → 80℃',11)+f'<text x="{x-8}" y="{y+h/2}" font-size="11" text-anchor="middle" transform="rotate(-90 {x-8} {y+h/2})">V</text>'
    return s

def fig_52():
    b='<line x1="60" y1="200" x2="300" y2="200" stroke="#333"/><line x1="60" y1="200" x2="60" y2="40" stroke="#333"/>'
    A=[(0,0),(.1,.25),(.25,.5),(.45,.68),(.7,.76),(1,.78)]
    b+=f'<path d="{smooth([(60+a*240,200-v*150) for a,v in A])}" fill="none" stroke="{B}" stroke-width="3.5"/>'
    b+=f'<line x1="60" y1="{200-.62*150}" x2="300" y2="{200-.62*150}" stroke="{O}" stroke-width="3.5"/>'
    b+=txt(250,200-.84*150,'グラフ①',13,col=B,w=700)+txt(250,200-.62*150+20,'グラフ②',13,col=O,w=700)
    b+=txt(180,222,'CO₂濃度',13)+'<text x="34" y="120" font-size="13" transform="rotate(-90 34 120)" text-anchor="middle">O₂発生速度</text>'
    b+=txt(180,24,'図1',14,w=700)
    b2=''
    panels=[('a',[(0,.1),(.15,.45),(.31,.9),(.5,.45),(.7,.05),(1,0)]),
            ('b',[(0,.1),(.3,.3),(.6,.6),(.85,.85),(1,.9)]),
            ('c',[(0,.85),(.25,.85),(.45,.8),(.55,.5),(.65,.12),(.8,0),(1,0)]),
            ('d',[(0,.6),(.5,.6),(1,.6)])]
    for i,(n,pts) in enumerate(panels):
        b2+=mini(380+(i%2)*170,40+(i//2)*120,130,70,pts,n)
    b+=b2+txt(535,24,'図2',14,w=700)
    return svg(720,280,b,'CO₂濃度とO₂発生速度のグラフ、および処理温度と反応速度のグラフ')

def fig_53():
    b=mito(150,115,125,64)+chloro(460,115,130,66)
    p=ept(150,115,125,64,-140);b+=lab(30,30,'a',*p)
    p=ept(150,115,125-6,64-6,-60);b+=lab(140,22,'b',*p)
    p=ept(150,115,125-13,64-13,155);b+=lab(30,205,'c',*p)
    b+=lab(200,210,'d',150+52,115+12)
    p=ept(460,115,130,66,-130);b+=lab(330,25,'e',*p)
    p=ept(460,115,130-9,66-9,40);b+=lab(600,205,'f',*p)
    b+=lab(470,215,'g',460+5,115+40)
    b+=lab(600,25,'h',460+80+12,115-6-16+8+3)
    b+=txt(150,232,'ミトコンドリア',13,col='#666')+txt(460,232,'葉緑体',13,col='#666')
    return svg(630,242,b,'ミトコンドリアと葉緑体の模式図')
