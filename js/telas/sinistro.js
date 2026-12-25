import { EVENTOS, blocosDe } from '../sinistro.js';
import { dataCurta, dataLonga, diasAte, hojeIso, lerData, linhaDoItem, montarCarta, prazos } from '../nucleo.js';
import { gravarCasos, lerApolice, lerCasos, lerInventario } from '../guardar.js';
import { avisar, botao, campo, copiar, el, ic, perguntar } from '../dom.js';
import { naApolice } from './coberturas.js';

const eventoDe = (id) => EVENTOS.find((e) => e.id === id);

function salvar(caso) {
  const casos = lerCasos();
  const i = casos.findIndex((c) => c.id === caso.id);
  if (i < 0) casos.unshift(caso); else casos[i] = caso;
  if (!gravarCasos(casos)) avisar('Não consegui guardar: o aparelho está sem espaço ou o navegador bloqueou.');
}

function progresso(caso) {
  const passos = blocosDe(eventoDe(caso.evento)).flatMap((b) => b.passos);
  return { feitos: passos.filter((p) => caso.feitos.includes(p.id)).length, total: passos.length };
}

function novoCaso(evento) {
  return { id: crypto.randomUUID(), evento, aberto: hojeIso(), encerrado: false, feitos: [], itens: [], dados: {} };
}

/** Lista de eventos e os sinistros que a pessoa já começou. */
function escolher(raiz) {
  const casos = lerCasos().filter((c) => eventoDe(c.evento));
  const linhaCaso = (c) => {
    const p = progresso(c);
    return el('li', {}, el('a', { href: `#sinistro/${c.id}` }, el('strong', {}, eventoDe(c.evento).n),
      el('small', {}, c.encerrado ? 'encerrado' : `${p.feitos} de ${p.total} passos`, c.dados.data ? `, em ${dataCurta(lerData(c.dados.data))}` : '')));
  };
  raiz.append(el('div.largura', {},
    el('h1', {}, 'O que aconteceu?'),
    el('p.intro', {}, 'Escolha e a página mostra o que fazer agora, o que não mexer e quais documentos juntar.'),
    casos.length > 0 && el('section', {}, el('h2', {}, 'Seus sinistros'), el('ul.casos', {}, casos.map(linhaCaso))),
    el('ul.eventos', {}, EVENTOS.map((e) => el('li', {}, el('a', { href: `#sinistro/${e.id}` }, ic(e.id === 'terceiro' ? 'terceiros' : e.id, 26), e.n)))),
    direitos()));
}

function direitos() {
  const artigo = (n, t) => el('li', {}, t, ' ', el('small', {}, `(art. ${n})`));
  return el('section.direitos', {}, el('h2', {}, 'O que a lei garante'),
    el('ul', {},
      artigo(86, 'A seguradora tem 30 dias para dizer se cobre, contados do aviso com os documentos completos. Se passar disso, perde o direito de recusar. A Susep pode fixar prazo maior, de até 120 dias, para tipos de seguro mais complexos.'),
      artigo(86, 'Ela só pode parar o prazo para pedir mais documento duas vezes, e uma vez só nos seguros de até 500 salários mínimos.'),
      artigo(87, 'Reconhecida a cobertura, são mais 30 dias para pagar.'),
      artigo(88, 'Se atrasar, deve multa de 2%, juros e correção.'),
      artigo('83 e 86', 'A recusa tem de vir por escrito, com o motivo e os documentos em que se baseou.'),
      artigo(126, 'Você tem um ano para ir à Justiça, contado de quando recebeu a recusa.')),
    el('p.fonte', {}, el('a', { href: 'https://legis.senado.leg.br/norma/39893545/publicacao/39894751', rel: 'noopener' }, 'Lei 15.040/2024'),
      ', a lei do seguro, em vigor desde 11 de dezembro de 2025. Contratos anteriores podem seguir a regra antiga. Isto é um resumo, não é orientação jurídica: na dúvida, procure um advogado ou o Procon.'));
}

function detalhe(raiz, caso, guardado) {
  const evento = eventoDe(caso.evento);
  const apolice = lerApolice();
  const minha = naApolice(evento.cobertura, apolice);
  const inventario = lerInventario();
  const conta = el('p.status', { role: 'status' });
  const quadroPrazos = el('div.prazos');

  // Só vira um sinistro guardado quando a pessoa marca ou escreve algo:
  // quem está só lendo não deixa rastro.
  const mexeu = () => {
    salvar(caso);
    if (!guardado) { guardado = true; history.replaceState(null, '', `#sinistro/${caso.id}`); avisar('Guardado neste aparelho. Você encontra em Deu sinistro.'); }
    atualizar();
  };

  function atualizar() {
    const p = progresso(caso);
    conta.textContent = `${p.feitos} de ${p.total} passos feitos`;
    const { resposta, pagamento } = prazos(caso.dados);
    const linha = (titulo, d, depois) => {
      const faltam = diasAte(d);
      return el(`p${faltam < 0 ? '.vencido' : ''}`, {}, ic('relogio'), el('span', {}, el('strong', {}, `${titulo} ${dataLonga(d)}`), el('small', {}, faltam > 0 ? `faltam ${faltam} ${faltam === 1 ? 'dia' : 'dias'}` : faltam === 0 ? 'é hoje' : depois)));
    };
    quadroPrazos.replaceChildren(...[
      resposta && linha('Resposta até', resposta, 'O prazo da lei passou. Peça a resposta por escrito, citando o art. 86 da Lei 15.040.'),
      pagamento && linha('Pagamento até', pagamento, 'O prazo da lei passou. Cobre a multa e os juros do art. 88 da Lei 15.040.'),
    ].filter(Boolean));
  }

  const carta = () => montarCarta({ evento, dados: caso.dados, apolice, itens: inventario.filter((i) => caso.itens.includes(i.id)) });
  const listaBo = () => inventario.filter((i) => caso.itens.length === 0 || caso.itens.includes(i.id)).map((i) => `- ${linhaDoItem(i)}`).join('\n');

  const passo = (p) => {
    const id = `p-${p.id}`;
    return el('li', {},
      el('input', { type: 'checkbox', id, checked: caso.feitos.includes(p.id), onchange: (e) => {
        caso.feitos = e.target.checked ? [...caso.feitos, p.id] : caso.feitos.filter((f) => f !== p.id);
        mexeu();
      } }),
      el('div', {}, el('label', { for: id }, p.t), p.n && el('p', {}, p.n), p.f && el('small', {}, p.f),
        p.acao === 'carta' && botao('Copiar a carta', { icone: 'copiar', classe: 'leve', onclick: () => copiar(carta(), 'Carta copiada. Confira os trechos entre colchetes.') }),
        p.acao === 'inventario' && (inventario.length
          ? botao('Copiar a lista de bens', { icone: 'copiar', classe: 'leve', onclick: () => copiar(listaBo(), 'Lista copiada.') })
          : el('a.passo', { href: '#inventario' }, 'Fazer o inventário'))));
  };

  const dado = (rotulo, chave, extra = {}) => campo(rotulo, { value: caso.dados[chave] ?? '', ...extra, onchange: (e) => { caso.dados[chave] = e.target.value; mexeu(); } });

  raiz.append(el('div.largura', {},
    el('p.voltar', {}, el('a', { href: '#sinistro' }, 'Voltar para a lista')),
    el('h1', {}, evento.n),
    minha?.fora && el('p.recado.forte', {}, ic('alerta'), el('span', {}, 'Na sua apólice, esta cobertura está marcada como não contratada. A assistência ainda pode ajudar: 0800 722 4926.')),
    minha && !minha.fora && el('p.recado', {}, [minha.curto && `Seu limite: ${minha.curto}.`, minha.franquia && `Franquia: ${minha.franquia}.`].filter(Boolean).join(' ')),
    el('div.telefones.claros', {},
      el('a', { href: 'tel:08007224923' }, ic('telefone'), el('span', {}, el('strong', {}, '0800 722 4923'), el('small', {}, 'avisar o sinistro'))),
      el('a', { href: 'tel:08007224926' }, ic('telefone'), el('span', {}, el('strong', {}, '0800 722 4926'), el('small', {}, 'assistência, 24 horas')))),
    conta,
    blocosDe(evento).map((b) => el('section', {}, el('h2', {}, b.titulo), el('ol.passos', {}, b.passos.map(passo)))),
    evento.dica && el('p.recado', {}, evento.dica),
    el('section', {}, el('h2', {}, 'Dados deste sinistro'),
      el('p.intro', {}, 'Entram na carta e ficam só neste aparelho.'),
      el('div.campos', {},
        dado('Data do ocorrido', 'data', { tipo: 'date', max: hojeIso() }), dado('Hora aproximada', 'hora', { tipo: 'time' }),
        dado('Protocolo da seguradora', 'protocolo'), dado('Número do B.O.', 'bo'),
        dado('Nome do segurado', 'nome', { autocomplete: 'name' }), dado('CPF', 'cpf', { inputmode: 'numeric' }),
        dado('Endereço do imóvel', 'endereco', { autocomplete: 'street-address' })),
      dado('O que aconteceu', 'descricao', { linhas: 4, dica: 'Causa provável, o que foi atingido e o tamanho do estrago.' })),
    inventario.length > 0 && el('section', {}, el('h2', {}, 'Bens atingidos'),
      el('ul.marcar', {}, inventario.map((i) => el('li', {}, el('label', {},
        el('input', { type: 'checkbox', checked: caso.itens.includes(i.id), onchange: (e) => { caso.itens = e.target.checked ? [...caso.itens, i.id] : caso.itens.filter((x) => x !== i.id); mexeu(); } }),
        el('span', {}, i.nome, el('small', {}, [i.comodo, !i.nota && 'sem nota fiscal'].filter(Boolean).join(', ')))))))),
    el('section', {}, el('h2', {}, 'Prazos'),
      el('div.campos', {},
        dado('Entreguei todos os documentos em', 'entrega', { tipo: 'date', max: hojeIso() }),
        dado('A seguradora reconheceu a cobertura em', 'reconhecimento', { tipo: 'date', max: hojeIso() })),
      quadroPrazos),
    el('div.acoes', {},
      botao('Copiar a carta', { icone: 'copiar', classe: 'forte', onclick: () => copiar(carta(), 'Carta copiada. Confira os trechos entre colchetes.') }),
      botao('Imprimir', { icone: 'imprimir', classe: 'leve', onclick: () => print() }),
      guardado && botao(caso.encerrado ? 'Reabrir' : 'Encerrar', { icone: 'feito', classe: 'leve', onclick: () => { caso.encerrado = !caso.encerrado; salvar(caso); location.hash = '#sinistro'; } }),
      guardado && botao('Apagar', { icone: 'apagar', classe: 'leve', onclick: async () => {
        if (!await perguntar('Apagar este sinistro?', 'Os passos marcados e os dados preenchidos saem deste aparelho.', 'Apagar', { perigo: true })) return;
        gravarCasos(lerCasos().filter((c) => c.id !== caso.id));
        location.hash = '#sinistro';
        avisar('Sinistro apagado.', () => { salvar(caso); location.hash = `#sinistro/${caso.id}`; });
      } })),
    direitos()));
  atualizar();
}

export function telaSinistro(raiz, id) {
  const guardado = id && lerCasos().find((c) => c.id === id);
  if (guardado && eventoDe(guardado.evento)) return detalhe(raiz, guardado, true);
  if (id && eventoDe(id)) return detalhe(raiz, novoCaso(id), false);
  escolher(raiz);
}
