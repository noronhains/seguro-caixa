// Monta elementos sem innerHTML: o que a pessoa digita entra sempre como texto.
import { icone } from './icones.js';

export function el(marca, props = {}, ...filhos) {
  const [tag, ...classes] = marca.split('.');
  const e = document.createElement(tag || 'div');
  if (classes.length) e.className = classes.join(' ');
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k in e && !['list', 'form', 'type'].includes(k) && typeof v !== 'string') e[k] = v;
    else if (k === 'value' || k === 'textContent') e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...filhos.flat(9).filter((f) => f !== null && f !== undefined && f !== false));
  return e;
}

/** Troca o conteúdo de um elemento, pulando o que não se aplica (null, false). */
export const pintar = (no, ...filhos) => no.replaceChildren(...filhos.flat(9).filter((f) => f !== null && f !== undefined && f !== false));

export const ic = icone;

export function botao(texto, { icone: nome, classe = '', ...props } = {}) {
  return el(`button${classe ? `.${classe}` : ''}`, { type: 'button', ...props }, nome && ic(nome, 18), texto);
}

/** Campo com rótulo; `dica` vira descrição lida junto com o campo. */
let seq = 0;
export function campo(rotulo, { tipo = 'text', dica, opcoes, linhas, ...props } = {}) {
  const id = `c${++seq}`;
  const base = { id, ...props, 'aria-describedby': dica ? `${id}-d` : undefined };
  const controle = opcoes
    ? el('select', base, opcoes.map(([v, t]) => el('option', { value: String(v), selected: String(props.value ?? '') === String(v) }, t)))
    : linhas ? el('textarea', { ...base, rows: String(linhas) }) : el('input', { ...base, type: tipo });
  if (linhas && props.value) controle.value = props.value;
  return el('div.campo', {}, el('label', { for: id }, rotulo), controle, dica && el('p.dica', { id: `${id}-d` }, dica));
}

let sumir;
/** Recado curto no pé da tela, com desfazer quando a ação apagou algo. */
export function avisar(texto, desfazer) {
  const caixa = document.getElementById('aviso');
  clearTimeout(sumir);
  caixa.replaceChildren(el('span', {}, texto), desfazer ? botao('Desfazer', { onclick: () => { caixa.replaceChildren(); desfazer(); } }) : '');
  sumir = setTimeout(() => caixa.replaceChildren(), desfazer ? 9000 : 5000);
}

/** Pergunta na própria página. Devolve true quando a pessoa confirma. */
export function perguntar(titulo, texto, acao, { perigo = false } = {}) {
  return new Promise((ok) => {
    const d = el('dialog.pergunta', { 'aria-labelledby': 'pergunta-t' },
      el('h2', { id: 'pergunta-t' }, titulo), el('p', {}, texto),
      el('div.acoes', {},
        botao('Cancelar', { classe: 'leve', onclick: () => d.close('nao') }),
        botao(acao, { classe: perigo ? 'perigo' : 'forte', onclick: () => d.close('sim') })));
    d.addEventListener('close', () => { d.remove(); ok(d.returnValue === 'sim'); });
    document.body.append(d);
    d.showModal();
  });
}

export function baixar(nome, conteudo, tipo) {
  const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
  const a = el('a', { href: url, download: nome });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

export async function copiar(texto, recado) {
  try {
    await navigator.clipboard.writeText(texto);
    avisar(recado);
  } catch {
    // Sem permissão de área de transferência: mostra o texto já selecionado.
    const t = el('textarea', { rows: '12', readonly: true, 'aria-label': 'Texto para copiar' });
    t.value = texto;
    const d = el('dialog.pergunta', {}, el('p', {}, 'Selecione e copie o texto:'), t, el('div.acoes', {}, botao('Fechar', { classe: 'forte', onclick: () => d.close() })));
    d.addEventListener('close', () => d.remove());
    document.body.append(d);
    d.showModal();
    t.select();
  }
}
