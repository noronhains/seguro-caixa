import { COBERTURAS } from '../coberturas.js';
import { EVENTOS } from '../sinistro.js';
import { lerApolice } from '../guardar.js';
import { el } from '../dom.js';

/** Limite e franquia da apólice de quem usa, se ela já foi registrada no aparelho. */
export function naApolice(id, apolice) {
  const c = apolice?.coberturas[id];
  if (!c) return null;
  if (c.contratada === false) return { fora: true, curto: 'não contratada' };
  return { fora: false, curto: c.limite, franquia: c.franquia, obs: c.obs };
}

export function linhaCobertura(c, apolice) {
  const minha = naApolice(c.id, apolice);
  const evento = EVENTOS.find((e) => e.cobertura === c.id);
  return el(`details.linha${minha?.fora ? '.fora' : ''}`, { id: `cob-${c.id}` },
    el('summary', {}, el('span.nome', {}, el('strong', {}, c.n)), minha?.curto && el('span.valor', {}, el('strong', {}, minha.curto), !minha.fora && el('small', {}, 'limite na sua apólice'))),
    el('dl', {},
      minha?.fora && el('p.recado', {}, 'Na sua apólice, esta cobertura está marcada como não contratada.'),
      el('dt', {}, 'O que cobre'), el('dd', {}, c.d),
      minha?.franquia && [el('dt', {}, 'Sua franquia'), el('dd', {}, minha.franquia)],
      minha?.obs && [el('dt', {}, 'Anotação da sua apólice'), el('dd', {}, minha.obs)],
      c.fora.length > 0 && [el('dt', {}, 'Fica de fora'), el('dd', {}, el('ul', {}, c.fora.map((f) => el('li', {}, f))))],
      c.obs && [el('dt', {}, 'Atenção'), el('dd', {}, c.obs)],
      c.semFonte && [el('dt', {}, 'Confira na apólice'), el('dd', {}, 'As condições gerais que consultamos (2021) não descrevem esta cobertura, então a lista do que fica de fora não está aqui.')],
      evento && el('p', {}, el('a.passo', { href: `#sinistro/${evento.id}` }, 'Aconteceu isso: ver o passo a passo'))));
}

export function telaCoberturas(raiz) {
  const apolice = lerApolice();
  raiz.append(el('div.largura', {},
    el('h1', {}, 'Coberturas'),
    el('p.intro', {}, 'Cobertura é a indenização que a seguradora paga depois de um sinistro. É diferente da assistência, que manda alguém resolver.'),
    apolice
      ? el('p.recado', {}, 'Os limites e as franquias abaixo são os que você registrou. ', el('a', { href: '#apolice' }, 'Editar minha apólice'))
      : el('p.recado', {}, 'Registre a sua apólice e os seus limites aparecem em cada cobertura. Fica só neste aparelho. ', el('a', { href: '#apolice' }, 'Registrar minha apólice')),
    el('div.linhas', {}, COBERTURAS.map((c) => linhaCobertura(c, apolice))),
    el('p.fonte', {}, 'Resumo das ', el('a', { href: 'https://autoatendimento.caixaresidencial.com.br/assets/docs/CG_Caixa_Seguro_Residencial_V.02.21.pdf', rel: 'noopener' }, 'condições gerais do CAIXA Seguro Residencial, versão 02.21'), '. A sua apólice pode ter regras mais novas: vale o que está nela.')));
}
