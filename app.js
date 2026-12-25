'use strict';
// ---------- Comportamento de app: tela cheia, instalar, sem "voltar", offline, área dos pais ----------
const web = location.protocol.startsWith('http');
const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
// medido ao abrir: depois, a tela cheia do navegador também conta como display-mode fullscreen
const instalado = navigator.standalone === true || ['fullscreen', 'standalone'].some(m => matchMedia(`(display-mode: ${m})`).matches);
let convite = null;
// No iPhone o ícone guarda o link inteiro (com os nomes) quando não há manifesto
if (web && !iOS) { const l = document.createElement('link'); l.rel = 'manifest'; l.href = 'manifest.webmanifest'; document.head.append(l); }
if (web && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
addEventListener('beforeinstallprompt', e => { e.preventDefault(); convite = e; });

function telaCheia() {
  const d = document.documentElement;
  if (document.fullscreenElement || !d.requestFullscreen || matchMedia('(display-mode: fullscreen)').matches) return;
  d.requestFullscreen({ navigationUI: 'hide' }).then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {})).catch(() => {});
}
let vigia = null;
function telaAcesa() { if (navigator.wakeLock && !vigia && !document.hidden) navigator.wakeLock.request('screen').then(v => { vigia = v; v.addEventListener('release', () => { vigia = null; }); }).catch(() => {}); }
document.addEventListener('visibilitychange', telaAcesa);
let preso = false;
addEventListener('popstate', () => { if (preso && (instalado || document.fullscreenElement)) history.pushState(1, ''); else preso = false; });
cv.addEventListener('pointerup', e => {
  ligaSom(); telaAcesa(); if (e.pointerType !== 'touch') return;
  telaCheia(); if (!preso) { preso = true; history.pushState(1, ''); }
});

// ---------- Área dos pais (segurar a engrenagem) ----------
const pais = document.getElementById('pais'), campoVoz = document.getElementById('voz'), campos = [...pais.querySelectorAll('input')];
function abrePais() {
  calaVoz(); campos.forEach((c, i) => { c.value = NOMES[i] && !/^Jogador \d$/.test(NOMES[i]) ? NOMES[i] : ''; });
  campoVoz.value = narracao; document.getElementById('instalar').hidden = !convite;
  document.getElementById('como').textContent = instalado ? 'O jogo já está instalado como app.'
    : iOS ? 'Para tirar a barra do navegador: no Safari, toque em Compartilhar → Adicionar à Tela de Início, e abra sempre pelo ícone.'
    : convite ? 'Instale para abrir pelo ícone, sem a barra do navegador:' : 'Para tirar a barra do navegador: no menu do Chrome, toque em Instalar app (ou Adicionar à tela inicial), e abra sempre pelo ícone.';
  pais.hidden = false;
}
document.getElementById('instalar').onclick = () => { if (convite) { convite.prompt(); convite = null; document.getElementById('instalar').hidden = true; } };
// ao trocar a voz, toca uma amostra; só vale de vez ao salvar
const salva = () => { try { return localStorage.getItem('pizza.voz') === 'narrador' ? 'narrador' : 'apresentadora'; } catch (_) { return 'apresentadora'; } };
const amostra = () => { if (!pais.hidden) fala('Oi! Vamos fazer pizza!', ''); };
campoVoz.onchange = () => { ligaSom(); calaVoz(); narracao = campoVoz.value; if (narracao === 'narrador') trazNarrador(() => { if (narracao === 'narrador') amostra(); }); else amostra(); };
document.getElementById('fechar').onclick = () => { calaVoz(); narracao = salva(); pais.hidden = true; };
pais.querySelector('form').onsubmit = e => {
  e.preventDefault(); const v = campos.map(c => c.value.trim().slice(0, 12));
  const n = [v[0] || 'Jogador 1', v[1] || 'Jogador 2']; if (v[2]) n.push(v[2]);
  try { localStorage.setItem('pizza.nomes', JSON.stringify(n)); localStorage.setItem('pizza.voz', campoVoz.value); } catch (_) {}
  location.reload();
};

// ---------- Trocar o nome na tela de criar personagem ----------
const painelNome = document.getElementById('nome'), campoNome = document.getElementById('campoNome');
let nomeDe = 0;
function abreNome(i) { nomeDe = i; campoNome.value = /^Jogador \d$/.test(NOMES[i]) ? '' : NOMES[i]; painelNome.hidden = false; campoNome.focus(); }
painelNome.querySelector('form').onsubmit = e => {
  e.preventDefault(); NOMES[nomeDe] = campoNome.value.trim().slice(0, 12) || 'Jogador ' + (nomeDe + 1);
  try { localStorage.setItem('pizza.nomes', JSON.stringify(NOMES)); } catch (_) {}
  aplica(nomeDe); campoNome.blur(); painelNome.hidden = true;
};
