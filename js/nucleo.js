// Contas e conversões, sem tela nem armazenamento: tudo aqui tem teste em testes/.

/** Minúsculas e sem acento, para a busca achar "água" quando se digita "agua". */
export const dobrar = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/**
 * Palavras que a pessoa digita no aperto e que não estão no guia.
 * "vazando" e "vazamento" têm o mesmo começo; estas não têm.
 */
const SINONIMOS = {
  pingando: 'vazamento', goteira: 'telhado', apagao: 'eletricista', luz: 'eletricista',
  tranquei: 'chaveiro', trancado: 'chaveiro', chaves: 'chaveiro', barata: 'praga', baratas: 'praga',
  ratos: 'rato', cupins: 'cupim', formigas: 'formiga', dedetizacao: 'desinsetizacao',
  cao: 'cachorro', caes: 'cachorro', gatos: 'gato', cachorros: 'cachorro', privada: 'vaso',
  televisor: 'tv', televisao: 'tv', ar: 'ar condicionado',
};

/** "vazando", "vazou" e "vazamento" são a mesma procura: compara pelo começo da palavra. */
function raizDe(w) {
  const semFim = w.length > 4 ? w.replace(/(ando|endo|indo|aram|eram|iram|ada|ado|ida|ido|ou|eu|iu)$/, '') : w;
  if (semFim !== w && semFim.length >= 3) return semFim;
  return w.length > 6 ? w.slice(0, 5) : w;
}

/** Todas as palavras digitadas precisam aparecer; as de ligação ("a", "da", "no") não contam. */
export function combina(texto, busca) {
  const palavras = dobrar(texto).split(/[^a-z0-9]+/).filter(Boolean);
  const tem = (w) => { const r = raizDe(w); return palavras.some((p) => p.startsWith(r)); };
  return dobrar(busca).split(/[^a-z0-9]+/).filter((w) => w && !/^(a|o|e|as|os|da|do|de|na|no|em|um|uma|meu|minha|que|com)$/.test(w))
    .every((w) => tem(w) || (SINONIMOS[w] ?? '').split(' ').filter(Boolean).some(tem));
}

/**
 * Valor digitado → centavos. "1.500" é mil e quinhentos (ponto de milhar),
 * "1.500,90" e "1500,9" também valem. Texto que não é valor devolve null.
 */
export function lerReais(txt) {
  const s = String(txt ?? '').replace(/r\$|\s/gi, '');
  if (!s) return null;
  if (!/^\d{1,3}(\.\d{3})+(,\d{1,2})?$|^\d+([.,]\d{1,2})?$/.test(s)) return null;
  const n = /^\d{1,3}(\.\d{3})+(,|$)/.test(s) ? s.replace(/\./g, '').replace(',', '.') : s.replace(',', '.');
  return Math.round(Number(n) * 100);
}

export const reais = (centavos) => (centavos / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

/** "2030-03-05" → data local (sem o fuso puxar para o dia anterior). */
export function lerData(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso ?? '');
  if (!m) return null;
  const d = new Date(+m[1], +m[2] - 1, +m[3]);
  return d.getMonth() === +m[2] - 1 ? d : null;
}

export function somarDias(data, dias) {
  const d = new Date(data);
  d.setDate(d.getDate() + dias);
  return d;
}

export const dataCurta = (d) => d.toLocaleDateString('pt-BR');
export const dataLonga = (d) => d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

/** Dias inteiros de hoje até a data (negativo = já passou). */
export function diasAte(data, hoje = new Date()) {
  const zero = (d) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  return Math.round((zero(data) - zero(hoje)) / 86400000);
}

const texto = (v, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

/**
 * Apólice vinda de um arquivo ou do formulário. Só passa o que a página conhece:
 * o arquivo pode ter sido editado à mão ou vir de outra pessoa.
 */
export function limparApolice(bruto, idsCobertura) {
  if (!bruto || typeof bruto !== 'object' || Array.isArray(bruto)) return null;
  const coberturas = {};
  for (const id of idsCobertura) {
    const c = bruto.coberturas?.[id];
    if (!c || typeof c !== 'object') continue;
    if (c.contratada === false) { coberturas[id] = { contratada: false }; continue; }
    const limpa = { limite: texto(c.limite, 40), franquia: texto(c.franquia, 80), obs: texto(c.obs, 300) };
    if (limpa.limite || limpa.franquia || limpa.obs) coberturas[id] = limpa;
  }
  const plano = Number.isInteger(bruto.plano) && bruto.plano >= 0 && bruto.plano <= 3 ? bruto.plano : null;
  const apolice = {
    seguradora: texto(bruto.seguradora, 80), numero: texto(bruto.numero, 40),
    inicio: lerData(bruto.inicio) ? bruto.inicio : '', fim: lerData(bruto.fim) ? bruto.fim : '',
    premio: texto(bruto.premio, 60), plano, coberturas,
  };
  const vazia = !apolice.numero && !apolice.inicio && !apolice.fim && !apolice.premio && !Object.keys(coberturas).length;
  return vazia ? null : apolice;
}

/** Item do inventário vindo de arquivo ou formulário. Sem nome, não é item. */
export function limparItem(bruto) {
  if (!bruto || typeof bruto !== 'object') return null;
  const nome = texto(bruto.nome, 120);
  if (!nome) return null;
  const id = /^[\w-]{4,40}$/.test(bruto.id ?? '') ? bruto.id : crypto.randomUUID();
  return {
    id, nome, comodo: texto(bruto.comodo, 60) || 'Outros', marca: texto(bruto.marca, 120), serie: texto(bruto.serie, 80),
    compra: /^\d{4}-(0[1-9]|1[0-2])$/.test(bruto.compra ?? '') ? bruto.compra : '',
    valor: Number.isSafeInteger(bruto.valor) && bruto.valor >= 0 ? bruto.valor : null,
    nota: bruto.nota === true, obs: texto(bruto.obs, 500),
    fotos: (Array.isArray(bruto.fotos) ? bruto.fotos : []).filter((f) => /^[\w-]{4,40}$/.test(f)).slice(0, 6),
  };
}

export function resumoInventario(itens) {
  const soma = (l) => l.reduce((t, i) => t + (i.valor ?? 0), 0);
  const comodos = new Map();
  for (const i of itens) comodos.set(i.comodo, [...(comodos.get(i.comodo) ?? []), i]);
  const semNota = itens.filter((i) => !i.nota);
  return {
    total: soma(itens), quantidade: itens.length, semNota: semNota.length, valorSemNota: soma(semNota),
    semValor: itens.filter((i) => i.valor === null).length,
    comodos: [...comodos].map(([nome, l]) => ({ nome, itens: l, total: soma(l) })).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')),
  };
}

/** Uma linha por item, para o B.O. e para a carta. */
export function linhaDoItem(i) {
  const partes = [i.nome, i.marca, i.serie && `nº de série ${i.serie}`, i.compra && `comprado em ${i.compra.slice(5)}/${i.compra.slice(0, 4)}`,
    i.valor !== null && reais(i.valor), i.nota ? 'com nota fiscal' : 'sem nota fiscal'];
  return partes.filter(Boolean).join(', ');
}

/** Planilha com ponto e vírgula (é o que o Excel em português abre direto). */
export function csvInventario(itens) {
  const celula = (v) => {
    let s = String(v ?? '');
    // Célula que começa com = + - @ vira fórmula no Excel: entra como texto.
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const linhas = [['Cômodo', 'Item', 'Marca e modelo', 'Nº de série', 'Comprado em', 'Valor', 'Nota fiscal', 'Observação'],
    ...itens.map((i) => [i.comodo, i.nome, i.marca, i.serie, i.compra && `${i.compra.slice(5)}/${i.compra.slice(0, 4)}`,
      i.valor === null ? '' : (i.valor / 100).toFixed(2).replace('.', ','), i.nota ? 'sim' : 'não', i.obs])];
  return '\ufeff' + linhas.map((l) => l.map(celula).join(';')).join('\r\n');
}

/** A carta que acompanha o pedido de indenização (condições gerais, cl. 22.4 c). */
export function montarCarta({ evento, dados = {}, apolice, itens = [], hoje = new Date() }) {
  const d = lerData(dados.data);
  const falta = (rotulo) => `[${rotulo}]`;
  const total = itens.reduce((t, i) => t + (i.valor ?? 0), 0);
  const linhas = [
    `À ${apolice?.seguradora || 'seguradora'}`,
    '',
    `Assunto: aviso de sinistro${apolice?.numero ? `, apólice nº ${apolice.numero}` : ''}`,
    '',
    `Eu, ${dados.nome || falta('nome do segurado')}, CPF ${dados.cpf || falta('CPF')}, comunico o seguinte sinistro no imóvel segurado, em ${dados.endereco || falta('endereço completo')}.`,
    '',
    `O que houve: ${evento.n.toLowerCase()}.`,
    `Quando: ${d ? dataCurta(d) : falta('data')}${dados.hora ? `, por volta das ${dados.hora}` : ''}.`,
    `Descrição: ${dados.descricao || falta('o que aconteceu, a causa provável e o que foi danificado')}`,
  ];
  if (dados.protocolo) linhas.push(`Protocolo do aviso: ${dados.protocolo}.`);
  if (dados.bo) linhas.push(`Boletim de ocorrência: ${dados.bo}.`);
  if (itens.length) {
    linhas.push('', 'Bens atingidos:', ...itens.map((i) => `- ${linhaDoItem(i)}`));
    if (total) linhas.push(`Total informado: ${reais(total)}.`);
  }
  linhas.push('', 'Coloco-me à disposição para a vistoria e para qualquer documento complementar.', '', `Data: ${dataCurta(hoje)}`, '', 'Assinatura: ______________________________');
  return linhas.join('\n');
}

/** Prazos da Lei 15.040/2024: 30 dias para responder (art. 86) e 30 para pagar (art. 87). */
export function prazos({ entrega, reconhecimento }) {
  const e = lerData(entrega);
  const r = lerData(reconhecimento);
  return { resposta: e && somarDias(e, 30), pagamento: r && somarDias(r, 30) };
}

/** Sinistro em andamento, vindo do aparelho ou de uma cópia. */
export function limparCaso(bruto) {
  if (!bruto || typeof bruto !== 'object' || !/^[a-z]{3,20}$/.test(bruto.evento ?? '')) return null;
  const d = bruto.dados && typeof bruto.dados === 'object' ? bruto.dados : {};
  const datas = Object.fromEntries(['data', 'entrega', 'reconhecimento'].map((k) => [k, lerData(d[k]) ? d[k] : '']));
  const textos = Object.fromEntries([['nome', 120], ['cpf', 20], ['endereco', 200], ['protocolo', 60], ['bo', 60], ['descricao', 2000]].map(([k, max]) => [k, texto(d[k], max)]));
  return {
    id: /^[\w-]{4,40}$/.test(bruto.id ?? '') ? bruto.id : crypto.randomUUID(),
    evento: bruto.evento, aberto: lerData(bruto.aberto) ? bruto.aberto : '', encerrado: bruto.encerrado === true,
    feitos: (Array.isArray(bruto.feitos) ? bruto.feitos : []).filter((f) => /^[a-z-]{2,30}$/.test(f)),
    itens: (Array.isArray(bruto.itens) ? bruto.itens : []).filter((f) => /^[\w-]{4,40}$/.test(f)),
    dados: { ...datas, ...textos, hora: /^\d{2}:\d{2}$/.test(d.hora ?? '') ? d.hora : '' },
  };
}

/** Data de hoje no formato dos campos de data, no fuso de quem usa. */
export function hojeIso(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
