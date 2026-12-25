// O passo a passo do sinistro.
//
// `f` é a fonte de cada passo, e aparece na tela:
//   CG  = Condições Gerais/Especiais do CAIXA Seguro Residencial, versão 02.21
//   Lei = Lei 15.040/2024 (lei do seguro, em vigor desde 11/12/2025)
// Passo sem `f` é orientação prática, e a tela não finge que é regra.
// Os `id` ficam gravados no aparelho de quem usa: não renomear.

const LEI = 'Lei 15.040';
const CG = 'Condições gerais';

const AGORA = [
  { id: 'pessoas', t: 'Cuide das pessoas primeiro.', n: 'Bombeiros 193 · SAMU 192 · Polícia 190 · Defesa Civil 199' },
  { id: 'conter', t: 'Impeça que o estrago aumente, se der para fazer isso em segurança.', n: 'Você não é obrigado a se arriscar. Guarde os recibos: o gasto para conter o dano é reembolsável até o limite do contrato.', f: `${LEI}, arts. 66 e 67` },
  { id: 'fotos', t: 'Fotografe e filme tudo antes de tirar qualquer coisa do lugar.', n: 'Uma foto do cômodo inteiro e uma de cada item danificado, com a etiqueta do modelo quando houver.' },
  { id: 'avisar', t: 'Avise a seguradora e anote o protocolo.', n: 'CAIXA Residencial: 0800 722 4923, de segunda a sexta das 8h às 20h e sábado das 8h às 14h.', f: `${LEI}, art. 66` },
];

const ATE_A_VISTORIA = [
  { id: 'naomexer', t: 'Não conserte, não jogue fora e não mude a cena antes da vistoria.', n: 'Vale até para o que parece lixo. A exceção é evitar um estrago maior.', f: `${LEI}, art. 68 · ${CG}, cl. 21` },
  { id: 'autorizacao', t: 'Peça autorização antes de trocar ou reparar qualquer bem.', f: `${CG}, cl. 21.4` },
];

const DOCUMENTOS = [
  { id: 'doc-id', t: 'CPF do segurado e endereço completo do imóvel.', n: 'Leve junto o RG, um comprovante de endereço e os dados da conta para o pagamento.', f: `${CG}, cl. 22.4` },
  { id: 'doc-carta', t: 'Carta contando o que aconteceu.', n: 'Causa, data, descrição, bens atingidos e prejuízo. A página monta a carta com os dados que você preencher mais abaixo.', f: `${CG}, cl. 22.4`, acao: 'carta' },
  { id: 'doc-imovel', t: 'Cópia da certidão de registro do imóvel.', f: `${CG}, cl. 22.4` },
];

const POLICIAIS = [
  { id: 'doc-pericia', t: 'Laudo da perícia e inquérito policial, se houver.', f: `${CG}, documentos da cobertura` },
];

export const EVENTOS = [
  { id: 'incendio', n: 'Incêndio, raio ou explosão', cobertura: 'incendio',
    agora: [{ id: 'bombeiros', t: 'Chame os bombeiros (193) mesmo que o fogo já tenha apagado.', n: 'O laudo deles é um dos documentos pedidos.' }],
    docs: [
      { id: 'doc-bo', t: 'Boletim de ocorrência.', f: `${CG}, cobertura básica, cl. 5` },
      { id: 'doc-bombeiros', t: 'Laudo do Corpo de Bombeiros.', f: `${CG}, cobertura básica, cl. 5` },
      { id: 'doc-orc', t: 'Três orçamentos para recuperar o imóvel.', f: `${CG}, cobertura básica, cl. 5` },
      ...POLICIAIS,
    ],
    dica: 'Queimou aparelho por causa do raio? Abra também o dano elétrico: é outra cobertura.' },
  { id: 'eletrico', n: 'Aparelho ou instalação queimou', cobertura: 'eletrico',
    agora: [
      { id: 'desligar', t: 'Tire os aparelhos da tomada e desligue o disjuntor do circuito.' },
      { id: 'eletricista', t: 'Sem energia ou com cheiro de queimado? Peça o eletricista da assistência.', n: '0800 722 4926, 24 horas. Usar a assistência não substitui o aviso de sinistro.' },
    ],
    docs: [
      { id: 'doc-orc', t: 'Três orçamentos do conserto ou da troca.', f: `${CG}, danos elétricos, cl. 5` },
      { id: 'doc-nf', t: 'Nota fiscal original do aparelho, se foi perda total.', f: `${CG}, danos elétricos, cl. 5` },
      { id: 'doc-nfreparo', t: 'Nota fiscal do conserto, se ele já foi feito.', f: `${CG}, danos elétricos, cl. 5` },
    ],
    dica: 'Peça à assistência técnica que escreva a causa no orçamento. Queima por idade ou desgaste fica de fora.' },
  { id: 'roubo', n: 'Roubo ou furto', cobertura: 'roubo',
    agora: [{ id: 'policia', t: 'Se ainda pode haver alguém na casa, não entre: ligue 190.' }],
    docs: [
      { id: 'doc-bo', t: 'Boletim de ocorrência com a lista de TUDO o que foi levado.', n: 'O que não estiver no B.O. não é pago. Se você já preencheu o inventário, a lista está pronta.', f: `${CG}, roubo, cl. 2 e 5`, acao: 'inventario' },
      { id: 'doc-nf', t: 'Nota fiscal de compra de cada bem.', f: `${CG}, roubo, cl. 5` },
      { id: 'doc-orcbens', t: 'Três orçamentos de cada bem levado.', f: `${CG}, roubo, cl. 5` },
      { id: 'doc-orc', t: 'Três orçamentos do reparo no imóvel, ou a nota se já consertou.', f: `${CG}, roubo, cl. 5` },
      { id: 'doc-conjuge', t: 'Certidão de casamento, se a nota do notebook, tablet ou câmera está no nome do cônjuge.', f: `${CG}, equipamentos portáteis, cl. 5` },
      ...POLICIAIS,
    ],
    dica: 'Fotografe a marca do arrombamento antes de consertar a porta. Sem vestígio de arrombamento, o furto não é coberto.' },
  { id: 'agua', n: 'Água, vazamento ou alagamento', cobertura: 'agua',
    agora: [
      { id: 'registro', t: 'Feche o registro. Se a água chegou perto de tomada, desligue a energia antes de pisar no molhado.' },
      { id: 'encanador', t: 'Cano ou torneira vazando? Peça o encanador da assistência.', n: '0800 722 4926, 24 horas.' },
    ],
    docs: [
      { id: 'doc-lista', t: 'Peça à seguradora a lista de documentos por escrito.', n: 'As condições gerais que consultamos (2021) ainda não tinham esta cobertura, então não dá para adiantar a lista aqui.' },
      { id: 'doc-orc', t: 'Já vá separando orçamentos do conserto e notas dos bens molhados.' },
    ],
    dica: 'Vazou para o vizinho? Abra também o dano a outra pessoa.' },
  { id: 'vendaval', n: 'Vento forte ou granizo', cobertura: 'vendaval',
    agora: [{ id: 'lona', t: 'Telhado aberto? Peça a cobertura provisória da assistência.', n: '0800 722 4926, 24 horas. Lona com garantia de 48 horas; só para casas.' }],
    docs: [
      { id: 'doc-clima', t: 'Laudo de instituto de meteorologia ou notícia de jornal do dia sobre o temporal.', n: 'Salve a notícia agora: depois fica difícil achar.', f: `${CG}, vendaval, cl. 4` },
      { id: 'doc-orc', t: 'Três orçamentos do reparo, ou as notas se já consertou.', f: `${CG}, vendaval, cl. 4` },
    ],
    dica: 'Sem laudo do vento, fotos de estragos parecidos nas casas vizinhas podem servir de prova.' },
  { id: 'vidro', n: 'Vidro, espelho ou mármore quebrou', cobertura: 'vidros',
    agora: [{ id: 'vidraceiro', t: 'Porta ou janela externa? Peça o vidraceiro da assistência.', n: '0800 722 4926, 24 horas. Vidro comum de até 4 mm.' }],
    docs: [{ id: 'doc-orc', t: 'Três orçamentos da troca ou do reparo.', f: `${CG}, vidros, cl. 5` }],
    dica: 'Guarde os cacos numa caixa até a vistoria.' },
  { id: 'veiculo', n: 'Um veículo bateu no imóvel', cobertura: 'veiculos',
    agora: [{ id: 'placa', t: 'Anote a placa e os dados do motorista e registre a ocorrência.' }],
    docs: [{ id: 'doc-orc', t: 'Três orçamentos do reparo.', f: `${CG}, impacto de veículos, cl. 5` }],
    dica: null },
  { id: 'terceiro', n: 'Causei dano a outra pessoa', cobertura: 'terceiros',
    agora: [{ id: 'naopagar', t: 'Não pague nem feche acordo antes de a seguradora autorizar.', n: 'Ela só reembolsa sentença ou acordo que tenha aprovado.', f: `${CG}, responsabilidade civil, cl. 1` }],
    docs: [
      { id: 'doc-reclamacao', t: 'Carta de reclamação de quem sofreu o dano.', f: `${CG}, responsabilidade civil, cl. 3` },
      { id: 'doc-bo', t: 'Boletim de ocorrência.', f: `${CG}, responsabilidade civil, cl. 3` },
      { id: 'doc-orc', t: 'Três orçamentos do reparo.', f: `${CG}, responsabilidade civil, cl. 3` },
      { id: 'doc-quitacao', t: 'Declaração de quitação com firma reconhecida, se o reparo já foi feito por você.', f: `${CG}, responsabilidade civil, cl. 3` },
      { id: 'doc-sentenca', t: 'Decisão da Justiça, se houver processo.', f: `${CG}, responsabilidade civil, cl. 3` },
    ],
    dica: null },
  { id: 'aluguel', n: 'Precisei alugar outro lugar', cobertura: 'aluguel',
    agora: [{ id: 'hospedagem', t: 'Nas primeiras noites, peça a hospedagem da assistência.', n: '0800 722 4926, 24 horas. Até 4 diárias.' }],
    docs: [
      { id: 'doc-contrato', t: 'Contratos de locação autenticados em cartório.', f: `${CG}, aluguel, cl. 4` },
      { id: 'doc-recibos', t: 'Recibos do aluguel.', f: `${CG}, aluguel, cl. 4` },
    ],
    dica: 'O imóvel alugado precisa ser parecido com o seu e na mesma região.' },
];

/** O checklist completo de um evento, em blocos. */
export function blocosDe(evento) {
  return [
    { id: 'agora', titulo: 'Agora', passos: [AGORA[0], ...evento.agora, ...AGORA.slice(1)] },
    { id: 'vistoria', titulo: 'Até a vistoria', passos: ATE_A_VISTORIA },
    { id: 'documentos', titulo: 'Documentos', passos: [...DOCUMENTOS, ...evento.docs] },
  ];
}
