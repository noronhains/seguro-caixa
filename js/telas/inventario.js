import { csvInventario, hojeIso, lerReais, limparItem, linhaDoItem, reais, resumoInventario } from '../nucleo.js';
import { apagarFoto, gravarInventario, guardarFoto, lerFoto, lerInventario, varrerFotos } from '../guardar.js';
import { avisar, baixar, botao, campo, copiar, el, ic, pintar } from '../dom.js';

const COMODOS = ['Sala', 'Cozinha', 'Quarto', 'Banheiro', 'Escritório', 'Área de serviço', 'Varanda', 'Garagem'];
const mes = (c) => (c ? `${c.slice(5)}/${c.slice(0, 4)}` : '');

export function telaInventario(raiz) {
  const corpo = el('div.largura');
  raiz.append(corpo);
  const urls = [];

  async function mostrarFoto(img, id) {
    const b = await lerFoto(id).catch(() => null);
    if (!b) { img.remove(); return; }
    const u = URL.createObjectURL(b);
    urls.push(u);
    img.src = u;
  }

  function editar(item) {
    const novo = !item;
    const r = item ? structuredClone(item) : { nome: '', comodo: '', marca: '', serie: '', compra: '', valor: null, nota: false, obs: '', fotos: [] };
    const novas = [];
    const erro = el('p.erro', { role: 'alert' });
    const galeria = el('div.fotos');
    const desenharFotos = () => galeria.replaceChildren(...r.fotos.map((id, i) => {
      const img = el('img', { alt: `Foto ${i + 1} de ${r.nome || 'item'}` });
      mostrarFoto(img, id);
      return el('span', {}, img, el('button', { type: 'button', 'aria-label': `Tirar a foto ${i + 1}`, onclick: () => { r.fotos = r.fotos.filter((f) => f !== id); desenharFotos(); } }, ic('fechar', 16)));
    }));
    const nome = campo('Item', { value: r.nome, required: true, maxlength: '120', placeholder: 'Geladeira' });
    const comodo = campo('Cômodo', { value: r.comodo, list: 'comodos', maxlength: '60' });
    const marca = campo('Marca e modelo', { value: r.marca, maxlength: '120' });
    const serie = campo('Número de série', { value: r.serie, maxlength: '80', dica: 'Está na etiqueta do aparelho.' });
    const compra = campo('Comprado em', { tipo: 'month', value: r.compra, max: hojeIso().slice(0, 7) });
    const valor = campo('Valor pago', { value: r.valor === null ? '' : (r.valor / 100).toFixed(2).replace('.', ','), inputmode: 'decimal', placeholder: '0,00' });
    const obs = campo('Observação', { value: r.obs, linhas: 2 });
    const v = (c) => c.querySelector('input,textarea').value;
    const nota = el('input', { type: 'checkbox', checked: r.nota });
    const arquivo = el('input', { type: 'file', accept: 'image/*', multiple: true, onchange: async (e) => {
      for (const f of [...e.target.files].slice(0, 6 - r.fotos.length)) {
        try { const id = await guardarFoto(f); novas.push(id); r.fotos.push(id); } catch { erro.textContent = 'Não consegui ler essa foto. Tente uma em JPG ou PNG.'; }
      }
      e.target.value = '';
      desenharFotos();
    } });
    const d = el('dialog.folha', { 'aria-labelledby': 'folha-t' }, el('form', { method: 'dialog', novalidate: true, onsubmit: (e) => {
      e.preventDefault();
      const centavos = v(valor).trim() ? lerReais(v(valor)) : null;
      if (!v(nome).trim()) { erro.textContent = 'Dê um nome ao item.'; nome.querySelector('input').focus(); return; }
      if (v(valor).trim() && centavos === null) { erro.textContent = 'Escreva o valor assim: 1.500,00.'; valor.querySelector('input').focus(); return; }
      const limpo = limparItem({ ...r, nome: v(nome), comodo: v(comodo), marca: v(marca), serie: v(serie), compra: v(compra), valor: centavos, nota: nota.checked, obs: v(obs) });
      const itens = lerInventario();
      const i = itens.findIndex((x) => x.id === limpo.id);
      if (i < 0) itens.push(limpo); else itens[i] = limpo;
      if (!gravarInventario(itens)) { erro.textContent = 'Não consegui guardar: o aparelho está sem espaço ou o navegador bloqueou.'; return; }
      d.close('salvo');
    } },
      el('h2', { id: 'folha-t' }, novo ? 'Novo item' : 'Editar item'),
      nome, el('div.campos', {}, comodo, marca, serie, compra, valor),
      el('datalist', { id: 'comodos' }, [...new Set([...COMODOS, ...lerInventario().map((i) => i.comodo)])].map((c) => el('option', { value: c }))),
      el('label.marca', {}, nota, 'Tenho a nota fiscal guardada'),
      el('div.campo', {}, el('label.arquivo', {}, ic('camera', 18), 'Adicionar foto', arquivo), el('p.dica', {}, 'Fotografe o item, a etiqueta e a nota. Até 6 fotos.'), galeria),
      obs, erro,
      el('div.acoes', {}, botao('Cancelar', { classe: 'leve', onclick: () => d.close('nao') }), el('button.forte', { type: 'submit' }, 'Salvar item'))));
    d.addEventListener('close', async () => {
      d.remove();
      if (d.returnValue !== 'salvo') for (const id of novas) await apagarFoto(id).catch(() => {});
      else { desenhar(); avisar('Item salvo neste aparelho.'); }
      varrerFotos().catch(() => {});
    });
    document.body.append(d);
    desenharFotos();
    d.showModal();
  }

  function apagar(item) {
    const antes = lerInventario();
    gravarInventario(antes.filter((i) => i.id !== item.id));
    desenhar();
    // As fotos só saem depois do prazo do desfazer.
    const fim = setTimeout(() => varrerFotos().catch(() => {}), 9500);
    avisar(`${item.nome} saiu do inventário.`, () => { clearTimeout(fim); gravarInventario(antes); desenhar(); });
  }

  function desenhar() {
    for (const u of urls.splice(0)) URL.revokeObjectURL(u);
    const itens = lerInventario();
    const r = resumoInventario(itens);
    pintar(corpo,
      el('h1', {}, 'Inventário da casa'),
      el('p.intro', {}, 'O que você tem, quanto pagou e se guardou a nota. Num roubo ou incêndio, é essa lista que prova o que existia.'),
      el('div.acoes', {},
        botao('Adicionar item', { icone: 'mais', classe: 'forte', onclick: () => editar(null) }),
        itens.length > 0 && botao('Copiar a lista', { icone: 'copiar', classe: 'leve', onclick: () => copiar(itens.map((i) => `- ${linhaDoItem(i)}`).join('\n'), 'Lista copiada.') }),
        itens.length > 0 && botao('Baixar planilha', { icone: 'baixar', classe: 'leve', onclick: () => baixar(`inventario-${hojeIso()}.csv`, csvInventario(itens), 'text/csv;charset=utf-8') }),
        itens.length > 0 && botao('Imprimir', { icone: 'imprimir', classe: 'leve', onclick: () => print() })),
      itens.length > 0
        ? el('p.total', {}, el('strong', {}, reais(r.total)), ` em ${r.quantidade} ${r.quantidade === 1 ? 'item' : 'itens'}${r.semValor ? ` (${r.semValor} sem valor)` : ''}`)
        : el('div.vazio', {}, el('h2', {}, 'Comece pelo que custa mais caro'), el('p', {}, 'Geladeira, televisão, notebook, celular e bicicleta já cobrem a maior parte do valor. Dez minutos com o celular na mão resolvem.')),
      r.semNota > 0 && el('p.recado', {}, ic('nota'), el('span', {}, `${r.semNota} ${r.semNota === 1 ? 'item está' : 'itens estão'} sem nota fiscal${r.valorSemNota ? ` (${reais(r.valorSemNota)})` : ''}. Nas condições da CAIXA, a cobertura de roubo só vale para bem com nota de compra. Loja e marketplace costumam reenviar a nota pelo site.`)),
      ...r.comodos.map((c) => el('section', {}, el('h2', {}, c.nome, el('small', {}, reais(c.total))), el('ul.itens', {}, c.itens.map((i) => {
        const capa = i.fotos[0] && el('img', { alt: '' });
        if (capa) mostrarFoto(capa, i.fotos[0]);
        return el('li', {}, capa || el('span.semfoto', {}, ic('inventario')),
          el('div', {}, el('strong', {}, i.nome), el('small', {}, [i.marca, i.serie && `série ${i.serie}`, i.compra && `comprado em ${mes(i.compra)}`, i.nota ? 'com nota' : 'sem nota'].filter(Boolean).join(', '))),
          el('span.valor', {}, i.valor === null ? 'sem valor' : reais(i.valor)),
          el('span.botoes', {}, el('button', { type: 'button', 'aria-label': `Editar ${i.nome}`, onclick: () => editar(i) }, ic('editar', 18)), el('button', { type: 'button', 'aria-label': `Apagar ${i.nome}`, onclick: () => apagar(i) }, ic('apagar', 18))));
      })))),
      itens.length > 0 && el('p.fonte', {}, 'Está só neste aparelho. Se o celular for roubado, a lista vai junto: ', el('a', { href: '#apolice' }, 'baixe uma cópia'), ' e guarde fora de casa ou no seu e-mail.'));
  }
  desenhar();
  return () => { for (const u of urls.splice(0)) URL.revokeObjectURL(u); };
}
