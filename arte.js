'use strict';
// ---------- Base de desenho: palco virtual de 1280x720 ----------
const W = 1280, H = 720, M = 900; // M = sobra para preencher telas mais largas/altas
const cv = document.getElementById('c');
let g = cv.getContext('2d');
const INK = '#4a2c2a', TAU = Math.PI * 2;
const FONT = 'ui-rounded,"Baloo 2",Nunito,"Arial Rounded MT Bold","Trebuchet MS",sans-serif';
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (a, b, c, d) => Math.hypot(a - c, b - d);

function paint(fill, stroke, lw) {
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 5; g.lineJoin = g.lineCap = 'round'; g.stroke(); }
}
function rr(x, y, w, h, r, fill, stroke, lw) {
  r = Math.min(r, w / 2, h / 2);
  g.beginPath(); g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  paint(fill, stroke, lw);
}
function ci(x, y, r, fill, stroke, lw) { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); paint(fill, stroke, lw); }
function el(x, y, rx, ry, fill, stroke, lw, rot) { g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, TAU); paint(fill, stroke, lw); }
function poly(p, fill, stroke, lw, open) {
  g.beginPath(); g.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
  if (!open) g.closePath(); paint(fill, stroke, lw);
}
function line(x1, y1, x2, y2, c, lw) { poly([x1, y1, x2, y2], null, c, lw, true); }
function arc(x, y, r, a, b, c, lw) { g.beginPath(); g.arc(x, y, r, a, b); paint(null, c, lw); }
function svg(d, fill, stroke, lw) {
  const p = new Path2D(d);
  if (fill) { g.fillStyle = fill; g.fill(p); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 5; g.lineJoin = g.lineCap = 'round'; g.stroke(p); }
}
function at(x, y, s, rot, fn) {
  g.save(); g.translate(x, y); if (rot) g.rotate(rot);
  if (Array.isArray(s)) g.scale(s[0], s[1]); else if (s !== 1) g.scale(s, s);
  fn(); g.restore();
}
function text(t, x, y, size, fill, opt = {}) {
  g.textAlign = opt.align || 'center'; g.textBaseline = 'middle';
  g.font = `800 ${size}px ${FONT}`;
  if (opt.max) { const w = g.measureText(t).width; if (w > opt.max) g.font = `800 ${size * opt.max / w}px ${FONT}`; }
  if (opt.stroke) { g.lineJoin = 'round'; g.strokeStyle = opt.stroke; g.lineWidth = opt.lw || 10; g.strokeText(t, x, y); }
  g.fillStyle = fill; g.fillText(t, x, y);
}
function star(x, y, r, fill, rot = 0, stroke = INK, lw = 4) {
  const p = [];
  for (let i = 0; i < 10; i++) { const a = rot - Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * .5 : r; p.push(x + Math.cos(a) * k, y + Math.sin(a) * k); }
  poly(p, fill, stroke, lw);
}
function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function onCanvas(c, fn) { const o = g; g = c.getContext('2d'); g.save(); fn(); g.restore(); g = o; }

// ---------- Ingredientes: "icone" cabe em ~100px, "pedaco" vai na pizza ----------
const ING = {
  farinha: { nome: 'farinha', icone() {
    svg('M-32-40 L32-40 L38 44 L-38 44Z', '#fff6e3', INK); rr(-36, -50, 72, 18, 6, '#e9d3ad', INK);
    ci(0, 8, 22, '#f0b64d', null); svg('M0 24 L0-6 M0 2 L-9-6 M0 2 L9-6 M0 13 L-10 4 M0 13 L10 4', null, '#fff', 4); } },
  molho: { nome: 'molho de tomate', icone() {
    rr(-32, -30, 64, 76, 14, '#e23b2e', INK); rr(-28, -48, 56, 20, 6, '#ffd34d', INK);
    rr(-32, -8, 64, 34, 2, '#fff6e3', INK, 4); ci(0, 10, 11, '#e23b2e'); svg('M-6 0 L0 4 L6 0', null, '#3f9b45', 4); } },
  queijo: { nome: 'queijo', icone() {
    svg('M-46 6 L22-38 Q46-30 46 6Z', '#ffe27a', INK); rr(-46, 6, 92, 34, 4, '#ffc93c', INK);
    ci(-18, 24, 8, '#e8a51e'); ci(18, 20, 6, '#e8a51e'); el(14, -12, 9, 6, '#f1bb35'); } },
  tomate: { nome: 'tomate', cor: '#ee4b3a', icone() {
    el(0, 6, 44, 38, '#ee4b3a', INK); el(-18, -8, 9, 6, '#ff9384', null, 0, -.6);
    svg('M0-28 L-20-34 L-9-22 L-14-10 L0-20 L14-10 L9-22 L20-34Z', '#4cae50', INK, 4); },
    pedaco() { ci(0, 0, 30, '#e23b2e', '#a82018', 4); ci(0, 0, 23, '#ff7a66');
      for (let i = 0; i < 4; i++) at(0, 0, 1, i * TAU / 4, () => { el(12, 0, 7, 8, '#ffb199'); ci(12, 0, 2, '#ffe9b0'); }); } },
  calabresa: { nome: 'calabresa', cor: '#b8342b', icone() {
    svg('M-40 26 Q0 44 34-16', null, INK, 40); svg('M-40 26 Q0 44 34-16', null, '#b8342b', 30);
    svg('M-30 22 Q0 28 22-10', null, '#e0695a', 6); line(36, -20, 44, -38, INK, 7); },
    pedaco() { ci(0, 0, 28, '#c23a2e', '#8c1f18', 4); ci(-9, -7, 4, '#f0a08c'); ci(9, -4, 5, '#f0a08c'); ci(-3, 10, 4, '#f0a08c'); ci(12, 12, 3, '#f0a08c'); } },
  cogumelo: { nome: 'cogumelo', cor: '#e8cfae', icone() {
    rr(-15, 0, 30, 42, 12, '#fff3df', INK); svg('M-46 8 Q-44-42 0-42 Q44-42 46 8 Q0 20-46 8Z', '#d99a63', INK); el(-14, -16, 10, 7, '#f0c69a'); el(18, -10, 7, 5, '#f0c69a'); },
    pedaco() { svg('M-28 2 Q-28-26 0-26 Q28-26 28 2 Q20 10 9 4 L9 22 Q0 30-9 22 L-9 4 Q-20 10-28 2Z', '#fbe8cb', '#a87545', 4); svg('M-15-2 Q0-12 15-2', null, '#c99b69', 4); } },
  azeitona: { nome: 'azeitona', cor: '#4b4a55', icone() {
    el(-16, 10, 25, 30, '#7da33a', INK); ci(-16, -8, 7, '#d94a38'); el(20, 14, 23, 28, '#4b4a55', INK); el(13, 3, 5, 8, '#8d8ba0'); svg('M20-14 Q22-36 2-42', null, INK, 5); },
    pedaco() { ci(0, 0, 14, null, '#24232b', 15); ci(0, 0, 14, null, '#55535f', 9); } },
  milho: { nome: 'milho', cor: '#ffd23c', icone() {
    el(0, -8, 24, 42, '#ffd23c', INK); g.save(); g.beginPath(); g.ellipse(0, -8, 22, 40, 0, 0, TAU); g.clip();
    for (let y = -44; y < 34; y += 14) for (let x = -14; x < 20; x += 14) ci(x, y, 5, '#f3a91f'); g.restore();
    svg('M0 46 Q-40 34-34-14 Q-12 6 0 46 Q12 6 34-14 Q40 34 0 46Z', '#5cb85c', INK); },
    pedaco() { [[-12, -8], [8, -13], [13, 7], [-5, 11], [1, -1]].forEach((p, i) => el(p[0], p[1], 9, 7, '#ffd93f', '#cf8e12', 3, i)); } },
  pimentao: { nome: 'pimentão', cor: '#4caf50', icone() {
    svg('M0-24 Q-46-36-40 6 Q-36 46-14 42 Q0 34 14 42 Q36 46 40 6 Q46-36 0-24Z', '#4caf50', INK); svg('M-24-8 Q-28 8-22 22', null, '#9be09d', 7); svg('M0-24 Q0-42 14-46', null, '#2c6e30', 10); },
    pedaco() { svg('M0-20 Q-30-28-26 2 Q-24 28-8 22 Q0 16 8 22 Q24 28 26 2 Q30-28 0-20Z', null, '#2f7d33', 13); svg('M0-20 Q-30-28-26 2 Q-24 28-8 22 Q0 16 8 22 Q24 28 26 2 Q30-28 0-20Z', null, '#6fd072', 7); } },
  manjericao: { nome: 'manjericão', cor: '#3f9b45', icone() {
    svg('M0 46 L0-10', null, '#2c6e30', 7);
    [[-20, 12, -.7], [20, 12, .7], [0, -20, 0]].forEach(p => at(p[0], p[1], 1, p[2], () => { svg('M0 24 Q-24 0 0-28 Q24 0 0 24Z', '#58bd5c', INK); line(0, 16, 0, -14, '#2f7d33', 3); })); },
    pedaco() { svg('M0 28 Q-24 2 0-28 Q24 2 0 28Z', '#4fb553', '#2c6e30', 4); line(0, 20, 0, -16, '#2c6e30', 3); } },
  abacaxi: { nome: 'abacaxi', cor: '#ffc62e', icone() {
    svg('M0-18 L-22-46 L-7-36 L0-52 L7-36 L22-46Z', '#4cae50', INK); el(0, 14, 29, 34, '#ffc62e', INK);
    svg('M-18-4 L14 38 M0-14 L24 18 M18-4 L-14 38 M0-14 L-24 18', null, '#d98e14', 4); },
    pedaco() { svg('M-26 14 Q0-4 26 14 L13-20 Q0-27-13-20Z', '#ffd84f', '#d28a10', 4); line(-5, -8, -9, 4, '#eeb02a', 3); line(6, -8, 9, 4, '#eeb02a', 3); } },
  leite: { nome: 'leite', icone() {
    svg('M-28-18 L-12-44 L12-44 L28-18 L28 46 L-28 46Z', '#fff', INK); poly([-28, -18, 28, -18, 28, 0, -28, 0], '#4a9fe0', INK, 4); el(-8, 20, 10, 8, '#4b4a55', null, 0, .4); el(13, 32, 8, 6, '#4b4a55'); } },
};
const COBERTURAS = ['tomate', 'calabresa', 'cogumelo', 'azeitona', 'milho', 'pimentao', 'manjericao', 'abacaxi'];
function ing(k, x, y, s = 1, rot = 0) { at(x, y, s, rot, () => ING[k].icone()); }
function pedaco(k, x, y, s = 1, rot = 0) { at(x, y, s, rot, () => ING[k].pedaco()); }

// ---------- Personagens: origem nos pés, ~300px de altura ----------
// Nomes: link com #Nome1,Nome2,Nome3 (dois ou três; fica salvo no aparelho) ou arquivo local nomes.js
const NOMES = (() => {
  let n = window.NOMES_LOCAIS || null;
  try { n = JSON.parse(localStorage.getItem('pizza.nomes')) || n; } catch (e) {}
  try {
    const q = decodeURIComponent(location.hash.slice(1)).split(',').map(s => s.trim().slice(0, 12)).filter(Boolean);
    // um link já usado não apaga nomes editados depois na área dos pais
    if ((q.length === 2 || q.length === 3) && localStorage.getItem('pizza.link') !== q.join()) { n = q; localStorage.setItem('pizza.link', q.join()); localStorage.setItem('pizza.nomes', JSON.stringify(q)); }
  } catch (e) {}
  return Array.isArray(n) && (n.length === 2 || n.length === 3) ? n.map(String) : ['Jogador 1', 'Jogador 2', 'Jogador 3'];
})();
const JOGADORES = ['p1', 'p2', 'p3'].slice(0, NOMES.length);
const GENTE = { // clientes; os jogadores (p1, p2, p3) são montados em perfil.js
  vovoa: { nome: 'Vovó', fala: 'Alô! Quem está falando é a vovó!', pele: '#f3c39b', cabelo: '#e6e3ea', roupa: '#9a6fd0', cab: 'coque', oculos: 1 },
  vovoo: { nome: 'Vovô', fala: 'Alô! Quem está falando é o vovô!', pele: '#eab98d', cabelo: '#e6e3ea', roupa: '#4f9d69', cab: 'careca', oculos: 1, bigode: 1 },
  dino: { nome: 'Dino', fala: 'Alô! Aqui é o dinossauro!', pele: '#7fce6b', roupa: '#7fce6b', bicho: 'dino' },
  gato: { nome: 'Gatinho', fala: 'Miau! Alô! Aqui é o gatinho!', pele: '#ffb347', roupa: '#ffb347', bicho: 'gato' },
  leao: { nome: 'Leão', fala: 'Alô! Quem está falando é o leão!', pele: '#ffc24d', roupa: '#ffc24d', bicho: 'leao' },
  dragao: { nome: 'Dragão', fala: 'Alô! Quem está falando é o dragão!', pele: '#f0705c', roupa: '#f0705c', bicho: 'dragao' },
  robo: { nome: 'Robô', fala: 'Bip bop! Alô! Quem está falando é o robô!', pele: '#b9cbd9', roupa: '#8fa9bd', bicho: 'robo' },
};
const CLIENTES = ['vovoa', 'dino', 'leao', 'gato', 'vovoo', 'dragao'];
// o: boca ('riso'|'aberta'|'mastiga'), bracos (0..1 levantados), t (tempo), rosto (só cabeça)
function gente(k, x, y, s, o = {}) {
  const p = GENTE[k], t = o.t || 0;
  at(x, y, s, 0, () => {
    if (p.baby) g.scale(.86, .86);
    if (!o.rosto) {
      const up = o.bracos || 0, sw = Math.sin(t * 9) * .15 * up;
      if (p.jogador) costas(p);
      if (p.bicho === 'dino' || p.bicho === 'dragao') svg('M40-60 Q120-50 128-6 Q80-14 36-14Z', p.pele, INK);
      if (p.bicho === 'gato' || p.bicho === 'leao') svg('M44-40 Q104-40 92-104', null, INK, 24), svg('M44-40 Q104-40 92-104', null, p.pele, 14);
      rr(-42, -50, 34, 48, 12, p.bicho && !p.jogador ? p.pele : p.roupaTipo === 'macacao' ? p.roupa : '#4b5b8c', INK); rr(8, -50, 34, 48, 12, p.bicho && !p.jogador ? p.pele : p.roupaTipo === 'macacao' ? p.roupa : '#4b5b8c', INK);
      el(-28, -4, 26, 12, p.bicho && !p.jogador ? p.pele : '#c0392b', INK); el(28, -4, 26, 12, p.bicho && !p.jogador ? p.pele : '#c0392b', INK);
      [-1, 1].forEach(d => at(d * 50, -122, 1, d * (-.25 - up * 2.1 + sw * d), () => { rr(-13, -4, 26, 74, 13, p.roupa, INK); ci(0, 70, 16, p.pele, INK); }));
      if (p.jogador) tronco(p); else rr(-56, -146, 112, 112, 34, p.roupa, INK);
      if (!p.jogador && p.bicho && p.bicho !== 'robo') el(0, -84, 34, 40, '#fff1c9');
      if (!p.jogador && p.bicho === 'robo') { rr(-32, -118, 64, 48, 8, '#dfeaf2', INK, 4); ci(-14, -94, 7, '#ee4b3a'); ci(8, -94, 7, '#ffd23c'); }
    }
    const cy = o.rosto ? 0 : -212;
    at(0, cy, 1, o.incl || 0, () => cabeca(p, o, t));
  });
}
function cabeca(p, o, t) {
  const c = p.cabelo; if (p.bicho) p = { ...p, cab: null }; else if (p.jogador) cabeloAtras(p);
  if (p.bicho === 'leao') { for (let i = 0; i < 12; i++) ci(Math.cos(i * TAU / 12) * 74, Math.sin(i * TAU / 12) * 70, 25, '#c8692c', INK); ci(0, 0, 80, '#c8692c'); [-1, 1].forEach(d => { ci(d * 50, -60, 19, p.pele, INK); ci(d * 50, -60, 9, '#ffe6cc'); }); }
  if (p.bicho === 'tubarao') { svg('M-34-52 Q-10-86 26-118 Q22-82 40-50Z', p.pele, INK); [-1, 1].forEach(d => svg(`M${d * 62} 8 Q${d * 108} 14 ${d * 112} 50 Q${d * 82} 46 ${d * 56} 38Z`, p.pele, INK)); }
  if (p.bicho === 'dragao') { [-1, 1].forEach(d => { svg(`M${d * 26}-58 Q${d * 34}-96 ${d * 62}-112 Q${d * 66}-76 ${d * 56}-42Z`, '#ffe6a8', INK); svg(`M${d * 62}-14 L${d * 106}-34 L${d * 96} 0 L${d * 104} 22 L${d * 64} 20Z`, p.pele, INK); }); poly([-14, -62, 0, -98, 14, -62], '#ffb23e', INK); }
  if (p.bicho === 'urso') [-1, 1].forEach(d => { ci(d * 54, -52, 25, p.pele, INK); ci(d * 54, -52, 12, '#ffd9b8'); });
  if (p.bicho === 'coelho') [-1, 1].forEach(d => at(d * 34, -84, 1, d * .16, () => { el(0, 0, 20, 52, p.pele, INK); el(0, 4, 9, 34, '#ff9fbd'); }));
  if (p.bicho === 'dino') [[-48, -56], [-14, -78], [24, -74]].forEach(q => svg(`M${q[0] - 18} ${q[1] + 22} L${q[0]} ${q[1] - 16} L${q[0] + 20} ${q[1] + 16}Z`, '#ff8b4a', INK));
  if (p.bicho === 'gato') [-1, 1].forEach(d => { poly([d * 66, -20, d * 62, -92, d * 14, -62], p.pele, INK); poly([d * 54, -42, d * 54, -74, d * 30, -58], '#ff8fa0'); });
  if (p.bicho === 'robo') { line(0, -66, 0, -98, INK, 7); ci(0, -102, 12, '#ee4b3a', INK); }
  if (p.cab === 'cachos') [[-66, -8], [-70, 26], [66, -8], [70, 26], [-52, -42], [52, -42], [-58, 52], [58, 52]].forEach(q => ci(q[0], q[1], 24, c, INK));
  if (p.cab === 'coque') { ci(0, -84, 28, c, INK); ci(0, -10, 78, c, INK); }
  if (p.bicho === 'robo') rr(-72, -66, 144, 132, 24, p.pele, INK);
  else { if (!p.bicho) { ci(-70, 6, 15, p.pele, INK); ci(70, 6, 15, p.pele, INK); } el(0, 0, 72, 68, p.pele, INK); }
  if (p.cab === 'chiquinha' || p.cab === 'rabo' || p.cab === 'longo') svg('M-71-6 Q-68-73 0-73 Q68-73 71-6 Q52-44 8-50 Q-40-44-71-6Z', c, INK);
  if (p.cab === 'black' || p.cab === 'espetado') svg('M-70-14 Q-60-70 0-70 Q60-70 70-14 Q44-46 20-38 Q0-50-20-38 Q-44-46-70-14Z', c, INK);
  if (p.cab === 'curto' || p.cab === 'cachos') svg('M-70-10 Q-66-72 0-72 Q66-72 70-10 Q48-24 36-42 Q20-22-6-40 Q-28-20-70-10Z', c, INK);
  if (p.cab === 'coque') svg('M-70-10 Q-60-70 0-70 Q60-70 70-10 Q40-46 0-46 Q-40-46-70-10Z', c, INK);
  if (p.cab === 'careca') { ci(-68, -14, 16, c, INK); ci(68, -14, 16, c, INK); }
  if (p.chapeu) chapeu(p.chapeu);
  const pisca = (t % 3.7) < .13;
  [-26, 26].forEach(x => {
    if (p.bicho === 'robo') { ci(x, -8, 19, '#fff', INK, 4); ci(x + 2, -8, pisca ? 3 : 10, '#2a6fdb'); return; }
    if (pisca) line(x - 8, -4, x + 8, -4, INK, 5); else { el(x, -4, 9, 12, INK); ci(x + 3, -9, 3.5, '#fff'); }
  });
  if (p.bicho === 'leao') { el(0, 27, 32, 22, '#ffe6cc', INK, 3); el(0, 13, 10, 7, '#8a4a2a', INK, 2); }
  if (p.bicho === 'tubarao') { g.save(); g.beginPath(); g.ellipse(0, 0, 69, 65, 0, 0, TAU); g.clip(); el(0, 62, 74, 50, '#f2f7fb'); g.restore(); }
  if (p.bicho === 'dragao') { el(0, 24, 38, 24, '#ffd9a0', INK, 3); ci(-10, 13, 4, INK); ci(10, 13, 4, INK); }
  if (p.bicho === 'urso') el(0, 26, 34, 24, '#ffe6cc', INK, 3); 
  if (p.bicho === 'urso' || p.bicho === 'coelho') el(0, 13, 9, 6, p.bicho === 'urso' ? INK : '#e0607a', INK, 2);
  if (p.jogador) oculos(p.oculos); else if (p.oculos) { ci(-26, -4, 22, null, '#5a4a8a', 5); ci(26, -4, 22, null, '#5a4a8a', 5); line(-5, -4, 5, -4, '#5a4a8a', 5); }
  if (p.bicho !== 'robo') { g.globalAlpha = .55; el(-46, 18, 12, 8, '#ff8f8f'); el(46, 18, 12, 8, '#ff8f8f'); g.globalAlpha = 1; }
  if (p.bicho === 'gato') { poly([-7, 10, 7, 10, 0, 18], '#e0607a', INK, 3); [-1, 1].forEach(d => { line(d * 40, 24, d * 84, 18, INK, 3); line(d * 40, 32, d * 82, 38, INK, 3); }); }
  if (p.bigode) svg('M0 16 Q-32 8-38 28 Q-16 34 0 22 Q16 34 38 28 Q32 8 0 16Z', '#e6e3ea', INK, 4);
  if (o.boca === 'aberta') { el(0, 36, 25, 23, '#8a2430', INK); el(0, 48, 14, 8, '#ff7d86'); }
  else if (o.boca === 'mastiga') { const m = Math.sin(t * 22); el(0, 32, 17, 8 + m * 4, '#8a2430', INK); el(-40, 24, 16 + m * 3, 13, p.pele); el(40, 24, 16 - m * 3, 13, p.pele); }
  else { svg('M-20 28 Q0 50 20 28', null, INK, 6); if (p.bicho === 'tubarao') [-10, 0, 10].forEach(x => poly([x - 5, 37 - Math.abs(x) * .25, x + 5, 37 - Math.abs(x) * .25, x, 46 - Math.abs(x) * .25], '#fff', INK, 2)); }
}

// ---------- Objetos ----------
function telefone(x, y, s, fora, t) {
  at(x, y, s, 0, () => {
    svg('M-120 90 L-84-24 Q0-54 84-24 L120 90Z', '#e23b2e', INK, 8); rr(-134, 78, 268, 34, 14, '#b8281d', INK, 8);
    ci(0, 30, 46, '#fff6e3', INK, 6);
    for (let i = 0; i < 9; i++) ci(Math.cos(i * TAU / 9) * 31, 30 + Math.sin(i * TAU / 9) * 31, 7, '#4a2c2a');
    ci(0, 30, 13, '#ffd34d'); rr(-66, -52, 26, 32, 8, '#b8281d', INK, 6); rr(40, -52, 26, 32, 8, '#b8281d', INK, 6);
    if (!fora) fone(0, -76, 1, 0);
  });
}
function fone(x, y, s, rot) {
  at(x, y, s, rot, () => { svg('M-110 0 Q0-56 110 0', null, INK, 46); svg('M-110 0 Q0-56 110 0', null, '#e23b2e', 32);
    rr(-142, -12, 60, 46, 16, '#e23b2e', INK, 7); rr(82, -12, 60, 46, 16, '#e23b2e', INK, 7); svg('M-70-24 Q0-46 60-26', null, '#ff8b7c', 6); });
}
function caixa(x, y, s, aberta = 0) {
  at(x, y, s, 0, () => {
    if (aberta > .02) { const h = 170 * aberta; poly([-130, -40, 130, -40, 150, -40 - h, -150, -40 - h], '#f7e2bd', INK, 6); }
    poly([-130, -40, 130, -40, 160, 60, -160, 60], '#fff0d0', INK, 6); rr(-160, 60, 320, 34, 6, '#e2b77a', INK, 6);
    if (aberta <= .02) { at(0, 6, [1, .45], 0, () => { ci(0, 0, 62, '#ee4b3a'); }); at(0, 6, [1, .6], 0, () => text('PIZZA', 0, 2, 34, '#fff')); }
  });
}
function casa(x, y, s, cor, porta = 1) { // origem no chão
  at(x, y, s, 0, () => {
    rr(-150, -210, 300, 210, 6, cor, INK, 6); rr(84, -350, 40, 100, 4, '#b8685a', INK, 6);
    poly([-184, -200, 0, -350, 184, -200], '#d9503f', INK, 7);
    ci(0, -248, 26, '#bfe8ff', INK, 6);
    [-104, 60].forEach(q => { rr(q, -164, 56, 60, 6, '#bfe8ff', INK, 5); line(q + 28, -164, q + 28, -104, INK, 4); });
    if (porta) { rr(-34, -130, 68, 130, 10, '#8a5a34', INK, 6); ci(18, -62, 6, '#ffd34d'); }
  });
}
function shopping(x, y, s) {
  at(x, y, s, 0, () => {
    rr(-330, -330, 660, 330, 12, '#ffe0ec', INK, 7); rr(-190, -420, 380, 100, 20, '#8e5bd0', INK, 7); text('SHOPPING', 0, -370, 62, '#fff');
    for (let i = 0; i < 4; i++) { const q = -300 + i * 156; rr(q, -296, 130, 86, 8, '#bfe8ff', INK, 5); line(q + 20, -226, q + 60, -280, '#fff', 8); }
    for (let i = 0; i < 8; i++) rr(-330 + i * 82.5, -190, 82.5, 34, 0, i % 2 ? '#fff' : '#ff7fa8', INK, 4);
    rr(-80, -150, 160, 150, 6, '#9fdcf5', INK, 6); line(0, -150, 0, 0, INK, 5);
    ing('pimentao', -210, -76, 1); rr(-292, -140, 170, 120, 8, null, INK, 5); rr(122, -140, 170, 120, 8, '#fff6c9', INK, 5); star(207, -80, 38, '#ffc93c');
  });
}
function arvore(x, y, s) { at(x, y, s, 0, () => { rr(-13, -80, 26, 80, 6, '#9a6a3e', INK); ci(-34, -100, 40, '#6cc16a', INK); ci(34, -100, 40, '#6cc16a', INK); ci(0, -140, 48, '#7dd07a', INK); ci(0, -104, 38, '#7dd07a'); }); }
function nuvem(x, y, s) { g.globalAlpha = .92; at(x, y, s, 0, () => { ci(-40, 0, 30, '#fff'); ci(0, -16, 42, '#fff'); ci(44, 0, 32, '#fff'); rr(-60, 0, 130, 32, 16, '#fff'); }); g.globalAlpha = 1; }
function pato(x, y, s, t) { at(x, y, s, 0, () => { el(0, -28, 38, 26, '#fff', INK); svg(`M-14-30 Q0 ${-10 + Math.sin(t * 9) * 10} 18-30`, null, INK, 4); ci(-34, -60, 21, '#fff', INK); ci(-39, -64, 4, INK); svg('M-52-62 L-74-54 L-52-49Z', '#ff9d2e', INK, 4); line(-8, -4, -8, 6, '#ff9d2e', 6); line(10, -4, 10, 6, '#ff9d2e', 6); }); }
function mao(x, y, s = 1) { at(x, y, s, -.35, () => { svg('M-12 0 Q-12-14 0-14 Q12-14 12 0 L12 40 L38 48 Q54 54 50 72 L42 108 L-14 108 L-38 72 Q-44 56-28 58 L-12 68Z', '#fff', INK, 6); }); }
function carrinho(x, y, s) { at(x, y, s, 0, () => { svg('M-150-130 L-112-130 L-78 20 L100 20', null, INK, 12); svg('M-106-100 L126-100 L100-6 L-84-6Z', 'rgba(140,200,240,.75)', INK, 7);
  [-60, -14, 32, 78].forEach(q => line(q, -98, q * .82, -8, INK, 4)); line(-98, -54, 114, -54, INK, 4); ci(-56, 46, 18, '#4b4a55', INK); ci(80, 46, 18, '#4b4a55', INK); }); }
