'use strict';
// ---------- Personalização: opções, perfis salvos no aparelho, roupas, chapéus e veículos ----------
const CORES8 = ['#3d8fe0', '#ff7fa8', '#43b36b', '#ee4b3a', '#ffc62e', '#9a6fd0', '#ff8b3d', '#3fc1c9'];
const OPC = {
  avatar: ['crianca', 'dino', 'leao', 'tubarao', 'dragao', 'gato', 'urso', 'coelho', 'robo'],
  genero: ['menino', 'menina'], tam: ['pequeno', 'grande'],
  pele: ['#fde0c5', '#f6c9a0', '#e3a878', '#c68642', '#96592f', '#5f3a22'],
  pelo: ['#7fce6b', '#ffb347', '#b9cbd9', '#b9825a', '#fff4e6', '#ff9fbd', '#8ecbf2', '#b89be0'],
  cab: ['curto', 'espetado', 'cachos', 'longo', 'chiquinha', 'rabo', 'black', 'nenhum'],
  cabelo: ['#2b2024', '#5a3522', '#7a4a2b', '#c8803a', '#f3c84b', '#d9532c', '#ff7fc0', '#4aa3ee'],
  oculos: ['nenhum', 'redondo', 'escuro', 'estrela'],
  roupaTipo: ['avental', 'listrada', 'macacao', 'vestido', 'heroi', 'estrela'], roupa: CORES8,
  chapeu: ['chef', 'bone', 'coroa', 'laco', 'flor', 'nenhum'],
  vTipo: ['dino', 'leao', 'tubarao', 'dragao', 'moto', 'carro', 'bici', 'caminhao', 'foguete', 'trator'], vCor: CORES8,
  adesivo: ['pizza', 'estrela', 'coracao', 'raio', 'flor', 'nenhum'],
};
const MONTARIAS = ['dino', 'leao', 'tubarao', 'dragao'], COR_DE = { dino: '#43b36b', leao: '#ffc62e', tubarao: '#3d8fe0', dragao: '#ee4b3a' };
const PELO_DE = { leao: 1, tubarao: 6, dragao: 7, dino: 0, gato: 1, robo: 2, urso: 3, coelho: 4 };
const BASE = { avatar: 'crianca', genero: '', tam: 'grande', pele: OPC.pele[1], pelo: OPC.pelo[0], cab: 'curto', cabelo: '#7a4a2b', oculos: 'nenhum', roupaTipo: 'avental', roupa: '#3d8fe0', chapeu: 'chef', vTipo: 'dino', vCor: '#43b36b', adesivo: 'pizza' };
const PADRAO = [{}, { tam: 'pequeno', cab: 'cachos', roupa: '#ff7fa8', vTipo: 'leao', vCor: '#ffc62e' }, { cabelo: '#2b2024', roupa: '#43b36b', vTipo: 'dragao', vCor: '#ee4b3a' }].map(p => ({ ...BASE, ...p }));
const PERFIS = (() => {
  let s = []; try { s = JSON.parse(localStorage.getItem('pizza.perfis')) || []; } catch (e) {}
  return PADRAO.map((p, i) => { const r = { ...p }; for (const k in OPC) if (s[i] && OPC[k].includes(s[i][k])) r[k] = s[i][k]; return r; });
})();
function aplica(i) {
  const f = PERFIS[i];
  GENTE['p' + (i + 1)] = { ...f, nome: NOMES[i], bicho: f.avatar === 'crianca' ? null : f.avatar, pele: f.avatar === 'crianca' ? f.pele : f.pelo, baby: f.tam === 'pequeno', jogador: true };
}
function salvaPerfis() { PERFIS.forEach((_, i) => aplica(i)); try { localStorage.setItem('pizza.perfis', JSON.stringify(PERFIS)); } catch (e) {} }
[0, 1, 2].forEach(aplica);

function coracao(x, y, s, cor, lw = 4) { at(x, y, s, 0, () => svg('M0 24 Q-40-8-20-25 Q-6-33 0-14 Q6-33 20-25 Q40-8 0 24Z', cor, INK, lw)); }
function flor(x, y, s, cor = '#ff7fa8') { at(x, y, s, 0, () => { for (let i = 0; i < 5; i++) ci(Math.cos(i * TAU / 5 - 1.57) * 15, Math.sin(i * TAU / 5 - 1.57) * 15, 12, cor, INK, 3); ci(0, 0, 9, '#ffd23c', INK, 3); }); }
function adesivo(k, x, y, s = 1) {
  if (k === 'pizza') pedaco('calabresa', x, y, s * .9); if (k === 'estrela') star(x, y, 26 * s, '#ffd23c'); if (k === 'coracao') coracao(x, y, s * .95, '#ff5c7a');
  if (k === 'raio') at(x, y, s, 0, () => svg('M6-28 L-18 6 L-3 6 L-8 28 L18-7 L3-7Z', '#ffd23c', INK, 4)); if (k === 'flor') flor(x, y, s);
}
function nada(x, y, s = 1) { ci(x, y, 26 * s, null, '#b9a99a', 7 * s); line(x - 18 * s, y + 18 * s, x + 18 * s, y - 18 * s, '#b9a99a', 7 * s); }

// tronco do jogador, mesma origem de gente() (pés em 0,0)
function costas(p) { if (p.roupaTipo === 'heroi') svg('M-40-140 L-92-18 Q-46-34 0-16 Q46-34 92-18 L40-140Z', p.roupa === '#ee4b3a' ? '#ffc62e' : '#ee4b3a', INK); }
function tronco(p) {
  const c = p.roupa, k = p.roupaTipo, base = k === 'macacao' ? '#fff3d6' : c;
  if (k === 'vestido') { svg('M-44-140 Q0-156 44-140 L50-92 L82-28 Q0-10-82-28 L-50-92Z', c, INK); svg('M-52-90 Q0-76 52-90', null, '#fff', 8); [-44, 0, 44].forEach(x => ci(x, -48, 7, '#fff')); return; }
  rr(-56, -146, 112, 112, 34, base, INK);
  const dentro = fn => { g.save(); g.beginPath(); g.rect(-54, -144, 108, 108); g.clip(); fn(); g.restore(); };
  if (k === 'avental') { rr(-34, -104, 68, 70, 12, '#fff', INK, 4); pedaco('tomate', 0, -72, .5); }
  if (k === 'listrada') dentro(() => { [-122, -94, -66].forEach(y => rr(-54, y, 108, 13, 0, '#fff')); });
  if (k === 'macacao') { rr(-44, -108, 88, 74, 10, c, INK, 4); [-28, 28].forEach(x => { line(x, -142, x, -100, INK, 17); line(x, -142, x, -100, c, 9); ci(x, -98, 6, '#ffd23c', INK, 3); }); rr(-16, -78, 32, 24, 6, c, INK, 4); }
  if (k === 'heroi') { rr(-55, -58, 110, 15, 0, '#ffd23c', INK, 4); star(0, -94, 27, '#ffd23c'); }
  if (k === 'estrela') star(0, -88, 34, '#fff');
}
function chapeu(k) { // origem no centro da cabeça
  if (k === 'chef') { [[-32, -92], [32, -92], [0, -108]].forEach(q => ci(q[0], q[1], 31, '#fff', INK)); rr(-34, -98, 68, 36, 4, '#fff'); rr(-48, -74, 96, 28, 9, '#fff', INK); }
  if (k === 'bone') { svg('M-66-34 Q-62-96 0-96 Q62-96 66-34Z', '#ee4b3a', INK); svg('M20-44 Q88-50 104-26 Q60-24 14-30Z', '#b8281d', INK); star(-6, -64, 16, '#fff', 0, INK, 3); }
  if (k === 'coroa') { poly([-46, -52, -56, -108, -26, -84, 0, -118, 26, -84, 56, -108, 46, -52], '#ffd23c', INK); [-24, 0, 24].forEach((x, i) => ci(x, -66, 7, ['#ee4b3a', '#3d8fe0', '#43b36b'][i], INK, 3)); }
  if (k === 'laco') { at(34, -66, 1, .3, () => { svg('M0 0 L-38-24 Q-46 0-38 24Z', '#ff5c9a', INK); svg('M0 0 L38-24 Q46 0 38 24Z', '#ff5c9a', INK); ci(0, 0, 11, '#ff9fc4', INK, 4); }); }
  if (k === 'flor') { flor(-44, -52, 1.15); flor(0, -68, 1.15, '#ffc62e'); flor(44, -52, 1.15, '#8ecbf2'); }
}
function cabeloAtras(p) {
  const c = p.cabelo;
  if (p.cab === 'longo') svg('M-74-10 Q-78-76 0-78 Q78-76 74-10 L84 74 Q58 90 40 70 L-40 70 Q-58 90-84 74Z', c, INK);
  if (p.cab === 'chiquinha') [-1, 1].forEach(d => { el(d * 92, 14, 24, 40, c, INK, 5, d * -.25); ci(d * 74, -22, 10, '#ff5c9a', INK, 4); });
  if (p.cab === 'rabo') svg('M30-62 Q118-84 112 18 Q104 64 82 58 Q92 0 40-30Z', c, INK);
  if (p.cab === 'black') { ci(0, -26, 96, c, INK); }
  if (p.cab === 'espetado') poly([-74, -8, -88, -48, -62, -48, -58, -92, -30, -74, -8, -108, 14, -76, 46, -98, 52, -58, 86, -56, 74, -8], c, INK);
}
function oculos(k) {
  if (k === 'redondo') { ci(-26, -4, 23, 'rgba(255,255,255,.25)', '#5a4a8a', 6); ci(26, -4, 23, 'rgba(255,255,255,.25)', '#5a4a8a', 6); }
  if (k === 'escuro') { rr(-52, -22, 48, 34, 13, '#2b2b38', INK); rr(4, -22, 48, 34, 13, '#2b2b38', INK); line(-6, -12, 6, -12, INK, 6); line(-42, -12, -30, -14, '#8d8ba0', 5); line(14, -12, 26, -14, '#8d8ba0', 5); }
  if (k === 'estrela') { g.globalAlpha *= .9; star(-27, -4, 31, '#ff7fc0'); star(27, -4, 31, '#ff7fc0'); g.globalAlpha /= .9; ci(-27, -3, 7, INK); ci(27, -3, 7, INK); }
}

// Veículos: origem no chão, no meio; andam para a direita
function roda(x, y, r, t) { ci(x, y, r, '#3b3540', INK, 6); ci(x, y, r * .47, '#d9dde3'); at(x, y, 1, t * 420 / r, () => { line(-r * .42, 0, r * .42, 0, '#8a8f99', 4); line(0, -r * .42, 0, r * .42, '#8a8f99', 4); }); }
function bau(x, y, a) { rr(x, y, 92, 84, 10, '#ffd34d', INK, 6); rr(x - 6, y - 8, 104, 20, 8, '#f0a92b', INK, 6); adesivo(a, x + 46, y + 48, .9); }
function cabV(p, x, y, s, t, capacete) {
  at(x, y, s, 0, () => { cabeca(capacete ? { ...p, chapeu: 'nenhum', cab: p.cab === 'black' ? 'curto' : p.cab } : p, {}, t);
    if (capacete) { svg('M-80 2 Q-84-88 0-88 Q84-88 80 2 L64 2 Q40-38 0-38 Q-40-38-64 2Z', p.roupa, INK, 8); star(0, -62, 17, '#ffd34d', 0, INK, 3); } });
}
function busto(p, x, y) { if (p.roupaTipo === 'heroi') svg(`M${x - 10} ${y + 6} Q${x - 80} ${y + 20} ${x - 104} ${y + 70} Q${x - 60} ${y + 66} ${x - 20} ${y + 84}Z`, p.roupa === '#ee4b3a' ? '#ffc62e' : '#ee4b3a', INK); rr(x - 37, y, 74, 96, 28, p.roupa, INK, 6); }
function braco(p, x1, y1, x2, y2) { const d = `M${x1} ${y1} Q${(x1 + x2) / 2} ${Math.max(y1, y2) + 14} ${x2} ${y2}`; svg(d, null, INK, 28); svg(d, null, p.roupa, 17); ci(x2 + 2, y2 - 2, 12, p.pele, INK, 5); }
function perna(d) { svg(d, null, INK, 32); svg(d, null, '#4b5b8c', 21); }
function veiculo(x, y, s, p, t, rot = 0, com = true) {
  const c = p.vCor, a = p.adesivo, k = p.vTipo;
  at(x, y, s, rot, () => {
    el(0, 4, 130, 12, 'rgba(0,0,0,.18)');
    if (k === 'moto') {
      roda(-78, -30, 32, t); roda(84, -30, 32, t); bau(-150, -170, a);
      if (com) { busto(p, -7, -178); cabV(p, -4, -216, .72, t, true); }
      svg('M-120-52 Q-116-92-70-92 L10-92 Q22-54 48-54 L62-120 L84-120 L98-62 Q80-74 58-40 L44-26 L-40-26 Q-52-64-120-52Z', c, INK, 6);
      rr(-70, -104, 80, 18, 9, '#4b3a55', INK, 5); svg('M70-116 L58-146 L38-150', null, INK, 9); ci(88, -104, 11, '#fff3a8', INK, 5);
      if (com) { braco(p, -6, -140, 40, -146); perna('M-14-92 L24-74 L18-34'); el(28, -28, 22, 11, '#fff', INK, 5); }
    }
    if (k === 'bici') {
      bau(-150, -176, a); roda(-84, -38, 40, t); roda(84, -38, 40, t); svg('M-104-92 L-84-38', null, INK, 8);
      if (com) { busto(p, -14, -206); cabV(p, -10, -244, .72, t, true); }
      const q = 'M-84-38 L-26-98 L54-98 L4-34Z M-84-38 L4-34 L-32-112 M84-38 L50-128'; svg(q, null, INK, 17); svg(q, null, c, 9);
      rr(-60, -122, 58, 16, 8, '#4b3a55', INK, 5); svg('M50-128 L48-148 L30-152', null, INK, 9); ci(4, -34, 13, '#d9dde3', INK, 5);
      if (com) { braco(p, -12, -166, 34, -152); const v = Math.sin(t * 6) * 9; perna(`M-24-116 L20 ${-86 + v} L6 ${-34 + v}`); el(16, -26 + v, 22, 10, '#fff', INK, 5); }
    }
    if (k === 'carro') {
      if (com) { busto(p, -6, -168); cabV(p, -4, -200, .72, t); }
      bau(-150, -168, a); svg('M40-88 L66-146', null, INK, 8); svg('M44-90 L68-144 L84-90Z', 'rgba(170,225,255,.8)', INK, 5);
      svg('M-160-40 Q-166-94-128-96 L60-96 Q124-92 140-62 Q146-28 128-28 L-146-28Z', c, INK, 6); svg('M-46-94 L-46-34 M44-94 L44-34', null, INK, 4); rr(-36, -80, 22, 7, 3, '#fff', INK, 3);
      ci(126, -62, 11, '#fff3a8', INK, 5); adesivo(a, 4, -58, .8); roda(-88, -28, 31, t); roda(88, -28, 31, t);
    }
    if (k === 'caminhao') {
      rr(-166, -216, 190, 180, 12, '#fff6e3', INK, 6); rr(-166, -216, 190, 30, 10, c, INK, 5); adesivo(a, -72, -112, 2.1);
      svg('M24-36 L24-206 L92-206 Q112-204 118-164 L128-104 Q150-100 150-74 L150-36Z', c, INK, 6); rr(38, -192, 70, 78, 12, '#bfe8ff', INK, 5);
      if (com) { g.save(); g.beginPath(); g.rect(41, -260, 64, 143); g.clip(); cabV({ ...p, chapeu: 'nenhum' }, 72, -146, .46, t); g.restore(); rr(38, -192, 70, 78, 12, null, INK, 5); }
      ci(142, -70, 10, '#fff3a8', INK, 5); rr(-170, -46, 322, 16, 6, '#6d6a78', INK, 5); roda(-104, -28, 31, t); roda(94, -28, 31, t);
    }
    if (k === 'foguete') { at(0, Math.sin(t * 5) * 5 - 14, 1, 0, () => {
      const f = 34 + Math.sin(t * 60) * 12; svg(`M-128-108 Q${-170 - f}-100 ${-190 - f}-78 Q${-170 - f}-56-128-48Z`, '#ff8b2e', INK, 5); svg(`M-128-96 Q${-150 - f * .5}-88 ${-158 - f * .5}-78 Q${-150 - f * .5}-66-128-60Z`, '#ffd23c');
      if (com) { cabV(p, -2, -160, .66, t); }
      svg('M-96-112 L-146-172 L-100-172 L-44-122Z', c, INK, 6); svg('M-96-44 L-146 0 L-96 0 L-40-34Z', c, INK, 6);
      svg('M-130-116 Q-20-140 60-118 Q130-98 156-78 Q130-56 60-38 Q-20-18-130-40Z', '#f4f6fa', INK, 6); svg('M70-115 Q130-98 156-78 Q130-56 70-41 Q88-78 70-115Z', c, INK, 6);
      ci(34, -78, 22, '#bfe8ff', INK, 6); adesivo(a, -58, -78, 1.05); }); }
    if (k === 'dino') {
      const a1 = Math.sin(t * 9) * .5, pt = (px, a) => at(px, -66, 1, a, () => { rr(-19, -10, 38, 74, 16, c, INK, 6); el(8, 62, 26, 11, c, INK, 5); });
      pt(-52, -a1); pt(44, a1); svg('M-70-120 Q-150-116-186-58 Q-120-60-66-52Z', c, INK, 6);
      [[-104, -104], [-138, -88]].forEach(q => svg(`M${q[0] - 13} ${q[1] + 6} L${q[0] - 6} ${q[1] - 20} L${q[0] + 14} ${q[1] - 2}Z`, '#ff8b4a', INK, 4));
      if (com) { busto(p, -14, -212); cabV(p, -12, -248, .7, t); }
      bau(-126, -196, a);
      svg('M-96-90 Q-88-138-20-136 Q40-134 62-150 Q70-206 108-212 Q166-214 168-180 Q168-154 122-154 Q112-60 40-46 Q-84-36-96-90Z', c, INK, 6);
      svg('M-60-60 Q10-34 74-76 Q40-58-60-60Z', 'rgba(255,255,255,.35)'); ci(122, -188, 8, INK); ci(125, -191, 3, '#fff'); svg('M134-166 Q150-162 162-172', null, INK, 5); g.globalAlpha *= .6; el(112, -172, 9, 6, '#ff8f8f'); g.globalAlpha /= .6;
      pt(-24, a1); pt(74, -a1); if (com) { braco(p, -14, -172, 44, -160); perna('M-20-132 L20-120 L22-84'); el(32, -78, 22, 11, '#fff', INK, 5); }
    }
    if (k === 'leao') {
      const a1 = Math.sin(t * 9) * .5, pt = (px, q) => at(px, -62, 1, q, () => { rr(-17, -10, 34, 70, 15, c, INK, 6); el(6, 58, 24, 11, c, INK, 5); });
      const rb = Math.sin(t * 5) * 12; svg(`M-96-104 Q-150-96-158 ${-150 + rb}`, null, INK, 22); svg(`M-96-104 Q-150-96-158 ${-150 + rb}`, null, c, 11); ci(-158, -158 + rb, 19, '#c8692c', INK, 5);
      pt(-62, -a1); pt(48, a1); if (com) { busto(p, -14, -204); cabV(p, -12, -240, .7, t); } bau(-122, -196, a);
      rr(-106, -132, 206, 88, 42, c, INK, 6);
      for (let i = 0; i < 11; i++) ci(112 + Math.cos(i * TAU / 11) * 50, -134 + Math.sin(i * TAU / 11) * 50, 20, '#c8692c', INK, 5); ci(112, -134, 55, '#c8692c');
      [-1, 1].forEach(d => ci(112 + d * 34, -174, 13, c, INK, 5)); el(114, -132, 45, 43, c, INK, 6); el(126, -116, 24, 17, '#ffe6cc'); el(130, -127, 9, 6, '#8a4a2a'); ci(102, -142, 6.5, INK); ci(138, -142, 6.5, INK); svg('M114-112 Q126-100 140-113', null, INK, 5);
      pt(-34, a1); pt(74, -a1); if (com) { braco(p, -14, -164, 42, -154); perna('M-20-130 L18-118 L20-82'); el(30, -76, 22, 11, '#fff', INK, 5); }
    }
    if (k === 'tubarao') { const b = Math.sin(t * 5) * 6;
      for (let i = 0; i < 5; i++) el(-110 + i * 56, -8 + Math.sin(t * 7 + i * 1.6) * 5, 40, 17, i % 2 ? '#8fd6f5' : '#6cc4f0', '#3a92c4', 4);
      at(0, b - 26, 1, 0, () => { const q = Math.sin(t * 8) * .18;
        at(-112, -78, 1, q, () => svg('M10-14 Q-40-34-66-84 Q-14-72 14-30 Z M10 14 Q-36 28-56 62 Q-12 54 14 26Z', c, INK, 6));
        if (com) { busto(p, -14, -190); cabV(p, -12, -226, .7, t); } bau(-122, -190, a);
        svg('M-128-78 Q-60-134 40-130 Q134-124 166-78 Q130-26 30-26 Q-66-28-128-78Z', c, INK, 6); svg('M-84-58 Q0-34 88-52 Q130-58 158-72 Q124-30 30-29 Q-40-30-84-58Z', '#f2f7fb');
        svg('M52-128 Q70-160 104-170 Q100-138 104-114Z', c, INK, 6); svg('M4-54 Q-8-14-46 0 Q-44-34-34-56Z', c, INK, 6);
        ci(116, -90, 8, INK); ci(119, -93, 3, '#fff'); svg('M104-62 Q132-54 156-74', null, INK, 5); [114, 127, 140].forEach((x, i) => poly([x - 6, -60 - i * 2, x + 6, -61 - i * 3, x + 1, -49 - i * 3], '#fff', INK, 3)); [64, 76, 88].forEach(x => svg(`M${x}-96 Q${x - 7}-82 ${x}-68`, null, INK, 4));
        if (com) { braco(p, -14, -152, 46, -142); perna('M-20-118 L18-106 L20-72'); el(30, -66, 22, 11, '#fff', INK, 5); } }); }
    if (k === 'dragao') { const b = Math.sin(t * 5) * 6, asa = Math.sin(t * 8) * .4;
      at(0, b - 22, 1, 0, () => { const as = (x, y, s) => at(x, y, s, asa, () => svg('M0 0 Q-30-70-96-92 Q-92-60-104-44 Q-78-46-66-22 Q-44-30-30-6Z', '#ffb23e', INK, 6));
        as(40, -112, .9); [-44, 50].forEach(x => { rr(x - 17, -62, 34, 52, 15, c, INK, 6); el(x + 7, -12, 25, 11, c, INK, 5); });
        svg('M-70-116 Q-140-124-176-74 L-196-86 L-188-44 L-150-52 L-164-62 Q-120-70-66-54Z', c, INK, 6);
        if (com) { busto(p, -14, -208); cabV(p, -12, -244, .7, t); } bau(-122, -196, a);
        svg('M-96-90 Q-88-134-20-132 Q34-132 58-150 Q70-206 112-210 Q172-208 172-176 Q170-148 124-150 Q112-58 40-42 Q-84-32-96-90Z', c, INK, 6); svg('M-50-46 Q40-40 78-84 Q98-112 104-146 Q118-140 122-134 Q106-58 40-44 Q-20-38-50-46Z', '#ffd9a0');
        svg('M86-204 Q74-236 48-242 Q56-212 70-190Z', '#ffe6a8', INK, 5); svg('M110-210 Q104-240 82-252 Q84-224 92-206Z', '#ffe6a8', INK, 5); ci(124, -184, 8, INK); ci(127, -187, 3, '#fff'); ci(162, -184, 3.5, INK); svg('M130-162 Q150-158 164-170', null, INK, 5);
        if (com) { braco(p, -14, -168, 44, -156); perna('M-20-128 L18-116 L20-80'); el(30, -74, 22, 11, '#fff', INK, 5); } as(-4, -96, 1); }); }
    if (k === 'trator') {
      bau(-164, -176, a);
      if (com) { busto(p, -26, -196); cabV(p, -24, -232, .72, t); }
      svg('M-120-60 L-116-108 L10-108 L18-124 L120-120 Q136-118 136-96 L136-44 L-60-44Z', c, INK, 6); [44, 66, 88].forEach(q => line(q, -98, q, -66, INK, 6));
      rr(92, -176, 16, 56, 5, '#8a8f99', INK, 5); svg('M18-122 L4-150', null, INK, 9); ci(134, -92, 9, '#fff3a8', INK, 4); if (com) braco(p, -26, -156, 8, -152);
      roda(-66, -54, 56, t); roda(98, -32, 34, t);
    }
  });
}

// ===== TELA DE CRIAR PERSONAGEM =====
const ABAS = [
  { fala: 'Cria o seu personagem!', leg: 'CRIA O SEU PERSONAGEM!', linhas: ['avatar', 'eu'] },
  { fala: 'Escolhe o rosto e o cabelo!', leg: 'ESCOLHE O ROSTO!', linhas: ['pele', 'cab', 'cabelo', 'oculos'] },
  { fala: 'Agora escolhe a roupa!', leg: 'ESCOLHE A ROUPA!', linhas: ['roupaTipo', 'roupa', 'chapeu'] },
  { fala: 'Quem vai levar a pizza?', leg: 'QUEM VAI LEVAR A PIZZA?', linhas: ['bichos', 'maquinas', 'vCor', 'adesivo'] },
];
const COR = { pele: 1, pelo: 1, cabelo: 1, roupa: 1, vCor: 1 };
CENAS.criar = {
  entra(i) { this.i = i; this.aba = 0; this.pulo = 0; fala(ABAS[0].fala, ABAS[0].leg); },
  get f() { return PERFIS[this.i]; }, get p() { return GENTE['p' + (this.i + 1)]; },
  passo(dt) { this.pulo = Math.max(0, this.pulo - dt); },
  // posição de cada opção: {k: campo, v: valor, x, y, w, h}
  celulas() {
    const r = [], f = this.f; let y = 205;
    let ls = ABAS[this.aba].linhas; if (this.aba === 1 && f.avatar !== 'crianca') ls = ['pelo', 'oculos'];
    const alto = { avatar: 150, eu: 0, cab: 98, oculos: 88, roupaTipo: 150, chapeu: 130, bichos: 138, maquinas: 92, vCor: 78, adesivo: 84 };
    ls.forEach(k => {
      if (k === 'eu') { ['menino', 'menina'].forEach((v, j) => r.push({ k: 'genero', v, x: 600 + j * 165, y: 460, w: 150, h: 160 })); ['pequeno', 'grande'].forEach((v, j) => r.push({ k: 'tam', v, x: 965 + j * 165, y: 460, w: 150, h: 160 })); r.push({ k: 'nome', x: 725, y: 645, w: 400, h: 86 }); return; }
      const an = k === 'bichos', o = an ? MONTARIAS : k === 'maquinas' ? OPC.vTipo.slice(4) : OPC[k], h = alto[k] || 88, n = o.length, l = an ? 184 : Math.min((k === 'adesivo' ? 520 : 740) / n, 130), x0 = (k === 'adesivo' ? 772 : 880) - l * (n - 1) / 2; if (an || k === 'maquinas') k = 'vTipo';
      o.forEach((v, j) => r.push({ k, v, x: x0 + j * l, y: y + h / 2, w: l - 10, h: h - 10 })); y += h + 6;
    });
    return r;
  },
  desenha() {
    parede('#d9ecff', '#cfe5fb'); rr(-M, 640, W + 2 * M, H + M, 0, '#9fc7ea', INK, 6);
    const p = this.p, b = Math.abs(Math.sin(this.pulo * 9)) * 34 * (this.pulo > 0);
    el(250, 655, 190, 34, '#fff', INK, 6);
    if (this.aba === 3) veiculo(262, 648 - b, 1.28, p, T, 0); else gente('p' + (this.i + 1), 250, 652 - b, 1.42, { t: T, bracos: this.pulo > 0 ? 1 : .25, boca: this.pulo > 0 ? 'aberta' : 'riso' });
    rr(500, 88, 760, 612, 34, '#fff', INK, 6);
    [0, 1, 2, 3].forEach(a => { const x = 595 + a * 190, on = a === this.aba; rr(x - 82, 104, 164, 88, 22, on ? '#ffe27a' : '#eef3f8', INK, on ? 7 : 4);
      if (a === 0) at(x, 152, .42, 0, () => cabeca({ ...p, chapeu: 'nenhum' }, {}, T)); if (a === 1) { ci(x - 26, 146, 24, p.pele, INK, 4); ci(x + 26, 146, 24, p.cabelo, INK, 4); }
      if (a === 2) at(x, 204, .62, 0, () => tronco(p)); if (a === 3) veiculo(x, 182, .3, p, 0, 0, false); });
    this.celulas().forEach(c => {
      const { k, v, x, y, w, h } = c, on = k !== 'nome' && this.f[k] === v;
      if (COR[k]) { ci(x, y, Math.min(w, h) / 2 - 1, v, on ? '#ee4b3a' : INK, on ? 9 : 4); if (on) svg(`M${x - 14} ${y + 1} L${x - 3} ${y + 13} L${x + 16} ${y - 12}`, null, '#fff', 8); return; }
      rr(x - w / 2, y - h / 2, w, h, 18, on ? '#fff3b8' : '#f3f6fa', on ? '#ee4b3a' : INK, on ? 8 : 4);
      const m = { ...p, chapeu: 'nenhum', oculos: 'nenhum' };
      if (k === 'avatar') at(x, y + 10, .4, 0, () => cabeca({ ...m, bicho: v === 'crianca' ? null : v, pele: v === 'crianca' ? this.f.pele : this.f.avatar === v ? this.f.pelo : OPC.pelo[PELO_DE[v]] }, {}, T));
      if (k === 'genero' || k === 'tam') { const s = k === 'tam' ? (v === 'pequeno' ? .36 : .56) : .56;
        at(x, y - 14 + (v === 'pequeno' ? 16 : 0), s, 0, () => cabeca(k === 'tam' ? m : { ...m, bicho: null, pele: this.f.pele, cab: v === 'menino' ? 'curto' : 'chiquinha' }, {}, T)); text(v.toUpperCase(), x, y + 58, 25, INK, { max: 136 }); }
      if (k === 'nome') { text(p.nome.toUpperCase(), x - 24, y, 40, INK, { max: 300 }); lapis(x + 160, y, .8); }
      if (k === 'cab') at(x, y + 6, .4, 0, () => cabeca({ ...m, cab: v }, {}, T));
      if (k === 'oculos') v === 'nenhum' ? nada(x, y) : at(x, y + 3, .85, 0, () => oculos(v));
      if (k === 'roupaTipo') at(x, y + 58, .64, 0, () => { costas({ ...p, roupaTipo: v }); tronco({ ...p, roupaTipo: v }); });
      if (k === 'chapeu') v === 'nenhum' ? nada(x, y) : at(x - (v === 'laco' ? 22 : v === 'bone' ? 12 : 0), y + (v === 'flor' ? 36 : v === 'laco' ? 44 : 52), .66, 0, () => chapeu(v));
      if (k === 'vTipo') veiculo(x + (v === 'foguete' ? 4 : 1), y + (COR_DE[v] ? 52 : 34), COR_DE[v] ? .44 : v === 'caminhao' || v === 'foguete' ? .265 : .3, { ...p, vTipo: v, vCor: COR_DE[v] && v !== p.vTipo ? COR_DE[v] : p.vCor }, 0, 0, false);
      if (k === 'adesivo') v === 'nenhum' ? nada(x, y) : adesivo(v, x, y, 1.15);
    });
    at(1070, 640, 1, Math.sin(T * 3) * .12, () => { rr(-40, -40, 80, 80, 18, '#9a6fd0', INK, 6); [[-18, -18], [18, -18], [0, 0], [-18, 18], [18, 18]].forEach(q => ci(q[0], q[1], 7, '#fff')); });
    ci(1190, 640, 50, '#4caf50', INK, 7); svg('M1166 642 L1184 660 L1216 622', null, '#fff', 13);
  },
  toque(x, y) {
    const f = this.f;
    if (perto(x, y, 1190, 640, 60)) { salvaPerfis(); som.vitoria(); festaCores(250, 400, 40); this.pulo = 1.4; trava = 1.5; fala('Ficou demais!', 'FICOU DEMAIS!'); depois(1.5, () => vai('inicio')); return; }
    if (perto(x, y, 1070, 640, 56)) { ['avatar', 'pele', 'cab', 'cabelo', 'oculos', 'roupaTipo', 'roupa', 'chapeu', 'vTipo', 'vCor', 'adesivo'].forEach(k => f[k] = pick(OPC[k])); if (Math.random() < .6) f.vTipo = pick(MONTARIAS); if (f.avatar !== 'crianca') f.pelo = pick(OPC.pelo); fala('Que surpresa legal!', 'SURPRESA!'); this.mudou(); return; }
    if (y > 92 && y < 198 && x > 495) { const a = clamp(Math.floor((x - 500) / 190), 0, 3); if (a !== this.aba) { this.aba = a; som.pop(); fala(ABAS[a].fala, ABAS[a].leg); } return; }
    if (x < 480) { this.pulo = .7; som.pop(); if (this.aba === 3) COR_DE[f.vTipo] ? som.rugido() : som.buzina(); return; }
    const c = this.celulas().find(c => Math.abs(x - c.x) <= c.w / 2 + 5 && Math.abs(y - c.y) <= c.h / 2 + 4); if (!c) return;
    if (c.k === 'nome') { abreNome(this.i); return; }
    if (c.k === 'avatar' && c.v !== 'crianca' && f.avatar !== c.v) f.pelo = OPC.pelo[PELO_DE[c.v]];
    if (c.k === 'vTipo' && COR_DE[c.v] && f.vTipo !== c.v) f.vCor = COR_DE[c.v];
    if (c.k === 'genero') { f.avatar = 'crianca'; f.cab = c.v === 'menino' ? 'curto' : 'chiquinha'; } // só um ponto de partida: tudo continua livre
    f[c.k] = c.v; this.mudou();
  },
  mudou() { salvaPerfis(); this.pulo = .7; som.plim(); festaCores(250, 380, 10); },
  dica() { return ocioso > 7 ? { x: 1190, y: 640 } : null; },
};
function lapis(x, y, s) { at(x, y, s, .75, () => { rr(-10, -34, 20, 50, 2, '#ffc62e', INK, 5); rr(-10, -44, 20, 14, 4, '#ff7fa8', INK, 5); poly([-10, 16, 10, 16, 0, 36], '#fde0c5', INK, 5); }); }

// começa só agora, com todos os desenhos e perfis carregados
entra('inicio'); requestAnimationFrame(laco);
