import { COBERTURAS } from '../coberturas.js';
import { PLANOS } from '../assistencias.js';
import { dataLonga, diasAte, hojeIso, lerData } from '../nucleo.js';
import { abrirCopia, apagarTudo, gravarApolice, gravarPlano, lerApolice, lerCasos, lerInventario, lerPlano, montarCopia, restaurarCopia } from '../guardar.js';
import { avisar, baixar, botao, campo, el, perguntar, pintar } from '../dom.js';

export function telaApolice(raiz) {
  const corpo = el('div.largura');
  raiz.append(corpo);

  async function subir(e) {
    const arquivo = e.target.files[0];
    e.target.value = '';
    if (!arquivo) return;
    const c = abrirCopia(await arquivo.text());
    const traz = c && [c.apolice && 'a apólice', c.casos.length && `${c.casos.length} ${c.casos.length === 1 ? 'sinistro' : 'sinistros'}`, c.inventario.length && `${c.inventario.length} ${c.inventario.length === 1 ? 'item' : 'itens'} do inventário`].filter(Boolean);
    if (!traz?.length) { avisar('Esse arquivo não é uma cópia desta página.'); return; }
    const troca = (c.apolice && lerApolice()) || (c.casos.length && lerCasos().length) || (c.inventario.length && lerInventario().length);
    if (troca && !await perguntar('Trocar o que está neste aparelho?', `O arquivo traz ${traz.join(' e ')}. O que já existe aqui dessas partes é substituído.`, 'Trocar')) return;
    const ok = await restaurarCopia(c).catch(() => false);
    desenhar();
    avisar(ok ? `Pronto: ${traz.join(' e ')}.` : 'Parte do arquivo não coube neste aparelho.');
  }

  function desenhar() {
    const a = lerApolice() ?? { seguradora: '', numero: '', inicio: '', fim: '', premio: '', coberturas: {} };
    const plano = lerPlano();
    const fim = lerData(a.fim);
    const faltam = fim && diasAte(fim);
    const c = {
      seguradora: campo('Seguradora', { value: a.seguradora, maxlength: '80', placeholder: 'CAIXA Residencial' }),
      numero: campo('Número da apólice', { value: a.numero, maxlength: '40', autocomplete: 'off' }),
      inicio: campo('Vigência começa em', { tipo: 'date', value: a.inicio }), fim: campo('Vigência termina em', { tipo: 'date', value: a.fim }),
      premio: campo('Quanto custa', { value: a.premio, maxlength: '60', dica: 'Como preferir anotar. Exemplo: 12 parcelas no cartão.' }),
      plano: campo('Plano de assistência', { value: plano ?? '', opcoes: [['', 'Não sei'], ...PLANOS.map((n, i) => [i, n])] }),
    };
    const v = (x) => x.querySelector('input,select').value;
    const linhas = COBERTURAS.map((cob) => {
      const m = a.coberturas[cob.id];
      const estado = m?.contratada === false ? 'nao' : m ? 'sim' : '';
      const situacao = campo('Contratada', { value: estado, opcoes: [['', 'Não sei'], ['sim', 'Sim'], ['nao', 'Não']], onchange: () => { extra.hidden = v(situacao) !== 'sim'; } });
      const limite = campo('Limite', { value: m?.limite ?? '', maxlength: '40' });
      const franquia = campo('Franquia', { value: m?.franquia ?? '', maxlength: '80' });
      const obs = campo('Anotação', { value: m?.obs ?? '', maxlength: '300' });
      const extra = el('div.campos', { hidden: estado !== 'sim' }, limite, franquia, obs);
      return { id: cob.id, no: el('fieldset.cob', {}, el('legend', {}, cob.n), situacao, extra),
        ler: () => (v(situacao) === 'nao' ? { contratada: false } : v(situacao) === 'sim' ? { limite: v(limite), franquia: v(franquia), obs: v(obs) } : null) };
    });

    pintar(corpo,
      el('h1', {}, 'Minha apólice'),
      el('p.intro', {}, 'Copie da sua apólice os limites e as franquias, e eles aparecem nas outras telas. Tudo fica só neste aparelho: a página não tem servidor e não envia nada.'),
      fim && el(`p.recado${faltam <= 30 ? '.forte' : ''}`, {}, faltam < 0 ? `A vigência terminou em ${dataLonga(fim)}. Confira se o seguro foi renovado.` : `Vale até ${dataLonga(fim)}${faltam <= 60 ? `: ${faltam === 0 ? 'é hoje' : `faltam ${faltam} ${faltam === 1 ? 'dia' : 'dias'}`}` : ''}.`),
      el('form', { onsubmit: (e) => {
        e.preventDefault();
        const coberturas = Object.fromEntries(linhas.map((l) => [l.id, l.ler()]).filter(([, x]) => x));
        const ok = gravarApolice({ seguradora: v(c.seguradora), numero: v(c.numero), inicio: v(c.inicio), fim: v(c.fim), premio: v(c.premio), coberturas });
        gravarPlano(v(c.plano) === '' ? null : Number(v(c.plano)));
        desenhar();
        avisar(ok ? 'Apólice salva neste aparelho.' : 'Não consegui guardar: o aparelho está sem espaço ou o navegador bloqueou.');
        scrollTo({ top: 0 });
      } },
        el('div.campos', {}, Object.values(c)),
        el('h2', {}, 'Coberturas contratadas'),
        el('div.cobs', {}, linhas.map((l) => l.no)),
        el('div.acoes', {}, el('button.forte', { type: 'submit' }, 'Salvar apólice'))),
      el('section.copia', {}, el('h2', {}, 'Cópia de segurança'),
        el('p.intro', {}, 'O arquivo leva a apólice, os sinistros e o inventário com as fotos. Serve para passar para outro celular e para não perder tudo junto com o aparelho. Ele não tem senha: guarde num lugar só seu.'),
        el('div.acoes', {},
          botao('Baixar cópia', { icone: 'baixar', classe: 'leve', onclick: async () => baixar(`seguro-residencial-${hojeIso()}.json`, JSON.stringify(await montarCopia(), null, 1), 'application/json') }),
          el('label.arquivo', {}, 'Abrir uma cópia', el('input', { type: 'file', accept: '.json,application/json', onchange: subir })),
          botao('Apagar tudo deste aparelho', { icone: 'apagar', classe: 'leve', onclick: async () => {
            if (!await perguntar('Apagar tudo deste aparelho?', 'Saem a apólice, os sinistros, o inventário e as fotos. Sem uma cópia baixada, não dá para recuperar.', 'Apagar tudo', { perigo: true })) return;
            await apagarTudo();
            desenhar();
            avisar('Tudo apagado deste aparelho.');
          } }))));
  }
  desenhar();
}
