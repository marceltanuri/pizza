'use strict';
// ---------- Som (efeitos sintetizados; músicas em musicas.js e vozes em vozes.js) ----------
let AC = null, saida = null, mudo = false;
function ligaSom() {
  try {
    if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); saida = AC.createGain(); saida.gain.value = mudo ? 0 : 1; saida.connect(AC.destination); setTimeout(() => { fazPalmas(1.1); fazPalmas(2.8); }, 300); }
    if (AC.state !== 'running') AC.resume();
  } catch (e) { AC = null; }
}
function nota(f, dur, o = {}) {
  if (!AC || AC.state !== 'running') return;
  const t = AC.currentTime + (o.em || 0), osc = AC.createOscillator(), v = AC.createGain();
  osc.type = o.tipo || 'sine'; osc.frequency.setValueAtTime(f, t);
  if (o.ate) osc.frequency.exponentialRampToValueAtTime(o.ate, t + dur);
  v.gain.setValueAtTime(0.0001, t); v.gain.linearRampToValueAtTime(o.vol || .16, t + .012); v.gain.exponentialRampToValueAtTime(.0001, t + dur);
  osc.connect(v).connect(saida); osc.start(t); osc.stop(t + dur + .03);
}
function chiado(dur, freq, vol, em = 0) {
  if (!AC || AC.state !== 'running') return;
  const n = Math.floor(AC.sampleRate * dur), b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = AC.createBufferSource(), f = AC.createBiquadFilter(), v = AC.createGain();
  s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; v.gain.value = vol; s.connect(f).connect(v).connect(saida); s.start(AC.currentTime + em);
}
const som = {
  pop: () => nota(rnd(420, 560), .13, { ate: 950 }),
  nao: () => { nota(260, .14, { tipo: 'triangle' }); nota(210, .2, { tipo: 'triangle', em: .12 }); },
  toca: () => { for (let i = 0; i < 14; i++) nota(i % 2 ? 880 : 1100, .05, { em: i * .05, vol: .09, tipo: 'triangle' }); },
  bip: () => nota(1250, .12, { tipo: 'square', vol: .06 }),
  plim: () => [784, 988, 1319].forEach((f, i) => nota(f, .3, { em: i * .08 })),
  festa: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => nota(f, .32, { em: i * .13, tipo: 'triangle', vol: .2 })),
  massa: () => { nota(170, .16, { ate: 90, vol: .3 }); chiado(.12, 500, .2); },
  molho: () => chiado(.12, 700, .15),
  queijo: () => chiado(.05, 3600, .13),
  corta: () => { chiado(.25, 2400, .3); nota(700, .2, { ate: 300, vol: .08 }); },
  nhac: () => { chiado(.09, 1300, .6); chiado(.1, 900, .5, .13); chiado(.08, 1200, .35, .27); },
  arroto: () => nota(130, .5, { tipo: 'sawtooth', ate: 65, vol: .13 }),
  buzina: () => { [0, .2].forEach(e => { nota(415, .16, { tipo: 'square', vol: .07, em: e }); nota(523, .16, { tipo: 'square', vol: .07, em: e }); }); },
  motor: () => nota(rnd(85, 98), .16, { tipo: 'sawtooth', vol: .025 }),
  dingdong: () => { nota(784, .6, { vol: .25 }); nota(622, .9, { em: .4, vol: .25 }); },
  fogo: () => chiado(.25, 450, .12),
  bate: () => { nota(300, .3, { ate: 120, tipo: 'triangle', vol: .2 }); },
  pulo: () => nota(300, .28, { ate: 820, tipo: 'triangle', vol: .2 }),
  estrela: () => { nota(988, .1, { vol: .12 }); nota(1319, .22, { em: .07, vol: .12 }); },
  passo: () => nota(120, .09, { ate: 70, vol: .16 }),
  rugido: () => { nota(150, .7, { tipo: 'sawtooth', ate: 75, vol: .14 }); chiado(.6, 420, .4); },
  quac: () => { nota(480, .12, { tipo: 'sawtooth', ate: 330, vol: .08 }); nota(480, .12, { tipo: 'sawtooth', ate: 330, vol: .08, em: .16 }); },
};
// ---------- Recompensa: sons que crescem com cada acerto ----------
const ESCALA = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568]; // pentatônica: sempre soa bem
const sino = (f, em = 0, vol = .15) => { nota(f, .5, { em, vol }); nota(f * 2, .3, { em, vol: vol * .45 }); nota(f * 3, .16, { em, vol: vol * .2 }); };
let serie = 0;
const palmasProntas = {}; // calculadas uma vez só, para não travar a animação
function fazPalmas(dur) {
  if (palmasProntas[dur]) return palmasProntas[dur];
  const n = Math.floor(AC.sampleRate * dur), b = AC.createBuffer(2, n, AC.sampleRate), gente = 26;
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c);
    for (let q = 0; q < gente; q++) { const ritmo = rnd(.13, .21), forca = rnd(.3, 1);
      for (let e = rnd(0, .18); e < dur; e += ritmo * rnd(.85, 1.15)) { const i0 = Math.floor(e * AC.sampleRate), env = Math.min(1, e / .15) * Math.min(1, (dur - e) / (dur * .5)); for (let i = 0; i < 520 && i0 + i < n; i++) d[i0 + i] += (Math.random() * 2 - 1) * Math.exp(-i / 95) * forca * env * .3; } } }
  return palmasProntas[dur] = b;
}
function palmas(dur, vol) {
  if (!AC || AC.state !== 'running') return;
  const f = AC.createBufferSource(), a = AC.createBiquadFilter(), v = AC.createGain(); f.buffer = fazPalmas(dur); a.type = 'bandpass'; a.frequency.value = 1500; a.Q.value = .6; v.gain.value = vol * 2; f.connect(a).connect(v).connect(saida); f.start();
}
const brilho = (em = 0) => { for (let i = 0; i < 9; i++) nota(1600 + i * 230 + rnd(-60, 60), .16, { em: em + i * .035, vol: .045 }); };
Object.assign(som, {
  acerto: () => { const i = Math.min(serie++, ESCALA.length - 1); sino(ESCALA[i]); sino(ESCALA[i] * 1.5, .08, .1); if (serie > 2) brilho(.14); },
  moeda: () => { nota(988, .09, { tipo: 'square', vol: .05 }); nota(1319, .35, { em: .08, tipo: 'square', vol: .05 }); brilho(.1); },
  etapa: () => { [523, 659, 784, 1047].forEach((f, i) => sino(f, i * .09)); brilho(.34); palmas(1.1, .2); },
  vitoria: () => { [[523, 0, .14], [523, .15, .14], [523, .3, .14], [698, .45, .4], [659, .85, .16], [698, 1, .16], [1047, 1.15, .8]].forEach(([f, em, d]) => { nota(f, d, { em, tipo: 'sawtooth', vol: .07 }); nota(f * .75, d, { em, tipo: 'triangle', vol: .12 }); nota(f * 1.26, d, { em, tipo: 'triangle', vol: .1 }); }); brilho(1.2); brilho(1.5); palmas(2.8, .34); },
});
// comemora uma etapa vencida: som, estrelas e, quando ninguém vai falar em seguida, uma frase de incentivo
const ELOGIOS = [['Uhuuu! Arrasou!', 'ARRASOU!'], ['Êêê! Muito bem!', 'MUITO BEM!'], ['Isso aí! Mandou bem!', 'MANDOU BEM!'], ['Uau! Que incrível!', 'QUE INCRÍVEL!'], ['Boa! Você conseguiu!', 'VOCÊ CONSEGUIU!'], ['Uau! Ficou lindo!', 'FICOU LINDO!'], ['Você é fera!', 'VOCÊ É FERA!'], ['Que legal! Continua assim!', 'CONTINUA ASSIM!'],
  ['Ficou demais!', 'FICOU DEMAIS!'], ['Parabéns! Você é demais!', 'VOCÊ É DEMAIS!'], ['Está muito bom!', 'MUITO BOM!']]; // a apresentadora só tem estes três
let elogioN = Math.floor(rnd(0, 8));
function comemora(x, y, elogia) {
  som.etapa(); festaCores(x, y, 45); serie = 0;
  const tem = elogia ? ELOGIOS.filter(([t]) => gravada(chave('n', t))) : []; if (!tem.length) return 0;
  const [t, c] = tem[elogioN++ % tem.length]; fala(t, c); return 2.4;
}
// melodia simples: só toca se as músicas não carregarem
const MEL = [523, 0, 659, 784, 0, 659, 880, 784, 0, 659, 587, 0, 523, 587, 659, 0, 698, 0, 880, 1047, 0, 880, 784, 659, 0, 587, 659, 587, 523, 0, 0, 0];
const BAI = [131, 131, 175, 131, 175, 131, 196, 131];
let mPasso = 0, mTempo = 0;
function melodia(dt) {
  mTempo -= dt; if (mTempo > 0) return; mTempo = .21;
  const i = mPasso++ % 32; if (MEL[i]) nota(MEL[i], .2, { vol: .028, tipo: 'triangle' });
  if (i % 4 === 0) nota(BAI[i / 4], .3, { vol: .05, tipo: 'triangle' });
}
// trilha sonora: uma música para cada parte da história; o volume baixa sozinho quando alguém fala
const TRILHA = { cozinha: 'cozinha', comer: 'cozinha', moto: 'moto', festa: 'festa' }; // o resto usa 'tema'
const VOL_MUSICA = .34, VOL_FALANDO = .12, EMENDA = .5;
const musPronta = {}; // músicas já decodificadas
let mus = null, musSaida = null, musVol = 0;
function pegaMusica(k) {
  if (!musPronta[k]) { const m = musPronta[k] = {}; decodifica64(MUSICAS[k]).then(b => { m.som = b; }).catch(() => { m.erro = true; }); }
  return musPronta[k];
}
function paraMusica(seg) {
  if (!mus) return; const t = AC.currentTime, v = mus.v.gain;
  v.cancelScheduledValues(t); v.setTargetAtTime(0, t, seg / 4); mus.f.stop(t + seg); mus = null;
}
function musica(dt) {
  if (!AC || AC.state !== 'running') return;
  const k = cena.nome === 'telefone' && !cena.atendeu ? null : TRILHA[cena.nome] || 'tema';
  if (mus && mus.k !== k) paraMusica(.8);
  if (!k) return;
  if (!window.MUSICAS || !MUSICAS[k]) return melodia(dt);
  const m = pegaMusica(k), t = AC.currentTime; if (m.erro) return melodia(dt); if (!m.som) return;
  if (!musSaida) { musSaida = AC.createGain(); musSaida.gain.value = 0; musSaida.connect(saida); }
  const alvo = falando ? VOL_FALANDO : VOL_MUSICA; if (alvo !== musVol) { musVol = alvo; musSaida.gain.setTargetAtTime(alvo, t, .12); }
  if (mus && t < mus.fim - EMENDA) return;
  // começa a música, ou emenda a próxima volta por cima do finalzinho da anterior
  const f = AC.createBufferSource(), v = AC.createGain(); f.buffer = m.som; f.connect(v).connect(musSaida);
  v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(1, t + (mus ? .05 : .5)); f.start(t); mus = { k, f, v, fim: t + m.som.duration };
}
// voz em português
let voz = null;
function achaVoz() { try { const v = speechSynthesis.getVoices(); voz = v.find(x => /pt[-_]BR/i.test(x.lang)) || v.find(x => /^pt/i.test(x.lang)) || null; } catch (e) {} }
achaVoz(); try { speechSynthesis.onvoiceschanged = achaVoz; } catch (e) {}
let legenda = '', legT = 0, vozFonte = null, vozVez = 0, falando = false;
const vozPronta = {}; // áudios já decodificados
const chave = (quem, t) => (quem + ':' + t).toLowerCase();
function calaVoz() { vozVez++; falando = false; try { if (vozFonte) vozFonte.stop(); } catch (e) {} vozFonte = null; try { speechSynthesis.cancel(); } catch (e) {} }
function decodifica64(t) {
  const s = atob(t), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
  return new Promise((ok, erro) => AC.decodeAudioData(b.buffer, ok, erro));
}
// Narração: 'apresentadora' (padrão, em vozes.js) ou 'narrador' (animado, em narrador.js, que só é baixado se for escolhido)
const VERSAO = new URL(document.currentScript.src).search;
let narracao = 'apresentadora'; try { if (localStorage.getItem('pizza.voz') === 'narrador') narracao = 'narrador'; } catch (e) {}
function trazNarrador(pronto) {
  if (window.NARRADOR) return pronto && pronto();
  const s = document.createElement('script'); s.src = 'narrador.js' + VERSAO; s.onload = () => pronto && pronto(); document.head.append(s);
}
if (narracao === 'narrador') trazNarrador();
// gravação da fala na voz escolhida; enquanto o narrador não chega (ou se falhar), vale a apresentadora
const gravada = c => (narracao === 'narrador' && window.NARRADOR && NARRADOR[c]) || (window.VOZES && VOZES[c]);
const decodifica = c => { const a = gravada(c), k = (window.NARRADOR && a === NARRADOR[c] ? 'm' : '') + c; return vozPronta[k] || (vozPronta[k] = decodifica64(a)); };
// t: uma fala ou uma lista de falas em sequência; quem: 'n' (narração) ou um cliente
function fala(t, curta, quem = 'n') {
  const partes = [].concat(t); legenda = curta; legT = 0; calaVoz();
  if (mudo) return;
  falando = true;
  const cs = partes.map(p => chave(quem, p)), vez = vozVez;
  if (AC && cs.every(gravada)) {
    Promise.all(cs.map(decodifica)).then(bs => {
      const toca = i => { if (vez !== vozVez) return; if (i >= bs.length) { falando = false; return; } vozFonte = AC.createBufferSource(); vozFonte.buffer = bs[i]; vozFonte.connect(saida); vozFonte.onended = () => toca(i + 1); vozFonte.start(); };
      toca(0);
    }).catch(() => { if (vez === vozVez) falaAparelho(partes.join(' ')); });
  } else falaAparelho(partes.join(' '));
}
function falaAparelho(t) { // reserva: voz do próprio aparelho
  try { const u = new SpeechSynthesisUtterance(t); u.lang = 'pt-BR'; if (voz) u.voice = voz; u.rate = .95; u.pitch = 1.1; const vez = vozVez; u.onend = u.onerror = () => { if (vez === vozVez) falando = false; }; speechSynthesis.speak(u); } catch (e) { falando = false; }
}
// usa a fala com o nome da criança se ela existir; senão, a fala sem nome
const comNome = (antes, nome, depois) => { const t = `${antes}, ${nome}! ${depois}`; return gravada(chave('n', t)) ? t : `${antes}! ${depois}`; };
const Mai = t => t[0].toUpperCase() + t.slice(1);

// ---------- Motor: animações, partículas, cenas ----------
let tweens = [], timers = [], parts = [], T = 0, ocioso = 0, trava = 0, trans = null, cena = {};
const suave = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
const mola = k => 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);
function anima(o, para, dur, fim, ease = suave, arco = 0) {
  const de = {}; for (const k in para) de[k] = o[k];
  tweens.push({ o, de, para, dur, t: 0, fim, ease, arco });
}
function depois(s, fn) { timers.push({ s, fn }); }
function faisca(x, y, n, cores, o = {}) {
  for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(60, o.v || 330); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.sobe || 90), r: rnd(5, o.r || 13), c: pick(cores), t: 0, vida: rnd(.5, o.vida || 1.1), g: o.g === undefined ? 500 : o.g, tipo: o.tipo }); }
  if (parts.length > 350) parts.splice(0, parts.length - 350);
}
const CORES = ['#ee4b3a', '#ffd23c', '#4caf50', '#3d8fe0', '#ff7fa8', '#9a6fd0'];
const festaCores = (x, y, n = 24) => faisca(x, y, n, CORES, { tipo: 'estrela' });
function vai(nome, arg) {
  if (trans) return;
  trans = { k: 0, nome, arg, meio: false };
}
function entra(nome, arg) {
  serie = 0;
  tweens = []; timers = []; parts = []; legenda = ''; ocioso = 0; ponteiro.baixo = false;
  cena = Object.create(CENAS[nome]); cena.nome = nome; cena.entra && cena.entra(arg);
}

// ---------- Estado da partida ----------
let entregas = 0; try { entregas = +localStorage.getItem('pizza.entregas') || 0; } catch (e) {}
const J = { quem: 'p1', facil: false, solto: false, pedido: null, pizza: null, nCli: Math.floor(rnd(0, 5)), estrelas: 0 };
const PR = 260, RAIO = 240, REC = 198; // centro do canvas da pizza, raio da massa, raio do recheio
function novoPedido(dest) {
  const c = COBERTURAS.slice(), cob = [];
  for (let i = 0; i < (J.facil ? 1 : 2); i++) cob.push(c.splice(Math.floor(rnd(0, c.length)), 1)[0]);
  J.pedido = { cli: CLIENTES[J.nCli++ % CLIENTES.length], cob, dest: dest || (entregas % 2 ? 'shopping' : 'casa') };
  J.pizza = novaPizza(); J.estrelas = 0;
}
function novaPizza() { return { molho: mkCanvas(520, 520), queijo: mkCanvas(520, 520), derr: mkCanvas(520, 520), cob: [], raio: 90, assada: 0, cortes: 0, img: null }; }
function poeMolho(x, y, r) {
  onCanvas(J.pizza.molho, () => { g.beginPath(); g.arc(PR, PR, REC + 4, 0, TAU); g.clip(); ci(PR + x, PR + y, r, '#d8372a'); if (r < 100) ci(PR + x - r * .3, PR + y - r * .3, r * .28, '#e65444'); });
}
function poeQueijo(x, y) {
  const d = Math.hypot(x, y); if (d > REC - 8) { x *= (REC - 10) / d; y *= (REC - 10) / d; }
  onCanvas(J.pizza.queijo, () => at(PR + x, PR + y, 1, rnd(0, 3), () => rr(-14, -4, 28, 8, 4, pick(['#fff0b3', '#ffe28a', '#ffd96b']), '#e0ac3c', 1.5)));
  onCanvas(J.pizza.derr, () => { g.beginPath(); g.arc(PR, PR, REC, 0, TAU); g.clip(); el(PR + x, PR + y, rnd(20, 30), rnd(16, 24), pick(['#ffd766', '#ffdf80', '#ffcf55'])); if (Math.random() < .12) ci(PR + x, PR + y, rnd(5, 9), '#e79a35'); });
}
function noDisco(r) { const a = rnd(0, TAU), d = Math.sqrt(Math.random()) * r; return [Math.cos(a) * d, Math.sin(a) * d]; }
function pizzaPronta() { // completa o que faltar (modo livre ou para fechar uma etapa)
  const p = J.pizza; p.raio = RAIO; poeMolho(0, 0, REC + 6);
  for (let i = 0; i < 130; i++) poeQueijo(...noDisco(REC - 8));
  if (!p.cob.length) J.pedido.cob.forEach((k, j) => { for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + j * .5 + .2, d = j ? 80 : 145; p.cob.push({ k, x: Math.cos(a) * d, y: Math.sin(a) * d, r: rnd(0, 6), s: 1 }); } });
  p.assada = 1; p.cortes = 3; p.img = null;
}
function camadas() { // desenha a pizza com o centro na origem
  const p = J.pizza, a = p.assada;
  ci(0, 6, p.raio, 'rgba(80,40,20,.2)'); ci(0, 0, p.raio, '#f6dcae', INK, 6);
  if (a) { g.globalAlpha = a; ci(0, 0, p.raio - 3, '#e2a251'); g.globalAlpha = 1; }
  if (p.raio > 200) { ci(0, 0, REC + 8, a ? '#f0c27a' : '#fbe9c8');
    g.drawImage(p.molho, -PR, -PR);
    if (a) { g.globalAlpha = a; g.drawImage(p.derr, -PR, -PR); g.globalAlpha = 1; }
    if (a < 1) { g.globalAlpha = 1 - a; g.drawImage(p.queijo, -PR, -PR); g.globalAlpha = 1; }
    p.cob.forEach(c => pedaco(c.k, c.x, c.y, 1.1 * c.s, c.r)); }
}
function imgPizza() { const p = J.pizza; if (!p.img) { p.img = mkCanvas(1040, 1040); onCanvas(p.img, () => { g.scale(2, 2); g.translate(PR, PR); camadas(); }); } return p.img; }
function pizza(x, y, s) { at(x, y, s, 0, () => { if (J.pizza.assada === 1) g.drawImage(imgPizza(), -PR, -PR, 520, 520); else camadas(); cortes(J.pizza.cortes); }); }
function cortes(n) { for (let i = 0; i < n; i++) { const a = i * TAU / 6; line(Math.cos(a) * RAIO, Math.sin(a) * RAIO, -Math.cos(a) * RAIO, -Math.sin(a) * RAIO, '#8a4a20', 6); } }

// ---------- Interface comum ----------
const ponteiro = { x: 0, y: 0, baixo: false, id: null };
let segura = 0; // segurar a casinha para sair
function nome(t, y, s) { text(t, 640, y, s, '#fff', { stroke: INK, lw: 16 }); }
function balao(x, y, w, h, bx, by) { poly([x + w * .1, y + h - 50, bx, by, x + w * .1, y + h - 110], '#fff', INK, 7); rr(x, y, w, h, 36, '#fff', INK, 7); poly([x + w * .1 + 2, y + h - 54, bx + 12, by - 2, x + w * .1 + 2, y + h - 106], '#fff'); }
function bancada(topo = '#f4c98b') { rr(-M, 470, W + 2 * M, H + M, 0, '#c98a50'); rr(-M, 470, W + 2 * M, 34, 0, topo, INK, 5); }
function parede(c1, c2) { rr(-M, -M, W + 2 * M, H + 2 * M, 0, c1); g.fillStyle = c2; for (let x = -M; x < W + M; x += 160) g.fillRect(x, -M, 80, H + 2 * M); }
const perto = (x, y, a, b, r) => dist(x, y, a, b) < r;

const CENAS = {};

// ===== INÍCIO =====
CENAS.inicio = {
  entra() { this.sel = 0; if (AC) fala('Quem vai fazer pizza hoje?', 'QUEM VAI JOGAR?'); },
  atalhos: [['telefone', 340], ['mercado', 460], ['cozinha', 580], ['moto', 700], ['shopping', 820], ['comer', 940]],
  desenha() {
    parede('#ffe3b0', '#ffdba0');
    rr(-M, 560, W + 2 * M, H + M, 0, '#ffb865'); line(-M, 560, W + M, 560, INK, 6);
    g.globalAlpha = .5; for (let i = 0; i < 14; i++) { const k = COBERTURAS[i % 8]; pedaco(k, -200 + i * 125, 90 + (i % 3) * 190, 1.1, T * .15 + i); } g.globalAlpha = 1;
    for (let i = 0; i < 9; i++) { rr(235 + i * 90, 24, 90, 34, 0, i % 2 ? '#fff' : '#ee4b3a', INK, 5); g.beginPath(); g.arc(280 + i * 90, 58, 45, 0, Math.PI); paint(i % 2 ? '#fff' : '#ee4b3a', INK, 5); }
    text('PIZZARIA', 640, 160, 104, '#ee4b3a', { stroke: '#fff', lw: 22 });
    JOGADORES.forEach((k, i) => { const x = this.cx(i), b = Math.abs(Math.sin(T * 3 + i * 1.4)) * 12;
      rr(x - 140, 228, 280, 322, 40, ['#cfe6ff', '#ffd3e1', '#d3f3d6'][i], INK, 7); gente(k, x, 488 - b, .8, { t: T + i, bracos: this.sel === k ? 1 : .35 }); text(GENTE[k].nome.toUpperCase(), x, 520, 42, INK, { max: 250 }); ci(x + 112, 256, 36, '#fff', INK, 6); lapis(x + 112, 258, .62); });
    (JOGADORES.length > 2 ? [95, 1185] : [640]).forEach(x => at(x, 400, .3 + Math.sin(T * 3) * .01, T * .3, () => g.drawImage(capa(), -PR, -PR, 520, 520)));
    this.atalhos.forEach(([k, x]) => { ci(x, 640, 50, '#fff', INK, 6); this.icone(k, x, 640); });
  },
  cx(i) { return JOGADORES.length > 2 ? 325 + i * 315 : 420 + i * 440; },
  icone(k, x, y) {
    if (k === 'telefone') telefone(x, y + 2, .24); if (k === 'mercado') carrinho(x + 2, y + 10, .24);
    if (k === 'cozinha') { rr(x - 8, y - 4, 16, 34, 6, '#c98a50', INK, 4); at(x, y - 10, .16, 0, () => ci(0, 0, 130, '#d8372a', INK, 24)); }
    if (k === 'moto') veiculo(x + 5, y + 24, .27, GENTE[J.quem], 0, 0, false); if (k === 'shopping') shopping(x, y + 26, .125);
    if (k === 'comer') at(x, y, .75, 0, () => { svg('M0 36 L-34-22 Q0-42 34-22Z', '#ffd766', INK, 5); svg('M-34-22 Q0-42 34-22', null, '#d98a3a', 10); ci(-7, -6, 7, '#c23a2e'); ci(8, 6, 6, '#c23a2e'); });
  },
  toque(x, y) {
    for (const [k, ax] of this.atalhos) if (perto(x, y, ax, 640, 56)) {
      som.pop(); J.solto = true; J.facil = GENTE[J.quem].baby; novoPedido(k === 'shopping' ? 'shopping' : 'casa');
      if (k === 'moto') pizzaPronta(), vai('moto');
      else if (k === 'shopping') pizzaPronta(), vai('shopping');
      else if (k === 'comer') pizzaPronta(), vai('comer'); else vai(k); return;
    }
    const ed = JOGADORES.findIndex((k, i) => perto(x, y, this.cx(i) + 112, 256, 46)); if (ed >= 0) { som.pop(); J.quem = JOGADORES[ed]; vai('criar', ed); return; }
    if (y > 215 && y < 565) { const q = JOGADORES.find((k, i) => Math.abs(x - this.cx(i)) < 152); if (!q) return;
      this.sel = q; J.quem = q; J.facil = GENTE[q].baby; J.solto = false; som.plim(); festaCores(x, y); novoPedido(); trava = 2; fala(comNome('Oi', GENTE[q].nome, 'Vamos fazer pizza!'), 'VAMOS FAZER PIZZA!'); depois(2, () => vai('telefone')); }
  },
  dica() { return { x: this.cx(0), y: 430 }; },
};
let _capa; function capa() { if (!_capa) { const a = J.pedido, b = J.pizza; J.pedido = { cob: ['calabresa', 'azeitona'] }; J.pizza = novaPizza(); pizzaPronta(); _capa = imgPizza(); J.pedido = a; J.pizza = b; } return _capa; }

// ===== TELEFONE =====
CENAS.telefone = {
  entra() { this.atendeu = false; this.r = 0; this.f = { x: 640, y: 270, r: 0 }; fala('O telefone está tocando! Atende!', 'TRIIIM! ATENDE O TELEFONE!'); },
  passo(dt) { if (!this.atendeu) { this.r -= dt; if (this.r < 0) { this.r = 2.1; som.toca(); } } else { this.tp += dt; this.quieto = falando ? 0 : this.quieto + dt; if (this.tp > (mudo ? 5 : 3) && (this.quieto > 1.2 || this.tp > 16)) { this.tp = -99; som.plim(); vai('mercado'); } } },
  desenha() {
    parede('#ffeccc', '#ffe5bb');
    rr(70, 110, 250, 200, 14, '#aee3ff', INK, 7); nuvem(180, 210, .7); line(195, 110, 195, 310, INK, 6);
    bancada();
    const p = J.pedido, toca = !this.atendeu && this.r > 1.3;
    if (!this.atendeu) {
      gente(J.quem, 230, 640, 1.15, { t: T, boca: toca ? 'aberta' : 'riso', bracos: toca ? .8 : 0 });
      const tr = toca ? Math.sin(T * 60) * 7 : 0;
      if (toca) for (let i = 0; i < 3; i++) { const q = 200 + i * 45 + (T * 90 % 45); g.globalAlpha = .7 - i * .2; arc(700, 340, q, -.5, .5, '#ee4b3a', 12); arc(700, 340, q, Math.PI - .5, Math.PI + .5, '#ee4b3a', 12); g.globalAlpha = 1; }
      telefone(700 + tr, 390, 1.35, false);
    } else {
      telefone(140, 560, .85, true); gente(J.quem, 330, 690, 1.05, { t: T, incl: -.08 }); fone(262, 470, .5, -1.35);
      at(1560, 0, [-1, 1], 0, () => balao(520, 100, 520, 380, 520, 505));
      p.cob.forEach((k, i) => { const x = p.cob.length > 1 ? 660 + i * 240 : 780; ci(x, 210, 74, '#fff3d6', INK, 5); ing(k, x, 210, 1.15); });
      if (p.cob.length > 1) text('+', 780, 210, 70, INK);
      text(p.cob.map(k => ING[k].nome.toUpperCase()).join(' + '), 780, 312, 34, INK, { max: 460 });
      p.dest === 'casa' ? casa(880, 462, .32, '#ffe08a') : shopping(880, 462, .27); svg('M715 408 L770 408 M752 388 L774 408 L752 428', null, '#ee4b3a', 9); at(640, 410, .19, 0, () => g.drawImage(capa(), -PR, -PR, 520, 520));
      gente(p.cli, 1130, 700, 1, { t: T, bracos: .6, boca: Math.sin(T * 12) > 0 && legT < 5 ? 'aberta' : 'riso' });
    }
  },
  pede() { const p = J.pedido; fala([GENTE[p.cli].fala, ...p.cob.map((k, i) => i ? `com ${ING[k].nome}, por favor!` : 'Eu quero uma pizza de ' + ING[k].nome), p.dest === 'casa' ? 'Traz a pizza na minha casa!' : 'Eu estou no shopping!'], GENTE[p.cli].nome.toUpperCase() + ' QUER PIZZA!', p.cli); },
  toque(x, y) {
    if (!this.atendeu) { if (perto(x, y, 700, 350, 260)) { this.atendeu = true; som.plim(); this.tp = this.quieto = 0; this.pede(); } return; }
  },
  dica() { return this.atendeu ? null : { x: 700, y: 350 }; },
};

// ===== MERCADO =====
CENAS.mercado = {
  entra() {
    this.lista = (J.facil ? ['molho', 'queijo'] : ['farinha', 'molho', 'queijo']).concat(J.pedido.cob);
    const all = ['farinha', 'molho', 'queijo', 'leite'].concat(COBERTURAS).sort(() => Math.random() - .5);
    this.itens = all.map((k, i) => ({ k, x: 150 + (i % 4) * 190, y: 205 + Math.floor(i / 4) * 178, s: 1.15, w: 0, i }));
    this.fase = 'pegar'; this.saco = []; fala('Vamos ao mercado! Coloca no carrinho tudo da lista.', 'COLOCA NO CARRINHO!');
  },
  passo(dt) { this.itens.forEach(i => i.w = Math.max(0, i.w - dt)); },
  desenha() {
    parede('#d5f1e4', '#c9ecdb');
    if (this.fase === 'pegar') {
      rr(-M, 650, W + 2 * M, H + M, 0, '#e8d8c3'); line(-M, 650, W + M, 650, INK, 5);
      rr(40, 100, 800, 556, 18, '#b9793f', INK, 7);
      for (let r = 0; r < 3; r++) { rr(58, 116 + r * 178, 764, 160, 8, '#8a5529'); rr(48, 262 + r * 178, 784, 22, 6, '#dda15e', INK, 5); }
      rr(890, 96, 350, 250, 20, '#fffbe8', INK, 6);
      this.lista.forEach((k, i) => { const x = 955 + (i % 3) * 110, y = 160 + Math.floor(i / 3) * 118, ok = this.itens.find(q => q.k === k).pego; g.globalAlpha = ok ? .45 : 1; ing(k, x, y, .85); g.globalAlpha = 1; if (ok) svg(`M${x - 28} ${y + 4} L${x - 6} ${y + 28} L${x + 34} ${y - 26}`, null, '#2f9e3a', 14); });
      const noCarro = this.itens.filter(i => i.pego && i.chegou); noCarro.forEach((i, n) => ing(i.k, 1010 + (n % 4) * 52, 525 - Math.floor(n / 4) * 46, .8, n * .3 - .4));
      carrinho(1060, 610, 1.05);
      this.itens.forEach(i => { if (!i.chegou && !i.pego) { const alvo = this.lista.includes(i.k); if (J.facil && alvo) { g.globalAlpha = .5 + Math.sin(T * 5) * .25; ci(i.x, i.y, 74, '#fff3a8'); g.globalAlpha = 1; } ing(i.k, i.x + Math.sin(i.w * 45) * 10 * (i.w > 0), i.y, i.s); } });
      this.itens.forEach(i => { if ((i.pego && !i.chegou) || i.mao) ing(i.k, i.x, i.y, i.s); });
    } else {
      // caixa
      gente('leao', 700, 520, 1.05, { t: T }); 
      rr(-M, 440, W + 2 * M, H + M, 0, '#7fbf9f'); rr(-M, 440, W + 2 * M, 120, 0, '#55525e', INK, 6);
      for (let i = -8; i < 24; i++) line(i * 90 + (T * 30 % 90), 446, i * 90 - 20 + (T * 30 % 90), 554, '#6d6a78', 5);
      rr(560, 430, 190, 140, 10, '#d9dde3', INK, 6); rr(580, 450, 150, 100, 6, '#33303c', INK, 4); line(592, 500, 718, 500, Math.sin(T * 8) > 0 ? '#ff4d4d' : '#a33', 8);
      this.saco.forEach((k, n) => ing(k, 1010 + (n % 3) * 62, 372 - Math.floor(n / 3) * 44, .9, n - 1));
      svg('M940 390 L1200 390 L1180 600 L960 600Z', '#d9a566', INK, 7); ci(1070, 495, 42, '#fff', INK, 5); ci(1070, 495, 20, '#ee4b3a');
      this.fila.forEach(i => { if (!i.foi) ing(i.k, i.x, i.y, 1.15); });
      if (this.pagar) { rr(770, 540, 130, 150, 14, '#4b5b8c', INK, 6); rr(786, 556, 98, 44, 6, this.pago ? '#8fe08f' : '#cfe6ff', INK, 4); for (let i = 0; i < 6; i++) ci(806 + (i % 3) * 29, 622 + Math.floor(i / 3) * 30, 9, '#fff');
        const c = this.cartao; at(c.x, c.y, 1, -.1, () => { rr(-75, -46, 150, 92, 14, '#ffd23c', INK, 6); rr(-75, -26, 150, 18, 0, INK); star(40, 20, 16, '#fff', 0, INK, 3); }); }
    }
  },
  toque(x, y) {
    this.ix = x; this.iy = y;
    if (this.fase === 'pegar') { const i = this.itens.find(i => !i.pego && !i.volta && Math.abs(x - i.x) < 92 && Math.abs(y - i.y) < 86); if (!i) return; i.cx = i.x; i.cy = i.y; i.mao = true; i.s = 1.45; this.mao = i; som.pop(); }
    else if (this.pagar) { if (!this.pago && dist(x, y, this.cartao.x, this.cartao.y) < 150) { this.mao = this.cartao; som.pop(); } }
    else { const i = this.fila.find(i => !i.vai && Math.abs(x - i.x) < 58 && Math.abs(y - i.y) < 80); if (i) { this.mao = i; som.pop(); } }
  },
  arrasta(x, y) { const i = this.mao; if (!i) return; i.x = x; i.y = y - 20; if (this.fase === 'caixa' && perto(x, y, this.pagar ? 835 : 655, this.pagar ? 600 : 500, 95)) this.solta(x, y); },
  solta() {
    const i = this.mao; if (!i) return; this.mao = null;
    if (this.fase === 'pegar') {
      i.mao = false;
      if (!this.lista.includes(i.k)) { i.volta = true; som.nao(); fala(Mai(ING[i.k].nome) + ' não está na lista!', 'ESSE NÃO ESTÁ NA LISTA'); anima(i, { x: i.cx, y: i.cy, s: 1.15 }, .35, () => { i.volta = false; i.w = .5; }); return; }
      i.pego = true; fala(`Peguei ${['farinha', 'calabresa', 'azeitona'].includes(i.k) ? 'a' : 'o'} ${ING[i.k].nome}!`, ING[i.k].nome.toUpperCase());
      const longe = i.x < 860; anima(i, { x: 1070, y: 530, s: .8 }, longe ? .55 : .25, () => { i.chegou = true; som.acerto(); faisca(1070, 520, 14, CORES, { tipo: 'estrela' }); if (this.lista.every(k => this.itens.find(q => q.k === k).chegou)) depois(.9, () => depois(comemora(1070, 480, true), () => this.caixa())); }, suave, longe ? 160 : 0);
    } else if (this.pagar) { this.pago = true; anima(this.cartao, { x: 835, y: 560 }, .35, () => { som.moeda(); festaCores(835, 560); fala('Pago! Agora vamos cozinhar!', 'OBA! VAMOS COZINHAR!'); depois(1.9, () => vai('cozinha')); }); }
    else { i.vai = true; this.fila.filter(q => !q.vai).forEach((q, n) => anima(q, { x: 480 - n * 105 }, .25));
      anima(i, { x: 655, y: 470 }, .3, () => { som.bip(); faisca(655, 470, 8, ['#ff6b6b', '#fff']); anima(i, { x: 1070, y: 370 }, .45, () => { i.foi = true; this.saco.push(i.k); som.pop();
        if (this.saco.length === this.lista.length) { this.pagar = true; this.cartao = { x: 420, y: 630 }; fala('Agora paga com o cartão!', 'PAGA COM O CARTÃO!'); } }, suave, 170); }); }
  },
  caixa() { this.fase = 'caixa'; const n = this.lista.length; this.fila = this.lista.map((k, i) => ({ k, x: 480 - i * 105, y: 475 })); fala('Passa tudo no caixa! Bip, bip!', 'PASSA NO CAIXA! BIP!'); },
  dica() {
    if (this.fase === 'pegar') { const i = this.itens.find(i => !i.pego && this.lista.includes(i.k)); return i && !this.mao ? { x: i.x, y: i.y, x2: 1070, y2: 540 } : null; }
    if (this.pagar) return this.pago || this.mao ? null : { x: this.cartao.x, y: this.cartao.y, x2: 835, y2: 600 }; const i = !this.mao && this.fila.find(i => !i.vai); return i ? { x: i.x, y: i.y, x2: 655, y2: 500 } : null;
  },
};

// ===== COZINHA =====
// Regra de usabilidade: tudo é objeto que se pega. Arrastar usa o objeto; só tocar faz o objeto ir sozinho.
const PX = 640, PY = 390, CASA = { x: 185, y: 410 }; // CASA: onde a concha, o queijo e o pote ficam
CENAS.cozinha = {
  entra() { J.pizza = novaPizza(); this.et = 'massa'; this.n = 0; this.ac = 0; this.cel = new Set(); this.p = { x: PX, y: PY, s: 1 }; this.fer = { x: 1040, y: 400 }; this.pote = []; this.voa = []; this.arr = null; fala('Pega o rolo e passa na massa!', 'PASSA O ROLO NA MASSA!'); },
  passo(dt) {
    if (this.et === 'assando') { this.tempo += dt; J.pizza.assada = Math.min(.99, this.tempo / 5); this.fg = (this.fg || 0) - dt; if (this.fg < 0) { this.fg = .3; som.fogo(); }
      if (this.tempo > 5) { this.et = 'tirar'; J.pizza.assada = 1; J.pizza.img = null; som.dingdong(); fala('Ficou pronta! Tira a pizza do forno!', 'PRONTA! TIRA DO FORNO!'); } }
    if (this.et === 'tirar') { this.fu = (this.fu || 0) - dt; if (this.fu < 0) { this.fu = .15; faisca(640 + rnd(-120, 120), 230, 1, ['rgba(255,255,255,.7)'], { g: -120, v: 60, r: 24, vida: 1.4 }); } }
  },
  casaFer() { return this.et === 'massa' ? { x: 1040, y: 400 } : CASA; },
  brilho(x, y, r) { const k = .5 + Math.sin(T * 5) * .5; g.globalAlpha = .35 + k * .3; ci(x, y, r + k * 14, '#fff6c0'); g.globalAlpha = 1; },
  desenha() {
    parede('#cfeaf5', '#c2e4f2'); const et = this.et;
    rr(-M, 96, W + 2 * M, 14, 0, '#dda15e', INK, 4);
    if (['forno', 'assando', 'tirar'].includes(et)) return this.forno();
    rr(-M, 150, W + 2 * M, H + M, 0, '#eebf83', INK, 6); g.strokeStyle = '#e3ae6c'; g.lineWidth = 5; for (let y = 210; y < 1500; y += 90) { g.beginPath(); g.moveTo(-M, y); g.lineTo(W + M, y); g.stroke(); }
    if (et === 'caixa') { const k = this.cx; caixa(PX, 440, 1.7, k.ab); if (k.ab > .02 && k.dentro < 1) pizza(PX, k.py, k.ps); else if (k.ab > .02) at(PX, 455, [.85, .33], 0, () => { g.drawImage(imgPizza(), -PR, -PR, 520, 520); }); return; }
    ci(this.p.x, this.p.y + 8, 268, 'rgba(80,40,20,.18)'); ci(this.p.x, this.p.y, 264, '#d49a5c', INK, 6);
    const f = this.fer, solto = !this.usa;
    if (et === 'massa') {
      const q = this.sq || 0; at(PX, PY, [1 + q, 1 - q], 0, () => { ci(0, 0, J.pizza.raio, '#f6dcae', INK, 6); el(-J.pizza.raio * .35, -J.pizza.raio * .4, J.pizza.raio * .2, J.pizza.raio * .12, '#fff3d9', null, 0, -.5); });
      if (solto) this.brilho(f.x, f.y, 120);
      at(f.x, f.y, 1.25, .9, () => { rr(-150, -13, 300, 26, 13, '#b9793f', INK, 5); rr(-95, -32, 190, 64, 24, '#e2ad70', INK, 6); }); return;
    }
    pizza(this.p.x, this.p.y, this.p.s);
    if (et === 'molho') { if (solto) this.brilho(CASA.x, CASA.y, 135); el(CASA.x, CASA.y + 20, 138, 98, '#fff', INK, 7); el(CASA.x, CASA.y + 10, 112, 72, '#d8372a', INK, 5);
      at(f.x, f.y, 1.3, 0, () => { line(6, -14, 88, -150, INK, 20); line(6, -14, 88, -150, '#b8bec8', 11); el(0, 0, 44, 32, '#b8bec8', INK, 7); el(0, -3, 32, 21, '#d8372a'); }); }
    if (et === 'queijo') { if (solto) this.brilho(CASA.x, CASA.y, 135); el(CASA.x, CASA.y + 62, 142, 46, '#fff', INK, 7); ing('queijo', f.x, f.y, 2.5, solto ? 0 : Math.sin(T * 26) * .09); }
    if (et === 'cob') {
      this.vagas.forEach(v => { if (v.ok) return; g.globalAlpha = .4 + Math.sin(T * 5) * .15; pedaco(this.k, PX + v.x, PY + v.y, 1.1); g.globalAlpha = .95; g.setLineDash([9, 9]); ci(PX + v.x, PY + v.y, 40, null, '#fff', 5); g.setLineDash([]); g.globalAlpha = 1; });
      const x = this.potx; if (solto && this.pote.length) this.brilho(x, CASA.y, 135); el(x, CASA.y, 146, 128, '#fff', INK, 7); el(x, CASA.y + 4, 122, 104, '#e9f2fa', '#c3d6e6', 4);
      this.pote.forEach(q => pedaco(this.k, x + q.x, CASA.y + q.y, 1.5, q.r)); }
    this.voa.forEach(q => pedaco(q.k, q.x, q.y, q.s, q.r)); if (this.arr) pedaco(this.k, this.arr.x, this.arr.y, 1.9, this.arr.r);
    if (et === 'cortar') { const c = this.ct; const a = J.pizza.cortes * TAU / 6;
      if (J.pizza.cortes < 3) { g.setLineDash([16, 16]); line(PX - Math.cos(a) * 250, PY - Math.sin(a) * 250, PX + Math.cos(a) * 250, PY + Math.sin(a) * 250, '#fff', 8); g.setLineDash([]); }
      const x = c.on ? PX + Math.cos(a) * 250 * c.k : 1070, y = c.on ? PY + Math.sin(a) * 250 * c.k : 420; if (!c.on && J.pizza.cortes < 3) this.brilho(1100, 370, 105); at(x, y, 1.25, 0, () => { line(0, -10, 74, -140, INK, 32); line(28, -60, 74, -140, '#ee4b3a', 20); ci(0, 0, 46, '#e8edf2', INK, 6); ci(0, 0, 10, INK); }); }
  },
  forno() {
    const as = this.et !== 'forno', F = Math.sin(T * 14);
    rr(-M, 610, W + 2 * M, H + M, 0, '#d9a066', INK, 6);
    svg('M330 610 L330 330 Q330 120 640 120 Q950 120 950 330 L950 610Z', '#d9654a', INK, 8);
    for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) { const x = 350 + c * 98 + (r % 2) * 40, y = 220 + r * 78; if (x < 860) rr(x, y, 66, 30, 6, 'rgba(255,255,255,.13)'); }
    svg('M400 570 L400 380 Q400 210 640 210 Q880 210 880 380 L880 570Z', '#43222a', INK, 8);
    g.save(); g.clip(new Path2D('M400 570 L400 380 Q400 210 640 210 Q880 210 880 380 L880 570Z'));
    g.globalAlpha = .35; ci(640, 560, 260 + F * 8, '#ff8b2e'); g.globalAlpha = 1;
    for (let i = 0; i < 7; i++) { const x = 430 + i * 70, h = 90 + Math.sin(T * 9 + i * 2) * 24; svg(`M${x - 34} 480 Q${x - 26} ${480 - h * .6} ${x} ${480 - h} Q${x + 26} ${480 - h * .6} ${x + 34} 480Z`, '#ff8b2e'); svg(`M${x - 18} 480 Q${x - 12} ${480 - h * .3} ${x} ${480 - h * .55} Q${x + 12} ${480 - h * .3} ${x + 18} 480Z`, '#ffd23c'); }
    rr(400, 476, 480, 110, 0, '#6b3a3a'); g.restore();
    const p = this.p; if (as) { at(640, 500, [.8, .3], 0, () => pizza(0, 0, 1)); } else at(p.x, p.y, [p.s, p.s * p.f], 0, () => pizza(0, 0, 1));
    if (this.et === 'assando') { ci(1100, 300, 92, '#fff', INK, 8); g.beginPath(); g.moveTo(1100, 300); g.arc(1100, 300, 76, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, this.tempo / 5)); g.closePath(); paint('#ff8b2e'); ci(1100, 300, 10, INK); }
    gente(J.quem, 150, 690, 1.1, { t: T, bracos: this.et === 'tirar' ? 1 : .1, boca: this.et === 'tirar' ? 'aberta' : 'riso' });
  },
  muda(et, f, c) { this.et = 'espera'; depois(Math.max(1, comemora(PX, PY, true)), () => { this.et = et; this.usa = false; this.cel.clear(); this.n = 0; Object.assign(this.fer, this.casaFer()); fala(f, c); }); },
  amassa(x, y) { const p = J.pizza, tot = J.facil ? 5 : 7; if (this.et !== 'massa') return; this.n++; som.massa(); faisca(x, y, 8, ['#fff', '#fff6e3'], { g: 200, v: 200 }); this.sq = .12; anima(this, { sq: 0 }, .35, null, mola); anima(p, { raio: 90 + 150 * Math.min(1, this.n / tot) }, .25);
    if (this.n >= tot) { this.et = 'espera'; depois(.3, () => { p.raio = RAIO; this.muda('molho', 'Pega a concha e espalha o molho!', 'ESPALHA O MOLHO!'); }); } },
  passa(x, y, toque) {
    const dx = x - PX, dy = y - PY, d = Math.hypot(dx, dy); if (d > REC + 25) return;
    if (this.et === 'molho') { const r = J.facil ? 82 : 66; poeMolho(dx, dy, r); if (toque || Math.random() < .2) som.molho(); this.marca(dx, dy, r, .75, () => { poeMolho(0, 0, REC + 6); this.muda('queijo', 'Pega o queijo e joga na pizza!', 'JOGA O QUEIJO!'); }); }
    if (this.et === 'queijo') { const q = toque ? 14 : 5, r = J.facil ? 82 : 66; for (let i = 0; i < q; i++) { const [a, b] = noDisco(r); poeQueijo(dx + a, dy + b); } som.queijo(); this.marca(dx, dy, r, .75, () => { for (let i = 0; i < 60; i++) poeQueijo(...noDisco(REC - 10)); this.iCob = 0; this.et = 'espera'; depois(Math.max(1, comemora(PX, PY, true)), () => this.novoPote()); }); }
  },
  marca(dx, dy, r, alvo, fim) { let tot = 0; for (let x = -180; x <= 180; x += 40) for (let y = -180; y <= 180; y += 40) { if (Math.hypot(x, y) > REC - 15) continue; tot++; if (dist(x, y, dx, dy) < r) this.cel.add(x + '|' + y); } if (this.cel.size >= tot * alvo) fim(); },
  faltando() { let m = null, md = -1; for (let x = -180; x <= 180; x += 40) for (let y = -180; y <= 180; y += 40) if (Math.hypot(x, y) <= REC - 15 && !this.cel.has(x + '|' + y)) { const d = Math.min(...[...this.cel].map(c => { const [a, b] = c.split('|'); return dist(x, y, a, b); }), 300 - Math.hypot(x, y)); if (d > md) { md = d; m = { x: PX + x, y: PY + y }; } } return m || { x: PX, y: PY }; },
  // só tocou no objeto: ele vai sozinho, usa um pouco e volta
  sozinho() {
    if (this.indoSo) return; this.indoSo = true; const f = this.fer, et = this.et, a = et === 'massa' ? { x: PX, y: PY } : this.faltando();
    anima(f, { x: a.x, y: a.y }, .25, () => { if (this.et === et) { if (et === 'massa') this.amassa(PX, PY); else for (let i = 0; i < 5 && this.et === et; i++) this.passa(a.x + Math.cos(i * 1.26) * 45 * (i > 0), a.y + Math.sin(i * 1.26) * 45 * (i > 0), true); }
      const c = this.casaFer(); anima(f, { x: c.x, y: c.y }, .25, () => { this.indoSo = false; }); });
  },
  // um pote por vez: quando esvazia, acabou
  novoPote() {
    this.et = 'cob'; this.usa = false; this.k = J.pedido.cob[this.iCob]; const n = J.facil ? 3 : 4, j = this.iCob; this.falta = n;
    this.pote = [...Array(n)].map((_, i) => ({ x: Math.cos(i * TAU / n + .5) * 52, y: Math.sin(i * TAU / n + .5) * 44, r: i }));
    this.vagas = [...Array(n)].map((_, i) => { const a = i * TAU / n + j * TAU / n / 2 + .3, d = j ? 75 : 140; return { x: Math.cos(a) * d, y: Math.sin(a) * d }; });
    this.potx = -200; anima(this, { potx: CASA.x }, .4); const e = ING[this.k].nome; fala(`Agora coloca ${e}!`, `COLOCA ${e.toUpperCase()}!`);
  },
  lanca(q, x, y) { // pedaço vai até a pizza; fora dela, cai numa vaga
    let dx = x - PX, dy = y - PY, d = Math.hypot(dx, dy); const livres = this.vagas.filter(v => !v.ok); let v = livres.sort((a, b) => dist(a.x, a.y, dx, dy) - dist(b.x, b.y, dx, dy))[0]; if (v) v.ok = true;
    if (d > 262) { v = v || { x: 0, y: 0 }; dx = v.x; dy = v.y; } else if (d > 168) { dx *= 168 / d; dy *= 168 / d; }
    const w = { k: this.k, x: q.x, y: q.y, r: q.r, s: 1.9 }; this.voa.push(w);
    anima(w, { x: PX + dx, y: PY + dy, s: 1.1 }, d > 262 ? .35 : .15, () => { this.voa.splice(this.voa.indexOf(w), 1); J.pizza.cob.push({ k: w.k, x: dx, y: dy, r: w.r, s: 1 }); som.pop(); faisca(PX + dx, PY + dy, 6, CORES, { tipo: 'estrela', v: 180 });
      if (--this.falta === 0) { som.acerto(); festaCores(PX, PY, 26); this.et = 'espera'; this.iCob++;
        depois(1, () => { if (this.iCob < J.pedido.cob.length) this.novoPote(); else { this.et = 'forno'; this.p = { x: 640, y: 520, s: .62, f: .75 }; fala('Coloca a pizza no forno!', 'COLOCA NO FORNO!'); } }); } });
  },
  toque(x, y) {
    const et = this.et; this.ix = x; this.iy = y; this.mexeu = false;
    if (et === 'massa' || et === 'molho' || et === 'queijo') {
      if (this.indoSo) return; const c = this.casaFer(), noObj = perto(x, y, c.x, c.y, 190) || (et === 'molho' && perto(x, y, c.x + 80, c.y - 130, 110)), naPizza = perto(x, y, PX, PY, 290); if (!noObj && !naPizza) return;
      this.usa = true; this.noObj = noObj && !naPizza; if (this.noObj) som.pop(); else { this.fer.x = x; this.fer.y = y; if (et === 'massa') this.amassa(x, y); else this.passa(x, y, true); } this.ux = x; this.uy = y; this.ac = 0;
    }
    if (et === 'cob' && this.pote.length) {
      if (perto(x, y, PX, PY, 262)) { const q = this.pote.pop(); this.lanca({ x: this.potx + q.x, y: CASA.y + q.y, r: q.r }, x, y); }
      else if (x < 380) { const q = this.pote.sort((a, b) => dist(b.x + this.potx, b.y + CASA.y, x, y) - dist(a.x + this.potx, a.y + CASA.y, x, y)).pop(); this.arr = { x, y, r: q.r }; this.usa = true; som.pop(); }
    }
    if (et === 'forno' && !this.indo && y > 250) { this.indo = true; som.pop(); anima(this.p, { y: 500, s: .8, f: .375 }, .7, () => { this.et = 'assando'; this.tempo = 0; fala('Está assando! Que cheirinho bom!', 'ASSANDO... QUE CHEIRINHO!'); }); }
    if (et === 'tirar' && x > 300 && x < 980) { som.plim(); this.et = 'cortar'; this.ct = { on: false, k: 0 }; this.p = { x: PX, y: PY, s: 1 }; festaCores(PX, PY); fala('Agora corta a pizza!', 'CORTA A PIZZA!'); }
    if (et === 'cortar' && !this.ct.on && J.pizza.cortes < 3 && x > 300) { const c = this.ct; c.on = true; c.k = -1; som.corta(); anima(c, { k: 1 }, .45, () => { c.on = false; J.pizza.cortes++; if (J.pizza.cortes === 3) { depois(Math.max(1, comemora(PX, PY, true)), () => { this.et = 'caixa'; this.cx = { ab: 1, py: 250, ps: .8, dentro: 0 }; fala('Guarda a pizza na caixa!', 'GUARDA NA CAIXA!'); }); } }); }
    if (et === 'caixa') { const k = this.cx; if (k.go) return; k.go = true; anima(k, { py: 440, ps: .5 }, .5, () => { k.dentro = 1; som.pop(); anima(k, { ab: 0 }, .5, () => { som.vitoria(); festaCores(PX, 400, 60); fala('Prontinho! Vamos entregar a pizza!', 'VAMOS ENTREGAR!'); depois(2.6, () => vai('moto')); }); }); }
  },
  arrasta(x, y) {
    if (dist(x, y, this.ix, this.iy) > 28) this.mexeu = true;
    if (this.arr) { this.arr.x = x; this.arr.y = y; return; }
    if (!this.usa) return; this.fer.x = x; this.fer.y = y;
    if (this.et === 'massa') { if (perto(x, y, PX, PY, 290)) this.ac += dist(x, y, this.ux, this.uy); if (this.ac > 190) { this.ac = 0; this.amassa(x, y); } this.ux = x; this.uy = y; }
    if (this.et === 'molho' || this.et === 'queijo') this.passa(x, y);
  },
  solta(x, y) {
    if (this.arr) { const a = this.arr; this.arr = null; this.lanca(a, this.mexeu ? x : -999, y); }
    if (this.usa && ['massa', 'molho', 'queijo'].includes(this.et)) { if (this.noObj && !this.mexeu) this.sozinho(); else { const c = this.casaFer(); anima(this.fer, { x: c.x, y: c.y }, .3); } }
    this.usa = false;
  },
  dica() {
    const e = this.et, c = this.casaFer(); if (e === 'massa' || e === 'molho' || e === 'queijo') return this.indoSo || this.usa ? null : { x: c.x, y: c.y, x2: PX, y2: PY };
    if (e === 'cob' && this.pote.length) { const v = this.vagas.find(v => !v.ok) || { x: 0, y: 0 }; return { x: this.potx, y: CASA.y, x2: PX + v.x, y2: PY + v.y }; }
    if ((e === 'forno' && !this.indo) || e === 'tirar') return { x: 640, y: 480 };
    if (e === 'cortar' && !this.ct.on && J.pizza.cortes < 3) return { x: PX, y: PY }; if (e === 'caixa') return this.cx.go ? null : { x: PX, y: 420 }; return null;
  },
};

// ===== ENTREGA: corrida com pulo, e um dinossauro para montar no meio do caminho =====
const CHAO = 622, BOT = { x: 1130, y: 590, r: 104 };
CENAS.moto = {
  entra() {
    this.d = 0; this.fim = J.facil ? 6600 : 8400; this.v = 0; this.px = 300; this.h = 0; this.vh = 0; this.saltos = 0; this.tr = 0; this.obj = []; this.mt = 0; this.espera = 0;
    this.veic = GENTE[J.quem].vTipo; this.meio = Math.round(this.fim * .42); this.bicho = pick(MONTARIAS.filter(m => m !== this.veic)); this.sobe = null;
    for (let x = 1350, i = 0; x < this.fim - 500; i++) {
      if (this.meio > 0 && Math.abs(x - this.meio - 300) < 560) { x += 200; continue; }
      this.obj.push({ x, t: pick(['pedra', 'poca', 'pato', 'cacto', 'tronco']) }); [-95, 0, 95].forEach((q, j) => this.obj.push({ x: x + q, t: 'estrela', h: j === 1 ? 255 : 205 }));
      const l = J.facil ? 900 : rnd(690, 860); this.obj.push({ x: x + l / 2, t: 'estrela', h: 70 }); x += l;
    }
    fala('Vamos lá! Aperta para pular!', 'APERTA PARA PULAR!');
  },
  perfil() { const p = GENTE[J.quem]; return this.dino ? { ...p, vTipo: this.bicho, vCor: COR_DE[this.bicho] } : p; },
  prox() { return this.obj.find(o => o.t !== 'estrela' && !o.ok && o.x - this.d > this.px + 40); },
  pula() {
    if (this.chegou || this.sobe || this.saltos >= 2) return; this.saltos++; this.pulou = true; this.vh = this.saltos === 1 ? 1000 : 720; som.pulo(); if (this.v < 380) this.v = 380;
    faisca(this.px - 40, CHAO - this.h, 6, ['#fff', '#e8e2d6'], { v: 160, sobe: 20 });
  },
  passo(dt) {
    const falta = this.fim - this.d, o1 = this.prox(), dx = o1 ? o1.x - this.d - this.px : 9999;
    // primeira vez: o jogo espera a criança descobrir o pulo
    const aula = !this.pulou && dx < 260; if (aula) { this.espera += dt; ocioso = Math.max(ocioso, 9); if (this.espera > (J.facil ? 3 : 7)) this.pula(); }
    if (J.facil && this.pulou && dx < 170 && this.h === 0) this.pula();
    let alvo = this.chegou || this.sobe || aula ? 0 : falta < 460 ? clamp(falta * .9, 60, 380) : this.tr > 0 ? 200 : 380;
    this.v += (alvo - this.v) * Math.min(1, dt * (aula || this.sobe ? 12 : 4)); this.d += this.v * dt; this.tr = Math.max(0, this.tr - dt);
    if (this.h > 0 || this.vh > 0) { this.h += this.vh * dt; this.vh -= 2000 * dt; this.h = Math.min(this.h, 400); if (this.h <= 0) { this.h = 0; this.vh = 0; this.saltos = 0; som.massa(); faisca(this.px, CHAO, 8, ['#fff', '#cfc9c0'], { v: 170, sobe: 20 }); } }
    this.mt -= dt; if (this.mt < 0 && !this.chegou && !this.sobe && this.h === 0 && !aula) { this.mt = this.anda() ? .24 : .13; this.anda() ? som.passo() : som.motor(); if (!this.anda()) faisca(this.px - 130, CHAO - 20, 1, ['rgba(255,255,255,.8)'], { g: -60, v: 70, r: 12, vida: .7 }); }
    // encontro com o dinossauro
    if (this.meio > 0 && !this.dino && !this.sobe && this.d >= this.meio && this.h === 0) { this.d = this.meio; this.v = 0; this.sobe = { k: 0 }; const nb = { dino: 'dinossauro', leao: 'leão', tubarao: 'tubarão', dragao: 'dragão' }[this.bicho]; som.rugido(); fala(`Oba! Sobe no ${nb}!`, `SOBE NO ${nb.toUpperCase()}!`);
      anima(this.sobe, { k: 1 }, 1.1, () => { this.sobe = null; this.dino = true; this.px = 560; som.plim(); festaCores(560, 420, 40); anima(this, { px: 300 }, 2.2); }); }
    this.obj.forEach(o => {
      const x = o.x - this.d; if (o.fuga) { o.fy = (o.fy || 0) - dt * 420; o.x += dt * 260; return; } if (o.ok) return;
      if (o.t === 'estrela') { if (Math.abs(x - this.px) < 95 && Math.abs(o.h - this.h - 95) < 125) { o.ok = true; J.estrelas++; som.moeda(); faisca(x, CHAO - o.h, 9, ['#ffd23c', '#fff3a8'], { tipo: 'estrela' }); } return; }
      if (o.t === 'pato' && x - this.px < 60 && x > this.px - 60 && this.h > 55) { o.ok = o.fuga = true; som.quac(); return; }
      if (Math.abs(x - this.px) > 60 || this.h > 55) return; o.ok = true;
      if (o.t === 'pato') { o.fuga = true; som.quac(); return; }
      this.tr = .7; som.bate(); if (o.t === 'poca') faisca(x, CHAO, 22, ['#6cc4f0', '#bfe8ff'], { sobe: 260 }); else { o.voa = 0; anima(o, { voa: 1 }, .8); }
    });
    if (falta < 12 && !this.chegou && this.h === 0) { this.chegou = true; this.d = this.fim; som.vitoria(); festaCores(700, 350, 60); fala(J.pedido.dest === 'casa' ? 'Chegamos na casa!' : 'Chegamos no shopping!', 'CHEGAMOS!'); depois(2, () => vai(J.pedido.dest)); }
    if (this.d > this.fim) this.d = this.fim;
  },
  anda() { return this.dino || MONTARIAS.includes(this.veic); },
  desenha() {
    const d = this.d, p = this.perfil(); rr(-M, -M, W + 2 * M, H + M, 0, '#aee3ff'); ci(170, 170, 58, '#ffe06b', '#ffc93c', 8);
    const rp = (p, l, fn) => { const s = d * p, a = Math.floor((s - M) / l); for (let i = a; i * l - s < W + M; i++) fn(i * l - s, i); };
    rp(.06, 420, (x, i) => nuvem(x, 120 + (Math.abs(i) % 3) * 45, 1)); rp(.18, 520, x => el(x, 460, 360, 170, '#a5dd94'));
    rr(-M, 400, W + 2 * M, 200, 0, '#8fd17c');
    const chega = this.fim + 800 - d, cs = ['#ffe08a', '#c7e8ff', '#ffc9d8', '#d6f0c0'];
    rp(1, 480, (x, i) => { if (Math.abs(x - chega) < 640 || x > chega) return; const n = Math.abs(i); n % 3 ? (arvore(x - 110, 508, 1.15), arvore(x + 50, 514, .85), arvore(x + 220, 508, 1)) : (casa(x, 510, .7, cs[n % 4]), arvore(x + 235, 514, .85)); });
    J.pedido.dest === 'casa' ? casa(chega, 514, .95, '#ffe08a') : shopping(chega, 514, .82);
    if (J.pedido.dest === 'casa') gente(J.pedido.cli, chega + 205, 520, .55, { t: T, bracos: 1 });
    rp(1, 210, (x, i) => { flor(x, 500 - (Math.abs(i) % 3) * 9, .5, CORES[Math.abs(i) % 6]); }); rp(1.0, 760, (x, i) => { const y = 430 + Math.sin(T * 2 + i) * 34, a = .35 + Math.abs(Math.sin(T * 9 + i)) * .65, c = CORES[Math.abs(i * 5) % 6]; [-1, 1].forEach(s => { el(x + s * 11 * a, y - 6, 12 * a, 13, c, INK, 3); el(x + s * 9 * a, y + 9, 8 * a, 9, c, INK, 3); }); line(x, y - 14, x, y + 14, INK, 5); });
    rr(-M, 524, W + 2 * M, 300 + M, 0, '#e6bd85'); rr(-M, 516, W + 2 * M, 16, 0, '#6cc16a', INK, 4); rr(-M, 696, W + 2 * M, H + M, 0, '#8fd17c', INK, 5);
    rp(1, 190, (x, i) => { const n = Math.abs(i); el(x, 560 + (n % 3) * 46, 13, 7, '#cf9f66'); el(x + 80, 664 - (n % 2) * 24, 18, 8, '#d6a970'); });
    this.obj.forEach(o => this.des(o));
    // dinossauro esperando, com um balão mostrando que dá para subir
    if (this.meio > 0) { const xd = this.meio + 560 - d, xv = this.meio + 300 - d, dd = { ...GENTE[J.quem], vTipo: this.bicho, vCor: COR_DE[this.bicho] };
      if (this.sobe || this.dino) veiculo(xv, CHAO, .92, GENTE[J.quem], T * .3, 0, false);
      if (!this.dino && xd < W + 300) { veiculo(xd, CHAO - Math.abs(Math.sin(T * 5)) * 10, .92, dd, 0, 0, false); if (!this.sobe) at(xd - 10, CHAO - 330 + Math.sin(T * 5) * 8, 1, 0, () => svg('M-20-30 L20-30 L20 0 L42 0 L0 40 L-42 0 L-20 0Z', '#ffd23c', INK, 6)); }
      if (this.sobe) { const k = this.sobe.k; gente(J.quem, 290 + k * 250, CHAO - 80 - Math.sin(k * Math.PI) * 230 - k * 30, .56, { t: T, bracos: 1, boca: 'aberta' }); } }
    if (!this.sobe) { if (this.h > 0) el(this.px, CHAO + 4, 110 - this.h * .15, 11, 'rgba(0,0,0,.2)'); veiculo(this.px, CHAO - this.h + (this.v > 60 && !this.h ? Math.sin(T * 30) * 1.5 : 0), .92, p, d / 330, this.tr > 0 ? Math.sin(T * 30) * .07 : this.h > 0 ? clamp(-this.vh * .00022, -.2, .2) : 0); }
    // barra do caminho
    rr(330, 88, 560, 22, 11, '#fff', INK, 5); rr(333, 91, 554 * clamp(d / this.fim, .04, 1), 16, 8, '#4caf50'); veiculo(330 + 560 * clamp(d / this.fim, 0, 1), 110, .24, p, 0, 0, false); J.pedido.dest === 'casa' ? casa(930, 122, .17, '#ffe08a') : shopping(940, 122, .13);
    star(1040, 100, 27, '#ffd23c'); text(String(J.estrelas), 1092, 102, 46, '#fff', { stroke: INK, lw: 10 });
    // botão grande de pulo (a tela toda também vale)
    const ap = this.h > 0 ? .9 : 1 + Math.sin(T * 5) * .03; at(BOT.x, BOT.y, ap, 0, () => { ci(0, 7, BOT.r, '#b07a10'); ci(0, 0, BOT.r, '#ffd23c', INK, 8); el(0, 62, 46, 8, 'rgba(74,44,42,.25)'); const j = Math.abs(Math.sin(T * 3.4)) * 34; veiculo(-2, 54 - j, .4, { ...p, vTipo: this.anda() ? p.vTipo : this.bicho, vCor: this.anda() ? p.vCor : COR_DE[this.bicho], adesivo: 'nenhum' }, 0, 0, false); });
  },
  des(o) {
    const x = o.x - this.d, y = CHAO; if (x < -M || x > W + M) return;
    if (o.t === 'estrela') { if (!o.ok) star(x, y - o.h + Math.sin(T * 4 + o.x) * 6, 32, '#ffd23c', Math.sin(T * 3) * .2); }
    if (o.t === 'poca') { el(x, y + 4, 74, 17, '#6cc4f0', '#3a92c4', 5); el(x - 20, y, 18, 4, '#d8f2ff'); }
    if (o.t === 'pato') pato(x, y + (o.fy || 0), .95, o.fuga ? T * 4 : T);
    const k = o.voa || 0; if (k >= 1) return; const v = fn => at(x + k * 260, y - Math.sin(k * Math.PI) * 170, 1, k * 8, fn);
    if (o.t === 'pedra') v(() => { svg('M-46 4 Q-52-34-22-50 Q8-68 32-42 Q54-24 46 4Z', '#a9a4ae', INK); svg('M-26-28 Q-14-42 2-42', null, '#d5d1d9', 7); ci(16, -16, 5, '#8c8792'); });
    if (o.t === 'cacto') v(() => { svg('M-13-36 L-34-36 L-34-58 M13-26 L34-26 L34-52', null, INK, 25); rr(-17, -88, 34, 92, 17, '#4fb553', INK); svg('M-13-36 L-34-36 L-34-58 M13-26 L34-26 L34-52', null, '#4fb553', 15); flor(0, -90, .55); });
    if (o.t === 'tronco') v(() => { rr(-44, -44, 88, 46, 20, '#a8703f', INK); el(32, -21, 13, 22, '#e2b77a', INK, 5); ci(32, -21, 6, null, '#a8703f', 3); line(-26, -30, 4, -30, '#7d4f28', 4); line(-20, -14, 8, -14, '#7d4f28', 4); });
  },
  toque() { this.pula(); },
  dica() { return !this.pulou && !this.sobe ? { x: BOT.x, y: BOT.y } : null; },
};

// ===== ENTREGA EM CASA =====
function entregue(c, x, y) { // festa comum às duas entregas
  c.deu = true; som.vitoria(); festaCores(x, y, 60); faisca(x, y - 60, 14, ['#ff5c7a'], { tipo: 'coracao', g: -80 });
  entregas++; try { localStorage.setItem('pizza.entregas', entregas); } catch (e) {}
  fala('Oba! Minha pizza! Muito ' + (J.pedido.cli === 'vovoa' ? 'obrigada' : 'obrigado') + '! Vem comer comigo!', 'OBA! VEM COMER COMIGO!', J.pedido.cli); depois(4, () => vai('comer'));
}
CENAS.casa = {
  entra() { this.ab = 0; this.cx = { x: 420, y: 470, s: .5 }; fala('Toca a campainha!', 'TOCA A CAMPAINHA!'); },
  desenha() {
    rr(-M, -M, W + 2 * M, H + 2 * M, 0, '#ffe08a'); for (let y = -M; y < 640; y += 60) line(-M, y, W + M, y, '#f3cd68', 4);
    rr(-M, 640, W + 2 * M, H + M, 0, '#8fd17c', INK, 6); poly([520, 640, 940, 640, 1040, 1300, 420, 1300], '#d8c7b0', INK, 5);
    rr(110, 200, 190, 190, 12, '#bfe8ff', INK, 7); line(205, 200, 205, 390, INK, 6); rr(96, 386, 218, 40, 8, '#b9793f', INK, 5); [130, 180, 230, 280].forEach((x, i) => { ci(x, 376, 18, ['#ff7fa8', '#ffd23c'][i % 2], INK, 4); ci(x, 376, 6, '#fff'); });
    rr(560, 150, 330, 494, 16, '#fff', INK, 7); rr(585, 175, 280, 466, 8, '#6b4a3a', INK, 5);
    g.save(); g.beginPath(); g.rect(588, 178, 274, 460); g.clip(); rr(585, 175, 280, 466, 0, '#ffcf8f'); if (this.ab > 0) gente(J.pedido.cli, 725, 636, 1.15, { t: T, bracos: this.deu ? 1 : .5, boca: 'aberta' }); g.restore();
    if (this.ab < 1) { const w = 280 * (1 - this.ab * .86); rr(585, 175, w, 466, 8, '#3d8fe0', INK, 6); if (this.ab < .4) { rr(615, 210, w - 60, 170, 8, '#77b5ee', INK, 5); rr(615, 410, w - 60, 190, 8, '#77b5ee', INK, 5); ci(840 - this.ab * 240, 420, 14, '#ffd23c', INK); } } else rr(585, 175, 38, 466, 8, '#3d8fe0', INK, 6);
    at(1000, 400, this.tk ? .92 : 1 + Math.sin(T * 5) * .04, 0, () => { rr(-52, -72, 104, 144, 22, '#fff', INK, 7); ci(0, 0, 34, '#ee4b3a', INK, 6); });
    gente(J.quem, 420, 690, 1.12, { t: T, bracos: this.deu ? 1 : 0 }); if (!this.sumiu) caixa(this.cx.x, this.cx.y + 90, this.cx.s, 0);
  },
  toque(x, y) {
    if (!this.tk) { if (perto(x, y, 1000, 400, 130)) { this.tk = true; som.dingdong(); depois(1.1, () => anima(this, { ab: 1 }, .6, () => { this.pode = true; fala('Oi! A minha pizza chegou?', 'ENTREGA A PIZZA!', J.pedido.cli); })); } else if (x > 560 && x < 890) som.massa(); return; }
    if (this.pode && !this.ent && y > 150) { this.ent = true; som.pop(); anima(this.cx, { x: 725, y: 440, s: .55 }, .7, () => entregue(this, 725, 350), suave, 120); }
  },
  dica() { return !this.tk ? { x: 1000, y: 400 } : this.pode && !this.ent ? { x: this.cx.x, y: 540 } : null; },
};

// ===== ENTREGA NO SHOPPING =====
const AND = [690, 495, 300]; // chão de cada andar
CENAS.shopping = {
  entra() { this.p = { x: 200, y: AND[0] }; this.el = { y: AND[0], ab: 1 }; this.cx = null; fala('Aperta o elevador para subir!', 'APERTA O ELEVADOR!'); },
  loja(x, y, w, cor, nome, fn) { rr(x, y - 150, w, 150, 6, cor, INK, 5); const n = Math.round(w / 30), l = w / n; for (let i = 0; i < n; i++) rr(x + i * l, y - 150, l, 24, 0, i % 2 ? '#fff' : '#ee4b3a', INK, 3); text(nome, x + w / 2, y - 108, 25, INK, { max: w - 16 }); fn(x + w / 2, y - 48); },
  desenha() {
    rr(-M, -M, W + 2 * M, H + 2 * M, 0, '#ffe9f1'); rr(-M, AND[0], W + 2 * M, H + M, 0, '#c9a5d8', INK, 6);
    [1, 2].forEach(a => rr(-M, AND[a], W + 2 * M, 24, 0, '#c9a5d8', INK, 5));
    this.loja(30, AND[1], 250, '#ffd9a0', 'BRINQUEDOS', (x, y) => { gente('dino', x - 50, y + 42, .3, { t: T }); ci(x + 50, y + 14, 28, '#3d8fe0', INK, 4); svg(`M${x + 24} ${y + 14} Q${x + 50} ${y} ${x + 76} ${y + 14}`, null, '#fff', 6); });
    this.loja(310, AND[1], 210, '#cfe6ff', 'SORVETE', (x, y) => { poly([x - 24, y + 2, x + 24, y + 2, x, y + 46], '#e2ad70', INK, 4); ci(x - 14, y - 8, 20, '#ff9fbd', INK, 4); ci(x + 14, y - 8, 20, '#fff3c4', INK, 4); });
    this.loja(780, AND[1], 210, '#d6f0c0', 'BICHINHOS', (x, y) => { gente('gato', x - 40, y + 42, .3, { t: T }); pato(x + 50, y + 40, .7, T); });
    this.loja(1020, AND[1], 230, '#fff3a8', 'LIVROS', (x, y) => CORES.forEach((c, i) => rr(x - 72 + i * 24, y - 22 + (i % 2) * 8, 22, 66 - (i % 2) * 8, 3, c, INK, 4)));
    this.loja(860, AND[0], 370, '#ffc9d8', 'SAPATOS', (x, y) => [-90, 0, 90].forEach((q, i) => { svg(`M${x + q - 30} ${y - 6} L${x + q - 6} ${y - 6} Q${x + q + 4} ${y + 14} ${x + q + 34} ${y + 18} L${x + q + 34} ${y + 32} L${x + q - 30} ${y + 32}Z`, CORES[i + 2], INK, 4); }));
    [330, 420].forEach(x => { rr(x, AND[0] - 46, 50, 46, 8, '#d9a066', INK, 4); ci(x + 25, AND[0] - 66, 32, '#6cc16a', INK, 4); });
    // praça de alimentação
    text('PRAÇA DE ALIMENTAÇÃO', 290, 130, 32, '#8e5bd0', { max: 420 });
    [180, 400].forEach(x => { rr(x - 7, AND[2] - 50, 14, 50, 3, '#8a8f99', INK, 4); rr(x - 62, AND[2] - 62, 124, 16, 8, '#fff', INK, 4); });
    // elevador
    rr(560, 98, 160, AND[0] - 98, 10, '#e6eaf0', INK, 6); line(600, 104, 600, AND[0], '#a9b0bc', 4); line(680, 104, 680, AND[0], '#a9b0bc', 4);
    const e = this.el; rr(568, e.y - 176, 144, 176, 8, '#ffe9a8', INK, 6);
    if (this.dentro) gente(J.quem, 640, e.y - 6, .5, { t: T });
    const w = 70 * (1 - e.ab) + 6; rr(570, e.y - 172, w, 170, 4, 'rgba(120,170,215,.85)', INK, 4); rr(710 - w, e.y - 172, w, 170, 4, 'rgba(120,170,215,.85)', INK, 4);
    if (!this.foi) at(790, 600, 1 + Math.sin(T * 5) * .07, 0, () => { rr(-46, -62, 92, 124, 16, '#d9dde3', INK, 6); ci(0, 0, 34, '#ffd23c', INK, 6); svg('M0-19 L18 8 L-18 8Z', INK); });
    gente(J.pedido.cli, 1080, AND[2], .56, { t: T, bracos: 1, boca: this.deu ? 'aberta' : 'riso' }); rr(953, AND[2] - 50, 14, 50, 3, '#8a8f99', INK, 4); rr(890, AND[2] - 62, 140, 16, 8, '#fff', INK, 4);
    if (!this.dentro) { gente(J.quem, this.p.x, this.p.y - Math.abs(Math.sin(T * 10)) * (this.anda ? 8 : 0), .56, { t: T, bracos: this.deu ? 1 : 0 }); }
    if (!this.deu || this.cx) { const c = this.cx || { x: this.dentro ? 640 : this.p.x + 44, y: (this.dentro ? e.y : this.p.y) - 60 }; caixa(c.x, c.y, .28, 0); }
  },
  toque(x, y) {
    if (!this.foi) { if (y > 80) { this.foi = this.anda = true; som.plim();
      anima(this.p, { x: 640 }, 1.4, () => { this.dentro = true; this.anda = false; anima(this.el, { ab: 0 }, .4, () => { fala('Estamos subindo!', 'SUBINDO...'); anima(this.el, { y: AND[1] }, 1.3, () => { som.bip(); anima(this.el, { y: AND[2] }, 1.3, () => { som.dingdong(); anima(this.el, { ab: 1 }, .4, () => { this.dentro = false; this.anda = true; this.p = { x: 640, y: AND[2] }; anima(this.p, { x: 830 }, .9, () => { this.anda = false; this.pode = true; fala('Entrega a pizza na mesa!', 'ENTREGA A PIZZA!'); }); }); }); }); }); }); } return; }
    if (this.pode && !this.ent && y < 340 && x > 720) { this.ent = true; som.pop(); this.cx = { x: 874, y: AND[2] - 60 }; anima(this.cx, { x: 960, y: AND[2] - 88 }, .6, () => entregue(this, 1000, 200), suave, 70); }
  },
  dica() { return !this.foi ? { x: 790, y: 600 } : this.pode && !this.ent ? { x: 960, y: 230 } : null; },
};

// ===== COMER =====
CENAS.comer = {
  entra() {
    const src = imgPizza(); this.fat = []; this.na = null; this.comeu = 0; this.mast = 0;
    for (let i = 0; i < 6; i++) { const c = mkCanvas(1040, 1040), a = i * TAU / 6; onCanvas(c, () => { g.scale(2, 2); g.beginPath(); g.moveTo(PR, PR); g.arc(PR, PR, RAIO + 8, a, a + TAU / 6); g.closePath(); g.clip(); g.drawImage(src, 0, 0, 520, 520); g.restore(); g.save(); g.scale(2, 2); line(PR, PR, PR + Math.cos(a) * RAIO, PR + Math.sin(a) * RAIO, '#8a4a20', 4); line(PR, PR, PR + Math.cos(a + TAU / 6) * RAIO, PR + Math.sin(a + TAU / 6) * RAIO, '#8a4a20', 4); });
      this.fat.push({ c, a: a + TAU / 12, x: 400, y: 410, r: 0, s: .95, m: 0, est: 'prato' }); }
    fala('Hora de comer! Pega uma fatia!', 'HORA DE COMER! PEGA UMA FATIA!');
  },
  passo(dt) { this.mast = Math.max(0, this.mast - dt); if (this.na && this.na.segue && ponteiro.baixo) { this.na.x += (ponteiro.x - 60 - this.na.x) * .3; this.na.y += (ponteiro.y - this.na.y) * .3; } },
  desenha() {
    parede('#ffe3ea', '#ffd8e2'); rr(-M, 560, W + 2 * M, H + M, 0, '#ee4b3a', INK, 6); for (let x = -M; x < W + M; x += 120) rr(x, 563, 60, H + M, 0, 'rgba(255,255,255,.55)');
    if (J.pedido) gente(J.pedido.cli, 715, 560, .62, { t: T, bracos: .5, boca: this.mast > 0 ? 'mastiga' : 'riso' });
    const b = this.na && !this.mast ? 'aberta' : this.mast ? 'mastiga' : 'riso';
    gente(J.quem, 1030, GENTE[J.quem].baby ? 960 : 1010, GENTE[J.quem].baby ? 2.5 : 2.4, { t: T, boca: b });
    el(400, 420, 292, 282, 'rgba(0,0,0,.15)'); ci(400, 410, 284, '#fff', INK, 7); ci(400, 410, 256, null, '#cfe6ff', 8);
    const f = q => at(q.x, q.y, q.s, q.r, () => g.drawImage(q.c, -PR, -PR, 520, 520));
    this.fat.forEach(q => q.est === 'prato' && at(400 + Math.cos(q.a) * 7, 410 + Math.sin(q.a) * 7, .95, 0, () => g.drawImage(q.c, -PR, -PR, 520, 520)));
    if (this.na) f(this.na);
  },
  boca() { return { x: 1030, y: GENTE[J.quem].baby ? 588 : 588 }; },
  leva() { const f = this.na; f.segue = false; const b = this.boca(); let r = Math.PI - f.a; r = Math.atan2(Math.sin(r), Math.cos(r)); anima(f, { x: b.x - 15, y: b.y, r, s: .95 }, .35, () => { f.pronta = true; this.morde(); }); },
  morde() {
    const f = this.na; if (!f || !f.pronta) return; f.m++; som.nhac(); this.mast = .45; const b = this.boca(); faisca(b.x - 40, b.y, 12, ['#ffd766', '#e2a251', '#d8372a'], { v: 240 });
    onCanvas(f.c, () => { g.scale(2, 2); g.globalCompositeOperation = 'destination-out'; const d = f.m === 1 ? 20 : 95; for (let i = -2; i <= 2; i++) { const a = f.a + i * .42; ci(PR + Math.cos(f.a) * d + Math.cos(a) * 50, PR + Math.sin(f.a) * d + Math.sin(a) * 50, 34, '#000'); } ci(PR + Math.cos(f.a) * d * .6, PR + Math.sin(f.a) * d * .6, f.m === 1 ? 60 : 105, '#000'); });
    if (f.m >= 3) { f.est = 'foi'; this.na = null; this.comeu++; fala(pick(['Que pizza gostosa!', 'Hum, que gostoso!', 'Quero mais uma!', 'Está muito bom!']), 'NHAM NHAM!');
      if (this.comeu === 6) depois(.9, () => { som.arroto(); fala('Ops! Que barriga cheia!', 'BURP! BARRIGA CHEIA!'); depois(2.4, () => vai('festa')); }); }
    else { anima(f, { x: f.x + 62 }, .2); }
  },
  toque(x, y) {
    if (this.na) { this.morde(); return; }
    const d = dist(x, y, 400, 410); let f = null;
    if (d < 290) { const a = Math.atan2(y - 410, x - 400); f = this.fat.filter(q => q.est === 'prato').sort((p, q) => Math.cos(q.a - a) - Math.cos(p.a - a))[0]; }
    else if (J.facil || x > 760) f = this.fat.find(q => q.est === 'prato');
    if (f) { f.est = 'mao'; f.segue = true; this.na = f; som.pop(); }
  },
  solta() { if (this.na && this.na.segue) this.leva(); },
  dica() { if (this.na) return this.na.pronta ? { x: 960, y: 588 } : null; const f = this.fat.find(q => q.est === 'prato'); return f && { x: 400 + Math.cos(f.a) * 130, y: 410 + Math.sin(f.a) * 130 }; },
};

// ===== FESTA =====
CENAS.festa = {
  entra() { som.vitoria(); this.c = 0; this.r = -1; fala(comNome('Parabéns', GENTE[J.quem].nome, 'Você é demais!'), 'PARABÉNS!'); },
  passo(dt) { this.r += dt; if (this.r > 3.4) { this.r = 1.3; } else if (this.r > 1.3 && this.r < 1.3 + dt) som.toca(); if (this.r > 2) this.r = -2; this.c -= dt; if (this.c < 0) { this.c = .25; faisca(rnd(0, W), -10, 5, CORES, { sobe: -80, g: 220, vida: 3, v: 160 }); } },
  desenha() {
    rr(-M, -M, W + 2 * M, H + 2 * M, 0, '#8e5bd0'); at(640, 380, 1, T * .15, () => { for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 1700, i * TAU / 12, (i + .5) * TAU / 12); g.closePath(); paint('#9d6cdc'); } });
    nome('PARABÉNS!', 165, 110); const b = Math.abs(Math.sin(T * 6)) * 26;
    const tr = JOGADORES.length > 2; if (tr) gente('p3', 308, 600 - 13 - b / 2, .82, { t: T + 1, bracos: 1, boca: 'aberta' });
    gente('p1', tr ? 120 : 230, 600 - b, tr ? .82 : 1.1, { t: T, bracos: 1, boca: 'aberta' }); gente('p2', 1050, 600 - 26 + b, 1.1, { t: T, bracos: 1, boca: 'aberta' });
    const n = Math.min(entregas, 10); rr(400, 250, 480, 160, 30, '#fff', INK, 7); for (let i = 0; i < 10; i++) at(460 + (i % 5) * 90, 295 + Math.floor(i / 5) * 72, .5, 0, () => { g.globalAlpha = i < (n ? (entregas - 1) % 10 + 1 : 0) ? 1 : .15; ci(0, 0, 58, '#e2a251', INK, 8); ci(0, 0, 46, '#ffd766'); [[-18, -12], [18, -8], [0, 20]].forEach(q => ci(q[0], q[1], 12, '#c23a2e')); g.globalAlpha = 1; });
    at(640, 540, 1 + Math.sin(T * 5) * .05, 0, () => { telefone(this.r > 1.3 ? Math.sin(T * 60) * 6 : 0, 0, .85); }); text('MAIS UMA PIZZA!', 640, 680, 38, '#fff', { stroke: INK, lw: 10 });
  },
  toque(x, y) { if (perto(x, y, 640, 540, 140)) { som.plim(); J.solto = false; novoPedido(); vai('telefone'); } else festaCores(x, y, 14), som.pop(); },
  dica() { return { x: 640, y: 540 }; },
};

// ---------- Entrada ----------
let esc = 1, ox = 0, oy = 0;
function tamanho() { const d = Math.min(window.devicePixelRatio || 1, 2); cv.width = innerWidth * d; cv.height = innerHeight * d; esc = Math.min(cv.width / W, cv.height / H); ox = (cv.width - W * esc) / 2; oy = (cv.height - H * esc) / 2; cv._d = d; }
addEventListener('resize', tamanho); tamanho();
const pos = e => [(e.clientX * cv._d - ox) / esc, (e.clientY * cv._d - oy) / esc];
cv.addEventListener('pointerdown', e => {
  e.preventDefault(); ligaSom(); const [x, y] = pos(e); ocioso = 0;
  try { cv.setPointerCapture(e.pointerId); } catch (_) {}
  if (perto(x, y, 1232, 46, 44)) { mudo = !mudo; if (saida) saida.gain.value = mudo ? 0 : 1; if (mudo) calaVoz(); return; }
  if (perto(x, y, 48, 46, 46)) { segura = .001; ponteiro.casa = e.pointerId; return; }
  if (trans || trava > 0) return;
  // solta o dedo anterior se outro dedo chegar (mãozinhas apoiadas na tela)
  if (ponteiro.baixo && cena.solta) cena.solta(ponteiro.x, ponteiro.y);
  Object.assign(ponteiro, { x, y, baixo: true, id: e.pointerId }); cena.toque && cena.toque(x, y);
});
cv.addEventListener('pointermove', e => { if (!ponteiro.baixo || e.pointerId !== ponteiro.id) return; const [x, y] = pos(e), a = ponteiro.x, b = ponteiro.y; ocioso = 0;
  if (cena.arrasta && !trans) { const n = Math.min(8, Math.ceil(dist(a, b, x, y) / 45)); for (let i = 1; i <= n; i++) cena.arrasta(a + (x - a) * i / n, b + (y - b) * i / n); } ponteiro.x = x; ponteiro.y = y; });
function solta(e) { if (e.pointerId === ponteiro.casa) { if (segura > 0 && segura < .7 && cena.nome !== 'inicio') fala('Segura a casinha para sair.', 'SEGURE PARA SAIR'); segura = 0; ponteiro.casa = null; }
  if (e.pointerId !== ponteiro.id || !ponteiro.baixo) return; ponteiro.baixo = false; cena.solta && cena.solta(ponteiro.x, ponteiro.y); }
cv.addEventListener('pointerup', solta); cv.addEventListener('pointercancel', solta);
addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (AC) AC.suspend(); try { speechSynthesis.cancel(); } catch (e) {} } else if (AC) AC.resume(); });

// ---------- Laço principal ----------
function passo(dt) {
  T += dt; legT += dt; ocioso += dt; trava = Math.max(0, trava - dt); musica(dt);
  if (segura > 0) { segura += dt; if (segura > .8) { segura = 0; if (cena.nome === 'inicio') abrePais(); else vai('inicio'); } }
  if (trans) { trans.k += dt * 2.2; if (trans.k >= 1 && !trans.meio) { trans.meio = true; entra(trans.nome, trans.arg); } if (trans.k >= 2) trans = null; }
  tweens.slice().forEach(w => { if (!tweens.includes(w)) return; w.t = Math.min(w.dur, w.t + dt); const k = w.ease(w.t / w.dur); for (const p in w.para) w.o[p] = w.de[p] + (w.para[p] - w.de[p]) * k; if (w.arco && 'y' in w.para) w.o.y -= Math.sin(k * Math.PI) * w.arco; if (w.t >= w.dur) { tweens.splice(tweens.indexOf(w), 1); w.fim && w.fim(); } });
  timers.slice().forEach(q => { if (!timers.includes(q)) return; q.s -= dt; if (q.s <= 0) { timers.splice(timers.indexOf(q), 1); q.fn(); } });
  if (cena.passo && !(trans && !trans.meio)) cena.passo(dt);
  parts = parts.filter(p => { p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; return p.t < p.vida; });
}
function quadro() {
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(esc, 0, 0, esc, ox, oy); g.lineCap = g.lineJoin = 'round';
  g.save(); cena.desenha(); g.restore();
  parts.forEach(p => { const k = 1 - p.t / p.vida; g.globalAlpha = Math.min(1, k * 2); if (p.tipo === 'estrela') star(p.x, p.y, p.r * 1.3, p.c, p.t * 5, null); else if (p.tipo === 'coracao') at(p.x, p.y, p.r / 9, 0, () => svg('M0 12 Q-20-4-10-13 Q-3-17 0-7 Q3-17 10-13 Q20-4 0 12Z', p.c, INK, 2)); else ci(p.x, p.y, p.r, p.c); }); g.globalAlpha = 1;
  // dica da mãozinha
  if (ocioso > (J.facil ? 1.6 : 2.5) && !trans && cena.dica) { const d = cena.dica(); if (d && d.x2 !== undefined) { const k = (T * .7) % 1, q = suave(clamp(k * 1.5 - .15, 0, 1)); g.globalAlpha = k > .85 ? (1 - k) / .15 : 1; mao(d.x + (d.x2 - d.x) * q + 8, d.y + (d.y2 - d.y) * q + 10); g.globalAlpha = 1; } else if (d) { const b = Math.abs(Math.sin(T * 4)) * 22; g.globalAlpha = .9; ci(d.x, d.y, 44 - b, null, '#fff', 8); g.globalAlpha = 1; mao(d.x + 8, d.y + 10 + b); } }
  // legenda, casinha e som
  if (legenda && legT < 5 && cena.nome !== 'inicio') { g.font = `800 34px ${FONT}`; const w = Math.min(900, g.measureText(legenda).width + 60); rr(640 - w / 2, 12, w, 60, 30, '#fff', INK, 6); text(legenda, 640, 43, 34, INK, { max: 840 }); }
  { const ini = cena.nome === 'inicio'; g.globalAlpha = ini ? .75 : 1; ci(48, 46, 34, '#fff', INK, 5);
    if (ini) { for (let i = 0; i < 8; i++) at(48, 46, 1, i * TAU / 8, () => rr(-4, -21, 8, 12, 2, INK)); ci(48, 46, 11, null, INK, 8); } else casa(48, 64, .115, '#ffe08a'); g.globalAlpha = 1; if (segura > 0) arc(48, 46, 40, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, segura / .8), '#4caf50', 10); }
  ci(1232, 46, 34, '#fff', INK, 5); svg('M1212 38 L1222 38 L1236 26 L1236 66 L1222 54 L1212 54Z', INK); mudo ? svg('M1243 38 L1257 54 M1257 38 L1243 54', null, '#ee4b3a', 5) : arc(1238, 46, 14, -.9, .9, INK, 5);
  if (trans) { const k = trans.k < 1 ? trans.k : 2 - trans.k, R = 1500 * (1 - suave(clamp(k, 0, 1))); g.beginPath(); g.rect(-M * 2, -M * 2, W + M * 4, H + M * 4); g.arc(640, 360, R, 0, TAU, true); g.fillStyle = '#ee4b3a'; g.fill(); }
  if (cv.height > cv.width * 1.1) { const y = -oy / esc + 260; at(640, Math.min(-150, y), 2, 0, () => { rr(-130, -55, 260, 110, 30, '#fff', INK, 6); at(-70, 0, 1, Math.sin(T * 2) * .8 + .8, () => rr(-17, -30, 34, 60, 7, '#3d8fe0', INK, 5)); text('VIRE A TELA', 38, 2, 24, INK); }); }
}
let antes = 0;
function laco(t) { const dt = Math.min(.05, (t - antes) / 1000 || 0); antes = t; requestAnimationFrame(laco); passo(dt); quadro(); }
