import sys,re
CSS_OLD='header.top{background:var(--band);color:#fff;padding:28px 0 0}'
CSS_NEW='''header.top{background:linear-gradient(135deg,light-dark(#dff7ea,#12352a),light-dark(#fff6d6,#2a2a14));color:var(--ink);padding:28px 0 0}
header.top h1{color:var(--green)}
.hero{box-shadow:0 -2px 0 var(--line)}
.fig{background:light-dark(#f2fbf6,#18221e)!important;border:2px solid light-dark(#cdeedd,#2c3933)}
svg .key{filter:drop-shadow(0 0 5px #ffd93d) drop-shadow(0 0 3px #ffd93d) drop-shadow(0 0 1px #ffb800)}
svg .keybox{stroke:#ffc400;stroke-width:5;paint-order:stroke}
@keyframes glow{50%{filter:drop-shadow(0 0 10px #ffd93d) drop-shadow(0 0 4px #ffb800)}}
svg .key.pulse{animation:glow 2.4s ease-in-out infinite}'''
MAP={'#11734b':'#1fb070','#3460c8':'#4d8dff','#7a4fc4':'#a074f5','#f08c3a':'#ff9b3d','#9fb0a8':'#a9bdb4','#5a2a00':'#7a3d00','#ffcc00':'#ffd93d','#c08a00':'#e0a800','#d32035':'#ff3b4e'}
for p in sys.argv[1:]:
    s=open(p,encoding='utf-8').read()
    assert CSS_OLD in s
    s=s.replace(CSS_OLD,CSS_NEW)
    s=s.replace('--green:light-dark(#11734b,#46c08b)','--green:light-dark(#118a55,#46c08b)')
    head,body=s.split('<body>',1)
    def svgfix(m):
        t=m.group(0)
        for a,b in MAP.items(): t=t.replace(f'"{a}"',f'"{b}"').replace(f':{a}',f':{b}')
        # mark emphasised red texts
        t=re.sub(r'<text ([^>]*?)(fill="#ff3b4e"|style="fill:#ff3b4e")',r'<text class="key" \1\2',t)
        return t
    body=re.sub(r'<svg.*?</svg>',svgfix,body,flags=re.S)
    # gradients in hero 2-1
    body=body.replace('stop-color="#11734b"','stop-color="#1fb070"').replace('stop-color="#3460c8"','stop-color="#4d8dff"').replace('stop-color="#e58a00"','stop-color="#ff9b3d"').replace('stop-color="#f08c3a"','stop-color="#ffb066"')
    open(p,'w',encoding='utf-8').write(head+'<body>'+body)
