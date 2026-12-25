import { telaAssistencias } from './telas/assistencias.js';
import { telaCoberturas } from './telas/coberturas.js';
import { telaSinistro } from './telas/sinistro.js';
import { telaInventario } from './telas/inventario.js';
import { telaApolice } from './telas/apolice.js';
import { el, ic } from './dom.js';

const TELAS = {
  assistencias: ['Assistências', telaAssistencias], coberturas: ['Coberturas', telaCoberturas], sinistro: ['Deu sinistro', telaSinistro],
  inventario: ['Inventário da casa', telaInventario], apolice: ['Minha apólice', telaApolice],
};
const tela = document.getElementById('tela');
let sair;

function abrir(foco) {
  const [nome, parte] = decodeURIComponent(location.hash.slice(1)).split('/');
  const atual = TELAS[nome] ? nome : 'assistencias';
  const [titulo, desenhar] = TELAS[atual];
  sair?.();
  tela.replaceChildren();
  sair = desenhar(tela, parte);
  document.title = `${titulo} · Guia do seguro residencial`;
  for (const a of document.querySelectorAll('nav a')) {
    if (a.hash === `#${atual}`) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  }
  if (foco) {
    scrollTo({ top: 0 });
    // Leitor de tela anuncia a tela nova pelo título dela.
    const h1 = tela.querySelector('h1');
    h1.tabIndex = -1;
    h1.focus({ preventScroll: true });
  }
}

for (const a of document.querySelectorAll('nav a[data-ic]')) a.prepend(ic(a.dataset.ic, 22));
addEventListener('hashchange', () => abrir(true));
// No papel: tudo aberto, texto longo por inteiro (o campo de texto cortaria) e
// data em branco sem o "dd/mm/aaaa".
addEventListener('beforeprint', () => {
  for (const d of tela.querySelectorAll('details')) { d.dataset.antes = d.open; d.open = true; }
  for (const t of tela.querySelectorAll('textarea')) { t.classList.add('nopapel'); t.after(el('p.papel', {}, t.value)); }
  for (const i of tela.querySelectorAll('input')) i.classList.toggle('semvalor', !i.value);
});
addEventListener('afterprint', () => {
  for (const d of tela.querySelectorAll('details')) d.open = d.dataset.antes === 'true';
  for (const p of tela.querySelectorAll('.papel')) p.remove();
  for (const i of tela.querySelectorAll('.nopapel,.semvalor')) i.classList.remove('nopapel', 'semvalor');
});
abrir(false);

if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});
