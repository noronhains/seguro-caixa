// Coberturas do seguro residencial, em linguagem comum.
// Fonte do que cobre, do que fica de fora e dos documentos: Condições Gerais e
// Especiais do CAIXA Seguro Residencial, versão 02.21 (processo SUSEP
// 15414.617300/2020-90). Coberturas marcadas com `semFonte` entraram no produto
// depois dessa versão: a página diz isso em vez de adivinhar.
//
// Aqui não entra valor de ninguém: limite, franquia e número da apólice são
// digitados por quem usa e ficam só no aparelho (ver guardar.js).

export const COBERTURAS = [
  { id: 'incendio', n: 'Incêndio, raio, explosão, fumaça e queda de aeronave',
    d: 'Dano por fogo, raio que cai no terreno, explosão, fumaça e queda de aeronave. É a cobertura básica do seguro residencial.',
    fora: [
      'Aparelho queimado por raio ou sobrecarga: isso é a cobertura de danos elétricos.',
      'Coisa só chamuscada, sem incêndio.',
      'Fogo causado por fogos de artifício ou explosivo guardado em casa.',
      'O que for roubado durante a confusão.',
    ],
    kw: 'incendio raio explosao fumaca aeronave fogo queimou pegou' },
  { id: 'eletrico', n: 'Danos elétricos',
    d: 'Aparelho, eletrodoméstico ou instalação que queima por raio, curto-circuito, variação de tensão, descarga ou arco voltaico.',
    fora: [
      'Defeito por idade, uso ou falta de manutenção.',
      'Peça mecânica do aparelho (rolamento, engrenagem, bucha).',
      'Instalação elétrica inadequada ou sobrecarregada.',
      'Aparelho de outra pessoa.',
    ],
    kw: 'dano eletrico curto raio sobrecarga tensao queimou queimada queda luz energia aparelho geladeira tv' },
  { id: 'roubo', n: 'Roubo e furto com arrombamento',
    d: 'Bens levados por roubo (com ameaça ou violência) ou furto com arrombamento, e o estrago que o ladrão deixou no imóvel.',
    fora: [
      'Bem que não estiver no boletim de ocorrência.',
      'Bem sem nota fiscal de compra.',
      'Furto sem sinal de arrombamento: escalada, chave falsa, porta aberta ou sumiço.',
      'O que ficou ao ar livre ou em área aberta.',
      'Notebook, tablet e câmera (têm cobertura própria) e instrumento musical.',
      'Imóvel desocupado ou em obra.',
    ],
    obs: 'Roupas e calçados são pagos só até 40% do limite desta cobertura.',
    kw: 'roubo furto arrombamento ladrao assalto bens levaram invadiram' },
  { id: 'portateis', n: 'Roubo de equipamentos portáteis',
    d: 'Notebook, tablet e equipamento de foto ou filmagem levados de dentro de casa, em roubo ou furto com arrombamento.',
    fora: [
      'Roubo na rua: vale só dentro do imóvel segurado.',
      'Equipamento sem nota fiscal de compra.',
      'Furto sem sinal de arrombamento.',
    ],
    obs: 'Se a nota estiver no nome do cônjuge, a seguradora pede a certidão de casamento.',
    kw: 'roubo notebook laptop tablet camera portatil eletronico computador' },
  { id: 'agua', n: 'Danos por água',
    d: 'Alagamento, vazamento, cano rompido, calha entupida ou que transbordou, enxurrada e cheia de rio.',
    fora: [], semFonte: true,
    kw: 'agua alagamento enchente vazamento inundacao chuva calha cano infiltracao' },
  { id: 'vendaval', n: 'Vendaval, furacão, ciclone, tornado e granizo',
    d: 'Dano causado por vento a partir de 54 km/h ou por granizo, e a chuva que entra pelo buraco que o vento abriu no telhado.',
    fora: [
      'Chuva que entrou por janela, porta ou fresta que já existia.',
      'Vazamento de cano ou calha que transbordou.',
      'Telhado malconservado.',
      'Objeto deixado ao ar livre.',
      'Poda e remoção de árvore.',
    ],
    kw: 'vendaval furacao tornado ciclone granizo vento tempestade temporal telhado telha' },
  { id: 'vidros', n: 'Quebra de vidros, espelhos, mármores e granitos',
    d: 'Vidro, box, espelho, mármore e granito fixos no imóvel, inclusive a quebra espontânea.',
    fora: [
      'Tampo de mesa, móvel de vidro, luminária e decoração.',
      'Risco, lasca e avaria pequena.',
      'Quebra durante instalação ou reforma.',
      'Azulejo e ladrilho.',
    ],
    kw: 'vidro espelho marmore granito quebra blindex box janela pia bancada' },
  { id: 'veiculos', n: 'Impacto de veículos',
    d: 'Estrago no imóvel ou nos bens porque um veículo bateu nele, e o incêndio ou explosão que vier disso.',
    fora: [
      'O veículo que bateu.',
      'Batida causada por você, pela família, por morador ou por empregado seu.',
    ],
    kw: 'impacto veiculo carro batida colisao muro portao caminhao' },
  { id: 'terceiros', n: 'Responsabilidade civil familiar',
    d: 'Reembolsa o que você tiver de pagar por dano sem querer a outra pessoa: vazamento no vizinho, objeto que caiu da janela, mordida do cachorro, acidente dentro de casa.',
    fora: [
      'Acordo feito sem autorização da seguradora.',
      'Dano moral.',
      'Dano a veículo.',
      'Coisa de quem mora ou trabalha na casa.',
      'Dano ligado à sua profissão.',
    ],
    kw: 'responsabilidade civil terceiro vizinho dano cachorro mordida infiltracao familiar indenizar' },
  { id: 'aluguel', n: 'Perda e pagamento de aluguel',
    d: 'O aluguel de outro lugar enquanto o seu imóvel não dá para morar, ou o aluguel que você deixa de receber se for o dono.',
    fora: [
      'Quando a causa não foi incêndio, vendaval ou impacto de veículo, ou essa cobertura não foi contratada.',
      'Multa, juros e taxas do contrato de aluguel.',
    ],
    kw: 'aluguel perda pagamento mudar locador locatario inquilino hotel' },
  { id: 'tumultos', n: 'Tumultos, greve e lockout',
    d: 'Dano causado por tumulto, greve ou fechamento de empresa pelo empregador, e o gasto para conter o estrago.',
    fora: [
      'Vidro atingido pelo lado de fora.',
      'Tumulto com a sua participação ou da sua família.',
    ],
    kw: 'tumulto greve lockout manifestacao protesto depredacao' },
  { id: 'solar', n: 'Placas solares',
    d: 'Dano ao sistema de energia solar ou ao aquecedor solar. É opcional: confira se está na sua apólice.',
    fora: [], semFonte: true,
    kw: 'placa solar painel fotovoltaico aquecedor dano cobertura' },
];
