import { ASSISTENCIAS, PLANOS } from '../assistencias.js';
import { COBERTURAS } from '../coberturas.js';
import { combina } from '../nucleo.js';
import { gravarPlano, lerApolice, lerPlano } from '../guardar.js';
import { el, ic } from '../dom.js';
import { linhaCobertura } from './coberturas.js';

let busca = '';
let grupo = '';

const textoDe = (i) => [i.n, i.kw, i.quando, i.det].join(' ');

function linha(item, minimo, plano) {
  const fora = plano !== null && plano < minimo;
  const visto = plano !== null && !fora ? plano : minimo;
  const vezes = item.uni?.(visto);
  const notas = [
    fora ? `a partir do plano ${PLANOS[minimo]}` : plano === null && minimo > 0 && `plano ${PLANOS[minimo]} ou acima`,
    item.casa && 'só para casas', item.h24 ? '24 horas' : item.com && 'em horário comercial',
  ].filter(Boolean);
  const par = (t, d) => d && [el('dt', {}, t), el('dd', {}, d)];
  return el(`details.linha${fora ? '.fora' : ''}`, {},
    el('summary', {},
      el('span.nome', {}, el('strong', {}, item.n), el('small', {}, notas.join(', '))),
      el('span.valor', {}, el('strong', {}, item.val(visto)), vezes && el('small', {}, vezes))),
    el('dl', {},
      fora && el('p.recado', {}, `Seu plano é o ${PLANOS[plano]}. Este serviço começa no ${PLANOS[minimo]}.`),
      par('Quando usar', item.quando), par('Limite', item.limite), par('O que está incluído', item.det), par('Fica de fora', item.excl)));
}

export function telaAssistencias(raiz) {
  const resultado = el('div', { id: 'resultado' });
  const status = el('p.status', { role: 'status' });
  const filtros = el('div.filtros', { role: 'group', 'aria-label': 'Tipo de assistência' });

  function desenhar() {
    const plano = lerPlano();
    const apolice = lerApolice();
    let achados = 0;
    let cobertos = 0;
    const partes = ASSISTENCIAS.filter((g) => busca || !grupo || g.cat === grupo).map((g) => {
      const itens = g.items.filter((i) => combina(textoDe(i), busca));
      achados += itens.length;
      if (plano === null || plano >= g.min) cobertos += itens.length;
      return itens.length > 0 && el('section', {}, el('h2', {}, g.cat.replace(/ \((Mais|Especial)\)$/, '')),
        g.cat.startsWith('Vítimas') && el('p.recado', {}, 'Em perigo agora, ligue 190. A Central de Atendimento à Mulher atende no 180, de graça, 24 horas.'),
        el('div.linhas', {}, itens.map((i) => linha(i, g.min, plano))));
    }).filter(Boolean);
    const cobs = busca ? COBERTURAS.filter((c) => combina([c.n, c.kw, c.d].join(' '), busca)) : [];
    if (cobs.length) {
      partes.push(el('section', {}, el('h2', {}, 'Coberturas de sinistro'),
        el('p.recado', {}, 'Aqui não é um serviço: é indenização, paga depois de abrir o sinistro.'),
        el('div.linhas', {}, cobs.map((c) => linhaCobertura(c, apolice)))));
    }
    status.textContent = busca ? `${achados + cobs.length} ${achados + cobs.length === 1 ? 'resultado' : 'resultados'} para “${busca}”.`
      : plano === null ? 'Mostrando todos os planos. Escolha o seu para ver só o que vale para você.'
        : `${cobertos} ${cobertos === 1 ? 'serviço' : 'serviços'} no plano ${PLANOS[plano]}.`;
    resultado.replaceChildren(...(partes.length ? partes : [el('div.vazio', {}, el('h2', {}, 'Nada com esse nome'),
      el('p', {}, 'Tente o problema (vazamento, curto, praga) ou o lugar da casa (telhado, banheiro). Se ainda assim não achar, a central tira a dúvida no 0800 722 4926.'))]));
    filtros.hidden = Boolean(busca);
    for (const b of filtros.children) b.setAttribute('aria-pressed', String(b.dataset.grupo === grupo));
  }

  const entrada = el('input', { id: 'busca', type: 'search', autocomplete: 'off', enterkeyhint: 'search', placeholder: 'vazamento, chaveiro, pet…', value: busca,
    oninput: (e) => { busca = e.target.value.trim(); desenhar(); } });

  filtros.append(...['', ...ASSISTENCIAS.map((g) => g.cat)].map((g) => el('button', { type: 'button', 'data-grupo': g, onclick: () => { grupo = g; desenhar(); } }, g ? g.replace(/ \((Mais|Especial)\)$/, '') : 'Tudo')));

  raiz.append(
    el('div.abertura', {}, el('div.largura', {},
      el('h1', {}, 'Está coberto pelo meu seguro?'),
      el('div.busca', {}, el('label', { for: 'busca' }, 'O que aconteceu ou de que serviço você precisa'), el('div', {}, ic('busca'), entrada)),
      el('fieldset.planos', {}, el('legend', {}, 'Meu plano'), PLANOS.map((n, i) => el('label', {},
        el('input', { type: 'radio', name: 'plano', value: String(i), checked: lerPlano() === i, onchange: () => { gravarPlano(i); desenhar(); } }), el('span', {}, n)))),
      el('div.telefones', {},
        el('a', { href: 'tel:08007224926' }, ic('telefone'), el('span', {}, el('strong', {}, '0800 722 4926'), el('small', {}, 'assistência, 24 horas'))),
        el('a', { href: 'https://wa.me/5511995069519', target: '_blank', rel: 'noopener noreferrer' }, ic('mensagem'), el('span', {}, el('strong', {}, '(11) 99506-9519'), el('small', {}, 'WhatsApp: chaveiro, elétrica, encanador'))),
        el('a', { href: '#sinistro' }, ic('sinistro'), el('span', {}, el('strong', {}, 'Deu sinistro'), el('small', {}, 'o que fazer, passo a passo')))))),
    el('div.largura', {}, filtros, status, resultado));
  desenhar();
}
