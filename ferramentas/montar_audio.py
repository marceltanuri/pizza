"""Monta vozes.js, narrador.js e musicas.js a partir das gravações feitas no Suno.

Cada gravação tem várias falas em sequência, na ordem de roteiros(); aqui ela é transcrita, alinhada ao roteiro e recortada.
Depois de uns 2 minutos a voz do Suno se desmancha: por isso cada trecho é curto, e do segundo em diante são extensões
("extend") do primeiro, para manter a mesma voz. Há duas narrações: a apresentadora (narradora1 a 6, padrão, em vozes.js) e o
narrador animado (narrador.mp3, trechos já juntados pelo Suno, em narrador.js). Para ver os roteiros: python montar_audio.py

pip install faster-whisper    (e ffmpeg instalado)
python montar_audio.py pasta    (com narradora1.mp3 a narradora6.mp3, narrador.mp3, vovoa.mp3, vovoa2.mp3, vovoo.mp3, vovoo2.mp3, dino.mp3, gato.mp3, gato2.mp3, leao.mp3, dragao.mp3, tema.mp3, cozinha.mp3, moto.mp3 e festa.mp3)
"""
import base64, difflib, json, re, subprocess, sys, unicodedata
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
from gerar_vozes import NOMES, OI, lista

SR, RAIZ = 16000, Path(__file__).resolve().parent.parent
MUSICAS = ('tema', 'cozinha', 'moto', 'festa')
FIM_OI, FIM_PARABENS = 'Vamos fazer pizza!', 'Você é demais!'

# como os nomes foram escritos no roteiro do Suno, para sair a pronúncia certa
SOM_SUNO = {'Theo': 'Téo', 'Sophia': 'Sofia', 'Maya': 'Maia', 'Matheus': 'Mateus', 'Thiago': 'Tiago', 'Giovanna': 'Giovana'}
dito = lambda n: SOM_SUNO.get(n, n)

def roteiros():
    """{gravação: (personagem, falas na ordem)}. Os nomes são gravados sem o final da frase, que é igual para todos."""
    todas = [(v, t) for _, v, t, _ in lista() if not re.match(r'(Oi|Parabéns), ', t)]
    n = [t for v, t in todas if v == 'n']; k = next(i for i, t in enumerate(n) if 'não está na lista' in t)
    r = {'narradora1': ('n', n[:k]), 'narradora2': ('n', n[k:])}
    nomes = list(dict.fromkeys(dito(x) for x in NOMES)); m = -(-len(nomes) // 3)
    for i in range(3):
        r[f'narradora{i + 3}'] = ('n', [f'{a}, {x}!' for x in nomes[i * m:(i + 1) * m] for a in ('Oi', 'Parabéns')])
    # narrador animado (a outra opção de voz): o começo foi gravado duas vezes e vale a segunda, que saiu mais clara
    t = n[:8] + ELOGIOS[:5] + n[8:] + [f'{a}, {x}!' for x in nomes for a in ('Oi', 'Parabéns')] + n[:12] + ELOGIOS
    r['narrador'] = ('m', [x for x in t if x not in EMENDAS])
    r |= {q: (q, [t for v, t in todas if v == q]) for q in OI}
    # retoques: falas regravadas com mais calma (extensões da gravação original); valem no lugar das primeiras
    r['narradora6'] = ('n', [t for t in n if t.startswith('Peguei')] + ['Pega a concha e espalha o molho!', 'Está assando! Que cheirinho bom!',
                       'Chegamos no shopping!', 'Que pizza gostosa!', 'Ops! Que barriga cheia!', 'Agora escolhe a roupa!', 'Que surpresa legal!'])
    for q, k in (('vovoa', 7), ('vovoo', 7), ('gato', 8)):
        r[q + '2'] = (q, (['Traz a pizza na minha casa!'] if q == 'gato' else []) + r[q][1][k:])
    return r

# elogios: só o narrador animado tem
ELOGIOS = ['Uhuuu! Arrasou!', 'Êêê! Muito bem!', 'Isso aí! Mandou bem!', 'Uau! Que incrível!', 'Boa! Você conseguiu!', 'Uau! Ficou lindo!', 'Você é fera!', 'Que legal! Continua assim!']
# falas que faltaram na gravação do narrador, montadas com pedaços de outras (tempos em segundos)
EMENDAS = {
    'Coloca a pizza no forno!': [(324.5, 324.98), (33.93, 34.98)], # "Agora... no forno!"
    'Oba! Sobe no dragão!': [(50.76, 51.1), (43.46, 44.1)], # "Oba! Vamos lá!"
    'Oi, Guilherme!': [(197.24, 197.5), (196.49, 197.22)],
}

def palavras(t):
    t = unicodedata.normalize('NFD', t.lower()); return re.findall(r'[a-z]+', ''.join(c for c in t if not unicodedata.combining(c)))

def som(arq):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(arq), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32)

def transcreve(arq):
    j = arq.with_suffix('.json')
    if not j.exists():
        from faster_whisper import WhisperModel
        seg, _ = WhisperModel('small', device='cpu', compute_type='int8').transcribe(som(arq), language='pt', word_timestamps=True, condition_on_previous_text=False)
        j.write_text(json.dumps([(float(w.start), float(w.end), w.word) for s in seg for w in s.words], ensure_ascii=False))
    return json.loads(j.read_text())

def recortes(q, falas, pasta):
    """Devolve {fala: (início, fim)} em segundos."""
    y = som(pasta / f'{q}.mp3')
    ouvidas = [(p, a, b) for a, b, w in transcreve(pasta / f'{q}.mp3') for p in palavras(w)]
    ditas = [(p, i) for i, f in enumerate(falas) for p in palavras(f)]
    A, B, n, m = [p for p, _ in ditas], [p for p, _, _ in ouvidas], len(ditas), len(ouvidas)
    # alinhamento global: palavras parecidas valem quase o mesmo que iguais
    par = lambda a, b: 2 if a == b else 2.4 * difflib.SequenceMatcher(None, a, b).ratio() - 1.1
    cache = {}
    D = np.zeros((n + 1, m + 1)); D[:, 0] = -.7 * np.arange(n + 1); D[0] = -.7 * np.arange(m + 1); V = np.zeros((n + 1, m + 1), int)
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            k = (A[i - 1], B[j - 1]); s = cache[k] if k in cache else cache.setdefault(k, par(*k))
            o = (D[i - 1, j - 1] + s, D[i - 1, j] - .7, D[i, j - 1] - .7); V[i, j] = int(np.argmax(o)); D[i, j] = max(o)
    tempo, i, j = {}, n, m
    while i and j:
        if V[i, j] == 0:
            f = ditas[i - 1][1]; a, b = ouvidas[j - 1][1:]; x = tempo.get(f, (a, b)); tempo[f] = (min(a, x[0]), max(b, x[1])); i -= 1; j -= 1
        elif V[i, j] == 1: i -= 1
        else: j -= 1
    falta = [falas[i] for i in range(len(falas)) if i not in tempo]
    if falta: print(q, 'NÃO ENCONTREI:', falta)
    passo = SR // 100; e = np.sqrt(np.convolve(y * y, np.ones(passo * 4) / (passo * 4), 'same'))[::passo]
    ok, acaba, comeca = sorted(tempo), {}, {}
    quieto = lambda a, b: (int(a * 100) + int(np.argmin(e[int(a * 100):max(int(b * 100), int(a * 100) + 5)]))) / 100
    for a, b in zip(ok, ok[1:]):
        # corta no ponto mais silencioso entre as duas falas; se sobrar algo que não é do roteiro no meio, fica de fora
        x, y1 = tempo[a][1] - .12, tempo[b][0] + .12; acaba[a] = quieto(x, min(y1, x + .8)); comeca[b] = max(acaba[a], quieto(max(x, y1 - .8), y1))
    r = {}
    for k, i in enumerate(ok):
        ini = comeca[i] if k else max(0, tempo[i][0] - .4); fim = acaba.get(i, min(len(y) / SR, tempo[i][1] + .6))
        t = e[int(ini * 100):int(fim * 100)]; vivo = np.flatnonzero(t > max(.012, t.max() * .06))
        if len(vivo): ini, fim = max(ini, ini + vivo[0] / 100 - .05), min(fim, ini + vivo[-1] / 100 + .12)
        r[falas[i]] = (round(ini, 3), round(fim, 3))
    # tempos exatos ({fala: [início, fim]}), quando existem: o Suno informa os de cada palavra ("lyrics alignment")
    certos = pasta / f'{q}.tempos.json'
    if certos.exists(): r |= {f: (a or r[f][0], b or r[f][1]) for f, (a, b) in json.loads(certos.read_text()).items()}
    return r

def mp3(pasta, pedacos, saida):
    """Junta os pedaços, com entrada e saída suaves, e iguala o volume."""
    fontes = [x for g, a, b in pedacos for x in ('-ss', f'{a:.3f}', '-t', f'{b - a:.3f}', '-i', str(pasta / 'falas' / f'{g}.wav'))]
    f = ''.join(f'[{i}]asetpts=N/SR/TB,afade=in:d=0.02,afade=out:st={max(0, b - a - .05):.3f}:d=0.05,apad=pad_dur=0.06[p{i}];' for i, (_, a, b) in enumerate(pedacos))
    f += ''.join(f'[p{i}]' for i in range(len(pedacos))) + f'concat=n={len(pedacos)}:v=0:a=1,highpass=f=70'
    m = subprocess.run(['ffmpeg', '-hide_banner', *fontes, '-filter_complex', f + ',apad=whole_dur=3.2,ebur128=peak=true[o]', '-map', '[o]', '-f', 'null', '-'], capture_output=True, text=True).stderr
    vol, pico = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', m)[-1]), float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', m)[-1])
    subprocess.run(['ffmpeg', '-y', '-v', 'error', *fontes, '-filter_complex', f + f',volume={min(-17 - vol, 5 - pico):.2f}dB,alimiter=limit=0.8:level=0,aresample=24000[o]', '-map', '[o]',
                    '-ac', '1', '-b:a', '48k', '-map_metadata', '-1', str(saida)], check=True)

def grava(nome, var, d):
    RAIZ.joinpath(nome).write_text(f'// Gerado por ferramentas/montar_audio.py\nwindow.{var} = ' + json.dumps(d, ensure_ascii=False, indent=0) + ';\n')

b64 = lambda p: base64.b64encode(p.read_bytes()).decode()

if __name__ == '__main__':
    if len(sys.argv) < 2: sys.exit('\n\n'.join(f'== {g} ==\n' + '\n\n'.join(f) for g, (_, f) in roteiros().items()))
    pasta = Path(sys.argv[1]); tmp = pasta / 'falas'; tmp.mkdir(exist_ok=True); cortes, narra = {}, {'n': {}, 'm': {}}
    for g, (q, falas) in roteiros().items():
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(pasta / f'{g}.mp3'), '-vn', '-ac', '1', '-ar', '48000', str(tmp / f'{g}.wav')], check=True) # inteiro uma vez só: cortar do mp3 é lento
        r = recortes(g, falas, pasta)
        if q in narra: narra[q] |= {t: [(g, *p)] for t, p in r.items()}
        if q == 'm':
            pecas = {t: [(g, *p) for p in e] for t, e in EMENDAS.items()}; narra[q] |= pecas; cortes |= {f'm:{t}': e for t, e in pecas.items() if not t.startswith('Oi, ')}
        cortes |= {f'{q}:{t}': [(g, *p)] for t, p in r.items() if not re.match(r'(Oi|Parabéns), ', t)}
    tarefas = list(cortes.items())
    for v, falas in narra.items():
        for oi, fim, prim in (('Oi', FIM_OI, 'vamos'), ('Parabéns', FIM_PARABENS, 'voce')):
            # o final comum sai da frase sem nome, a partir da segunda exclamação
            g, a, b = falas[f'{oi}! {fim}'][0]; c = next(x[0] for x in transcreve(pasta / f'{g}.mp3') if x[0] > a and palavras(x[2])[:1] == [prim]) - .06
            tarefas += [(f'{v}:{oi}, {n}! {fim}', falas[f'{oi}, {dito(n)}!'] + [(g, round(c, 3), b)]) for n in NOMES if f'{oi}, {dito(n)}!' in falas]
    arq = lambda i: tmp / f'{i:03}.mp3'
    with ThreadPoolExecutor(8) as ex:
        list(ex.map(lambda x: mp3(pasta, x[1][1], arq(x[0])), enumerate(tarefas)))
        limpa = 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-18:TP=-2,aresample=44100'
        list(ex.map(lambda k: subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(pasta / f'{k}.mp3'), '-vn', '-af', limpa, '-ac', '1', '-b:a', '64k', '-map_metadata', '-1', str(tmp / f'{k}.mp3')], check=True), MUSICAS))
    grava('vozes.js', 'VOZES', {c.lower(): b64(arq(i)) for i, (c, _) in enumerate(tarefas) if c[:2] != 'm:'})
    grava('narrador.js', 'NARRADOR', {'n' + c[1:].lower(): b64(arq(i)) for i, (c, _) in enumerate(tarefas) if c[:2] == 'm:'})
    grava('musicas.js', 'MUSICAS', {k: b64(tmp / f'{k}.mp3') for k in MUSICAS})
    (tmp / 'lista.json').write_text(json.dumps([(str(arq(i)), c) for i, (c, _) in enumerate(tarefas)], ensure_ascii=False))
    esperadas = {f'{v}:{t}' for _, v, t, _ in lista()}; esperadas |= {'m' + c[1:] for c in esperadas if c[:2] == 'n:'} | {f'm:{t}' for t in ELOGIOS}; print(len(tarefas), 'falas; faltando:', sorted(esperadas - {c for c, _ in tarefas}))
