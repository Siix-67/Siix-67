/* Gera reach-apresentacao.pptx. Uso: node gerar.js <pasta das imagens> <apply_theme.js> */
const pptxgen = require('pptxgenjs'), path = require('path');
const IMG = process.argv[2] + '/', { applyTheme } = require(process.argv[3]);
const THEME = { name: 'REACH', headFontFace: 'Hanken Grotesk Medium', bodyFontFace: 'Hanken Grotesk',
  colors: { dk1: '001599', lt1: 'FBFBFF', dk2: '000C5E', lt2: 'E9EBFB', accent1: '001599', accent2: '0068D6', accent3: 'CDD2F5', accent4: '0A84FF', accent5: '1A30B4', accent6: '1FAE57', hlink: '0068D6', folHlink: '1A30B4' } };
const p = new pptxgen(); p.layout = 'LAYOUT_WIDE'; p.title = 'REACH, apresentação institucional'; p.author = 'REACH'; p.company = 'REACH';
p.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = p.SchemeColor, OV = p.ShapeType.ellipse, RR = p.ShapeType.roundRect, W = 13.333, H = 7.5, M = 0.65;
const HF = '+mj-lt';
/* ---- esquemas ---- */
const foot = dark => [{ image: { path: IMG + (dark ? 'logo-peri' : 'logo-royal') + '.png', x: M, y: 6.8, w: 1.03, h: 0.32 } }];
const num = dark => ({ x: 12.08, y: 6.8, w: 0.6, h: 0.32, fontSize: 11, align: 'right', valign: 'middle', margin: 0, color: dark ? C.accent3 : C.text1 });
const T = (dark, o = {}) => ({ placeholder: { options: { name: 'title', type: 'title', x: M, y: 0.6, w: 12, h: 1.35, fontSize: 40, charSpacing: -1.6, lineSpacingMultiple: 0.86, align: 'left', valign: 'top', margin: 0, color: dark ? C.background1 : C.text1, ...o }, text: 'Título' } });
const B = (name, dark, o) => ({ placeholder: { options: { name, type: 'body', fontSize: 18, lineSpacingMultiple: 1.05, align: 'left', valign: 'top', margin: 0, color: dark ? C.accent3 : C.text1, ...o }, text: 'Texto' } });
p.defineSlideMaster({ title: 'Capa', background: { color: C.text1 }, objects: [T(1, { y: 4.72, w: 10, h: 1.5, fontSize: 54, charSpacing: -2.4 }), B('sub', 1, { x: M, y: 6.45, w: 7, h: 0.4, fontSize: 18 })] });
p.defineSlideMaster({ title: 'Processo', background: { color: C.text1 }, objects: [...foot(1), T(1, { y: 2.55, w: 4.6, h: 1.6, fontSize: 54, charSpacing: -2.4, valign: 'bottom' }), B('sub', 1, { x: M, y: 4.35, w: 5, h: 0.35, fontSize: 18, bold: true }), B('texto', 1, { x: M, y: 4.85, w: 4.7, h: 1.3 })], slideNumber: num(1) });
p.defineSlideMaster({ title: 'Prova', background: { color: C.background1 }, objects: [...foot(0), T(0, { y: 0.8, w: 5.4, h: 3.1, fontSize: 40, valign: 'bottom' }), B('texto', 0, { x: M, y: 4.2, w: 4.7, h: 1.9 })], slideNumber: num(0) });
p.defineSlideMaster({ title: 'Título escuro', background: { color: C.text1 }, objects: [...foot(1), T(1)], slideNumber: num(1) });
p.defineSlideMaster({ title: 'Título claro', background: { color: C.background1 }, objects: [...foot(0), T(0)], slideNumber: num(0) });
p.defineSlideMaster({ title: 'Título lilás', background: { color: C.accent3 }, objects: [...foot(0), T(0)], slideNumber: num(0) });
const add = (m, s, title, notes) => { const x = p.addSlide({ masterName: m, sectionTitle: s }); x.addText(title, { placeholder: 'title' }); x.addNotes(notes); return x; };
const txt = (s, t, o) => s.addText(t, { isTextBox: true, margin: 0, align: 'left', valign: 'top', ...o });
const pic = (s, n, x, y, w, h, alt) => s.addImage({ path: IMG + n + '.png', x, y, w, h, altText: alt || '' });
/* ---- pontos: os mesmos 300 em quatro formas ---- */
const N = 300, fr = x => x - Math.floor(x), A = Array.from({ length: N }, (_, i) => [fr((i + 1) * 0.7548777), fr((i + 1) * 0.5698403), fr((i + 1) * 0.6180340), fr((i + 1) * 0.4142136)]);
const ez = x => { x = Math.min(1, Math.max(0, x)); return x * x * x * (x * (x * 6 - 15) + 10); }, TAU = Math.PI * 2;
const CX = 9.35, CY = 3.72, R = 3.05;
const FORM = {
  solto: a => [5.9 + a[0] * 7.1, 0.35 + a[1] * 6.7, 0.05 + 0.035 * a[3], 0],
  atrair: a => { const r = Math.pow(a[1], 0.75), g = a[0] * TAU - 3.2 * (1 - r) ** 2; return [CX + R * (0.07 + 1.02 * r) * Math.cos(g), CY + R * (0.07 + 1.02 * r) * Math.sin(g), 0.1 - 0.05 * r, r < 0.3]; },
  converter: a => { const y = a[1] * 2 - 1, w = 1 + (0.13 - 1) * ez((y + 1) / 1.15), past = y > 0.1, on = past && a[2] < 0.34; return [CX + R * (a[0] - 0.5) * 2 * w, CY + R * y, on ? 0.13 : past ? 0.03 : 0.06, on]; },
  fidelizar: a => { const g = a[1] * TAU, d = 1 + Math.sin(g) ** 2, o = (a[0] + a[2] - 1) * 0.17; return [CX + R * 1.02 * Math.cos(g) / d + R * o * Math.cos(a[3] * TAU), CY + R * 1.28 * Math.sin(g) * Math.cos(g) / d + R * o * Math.sin(a[3] * TAU), a[3] > 0.8 ? 0.11 : 0.065, a[3] > 0.8]; }
};
const dots = (s, f) => A.forEach((a, i) => { const [x, y, d, on] = FORM[f](a); s.addShape(OV, { x: x - d / 2, y: y - d / 2, w: d, h: d, fill: { color: on ? C.background1 : C.accent3 }, objectName: '!!ponto ' + (i + 1) }); });
/* ---- moedas ---- */
const coins = (s, v) => {
  const X = 6.55, Y = 0.95, w = 6.13, h = 5, L = [];
  if (v === 0) { const g = w / 20; for (let i = 0; i < 200; i++) L.push([X + (i % 20 + 0.5) * g, 5.15 - ((i / 20 | 0) + 0.5) * g, g * 0.86]); }
  if (v === 1) { const r = w / 67, cy = Y + 2.75, sp = []; for (let k = 0; k < 6; k++) sp.push([X + r * (6.2 + (k % 3) * 13.8), cy + r * (k < 3 ? -8 : 8), 20]); sp.push([X + r * 55.7, cy, 80]); for (const [cx, c, n] of sp) for (let j = 0; j < n; j++) { const a = j * 2.39996, d = Math.sqrt(j + 0.4) * r * 1.15; L.push([cx + Math.cos(a) * d, c + Math.sin(a) * d, r * 1.78]); } }
  if (v === 2) { const g = w / 19; for (let k = 0; k < 19; k++) for (let j = 0; j < k + 1 + (k > 8); j++) L.push([X + (k + 0.5) * g, Y + h - (j + 0.5) * (h / 20), 0.215]); }
  L.forEach(([x, y, d], i) => s.addText('$', { shape: OV, x: x - d / 2, y: y - d / 2, w: d, h: d, fill: { color: C.text1 }, color: C.background1, bold: true, fontSize: Math.round(d * 40), align: 'center', valign: 'middle', margin: 0, wrap: false, objectName: '!!moeda ' + (i + 1) }));
};
(async () => {
  p.addSection({ title: 'Abertura' }); p.addSection({ title: 'Processo' }); p.addSection({ title: 'Prova' }); p.addSection({ title: 'Serviços' }); p.addSection({ title: 'Começar' }); p.addSection({ title: 'Modelos para preencher' });
  let s = add('Capa', 'Abertura', 'Transformamos procura em clientes reais', 'Boas-vindas. Somos a REACH e fazemos performance marketing. Cada ponto deste logótipo representa uma pessoa à procura de alguma coisa. O nosso trabalho é transformá-las em clientes.');
  pic(s, 'capa', 0, 0, W, H, 'Logótipo da REACH formado por pontos'); s.addText('Apresentação institucional', { placeholder: 'sub' });
  s = add('Processo', 'Abertura', 'Há pessoas à procura do que vendes', 'Pergunta de abertura para o cliente: hoje, quando alguém procura o que vendes, encontra-te a ti ou à concorrência? Avança: os pontos soltos vão organizar-se no slide seguinte.');
  dots(s, 'solto'); s.addText('Performance marketing', { placeholder: 'sub' }); s.addText('Criamos estratégias de marketing e vendas que atraem o público certo e convertem leads em clientes de forma consistente.', { placeholder: 'texto' });
  const steps = [['Atrair', 'attract'], ['Converter', 'convert'], ['Fidelizar', 'loyal']];
  [['Marketing', 'Atração', 'Estratégias para captar público qualificado via paid media, conteúdo e anúncios direcionados.', 'atrair', 'Primeiro passo: atrair. Captamos público qualificado, ou seja, pessoas com interesse real no que vendes.'],
   ['Venda transacional', 'Comercial 1, low ticket', 'Conversão rápida de leads com ofertas de baixo valor, criando confiança e validando interesse.', 'converter', 'Segundo passo: converter. Uma primeira compra de baixo valor cria confiança. Nem todos passam o funil, e é assim que se percebe quem tem interesse a sério.'],
   ['Venda relacional', 'Comercial 2, high ticket', 'Relacionamento contínuo, upsell e fidelização de clientes para aumentar o LTV.', 'fidelizar', 'Terceiro passo: fidelizar. LTV é o valor que um cliente deixa ao longo de toda a relação. Quem já comprou volta a comprar.']
  ].forEach(([t, sub, tx, f, n], i) => {
    s = add('Processo', 'Processo', t, n); dots(s, f); s.addText(sub, { placeholder: 'sub' }); s.addText(tx, { placeholder: 'texto' });
    steps.forEach(([l, ico], k) => { const on = k === i, x = M + k * 1.62; s.addShape(RR, { x, y: 0.6, w: 1.52, h: 0.5, rectRadius: 0.08, fill: { color: on ? C.accent2 : C.accent5 }, objectName: '!!etapa ' + l }); pic(s, 'i-' + ico, x + 0.13, 0.73, 0.24, 0.24); txt(s, l, { x: x + 0.45, y: 0.6, w: 1.05, h: 0.5, valign: 'middle', fontSize: 13, bold: true, color: C.background1, objectName: '!!nome ' + l }); });
  });
  [['Já investimos mais de 200.000 USD em campanhas digitais', 'Cada moeda são 1.000 USD já geridos em anúncios. A tua campanha começa com essa experiência, não do zero.', 'Prova. São 200 moedas e cada uma vale 1.000 USD. O que o cliente ganha: não paga a nossa aprendizagem, porque ela já foi feita.'],
   ['Resultados comprovados em PME’s e marcas nacionais', 'Trabalhamos com pequenos e com grandes orçamentos, com o mesmo cuidado em cada um.', 'As mesmas moedas, agora em grupos: vários negócios pequenos e uma marca grande. É uma imagem ilustrativa, não a divisão real do investimento. Bom momento para contar um caso real.'],
   ['Crescimento consistente e mensurável', 'Medimos cada etapa, do anúncio à venda. Assim sabes o que está a crescer e porquê.', 'O gráfico é ilustrativo. A mensagem: preferimos crescer um passo de cada vez, com números que se conseguem verificar.']
  ].forEach(([t, b, n], i) => { s = add('Prova', 'Prova', i ? t : [{ text: 'Já investimos mais de', options: { fontSize: 32, breakLine: true } }, { text: '200.000', options: { fontSize: 100, charSpacing: -5, breakLine: true } }, { text: 'USD em campanhas digitais', options: { fontSize: 32 } }], n); s.addText(b, { placeholder: 'texto' }); coins(s, i);
    const cap = o => txt(s, o.t, { y: o.y || 6.2, x: 6.55, w: 6, h: 0.3, fontSize: 12, color: C.text1 });
    if (i === 0) cap({ t: '200 moedas de 1.000 USD', y: 5.4 }); else cap({ t: 'Imagem ilustrativa' });
    if (i === 1) { txt(s, 'PME’s', { x: 6.55, y: 1.45, w: 2, h: 0.35, fontSize: 16, bold: true, color: C.text1 }); txt(s, 'Marcas nacionais', { x: 10.68, y: 1.45, w: 2, h: 0.35, fontSize: 16, bold: true, align: 'right', color: C.text1 }); } });
  /* serviços */
  s = add('Título lilás', 'Serviços', 'O que fazemos pelo teu negócio', 'Três serviços. Meta para criar procura, Google para responder a quem já procura, e acompanhamento diário para melhorar os dois.');
  [['meta', 'Gestão de campanhas\nMeta Ads', 'Facebook e Instagram', C.accent2], ['google', 'Gestão de campanhas\nGoogle Ads', 'Search, Display, YouTube e Remarketing', C.text1], ['support', 'Suporte e\noptimização contínua', 'Monitorização diária e relatórios claros', C.text2]].forEach(([ic, t, d, c], i) => {
    const x = M + i * 4.045; s.addShape(RR, { x, y: 2.35, w: 3.94, h: 4.05, rectRadius: 0.16, fill: { color: c }, objectName: 'Painel ' + (i + 1) }); pic(s, 'i-' + ic, x + 0.38, 2.75, 0.8, 0.8);
    txt(s, t, { x: x + 0.38, y: 4.0, w: 3.4, h: 1.2, fontFace: HF, fontSize: 24, charSpacing: -1, lineSpacingMultiple: 0.9, valign: 'bottom', color: C.background1 }); txt(s, d, { x: x + 0.38, y: 5.35, w: 3.2, h: 0.75, fontSize: 16, color: C.background1 }); });
  s = add('Título escuro', 'Serviços', 'A tua marca onde o teu público já está', 'Exemplos de formatos. Antes da reunião, abrir o site da REACH, escrever o nome do negócio do cliente e trocar estas quatro imagens pelas dele.');
  s.background = { color: C.text2 };
  const ads = [['fb', 'Facebook', 'No feed, entre amigos e família'], ['ig', 'Instagram', 'No ecrã inteiro, entre stories'], ['search', 'Google', 'Quando alguém escreve o que vendes'], ['yt', 'YouTube', 'Antes do vídeo escolhido']];
  const size = JSON.parse(require('fs').readFileSync(IMG + 'tam.json')); const boxW = [2.75, 1.9, 3.55, 3.2], gap = (W - 2 * M - boxW.reduce((a, b) => a + b)) / 3; let x = M;
  ads.forEach(([f, t, d], i) => { const [w, h] = size[f], k = Math.min(boxW[i] / w, 3.35 / h); pic(s, f, x, 5.4 - h * k, w * k, h * k, 'Exemplo de anúncio em ' + t); txt(s, t, { x, y: 5.6, w: boxW[i], h: 0.35, fontSize: 18, bold: true, color: C.background1 }); txt(s, d, { x, y: 5.95, w: boxW[i], h: 0.55, fontSize: 14, color: C.accent3 }); x += boxW[i] + gap; });
  /* contas */
  s = add('Título escuro', 'Serviços', 'Faz as contas antes de investir', 'Exemplo com os valores iniciais do simulador do site: 2.500 AKZ por lead, 10 compras em cada 100 leads e venda média de 60.000 AKZ. Na reunião, usar os números do cliente. É uma estimativa, não uma promessa.');
  for (let i = 0; i < 140; i++) { const win = i % 10 === (i / 10 | 0) * 3 % 10, d = win ? 0.25 : 0.14, cx = M + 0.13 + (i % 20) * 0.345, cy = 2.55 + (i / 20 | 0) * 0.42; s.addShape(OV, { x: cx - d / 2, y: cy - d / 2, w: d, h: d, fill: { color: win ? C.background1 : C.accent3, transparency: win ? 0 : 35 }, objectName: (win ? 'Cliente ' : 'Lead ') + (i + 1) }); }
  txt(s, 'Cada ponto é um lead. A branco, os 14 que compram.', { x: M, y: 5.45, w: 6.8, h: 0.35, fontSize: 14, color: C.accent3 });
  txt(s, 'Exemplo com 2.500 AKZ por lead, 10 vendas por cada 100 leads e venda média de 60.000 AKZ. É uma estimativa, não uma promessa.', { x: M, y: 5.8, w: 6.6, h: 0.6, fontSize: 14, color: C.accent3 });
  [['wallet', 'Investimento por mês', '350.000 AKZ'], ['leads', 'Leads por mês', '140'], ['few', 'Novos clientes', '14'], ['sale', 'Vendas geradas', '840.000 AKZ']].forEach(([ic, l, v], i) => { const y = 2.3 + i * 1.07; pic(s, 'i-' + ic, 8.35, y + 0.2, 0.5, 0.5); txt(s, l, { x: 9.15, y, w: 3.6, h: 0.3, fontSize: 15, color: C.accent3 }); txt(s, v, { x: 9.15, y: y + 0.28, w: 3.6, h: 0.6, fontFace: HF, fontSize: 32, charSpacing: -1.2, valign: 'middle', color: C.background1 }); });
  /* benefícios */
  s = add('Título claro', 'Serviços', 'O que ganhas com a REACH', 'Cinco benefícios. Escolher os dois que mais importam a este cliente e passar rápido pelos outros.');
  [['visible', 'Mais visibilidade', 'A tua marca aparece onde o teu público já passa o tempo.', C.text1, 0], ['custom', 'Estratégias por objetivo', 'A campanha parte da tua meta.', C.accent2, 0], ['optim', 'Optimização contínua', 'Ajustamos todos os dias ao que funciona.', C.accent3, 1], ['clear', 'Relatórios claros', 'Sabes onde o dinheiro foi investido e o que trouxe de volta.', C.text2, 0], ['experts', 'Especialistas dedicados', 'Uma equipa focada no teu sucesso.', C.background2, 1]].forEach(([ic, t, d, c, dk], i) => {
    const w = 2.32, x = M + i * (w + 0.108), top = 3.05 - i * 0.2; s.addShape(RR, { x, y: top, w, h: 6.45 - top, rectRadius: 0.14, fill: { color: c }, objectName: 'Benefício ' + (i + 1) }); pic(s, 'i-' + ic, x + 0.25, top + 0.28, 0.55, 0.55);
    txt(s, t, { x: x + 0.25, y: 3.95, w: w - 0.4, h: 1.0, fontFace: HF, fontSize: 20, charSpacing: -0.5, lineSpacingMultiple: 0.9, valign: 'bottom', color: dk ? C.text1 : C.background1 }); txt(s, d, { x: x + 0.25, y: 5.08, w: w - 0.4, h: 1.2, fontSize: 14, color: dk ? C.text1 : C.background1 }); });
  /* começar */
  s = add('Título lilás', 'Começar', 'Como começamos', 'Terminar com um passo concreto: marcar já a chamada de alinhamento, com dia e hora.');
  [['help', 'Conta-nos a tua necessidade', 'Dez perguntas rápidas em reach.ao.'], ['call', 'Chamada de alinhamento', 'Acertamos objetivo, público e prazos.'], ['report', 'Orçamento personalizado', 'Uma proposta feita para o teu negócio.'], ['growth', 'Campanha no ar', 'Acompanhada todos os dias, com relatórios claros.']].forEach(([ic, t, d], i) => {
    const w = 2.86, x = M + i * 3.06, y = 3.95 - i * 0.62; s.addShape(p.ShapeType.homePlate, { x, y, w, h: 0.95, adjusts: [0.3], fill: { color: C.background1 }, objectName: 'Passo ' + (i + 1) }); pic(s, 'i-' + ic, x + 0.28, y + 0.21, 0.53, 0.53);
    txt(s, [{ text: t, options: { fontFace: HF, fontSize: 20, charSpacing: -0.5, breakLine: true } }, { text: d, options: { fontSize: 14 } }], { x, y: y + 1.15, w: 2.65, h: 1.35, paraSpaceAfter: 5, color: C.text1 }); });
  s = add('Título escuro', 'Começar', 'Vamos pôr o teu negócio\nà frente de quem o procura?', 'Deixar este slide no ecrã durante as perguntas. O código QR abre uma conversa no WhatsApp da REACH.');
  s.addShape(RR, { x: M, y: 2.65, w: 3.35, h: 3.35, rectRadius: 0.16, fill: { color: C.background1 }, objectName: 'Fundo do QR' }); pic(s, 'qr', M + 0.2, 2.85, 2.95, 2.95, 'Código QR para o WhatsApp da REACH');
  txt(s, 'Aponta a câmara e fala connosco', { x: 4.5, y: 2.75, w: 7, h: 0.45, fontSize: 18, color: C.accent3 });
  pic(s, 'i-whatsapp', 4.5, 3.6, 0.6, 0.6); txt(s, [{ text: '+244 934 396 343', options: { hyperlink: { url: 'https://wa.me/244934396343' }, color: C.background1 } }], { x: 5.35, y: 3.5, w: 7, h: 0.8, fontFace: HF, fontSize: 36, charSpacing: -1.2, valign: 'middle', color: C.background1 });
  pic(s, 'i-contact', 4.5, 4.6, 0.6, 0.6); txt(s, 'geral@reach.ao', { x: 5.35, y: 4.5, w: 7, h: 0.8, fontFace: HF, fontSize: 36, charSpacing: -1.2, valign: 'middle', color: C.background1 });
  pic(s, 'i-screens', 4.5, 5.6, 0.6, 0.6); txt(s, 'reach.ao', { x: 5.35, y: 5.5, w: 7, h: 0.8, fontFace: HF, fontSize: 36, charSpacing: -1.2, valign: 'middle', color: C.background1 });
  /* modelos ocultos */
  s = add('Título claro', 'Modelos para preencher', '[Cliente]: [resultado principal em poucas palavras]', 'Modelo oculto. Preencher com um caso real e autorizado pelo cliente, e depois clicar com o botão direito no slide e tirar a opção Ocultar.'); s.hidden = true;
  [['O desafio', '[O que o cliente precisava e porquê]'], ['O que fizemos', '[Plataformas, público e duração]'], ['O resultado', '[O que mudou, com a fonte dos números]']].forEach(([t, d], i) => { const x = M + i * 4.045; s.addShape(RR, { x, y: 4.1, w: 3.94, h: 2.3, rectRadius: 0.16, fill: { color: C.background2 } }); txt(s, t, { x: x + 0.35, y: 4.4, w: 3.2, h: 0.45, fontFace: HF, fontSize: 24, color: C.text1 }); txt(s, d, { x: x + 0.35, y: 5.0, w: 3.2, h: 1.1, fontSize: 16, color: C.text1 }); });
  [['[000]', '[medida, por exemplo leads]'], ['[000]', '[período]'], ['[000 AKZ]', '[vendas ou custo por lead]']].forEach(([n, d], i) => { const x = M + i * 4.045; txt(s, n, { x, y: 2.2, w: 3.8, h: 0.9, fontFace: HF, fontSize: 54, charSpacing: -2, color: C.text1 }); txt(s, d, { x, y: 3.2, w: 3.8, h: 0.4, fontSize: 16, color: C.text1 }); });
  s = add('Título claro', 'Modelos para preencher', 'Quem vai cuidar da tua conta', 'Modelo oculto. Pôr fotografia, nome e função reais, e depois tirar a opção Ocultar.'); s.hidden = true;
  for (let i = 0; i < 4; i++) { const x = M + i * 3.04; s.addShape(RR, { x, y: 2.2, w: 2.9, h: 3.1, rectRadius: 0.16, fill: { color: C.accent3 }, objectName: 'Fotografia ' + (i + 1) }); pic(s, 'i-one', x + 0.95, 3.25, 1, 1); txt(s, '[Nome]', { x, y: 5.5, w: 2.9, h: 0.4, fontFace: HF, fontSize: 22, color: C.text1 }); txt(s, '[Função]', { x, y: 5.93, w: 2.9, h: 0.35, fontSize: 16, color: C.text1 }); }
  const out = path.join(__dirname, 'reach-apresentacao.pptx'); await p.writeFile({ fileName: out }); await applyTheme(out, THEME); console.log('ok');
})();
