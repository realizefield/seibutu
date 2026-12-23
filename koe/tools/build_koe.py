"""四国めたんのポップ解説を作る（理論化学のページの build_koe.py を、生物用に直したもの）。
使い方: python3 koe/tools/build_koe.py [--no-audio] [--kana 出力ファイル]
 - daihon/*.txt（台本）を読み、koe/data/単元.js・koe/goku.js・koe/audio/*.mp3 を作る
 - 音声は VOICEVOX エンジン(127.0.0.1:50021)の四国めたん ノーマル(id=2)。読む文が同じなら作り直さない
台本の書き方
  @1-1          単元番号
  3 せりふ      ここから新しい場面。行頭の数字は節の番号（その節の図が出る）。0＝はじめ、E＝まとめ
                {表示:よみ} で読みを指定できる
  B 板書        *強調* は黄色
  T 語|説明;語|説明   ポップで出す重要語句（本文の点線の語句にも使う）
  Q 問い|正解|ほか|ほか|ヒント   この問いの答えは、次の場面で話す
読みまちがいは yomi.json（辞書）で直す
"""
import queue, sys, os, re, json, glob, hashlib, subprocess, tempfile, urllib.request, urllib.parse
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); KOE = os.path.dirname(HERE)
# エンジンを複数立てると速い（例 KOE_PORTS=50021,50022,50023）
PORTS = os.environ.get('KOE_PORTS', '50021').split(','); API = 'http://127.0.0.1:' + PORTS[0]; SPK = 2

# 読みまちがえやすい語（エンジンのユーザー辞書に登録する）
READ = json.load(open(os.path.join(HERE, 'yomi.json'), encoding='utf-8'))
# 記号や英字は、読む前にカタカナへ置きかえる（上から順に）
KIGOU = [('5´', 'ゴダッシュ'), ('3´', 'サンダッシュ'), ('NAD⁺', 'エヌエーディープラス'), ('NADPH', 'エヌエーディーピーエイチ'), ('NADH', 'エヌエーディーエイチ'), ('FADH₂', 'エフエーディーエイチツー'),
         ('mRNA', 'エムアールエヌエー'), ('tRNA', 'ティーアールエヌエー'), ('rRNA', 'アールアールエヌエー'), ('cAMP', 'サイクリックエーエムピー'),
         ('SNP', 'スニップ'), ('iPS', 'アイピーエス'), ('SNS', 'エスエヌエス'), ('Pfr', 'ピーエフアール'), ('Pr型', 'ピーアールガタ'), ('Rf値', 'アールエフチ'),
         ('C₃', 'シースリー'), ('C₄', 'シーフォー'), ('C₅', 'シーファイブ'), ('G₁', 'ジーワン'), ('G₂', 'ジーツー'),
         ('AA', 'ラージエー、ラージエー'), ('Aa', 'ラージエー、スモールエー'), ('aa', 'スモールエー、スモールエー'), ('ab', 'スモールエー、スモールビー'),
         ('クロロフィルa', 'クロロフィルエー')]

def yomi(s):
    t = re.sub(r'\{([^{}:]+):([^{}]+)\}', r'\2', s)
    for a, b in KIGOU: t = t.replace(a, b)
    t = re.sub(r'(?<!ゆで)(?<!生)卵(?![割細黄母]|を加熱|を産む)', 'ラン', t)      # 生物の用語としては「らん」と読む
    return re.sub(r'(?<![A-Za-z])n(?![A-Za-z])', 'エヌ', t)

def show(s): return re.sub(r'\{([^{}:]+):([^{}]+)\}', r'\1', s)

def parse():
    units = {}
    for f in sorted(glob.glob(os.path.join(HERE, 'daihon', '*.txt'))):
        for n, line in enumerate(open(f, encoding='utf-8'), 1):
            line = line.rstrip('\n')
            if not line.strip(): continue
            if line[0] == '@': cur = units.setdefault(line[1:].strip(), []); continue
            k, _, v = line.partition(' ')
            if re.fullmatch('[0-9]|E', k):
                cur.append({'say': show(v), '_y': v})
                if k not in '0E': cur[-1]['s'] = int(k)
                continue
            s = cur[-1]
            if k == 'B': s['b'] = re.sub(r'\*([^*]+)\*', r'<span class="y">\1</span>', v)
            elif k == 'T': s['t'] = [x.split('|') for x in v.split(';')]
            elif k == 'Q':
                a = v.split('|'); assert len(a) == 5, (f, n, a)
                s['q'] = {'ask': a[0], 'opts': a[1:4], 'hint': a[4]}
            else: raise SystemExit('%s:%d わからない行 %s' % (f, n, line))
    return units

def check(units):
    """単元のページ・節・問いの書きもれを調べる"""
    root = os.path.dirname(KOE); bad = []
    pages = {os.path.basename(p).split('_')[0]: p for p in glob.glob(os.path.join(root, '*_*.html')) if re.match(r'K?\d+-[1-9]_|1-0_busshitsu', os.path.basename(p))}
    bad += ['台本がない単元 ' + u for u in pages if u not in units] + ['ページがない単元 ' + u for u in units if u not in pages]
    for uid, st in units.items():
        if uid not in pages: continue
        secs = {int(x) for x in re.findall(r'<section id="s(\d+)"', open(pages[uid], encoding='utf-8').read())}
        used = {s['s'] for s in st if 's' in s}
        if secs != used: bad.append('%s 節が合わない %s' % (uid, sorted(secs ^ used)))
        if not any('q' in s for s in st): bad.append(uid + ' 問いがない')
        for s in st:
            for t in s.get('t', []):
                if len(t) != 2: bad.append('%s 語句の説明がない %s' % (uid, t))
            if 'b' not in s and 'q' not in s: bad.append('%s 板書がない %s' % (uid, s['say'][:20]))
    return bad

def post(path, data=None, api=None):
    r = urllib.request.Request((api or API) + path, data=data, headers={'Content-Type': 'application/json'}, method='POST')
    return urllib.request.urlopen(r).read()

def dictionary():
    have = {v['surface']: (k, v) for k, v in json.loads(urllib.request.urlopen(API + '/user_dict').read()).items()}
    for w, y in READ.items():
        fw = ''.join(chr(ord(c) + 0xFEE0) if '!' <= c <= '~' else c for c in w)
        if fw in have and have[fw][1]['pronunciation'] == y: continue
        q = urllib.parse.urlencode({'surface': w, 'pronunciation': y, 'accent_type': 0, 'priority': 9})
        if fw in have:
            urllib.request.urlopen(urllib.request.Request(API + '/user_dict_word/%s?%s' % (have[fw][0], q), method='PUT')).read()
        else: post('/user_dict_word?' + q)

def query(text): return json.loads(post('/audio_query?speaker=%d&text=%s' % (SPK, urllib.parse.quote(text))))

FREE = queue.Queue()
for _p in PORTS: FREE.put(_p)

def synth(job):
    fn, text = job
    q = query(text); q['speedScale'] = 1.03; q['prePhonemeLength'] = 0.05; q['postPhonemeLength'] = 0.15
    port = FREE.get()
    api = 'http://127.0.0.1:' + port
    try: wav = post('/synthesis?speaker=%d' % SPK, json.dumps(q).encode(), api=api)
    finally: FREE.put(port)
    with tempfile.NamedTemporaryFile(suffix='.wav') as f:
        f.write(wav); f.flush()
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f.name, '-ac', '1', '-ar', '24000', '-b:a', '40k', os.path.join(KOE, 'audio', fn)], check=True)

def main():
    units = parse(); bad = check(units)
    if bad: raise SystemExit('\n'.join(bad))
    texts = {}
    for uid, st in units.items():
        for i, s in enumerate(st): texts['%s_%d.mp3' % (uid, i)] = yomi(s.pop('_y'))
    if '--kana' in sys.argv:
        dictionary()
        with ThreadPoolExecutor(4) as ex: ks = list(ex.map(lambda t: query(t)['kana'], texts.values()))
        open(sys.argv[sys.argv.index('--kana') + 1], 'w', encoding='utf-8').write(
            '\n'.join('%s\t%s\n\t%s' % (f, t, re.sub(r"['/_]", '', k)) for (f, t), k in zip(texts.items(), ks)))
        return
    if '--no-audio' not in sys.argv:
        dictionary(); ad = os.path.join(KOE, 'audio'); os.makedirs(ad, exist_ok=True)
        mfp = os.path.join(ad, 'manifest.json'); old = json.load(open(mfp, encoding='utf-8')) if os.path.exists(mfp) else {}
        # 読みの直し（辞書）も変化として見つけるため、文と辞書の該当語を合わせて比べる
        sig = {f: t + ''.join('|%s=%s' % (w, y) for w, y in READ.items() if w in t) for f, t in texts.items()}
        jobs = [(f, t) for f, t in texts.items() if old.get(f) != sig[f] or not os.path.exists(os.path.join(ad, f))]
        print('作る音声', len(jobs), '/', len(texts), flush=True)
        with ThreadPoolExecutor(len(PORTS) + 1) as ex:
            for n, _ in enumerate(ex.map(synth, jobs), 1):
                old[jobs[n - 1][0]] = sig[jobs[n - 1][0]]
                if n % 10 == 0: json.dump(old, open(mfp, 'w', encoding='utf-8'), ensure_ascii=False, indent=0); print(n, flush=True)
        for f in os.listdir(ad):
            if f.endswith('.mp3') and f not in texts: os.unlink(os.path.join(ad, f))
        json.dump(sig, open(mfp, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    # 音声を作り直したときに、端末に残った古い音声を使わせないための印
    for uid, st in units.items():
        for i, s in enumerate(st): s['v'] = hashlib.md5(texts['%s_%d.mp3' % (uid, i)].encode()).hexdigest()[:6]
    note = '/* build_koe.py が台本から作るファイル（直すときは koe/tools/daihon/） */\n'
    js = lambda x: json.dumps(x, ensure_ascii=False, separators=(',', ':'))
    dd = os.path.join(KOE, 'data'); os.makedirs(dd, exist_ok=True)
    for u, st in units.items(): open(os.path.join(dd, u + '.js'), 'w', encoding='utf-8').write(note + 'window.KAISETSU=[\n' + ',\n'.join(map(js, st)) + '\n];\n')
    goku = [[w, m, u] for u, st in units.items() for s in st for w, m in s.get('t', [])]
    open(os.path.join(KOE, 'goku.js'), 'w', encoding='utf-8').write(note + 'window.GOKU=[\n' + ',\n'.join(map(js, goku)) + '\n];\n')
    print('単元', len(units), '場面', sum(map(len, units.values())))

if __name__ == '__main__': main()
