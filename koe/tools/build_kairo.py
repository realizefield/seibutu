"""「詳しく知る」（呼吸・光合成・免疫・遺伝の動く図）の音声とデータを作る。
使い方: python3 koe/tools/build_kairo.py [--no-audio] [--kana 出力ファイル]
 - kairo/*.txt（台本）を読み、koe/kairo/名前.js と koe/kairo/audio/*.mp3 を作る
 - 音声の設定・読みの辞書は build_koe.py と同じ（VOICEVOX 四国めたん）
台本の書き方
  = 図|題        新しい章。図は koe/kairo/ の kairo.js・zu-*.js の FIG の名前
  - せりふ       新しい場面。[ ]の中は、その言葉を話しはじめる瞬間に図へ出す合図
      +部品 出す  &部品 動きが終わってから出す  -部品 消す  !部品 光らせる（!だけなら光を消す）  >動き 1回動かす
      ~流れ くり返し動かす  ~-流れ 止める  #ATP+2 数を変える  %棒=50 棒グラフの高さ
  B 板書         *強調* は黄色
  T 語|説明;語|説明
  Q 問い|正解|ほか|ほか|ヒント
  X ボタン名     実験の場面。ボタンでえらんで見る
  P 名前         自分で動かす場面。zu-*.js の PLAY の名前
  F 部品 部品    穴うめの場面。その部品が？になる
  G 図           この場面から図を変える
"""
import glob, hashlib, io, json, os, re, subprocess, sys, tempfile, wave
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_koe as K

SRC = os.path.join(K.HERE, 'kairo'); OUT = os.path.join(K.KOE, 'kairo'); AUDIO = os.path.join(OUT, 'audio')
GAP = 0.12  # 合図と合図のあいだの間（秒）

def parse(path):
    chapters, steps, fig = [], [], None
    for n, line in enumerate(open(path, encoding='utf-8'), 1):
        line = line.rstrip('\n')
        if not line.strip(): continue
        k, _, v = line.partition(' ')
        if k == '=':
            fig, title = v.split('|'); chapters.append({'title': title, 'at': len(steps)}); continue
        if k == '-':
            parts = re.split(r'\[([^\]]*)\]', v)
            segs = [['', parts[0]]] + [[parts[i], parts[i + 1]] for i in range(1, len(parts), 2)]
            out = []
            for cue, text in segs:
                if out and not out[-1][1]: out[-1] = [(out[-1][0] + ' ' + cue).strip(), text]   # せりふのない合図は次とまとめる
                else: out.append([cue, text])
            steps.append({'ch': len(chapters) - 1, 'fig': fig, '_seg': out}); continue
        s = steps[-1]
        if k == 'B': s['b'] = re.sub(r'\*([^*]+)\*', r'<span class="y">\1</span>', v)
        elif k == 'T': s['t'] = [x.split('|') for x in v.split(';')]
        elif k == 'Q':
            a = v.split('|'); assert len(a) == 5, (path, n)
            s['q'] = {'ask': a[0], 'opts': a[1:4], 'hint': a[4]}
        elif k == 'X': s['x'] = v
        elif k == 'P': s['w'] = v
        elif k == 'F': s['f'] = v.split()
        elif k == 'G': fig = s['fig'] = v
        else: raise SystemExit('%s:%d わからない行 %s' % (path, n, line))
    return chapters, steps

def synth(job):
    """区切りごとに音声を作ってつなぎ、各区切りの始まりの秒数を返す"""
    fn, texts = job
    port = K.FREE.get(); api = 'http://127.0.0.1:' + port
    try:
        starts, frames, t = [], b'', 0.0
        for i, text in enumerate(texts):
            q = json.loads(K.post('/audio_query?speaker=%d&text=%s' % (K.SPK, K.urllib.parse.quote(text)), api=api))
            q['speedScale'] = 1.03; q['prePhonemeLength'] = 0.05; q['postPhonemeLength'] = GAP
            w = wave.open(io.BytesIO(K.post('/synthesis?speaker=%d' % K.SPK, json.dumps(q).encode(), api=api)))
            starts.append(round(t, 2)); p = w.getparams(); frames += w.readframes(w.getnframes()); t += w.getnframes() / w.getframerate()
    finally: K.FREE.put(port)
    with tempfile.NamedTemporaryFile(suffix='.wav') as f:
        with wave.open(f.name, 'wb') as w: w.setparams(p); w.writeframes(frames)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f.name, '-ac', '1', '-ar', '24000', '-b:a', '40k', os.path.join(AUDIO, fn)], check=True)
    return fn, {'starts': starts, 'dur': round(t, 2)}

def main():
    stories = {os.path.basename(p)[:-4]: parse(p) for p in sorted(glob.glob(os.path.join(SRC, '*.txt')))}
    texts = {'%s_%d.mp3' % (name, i): [K.yomi(t) for _, t in s['_seg']] for name, (_, st) in stories.items() for i, s in enumerate(st)}
    if '--kana' in sys.argv:
        K.dictionary()
        with ThreadPoolExecutor(4) as ex: ks = list(ex.map(lambda ts: ' / '.join(K.query(t)['kana'] for t in ts), texts.values()))
        open(sys.argv[sys.argv.index('--kana') + 1], 'w', encoding='utf-8').write('\n'.join('%s\t%s\n\t%s' % (f, ''.join(t), re.sub(r"['_]", '', k)) for (f, t), k in zip(texts.items(), ks)))
        return
    os.makedirs(AUDIO, exist_ok=True)
    mfp = os.path.join(AUDIO, 'manifest.json'); old = json.load(open(mfp, encoding='utf-8')) if os.path.exists(mfp) else {}
    sig = {f: '／'.join(t) + ''.join('|%s=%s' % (w, y) for w, y in K.READ.items() if w in ''.join(t)) for f, t in texts.items()}
    if '--no-audio' not in sys.argv:
        K.dictionary()
        jobs = [(f, t) for f, t in texts.items() if old.get(f, {}).get('sig') != sig[f] or not os.path.exists(os.path.join(AUDIO, f))]
        print('作る音声', len(jobs), '/', len(texts), flush=True)
        with ThreadPoolExecutor(len(K.PORTS)) as ex:
            for fn, r in ex.map(synth, jobs): old[fn] = dict(r, sig=sig[fn])
        old = {f: v for f, v in old.items() if f in texts}
        for f in os.listdir(AUDIO):
            if f.endswith('.mp3') and f not in texts: os.unlink(os.path.join(AUDIO, f))
        json.dump(old, open(mfp, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    js = lambda x: json.dumps(x, ensure_ascii=False, separators=(',', ':'))
    for name, (chapters, steps) in stories.items():
        for i, s in enumerate(steps):
            fn = '%s_%d.mp3' % (name, i); a = old.get(fn); seg = s.pop('_seg'); at = 0; cues = []
            if not a or len(a['starts']) != len(seg):   # 音声がまだないとき（下書きの確認用）のおおよその時間
                n = [len(t) * .15 for _, t in seg]; a = {'starts': [round(sum(n[:j]), 2) for j in range(len(n))], 'dur': round(sum(n), 2)}
            for (cue, text), t in zip(seg, a['starts']): cues.append([t, at, cue]); at += len(K.show(text))
            s.update(say=''.join(K.show(t) for _, t in seg), cues=cues, dur=a['dur'], v=hashlib.md5(sig[fn].encode()).hexdigest()[:6])
        open(os.path.join(OUT, name + '.js'), 'w', encoding='utf-8').write(
            '/* build_kairo.py が台本から作るファイル（直すときは koe/tools/kairo/） */\n(window.KAIRO=window.KAIRO||{}).%s={chapters:%s,steps:[\n%s\n]};\n' % (name, js(chapters), ',\n'.join(map(js, steps))))
        print(name, len(steps), '場面', round(sum(s['dur'] for s in steps) / 60, 1), '分')

if __name__ == '__main__': main()
