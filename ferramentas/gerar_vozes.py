"""Gera vozes.js com as falas do jogo, usando o Kokoro (modelo aberto, Apache 2.0), sem internet.

pip install kokoro-onnx soundfile    (e ffmpeg instalado)
python gerar_vozes.py kokoro-v1.0.onnx voices-v1.0.bin pasta_temporaria
Modelos: github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0
"""
import base64, hashlib, json, os, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

ING = dict(farinha='farinha', molho='molho de tomate', queijo='queijo', tomate='tomate', calabresa='calabresa', cogumelo='cogumelo',
           azeitona='azeitona', milho='milho', pimentao='pimentão', manjericao='manjericão', abacaxi='abacaxi', leite='leite')
COB = [ING[k] for k in ('tomate', 'calabresa', 'cogumelo', 'azeitona', 'milho', 'pimentao', 'manjericao', 'abacaxi')]
NOMES = '''Alice Ana Antônio Arthur Aurora Beatriz Benício Benjamin Bento Bernardo Bruno Caio Cecília Clara Daniel Davi Eduardo Elisa
Enzo Felipe Francisco Gabriel Gael Giovanna Guilherme Gustavo Heitor Helena Heloísa Henrique Isaac Isabela Isadora João Joaquim José
Júlia Lara Laura Leonardo Letícia Levi Lívia Lorena Lorenzo Lucas Luísa Luna Manuela Maria Mariana Matheus Maya Miguel Murilo Nicolas
Noah Olívia Pedro Rafael Ravi Rebeca Samuel Sofia Sophia Theo Thiago Valentina Vicente Vitor Vitória Yasmin Zoe'''.split()
SOM = {'Noah': 'Nôa', 'Zoe': 'Zôi', 'Theo': 'Téo', 'Sophia': 'Sofia', 'Maya': 'Maia', 'Matheus': 'Mateus', 'Thiago': 'Tiago', 'Giovanna': 'Giovana'}
# voz: (voz do Kokoro, velocidade, filtro do ffmpeg)
VOZ = {
    'n': ('pf_dora', .95, ''),
    'vovoa': ('pf_dora', .82, 'rubberband=pitch=0.88,'),
    'vovoo': ('pm_santa', .88, ''),
    'dino': ('pm_alex', .9, 'rubberband=pitch=0.76,'),
    'gato': ('pf_dora', 1, 'rubberband=pitch=1.32,'),
    'leao': ('pm_santa', .9, 'rubberband=pitch=0.84,'),
    'dragao': ('pm_santa', .92, 'rubberband=pitch=1.16,'),
}
FALAS = [
    'Quem vai fazer pizza hoje?', 'Oi! Vamos fazer pizza!', 'Parabéns! Você é demais!', 'O telefone está tocando! Atende!',
    'Vamos ao mercado! Coloca no carrinho tudo da lista.', 'Pago! Agora vamos cozinhar!', 'Agora paga com o cartão!',
    'Passa tudo no caixa! Bip, bip!', 'Pega o rolo e passa na massa!', 'Pega a concha e espalha o molho!', 'Pega o queijo e joga na pizza!',
    'Ficou pronta! Tira a pizza do forno!', 'Agora... no forno!', 'Está assando! Que cheirinho bom!', 'Agora corta a pizza!',
    'Guarda a pizza na caixa!', 'Prontinho! Vamos entregar a pizza!', 'Vamos lá! Aperta para pular!',
    'Oba! Sobe no dinossauro!', 'Oba! Sobe no leão!', 'Oba! Sobe no tubarão!', 'Oba! Vamos lá!', 'Chegamos na casa!', 'Chegamos no shopping!',
    'Toca a campainha!', 'Aperta o elevador para subir!', 'Estamos subindo!', 'Entrega a pizza na mesa!', 'Hora de comer! Pega uma fatia!',
    'Que pizza gostosa!', 'Hum, que gostoso!', 'Quero mais uma!', 'Está muito bom!', 'Ops! Que barriga cheia!', 'Segura a casinha para sair.',
    'Cria o seu personagem!', 'Escolhe o rosto e o cabelo!', 'Agora escolhe a roupa!', 'Quem vai levar a pizza?', 'Ficou demais!', 'Que surpresa legal!',
    'Uhuuu! Arrasou!', 'Êêê! Muito bem!', 'Isso aí! Mandou bem!', 'Uau! Que incrível!', 'Boa! Você conseguiu!', 'Uau! Ficou lindo!', 'Você é fera!', 'Que legal! Continua assim!',
]
OI = {'vovoa': 'Alô! Quem está falando é a vovó!', 'vovoo': 'Alô! Quem está falando é o vovô!', 'dino': 'Alô! Aqui é o dinossauro!', 'gato': 'Miau! Alô! Aqui é o gatinho!',
      'leao': 'Alô! Quem está falando é o leão!', 'dragao': 'Alô! Quem está falando é o dragão!'}

def artigo(v):
    return 'a' if v in ('farinha', 'calabresa', 'azeitona') else 'o'

def lista():
    r = [('n', t, t) for t in FALAS]
    r += [('n', *[f'Peguei {artigo(v)} {v}!'] * 2) for v in ING.values()]
    r += [('n', *[f'{v[0].upper()}{v[1:]} não está na lista!'] * 2) for v in ING.values()]
    r += [('n', f'Agora coloca {v}!', f'Agora coloca {v}!') for v in COB]
    for n in NOMES:
        r += [('n', f'Oi, {n}! Vamos fazer pizza!', f'Oi, {SOM.get(n, n)}! Vamos fazer pizza!'), ('n', f'Parabéns, {n}! Você é demais!', f'Parabéns, {SOM.get(n, n)}! Você é demais!')]
    for q, oi in OI.items():
        o = 'obrigada' if q == 'vovoa' else 'obrigado'
        t = [oi, 'Traz a pizza na minha casa!', 'Eu estou no shopping!', 'Oi! A minha pizza chegou?', f'Oba! Minha pizza! Muito {o}! Vem comer comigo!']
        t += [f'Eu quero uma pizza de {v}' for v in COB] + [f'com {v}, por favor!' for v in COB]
        r += [(q, x, x) for x in t]
    return [(i, *x) for i, x in enumerate(r)]

def arquivo(tmp, voz, dito):
    return f'{tmp}/' + hashlib.md5(repr((VOZ[voz], dito)).encode()).hexdigest()[:12]

K = None
def faz(a):
    global K
    import soundfile as sf
    (i, voz, _, dito), modelo, vozes, tmp = a
    # nome do arquivo depende do conteúdo: rodar de novo só gera o que mudou
    base = arquivo(tmp, voz, dito)
    if os.path.exists(base + '.mp3'):
        return
    if K is None:
        import onnxruntime as ort
        from kokoro_onnx import Kokoro
        o = ort.SessionOptions(); o.intra_op_num_threads = 2; o.add_session_config_entry('session.intra_op.allow_spinning', '0')
        K = Kokoro.from_session(ort.InferenceSession(modelo, o, providers=['CPUExecutionProvider']), vozes)
    nome, vel, filtro = VOZ[voz]
    y, sr = K.create(dito, voice=nome, speed=vel, lang='pt-br')
    w, m = base + '.wav', base + '.parcial.mp3'
    sf.write(w, y, sr)
    corta = 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', w, '-af', corta + filtro + 'loudnorm=I=-17:TP=-2,aresample=24000,apad=pad_dur=0.06', '-ac', '1', '-b:a', '40k', m], check=True)
    os.replace(m, base + '.mp3')

if __name__ == '__main__':
    modelo, vozes, tmp = sys.argv[1:4]
    os.makedirs(tmp, exist_ok=True)
    L = lista()
    with ProcessPoolExecutor(5) as ex:
        list(ex.map(faz, [(x, modelo, vozes, tmp) for x in L], chunksize=4))
    d = {f'{v}:{t}'.lower(): base64.b64encode(Path(arquivo(tmp, v, dito) + '.mp3').read_bytes()).decode() for i, v, t, dito in L}
    Path(__file__).resolve().parent.parent.joinpath('vozes.js').write_text('// Gerado por ferramentas/gerar_vozes.py\nwindow.VOZES = ' + json.dumps(d, ensure_ascii=False, indent=0) + ';\n')
    Path(tmp, 'lista.json').write_text(json.dumps([(arquivo(tmp, v, dito) + '.mp3', v, t) for i, v, t, dito in L], ensure_ascii=False))
    print(len(d), 'falas')
