# Guia do seguro residencial

Página estática para quem tem o CAIXA Seguro Residencial. Responde três perguntas: está coberto, o que faço agora e quais documentos junto. Independente: não é da CAIXA nem da seguradora.

No ar em https://noronhains.github.io/seguro-caixa/

## O que tem

- **Assistências**: os serviços de cada plano, com limite, o que fica de fora e busca que entende "vazando" ou "tranquei a porta".
- **Coberturas**: o que cada uma indeniza e exclui, segundo as condições gerais.
- **Sinistro**: passo a passo por tipo de evento, documentos, carta pronta para copiar e os prazos da Lei 15.040/2024.
- **Inventário**: o que há em casa, com valor, nota fiscal e fotos. Sai em planilha, texto ou impresso.
- **Apólice**: os limites e franquias de quem usa, que passam a aparecer nas outras telas.

## Regras

- **Nenhum dado de apólice, pessoa ou casa entra neste repositório.** O que a pessoa digita fica no aparelho dela (`localStorage` e IndexedDB). Um teste procura números compridos nos arquivos.
- A página não envia nada: a política de segurança em `index.html` só deixa rodar script daqui e carregar fonte do Google.
- Todo passo que é regra cita a fonte (cláusula ou artigo). O que é só orientação prática não cita. Sem fonte, não entra.
- Os `id` de coberturas, eventos e passos ficam gravados no aparelho de quem usa: não renomear.
- Arquivo novo entra também na lista do `sw.js`, senão não abre sem internet.

## Fontes

- Guia de Assistências CAIXA Seguro Residencial (V10): `js/assistencias.js`
- [Condições gerais, versão 02.21](https://autoatendimento.caixaresidencial.com.br/assets/docs/CG_Caixa_Seguro_Residencial_V.02.21.pdf): `js/coberturas.js` e `js/sinistro.js`
- [Lei 15.040/2024](https://legis.senado.leg.br/norma/39893545/publicacao/39894751): prazos e deveres em `js/sinistro.js` e `js/telas/sinistro.js`

## Mexer

Sem build e sem dependência. Os módulos precisam de um servidor local (abrir o arquivo direto não funciona):

```
npx serve .
npm test
```
