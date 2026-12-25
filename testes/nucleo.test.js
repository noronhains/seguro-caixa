// node --test testes/
import test from 'node:test';
import assert from 'node:assert/strict';
import { combina, csvInventario, diasAte, lerData, lerReais, limparApolice, limparCaso, limparItem, linhaDoItem, montarCarta, prazos, resumoInventario, dataCurta } from '../js/nucleo.js';
import { ASSISTENCIAS } from '../js/assistencias.js';
import { COBERTURAS } from '../js/coberturas.js';
import { EVENTOS, blocosDe } from '../js/sinistro.js';

const achar = (q) => ASSISTENCIAS.flatMap((g) => g.items).filter((i) => combina([i.n, i.kw, i.quando, i.det].join(' '), q)).map((i) => i.n);

test('a busca acha o que a pessoa digita no aperto', () => {
  assert.ok(achar('vazando').includes('Encanador'));
  assert.ok(achar('água').includes('Encanador'));
  assert.ok(achar('AGUA').includes('Encanador'));
  assert.ok(achar('tranquei a porta').includes('Chaveiro'));
  assert.ok(achar('barata').includes('Desinsetização, desratização e descupinização'));
  assert.ok(achar('cachorro').length > 0);
  assert.ok(achar('ar condicionado').includes('Conserto de ar-condicionado'));
  assert.deepEqual(achar('xyzabc'), []);
});

test('a busca não mistura palavra que só contém o pedaço', () => {
  assert.ok(!combina('claramente marcado', 'ar'), '"ar" não pode achar "claramente"');
  assert.ok(combina('higienização de ar-condicionado', 'ar'));
});

test('valor em reais lido como se escreve no Brasil', () => {
  for (const [t, c] of [['1.500,00', 150000], ['1500', 150000], ['1.500', 150000], ['12,5', 1250], ['R$ 1.234.567,89', 123456789], ['0,99', 99], ['19.90', 1990]]) assert.equal(lerReais(t), c, t);
  for (const t of ['', 'abc', '1,2,3', '1.50,00', '-5', '1e3']) assert.equal(lerReais(t), null, t);
});

test('prazos da lei: 30 dias, sem o fuso puxar um dia', () => {
  const p = prazos({ entrega: '2026-02-01', reconhecimento: '2026-12-15' });
  assert.equal(dataCurta(p.resposta), '03/03/2026');
  assert.equal(dataCurta(p.pagamento), '14/01/2027');
  assert.deepEqual(prazos({}), { resposta: null, pagamento: null });
  assert.equal(lerData('2026-02-31'), null);
  assert.equal(diasAte(lerData('2026-12-25'), new Date(2026, 11, 24, 23, 59)), 1);
});

test('arquivo estranho não entra', () => {
  const ids = COBERTURAS.map((c) => c.id);
  assert.equal(limparApolice(null, ids), null);
  assert.equal(limparApolice([], ids), null);
  assert.equal(limparApolice({ coberturas: { inventada: { limite: 'x' } } }, ids), null);
  const a = limparApolice({ numero: ' 12 ', inicio: 'ontem', plano: 9, coberturas: { vidros: { contratada: false, limite: 'x' }, roubo: { limite: 'R$ 1', extra: 1 } }, outro: 1 }, ids);
  assert.deepEqual(a, { seguradora: '', numero: '12', inicio: '', fim: '', premio: '', plano: null, coberturas: { roubo: { limite: 'R$ 1', franquia: '', obs: '' }, vidros: { contratada: false } } });
  assert.equal(limparItem({ nome: '  ' }), null);
  assert.equal(limparItem({ nome: 'TV', valor: -3 }).valor, null);
  assert.deepEqual(limparItem({ nome: 'TV', fotos: ['../x', 'abcd-1234'] }).fotos, ['abcd-1234']);
  assert.equal(limparCaso({ evento: '<b>' }), null);
  assert.deepEqual(limparCaso({ evento: 'roubo', feitos: ['doc-bo', 5, 'A B'] }).feitos, ['doc-bo']);
});

test('inventário: somas, texto e planilha', () => {
  const itens = [
    limparItem({ id: 'aaaa', nome: 'TV', comodo: 'Sala', marca: 'Marca X', serie: 'S1', compra: '2024-03', valor: 250000, nota: true }),
    limparItem({ id: 'bbbb', nome: '=SOMA(A1)', comodo: 'Sala', valor: 1050 }),
    limparItem({ id: 'cccc', nome: 'Mesa; grande', comodo: 'Cozinha' }),
  ];
  const r = resumoInventario(itens);
  assert.deepEqual([r.total, r.quantidade, r.semNota, r.valorSemNota, r.semValor], [251050, 3, 2, 1050, 1]);
  assert.deepEqual(r.comodos.map((c) => c.nome), ['Cozinha', 'Sala']);
  assert.match(linhaDoItem(itens[0]), /^TV, Marca X, nº de série S1, comprado em 03\/2024, R\$\s2\.500,00, com nota fiscal$/);
  const csv = csvInventario(itens);
  assert.ok(csv.startsWith('\ufeffCômodo;Item;'));
  assert.ok(csv.includes(";'=SOMA(A1);"), 'fórmula entra como texto');
  assert.ok(csv.includes('"Mesa; grande"'));
  assert.ok(csv.includes(';2500,00;sim;'));
});

test('carta: preenche o que tem e marca o que falta', () => {
  const evento = EVENTOS.find((e) => e.id === 'roubo');
  const vazia = montarCarta({ evento });
  assert.ok(vazia.includes('[CPF]') && vazia.includes('[data]') && vazia.includes('[endereço completo]'));
  const cheia = montarCarta({ evento, dados: { nome: 'Fulana', cpf: '000', endereco: 'Rua A, 1', data: '2026-12-01', hora: '10:30', descricao: 'Porta arrombada.', bo: '9' }, itens: [limparItem({ nome: 'TV', valor: 100 })], hoje: new Date(2026, 11, 2) });
  assert.ok(!cheia.includes('['));
  assert.match(cheia, /Quando: 01\/12\/2026, por volta das 10:30\./);
  assert.match(cheia, /Bens atingidos:\n- TV/);
});

test('todo evento aponta para uma cobertura e tem passos sem repetir', () => {
  for (const e of EVENTOS) {
    assert.ok(COBERTURAS.some((c) => c.id === e.cobertura), e.id);
    assert.match(e.id, /^[a-z]{3,20}$/);
    const ids = blocosDe(e).flatMap((b) => b.passos).map((p) => p.id);
    assert.equal(new Set(ids).size, ids.length, `passo repetido em ${e.id}`);
    for (const id of ids) assert.match(id, /^[a-z-]{2,30}$/);
  }
});

test('a página pública não traz dado de apólice de ninguém', async () => {
  const { readFile, readdir } = await import('node:fs/promises');
  const raiz = new URL('../', import.meta.url);
  const arquivos = ['index.html', 'sw.js', ...(await readdir(new URL('js/', raiz))).filter((f) => f.endsWith('.js')).map((f) => `js/${f}`), ...(await readdir(new URL('js/telas/', raiz))).map((f) => `js/telas/${f}`)];
  for (const f of arquivos) {
    const t = await readFile(new URL(f, raiz), 'utf8');
    const numeros = (t.match(/\d{8,}/g) ?? []).filter((n) => !/^(08007224926|08007224923|5511995069519|39893545|39894751|86400000|617300)$/.test(n));
    assert.deepEqual(numeros, [], `${f} tem um número comprido: ${numeros}`);
  }
});
