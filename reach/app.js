{
/* Para ligar ao servidor actual da REACH, pôr endpoint: '/send-email.php'.
   Os nomes dos campos já são os que esse ficheiro recebe hoje.
   Vazio: o pedido segue por WhatsApp ou email, escrito pela própria pessoa. */
const CONFIG = { endpoint: '', whatsapp: '244934396343', email: 'geral@reach.ao' };

const $ = id => document.getElementById(id), root = document.documentElement;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const num = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const still = matchMedia('(prefers-reduced-motion: reduce)');
$('year').textContent = new Date().getFullYear();

/* ---------- Barra, menu e scroll do processo ---------- */
const bar = $('bar'), proc = $('processo'), acts = [...document.querySelectorAll('.act')], rail = [...$('rail').children];
let lastY = scrollY, tick = 0;
function onScroll() {
  tick = 0;
  const y = scrollY, vh = innerHeight, top = proc.offsetTop, run = proc.offsetHeight - vh;
  bar.classList.toggle('solid', y > top + run + vh * .5);
  bar.classList.toggle('hide', y > lastY && y > top + run + vh);
  lastY = y;
  const over = id => { const r = $(id).getBoundingClientRect(); return r.top < vh * .7 && r.bottom > vh * .4; };
  $('wa').classList.toggle('off', y < top + run + vh * .5 || over('orcamento') || innerWidth <= 900 && over('simulador'));
  if (y > top + run + vh) return;
  const q = clamp((y - top) / run, 0, 1) * 3, soft = (v, c) => clamp((v - c + .22) / .44, 0, 1);
  Dots.setState(clamp(y / top, 0, 1) + soft(q, 1) + soft(q, 2));
  const on = y < top - vh * .45 ? -1 : q < 1 ? 0 : q < 2 ? 1 : 2;
  acts.forEach((a, i) => { a.classList.toggle('on', i === on); a.classList.toggle('past', i < on); });
  rail.forEach((b, i) => { b.toggleAttribute('aria-current', i === on); b.lastElementChild.style.setProperty('--p', clamp(q - i, 0, 1)); });
}
addEventListener('scroll', () => tick ||= requestAnimationFrame(onScroll), { passive: true });
addEventListener('resize', onScroll);
rail.forEach((b, i) => b.onclick = () => scrollTo({ top: proc.offsetTop + (proc.offsetHeight - innerHeight) * (i + .5) / 3 }));

const menu = open => { root.classList.toggle('open', open); $('burger').setAttribute('aria-expanded', open); $('burger').textContent = open ? 'Fechar' : 'Menu'; };
$('burger').onclick = () => menu(!root.classList.contains('open'));
bar.addEventListener('click', e => e.target.closest('a') && menu(false));
addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('open')) { menu(false); $('burger').focus(); } });
matchMedia('(min-width:901px)').addEventListener('change', () => menu(false));

const spy = new IntersectionObserver(es => es.forEach(e => {
  const a = bar.querySelector(`nav a[href="#${e.target.id}"]`); if (a) a.toggleAttribute('aria-current', e.isIntersecting);
}), { rootMargin: '-45% 0px -54% 0px' });
['processo', 'servicos', 'simulador', 'beneficios'].forEach(i => spy.observe($(i)));

/* ---------- Serviços ---------- */
let biz = '', svc = 0, fmt = 0;
const nm = () => esc(biz || 'O teu negócio');
const slug = () => (biz || 'oteunegocio').normalize('NFD').replace(/[^\w]/g, '').toLowerCase() || 'oteunegocio';
const poster = r => `<span class="poster" style="--n:${Math.max(5, (biz || 'O teu negócio').length)};${r ? 'aspect-ratio:' + r : ''}"><i></i><b>${nm()}</b></span>`;
const who = () => `<div class="who"><span class="av">${esc([...(biz || 'O')][0].toUpperCase())}</span><div><b>${nm()}</b><small>Patrocinado</small></div></div>`;
const FI = { Facebook: 'facebook', Instagram: 'instagram', Search: 'search', Display: 'display', YouTube: 'youtube', Remarketing: 'again', 'Monitorização diária': 'watch', 'Relatórios claros': 'report' };
const bars = ['100%', '78%', '52%', '34%'].map((w, i) => ({ w, t: ['Pessoas alcançadas', 'Visitas', 'Leads', 'Clientes'][i] }));
const SERVICES = [
  { i: 'meta', t: 'Gestão de campanhas Meta Ads', d: 'Facebook e Instagram', f: [
    ['Facebook', 'Aparece no feed, entre as publicações de amigos e família.', () => `<div class="card">${who()}${poster('1.25')}<div class="cta"><b>Fala connosco hoje</b><em>Saber mais</em></div><div class="acts-bar"><span>Gosto</span><span>Comentar</span><span>Partilhar</span></div></div>`],
    ['Instagram', 'Ocupa o ecrã inteiro entre as stories de quem te interessa.', () => `<div class="phone"><div class="time"><u></u></div>${who()}${poster()}<span class="pill">Saber mais</span></div>`]] },
  { i: 'google', t: 'Gestão de campanhas Google Ads', d: 'Search, Display, YouTube, Remarketing', f: [
    ['Search', 'Responde a quem já está a escrever o que tu vendes.', () => `<div class="card serp"><div class="q">${nm()} em Luanda</div><div class="hit"><small>Patrocinado, www.${slug()}.ao</small><h4>${nm()}: pede já o teu orçamento</h4>Atendimento rápido em Luanda. Fala connosco pelo WhatsApp.</div>${['56%', '92%', '80%', '48%', '88%'].map(w => `<span class="sk" style="width:${w}"></span>`).join('')}</div>`],
    ['Display', 'Leva a tua marca aos sites que o teu público já lê.', () => `<div class="card site"><header><s></s><s></s><s></s></header><div class="in"><div class="wide">${poster('5')}</div><div>${['100%', '92%', '96%', '70%', '88%', '94%', '60%'].map(w => `<span class="sk" style="width:${w}"></span>`).join('')}</div><div>${poster('.92')}</div></div></div>`],
    ['YouTube', 'Mostra a tua marca antes do vídeo que a pessoa escolheu.', () => `<div class="card tube"><div class="vid">${poster('1.78')}<span class="skipad">Saltar anúncio</span></div><div class="play"><u></u></div>${who()}</div>`],
    ['Remarketing', 'Traz de volta quem visitou o teu site e saiu sem comprar.', () => `<div class="trip"><div class="card">${poster('1')}<p>Visitou o teu site</p></div><svg viewBox="0 0 54 60" preserveAspectRatio="none" aria-hidden="true"><path d="M4 30H50"/></svg><div class="card">${poster('1')}<p>Voltou a ver-te</p></div></div>`]] },
  { i: 'support', t: 'Suporte e optimização contínua', d: 'Monitorização diária, relatórios claros', f: [
    ['Monitorização diária', 'Exemplo ilustrativo: o que se verifica em cada dia da semana.', () => `<div class="card watch"><div><b></b>${[...'STQQSSD'].map(d => `<span>${d}</span>`).join('')}</div>${['Orçamento', 'Anúncios', 'Público', 'Leads'].map((r, y) => `<div>${r}${[...Array(7)].map((_, x) => `<i style="--d:${(x * .16 + y * .07).toFixed(2)}s"></i>`).join('')}</div>`).join('')}</div>`],
    ['Relatórios claros', 'Exemplo ilustrativo: do anúncio até ao cliente, numa só leitura.', () => `<div class="card rep"><h4>${nm()}</h4>${bars.map((b, i) => `<div>${b.t}<u style="--w:${b.w};--d:${i * .12}s"></u></div>`).join('')}</div>`]] }
];
$('svc').innerHTML = SERVICES.map((s, i) => `<button type="button" role="tab" id="tab${i}" aria-controls="show">${ic(s.i)}<b>${s.t}</b><span>${s.d}</span></button>`).join('');
function drawMock() { const f = SERVICES[svc].f[fmt]; $('mock').innerHTML = f[2](); $('note').textContent = f[1]; }
function pick(s, f = 0) {
  svc = s; fmt = f;
  [...$('svc').children].forEach((b, i) => { b.setAttribute('aria-selected', i === s); b.tabIndex = i === s ? 0 : -1; });
  $('show').setAttribute('aria-labelledby', 'tab' + s);
  $('fmt').innerHTML = SERVICES[s].f.map((x, i) => `<button type="button" aria-pressed="${i === f}">${ic(FI[x[0]])}${x[0]}</button>`).join('');
  drawMock();
}
$('svc').onclick = e => { const b = e.target.closest('button'); if (!b) return; pick([...$('svc').children].indexOf(b)); if (innerWidth <= 900) $('show').scrollIntoView({ block: 'nearest' }); };
$('svc').onkeydown = e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); pick((svc + d + 3) % 3); $('svc').children[svc].focus(); };
$('fmt').onclick = e => { const b = e.target.closest('button'); if (!b) return; fmt = [...$('fmt').children].indexOf(b); [...$('fmt').children].forEach((x, i) => x.setAttribute('aria-pressed', i === fmt)); drawMock(); };
$('biz').oninput = e => { biz = e.target.value.trim(); drawMock(); };
pick(0);

/* ---------- Simulador ---------- */
const DIALS = [
  { k: 'budget', i: 'wallet', t: 'Investimento por mês', min: 50000, max: 2000000, step: 25000, v: 350000, u: ' AKZ' },
  { k: 'cpl', i: 'leads', t: 'Custo por lead', min: 500, max: 15000, step: 250, v: 2500, u: ' AKZ' },
  { k: 'rate', i: 'rate', t: 'De cada 100 leads, quantos compram', min: 1, max: 50, step: 1, v: 10, u: '' },
  { k: 'sale', i: 'sale', t: 'Valor médio de uma venda', min: 5000, max: 500000, step: 5000, v: 60000, u: ' AKZ' },
  { k: 'again', i: 'again', t: 'Compras por cliente', min: 1, max: 12, step: 1, v: 1, u: '' }
];
const TICKS = 41;
$('dials').innerHTML = DIALS.map(d => `<div class="dial"><label for="d-${d.k}">${ic(d.i)}<span>${d.t}</span><output id="o-${d.k}" for="d-${d.k}"></output></label><div class="ticks" aria-hidden="true">${'<i></i>'.repeat(TICKS)}</div><input type="range" id="d-${d.k}" min="${d.min}" max="${d.max}" step="${d.step}" value="${d.v}"></div>`).join('');
/* os traços sobem à volta do comando, como uma onda */
function wave(d, e) {
  const v = (e.value - d.min) / (d.max - d.min) * (TICKS - 1);
  [...e.previousElementSibling.children].forEach((t, i) => { t.className = i <= v ? 'on' : ''; t.style.setProperty('--h', (.2 + .72 * Math.exp(-(((i - v) / 3.4) ** 2))).toFixed(3)); });
}
const shown = {};
function roll(id, to, suffix = '') {
  const el = $(id), from = shown[id] ?? to, t0 = performance.now(); shown[id] = to; const token = el.token = {};
  const put = n => el.innerHTML = num(n) + suffix;
  if (still.matches || from === to) return put(to);
  const f = n => { if (el.token !== token) return; const k = clamp((n - t0) / 420, 0, 1); put(from + (to - from) * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
}
let sayT;
$('dials').onsubmit = e => e.preventDefault();
const CELLS = 300;
$('field').innerHTML = '<i></i>'.repeat(CELLS);
const cells = [...$('field').children];
/* os compradores aparecem espalhados entre os leads, sempre nos mesmos lugares */
const order = cells.map((_, i) => i).sort((a, b) => (a * 7919 % 307) - (b * 7919 % 307));
$('results').innerHTML = [['leads', 'Leads por mês', 'leads'], ['buyers', 'Novos clientes', 'few'], ['sales', 'Vendas geradas', 'sale'], ['back', 'Por cada 1 AKZ investido', 'back']].map(([k, t, i]) => `<div><dt>${ic(i)}${t}</dt><dd id="r-${k}"></dd></div>`).join('');
let budget = 0;
function simulate() {
  const v = {};
  for (const d of DIALS) { const e = $('d-' + d.k); v[d.k] = +e.value; $('o-' + d.k).textContent = num(e.value) + d.u; wave(d, e); e.setAttribute('aria-valuetext', num(e.value) + d.u); }
  budget = v.budget;
  const leads = Math.floor(v.budget / v.cpl), buyers = Math.floor(leads * v.rate / 100), sales = buyers * v.sale * v.again;
  roll('r-leads', leads); roll('r-buyers', buyers);
  roll('r-sales', sales, ' <small>AKZ</small>'); $('take-v').textContent = num(budget) + ' AKZ';
  $('mini').innerHTML = `<span>${ic('few')}${num(buyers)} ${buyers === 1 ? 'cliente' : 'clientes'}</span><span>${ic('sale')}${num(sales)} AKZ</span>`;
  clearTimeout(sayT); sayT = setTimeout(() => $('say').textContent = `${num(leads)} leads, ${num(buyers)} clientes, ${num(sales)} AKZ em vendas.`, 700);
  $('r-back').innerHTML = (sales / v.budget).toFixed(1).replace('.', ',') + ' <small>AKZ em vendas</small>';
  const per = Math.max(1, Math.ceil(leads / CELLS)), L = Math.round(leads / per), B = Math.round(buyers / per);
  const lit = order.filter(i => i < L);
  cells.forEach((c, i) => c.className = i < L ? 'l' : '');
  lit.slice(0, B).forEach(i => cells[i].className = 'c');
  $('legend').textContent = (per === 1 ? 'Cada ponto é um lead.' : `Cada ponto são ${per} leads.`) + ' A branco, os que compram.';
}
$('dials').oninput = simulate; simulate();

/* ---------- Benefícios ---------- */
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const BEN = [
  ['Aumenta visibilidade e notoriedade', 'A tua marca aparece onde o teu público já passa o tempo.', '#001599', '#fbfbff',
    many(45, i => `<circle class="a-dot" style="--d:${(Math.hypot(i % 9 - 4, (i / 9 | 0) - 2) * .22).toFixed(2)}s" cx="${40 + (i % 9) * 40}" cy="${60 + (i / 9 | 0) * 40}" r="14" fill="#cdd2f5"/>`)],
  ['Estratégias personalizadas por objetivo', 'Gerar leads, aumentar vendas ou crescer seguidores: a campanha parte da tua meta.', '#0068d6', '#fff',
    `<g fill="none" stroke="#fff" stroke-width="12"><circle cx="200" cy="140" r="92" opacity=".35"/><circle cx="200" cy="140" r="54" opacity=".65"/></g><circle class="a-dot" style="--d:0s" cx="200" cy="140" r="24" fill="#fff"/><g class="a-spin"><circle cx="200" cy="140" r="92" fill="none"/><circle cx="292" cy="140" r="15" fill="#001599"/></g>`],
  ['Optimização contínua de resultados', 'As campanhas são acompanhadas todos os dias e ajustadas ao que funciona.', '#cdd2f5', '#001599',
    `<path class="a-line" pathLength="1" d="M20 235C70 235 80 190 120 195S170 215 200 165 250 150 280 115 330 105 380 45" fill="none" stroke="#001599" stroke-width="14" stroke-linecap="butt"/>`],
  ['Relatórios transparentes e claros', 'Sabes onde o dinheiro foi investido e o que trouxe de volta.', '#000c5e', '#fbfbff',
    [300, 230, 150, 90].map((w, i) => `<rect class="a-bar" style="--d:${i * .15}s" x="40" y="${58 + i * 46}" width="${w}" height="30" rx="4" fill="${i === 3 ? '#0a84ff' : '#cdd2f5'}"/>`).join('')],
  ['Especialistas dedicados ao sucesso do cliente', 'Uma equipa ao teu lado, do primeiro anúncio à fidelização.', '#e1e4fa', '#001599',
    `<g class="a-spin"><circle cx="200" cy="140" r="96" fill="none" stroke="#001599" stroke-width="3" stroke-dasharray="3 11"/>${many(5, i => `<circle cx="${(200 + 96 * Math.cos(i * 1.2566)).toFixed(1)}" cy="${(140 + 96 * Math.sin(i * 1.2566)).toFixed(1)}" r="21" fill="#001599"/>`)}</g><circle cx="200" cy="140" r="38" fill="#0a84ff"/>`]
];
const BI = ['visible', 'custom', 'optim', 'clear', 'experts'];
$('fold').innerHTML = BEN.map((b, i) => `<button type="button" class="leaf" aria-expanded="${!i}" aria-label="${b[0]}. ${b[1]}" style="--c:${b[2]};--k:${b[3]}"><svg viewBox="0 0 400 280" aria-hidden="true">${b[4]}</svg>${ic(BI[i]).replace('"ic"', '"ic i"')}<span class="v" aria-hidden="true">${b[0]}</span><span class="t" aria-hidden="true">${b[0]}<small>${b[1]}</small></span></button>`).join('');
const leaves = [...$('fold').children], unfold = l => leaves.forEach(x => x.setAttribute('aria-expanded', x === l));
leaves.forEach(l => {
  l.onclick = () => unfold(l);
  l.onpointerenter = e => { if (e.pointerType === 'mouse' && innerWidth > 900) unfold(l); };
});

/* ---------- Pedido de orçamento ---------- */
const OUTRO = 'Outro (especificar)';
const Q = [
  { k: 'objetivoEmpresa', i: 'goal', oi: 'leads sales social rebuild unlock other', s: 'Objectivo', q: 'Qual é o principal objectivo da tua empresa neste momento?', o: ['Gerar leads', 'Aumentar vendas', 'Crescer seguidores/engajamento', 'Reestruturar contas de anúncios', 'Resolver bloqueios/acessos', OUTRO] },
  { k: 'investePublicidade', i: 'mkt', oi: 'always some first', s: 'Publicidade paga', q: 'A tua empresa já investe em publicidade paga?', o: ['Sim, regularmente', 'Sim, mas de forma pontual', 'Não, será a primeira vez'] },
  { k: 'orcamentoMensal', i: 'wallet', oi: 'coin coins piggy sack unsure', s: 'Orçamento mensal', q: 'Qual é o orçamento mensal disponível para campanhas pagas?', o: ['Menos de 150.000 AKZ', 'Entre 150.000 e 350.000 AKZ', 'Entre 350.000 e 800.000 AKZ', 'Acima de 800.000 AKZ', 'Ainda não definido'] },
  { k: 'plataformas', i: 'screens', oi: 'meta google linkedin help', s: 'Plataformas', q: 'Em que plataformas pretendes anunciar?', multi: 1, o: ['META (Facebook/Instagram)', 'Google Ads', 'LinkedIn Ads', 'Não tenho a certeza, preciso de orientação'] },
  { k: 'contasAnuncios', i: 'accounts', oi: 'ok problem new unsure', s: 'Contas de anúncios', q: 'A empresa já possui contas de anúncios configuradas?', o: ['Sim, todas activas', 'Sim, mas com problemas', 'Não, precisamos de criar', 'Não sei'] },
  { k: 'urgencia', i: 'urgency', oi: 'now month info', s: 'Urgência', q: 'Que nível de urgência tem este projecto?', o: ['Preciso começar imediatamente', 'Dentro de 30 dias', 'Estou apenas a recolher informações'] },
  { k: 'setorAtividade', i: 'sector', oi: '', s: 'Sector', q: 'Qual é o sector de actividade da tua empresa?', text: 'Ex.: Tecnologia, Saúde, Educação' },
  { k: 'numeroPessoas', i: 'few', oi: 'one few team many', s: 'Equipa', q: 'Quantas pessoas trabalham actualmente na empresa?', o: ['1 a 5', '6 a 20', '21 a 50', 'Mais de 50'] },
  { k: 'pontoContacto', i: 'one', oi: 'director crown mkt owner other', s: 'Ponto de contacto', q: 'Quem será o principal ponto de contacto para o projecto?', o: ['Director(a)', 'CEO', 'Responsável de Marketing', 'Empreendedor / Proprietário', OUTRO] },
  { k: 'agendarChamada', i: 'call', oi: 'yes no', s: 'Chamada', q: 'Aceitas agendar uma chamada de alinhamento antes de avançarmos?', o: ['Sim', 'Não'] },
  { k: 'contacto', i: 'contact', oi: '', s: 'Contacto', q: 'Para onde enviamos o orçamento?' }
];
const PAISES = [['+244', 'Angola'], ['+351', 'Portugal'], ['+55', 'Brasil'], ['+258', 'Moçambique'], ['+238', 'Cabo Verde'], ['+239', 'São Tomé e Príncipe'], ['+245', 'Guiné-Bissau'], ['+1', 'Estados Unidos'], ['+44', 'Reino Unido'], ['+33', 'França'], ['+34', 'Espanha'], ['+49', 'Alemanha'], ['+27', 'África do Sul']];
let A = { plataformas: [], cc: '+244' }, at = 0;
try { const d = JSON.parse(sessionStorage.getItem('reach-pedido')); if (d && d.A && Array.isArray(d.A.plataformas)) { A = d.A; at = clamp(d.at | 0, 0, 10); } } catch {}
const save = () => { try { sessionStorage.setItem('reach-pedido', JSON.stringify({ A, at })); } catch {} };
const isOutro = q => A[q.k] === OUTRO;
const val = q => q.k === 'contacto' ? A.name || '' : q.multi ? A[q.k].join(', ') : isOutro(q) ? A[q.k + 'Outro'] || '' : A[q.k] || '';
const ok = q => q.k === 'contacto' ? !!(A.name && A.email && A.phone) : !!val(q);

function ticket() {
  const n = Q.filter(ok).length;
  $('fill').style.setProperty('--done', n / Q.length * 100 + '%');
  $('pass-who').textContent = n === Q.length ? 'Pedido completo' : n ? `${n} de ${Q.length} respostas` : 'O teu pedido aparece aqui';
  $('ticket').innerHTML = Q.map((q, i) => `<li><button type="button" data-i="${i}" class="${val(q) ? 'has' : ''}" ${i === at ? 'aria-current="step"' : ''}>${ic(q.i)}<b><span class="${val(q) ? 'sr' : ''}">${q.s}${val(q) ? ': ' : ''}</span>${esc(val(q))}</b></button></li>`).join('');
}
$('ticket').onclick = e => { const b = e.target.closest('button'); if (b) go(+b.dataset.i); };
const field = (id, label, type, auto, v) => `<label class="inp" for="${id}">${label}<input id="${id}" type="${type}" autocomplete="${auto}" value="${esc(v || '')}" aria-describedby="${id}-e"><span class="err" id="${id}-e"></span></label>`;

/* A carta respondida sai do baralho; ao voltar atrás, regressa. x: onde o dedo a largou. Pelo teclado não há animação. */
let timer, keyed = false, held = 0;
addEventListener('keydown', () => keyed = true, true); addEventListener('pointerdown', () => keyed = false, true);
const tilt = x => `translateX(${x}px) rotate(${x * .02}deg)`;
function deal(dir) {
  const x = held; held = 0;
  if (still.matches || keyed || !dir) return;
  const quiz = $('quiz'), deck = $('deck'), T = { duration: 480, easing: 'cubic-bezier(.23,1,.32,1)' };
  deck.querySelector('.ghost')?.remove();
  if (dir > 0) {
    const g = quiz.cloneNode(true); g.className = 'quiz ghost'; g.removeAttribute('id'); g.style.transform = ''; g.inert = true; g.setAttribute('aria-hidden', 'true');
    g.querySelectorAll('[id]').forEach(x => x.removeAttribute('id')); g.querySelectorAll('.fx').forEach(x => x.remove()); deck.append(g);
    g.animate([{ transform: tilt(x), opacity: 1 }, { opacity: 1, offset: .3 }, { transform: tilt(x - quiz.offsetWidth * .6), opacity: 0 }], T).onfinish = () => g.remove();
    quiz.animate([{ transform: 'translateY(-15px) scale(.96)' }, { transform: 'none' }], T);
  } else quiz.animate([{ transform: tilt(-quiz.offsetWidth * .6), opacity: 0 }, { opacity: 1, offset: .3 }, { transform: 'none', opacity: 1 }], T);
}
/* No telemóvel a carta arrasta-se: para a esquerda avança, para a direita volta. Se ainda não há resposta, resiste. */
{
  const quiz = $('quiz'); let d = null, ate = 0;
  const soft = x => x * 160 * .55 / (160 + .55 * Math.abs(x)), can = x => $('qh') && (x < 0 ? at < Q.length - 1 && ok(Q[at]) : at > 0);
  quiz.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'touch' || d || still.matches || e.target.closest('input,select,textarea')) return;
    d = { id: e.pointerId, x: e.clientX, y: e.clientY, on: false, now: 0, h: [] };
  });
  quiz.addEventListener('pointermove', e => {
    if (!d || e.pointerId !== d.id) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.on) { if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy) * 1.4) return; d.on = true; d.x += Math.sign(dx) * 10; clearTimeout(timer); quiz.getAnimations().forEach(a => a.cancel()); quiz.setPointerCapture(d.id); }
    const x = e.clientX - d.x; d.now = x < 0 && can(x) ? x : soft(x);
    d.h.push([e.timeStamp, e.clientX]); if (d.h.length > 5) d.h.shift();
    quiz.style.transform = tilt(d.now);
  });
  const end = e => {
    if (!d || e.pointerId !== d.id) return; const s = d; d = null; if (!s.on) return;
    ate = performance.now(); quiz.style.transform = '';
    const [a, b] = [s.h[0], s.h.at(-1)], v = b && e.timeStamp - b[0] < 80 && b[0] > a[0] ? (b[1] - a[1]) / (b[0] - a[0]) : 0;
    const goal = e.clientX - s.x + v * 200; /* para onde o gesto ia */
    if (e.type === 'pointerup' && Math.abs(goal) > quiz.offsetWidth * .3 && can(goal)) { held = s.now; return go(at + (goal < 0 ? 1 : -1)); }
    quiz.animate([{ transform: tilt(s.now) }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.23,1,.32,1)' });
  };
  quiz.addEventListener('pointerup', end); quiz.addEventListener('pointercancel', end);
  quiz.addEventListener('click', e => { if (performance.now() - ate < 60) { e.stopPropagation(); e.preventDefault(); } }, true);
}
let opts = [];
function paintOpts() {
  opts = [...$('quiz').querySelectorAll('[data-o]')].map(b => {
    const f = halftone(b, '#001599', 11), sel = () => b.getAttribute('aria-pressed') === 'true';
    b.addEventListener('pointerenter', e => e.pointerType === 'mouse' && f.set(true, e));
    b.addEventListener('pointerleave', e => e.pointerType === 'mouse' && !sel() && f.set(false, e));
    if (sel()) f.set(true);
    return { b, f, sel };
  });
}
function step(dir, focus) {
  if (focus) deal(dir);
  const q = Q[at]; let body;
  if (q.k === 'contacto') body = field('f-name', 'Nome', 'text', 'name', A.name) + field('f-email', 'Email', 'email', 'email', A.email) +
    `<div class="tel"><label class="inp" for="f-cc">Indicativo<select id="f-cc">${PAISES.map(([c, n]) => `<option value="${c}" ${c === A.cc ? 'selected' : ''}>${c} ${n}</option>`).join('')}</select></label>${field('f-phone', 'Telefone', 'tel', 'tel-national', A.phone)}</div>`;
  else if (q.text) body = `<div class="chips" role="group" aria-label="Sugestões">${['Comércio', 'Restauração', 'Saúde', 'Educação', 'Imobiliário', 'Tecnologia', 'Beleza', 'Serviços'].map(x => `<button type="button" data-chip="${x}" aria-pressed="${A[q.k] === x}">${x}</button>`).join('')}</div><label class="inp" for="f-text">Sector<input id="f-text" type="text" placeholder="${q.text}" value="${esc(A[q.k] || '')}"></label>`;
  else body = `<div class="opts" role="group" aria-labelledby="qh">${q.o.map((o, i) => `<button type="button" data-o="${esc(o)}" aria-pressed="${q.multi ? A[q.k].includes(o) : A[q.k] === o}">${ic(q.oi.split(' ')[i])}<span>${o.replace('/', '/<wbr>')}</span>${ic('check').replace('"ic"', '"ic ok"')}</button>`).join('')}</div>` +
    (q.o.includes(OUTRO) ? `<label class="inp" for="f-outro" ${isOutro(q) ? '' : 'hidden'}>Especifica<input id="f-outro" type="text" value="${esc(A[q.k + 'Outro'] || '')}"></label>` : '');
  $('quiz').innerHTML = `<div class="prog"><span class="n">${at + 1} de ${Q.length}</span><div aria-hidden="true">${Q.map((_, i) => `<i class="${i <= at ? 'on' : ''}"></i>`).join('')}</div></div>
    <div class="step"><h3 id="qh" tabindex="-1">${q.q}</h3>${q.multi ? '<p class="sr">Podes escolher várias.</p>' : ''}${body}<span class="err" id="step-e" role="alert"></span></div>
    <div class="nav"><button class="btn dark" type="submit"><span>${at === Q.length - 1 ? 'Rever o meu pedido' : 'Continuar'}</span></button>${at ? `<button class="link" type="button" id="prev">${ic('left')}Voltar</button>` : ''}</div>`;
  paintOpts(); dress($('quiz').querySelector('.btn'));
  if ($('prev')) $('prev').onclick = () => go(at - 1);
  ticket(); save();
  if (focus) {
    $('qh').focus({ preventScroll: true });
    const top = $('quiz').getBoundingClientRect().top; if (top < 0) scrollBy({ top: top - 84 });
  }
}
function go(i) { const d = i - at; clearTimeout(timer); at = i; step(d, true); }
$('quiz').onclick = e => {
  const chip = e.target.closest('[data-chip]');
  if (chip) { A[Q[at].k] = $('f-text').value = chip.dataset.chip; $('quiz').querySelectorAll('[data-chip]').forEach(x => x.setAttribute('aria-pressed', x === chip)); ticket(); save(); clearTimeout(timer); timer = setTimeout(() => go(at + 1), 420); return; }
  const b = e.target.closest('[data-o]'); if (!b) return;
  const q = Q[at], o = b.dataset.o; clearTimeout(timer); $('step-e').textContent = '';
  if (q.multi) A[q.k] = A[q.k].includes(o) ? A[q.k].filter(x => x !== o) : [...A[q.k], o]; else A[q.k] = o;
  $('quiz').querySelectorAll('[data-o]').forEach(x => x.setAttribute('aria-pressed', q.multi ? A[q.k].includes(x.dataset.o) : A[q.k] === x.dataset.o));
  opts.forEach(x => (x.b !== b || !x.sel()) && x.f.set(x.sel()) || x.b === b && x.sel() && x.f.set(true, e));
  const extra = $('f-outro'); if (extra) extra.parentElement.hidden = o !== OUTRO;
  ticket(); save();
  if (o === OUTRO) extra.focus(); else if (!q.multi) timer = setTimeout(() => go(at + 1), 420);
};
const FIELDS = { 'f-name': 'name', 'f-email': 'email', 'f-phone': 'phone', 'f-cc': 'cc' };
$('quiz').oninput = e => {
  const q = Q[at], id = e.target.id, v = e.target.value;
  if (FIELDS[id]) A[FIELDS[id]] = v.trim(); else if (id === 'f-text') { clearTimeout(timer); A[q.k] = v.trim(); $('quiz').querySelectorAll('[data-chip]').forEach(x => x.setAttribute('aria-pressed', x.dataset.chip === v.trim())); } else if (id === 'f-outro') A[q.k + 'Outro'] = v.trim();
  ticket(); save();
};
$('quiz').onsubmit = e => {
  e.preventDefault(); clearTimeout(timer); const q = Q[at];
  if (!$('qh')) return;
  if (q.k !== 'contacto') {
    if (!ok(q)) { $('step-e').textContent = q.text || isOutro(q) ? 'Escreve a tua resposta para continuar.' : 'Escolhe uma opção para continuar.'; return; }
    return go(at + 1);
  }
  const bad = [
    ['f-name', !A.name && 'Diz-nos o teu nome.'],
    ['f-email', !/^\S+@\S+\.\S+$/.test(A.email || '') && 'Escreve um email válido, por exemplo nome@empresa.ao.'],
    ['f-phone', (A.phone || '').replace(/\D/g, '').length < 7 && 'Escreve o número completo.']
  ];
  bad.forEach(([id, m]) => { $(id).setAttribute('aria-invalid', !!m); $(id + '-e').textContent = m || ''; });
  const first = bad.find(b => b[1]); if (first) return $(first[0]).focus();
  const miss = Q.findIndex(x => !ok(x)); if (miss >= 0) { go(miss); $('step-e').textContent = 'Falta responder a esta pergunta.'; return; }
  finish();
};
const message = () => `Olá REACH, quero pedir um orçamento.\n\nNome: ${A.name}\nEmail: ${A.email}\nTelefone: ${A.cc} ${A.phone}\n` + Q.slice(0, -1).map(q => `${q.s}: ${val(q)}`).join('\n');
function payload() {
  const p = { name: A.name, email: A.email, phone: `${A.cc} ${A.phone}` };
  for (const q of Q.slice(0, -1)) { p[q.k] = isOutro(q) ? 'Outro' : A[q.k]; if (isOutro(q)) p[q.k + 'Outro'] = A[q.k + 'Outro']; }
  return p;
}
const shell = (h, inner) => { $('quiz').innerHTML = `<div class="prog"><span class="n">Pedido pronto</span></div><div class="step done"><h3 id="dh" tabindex="-1">${h}</h3>${inner}</div>`; $('quiz').querySelectorAll('.btn').forEach(dress); $('dh').focus({ preventScroll: true }); const t = $('quiz').getBoundingClientRect().top; if (t < 0) scrollBy({ top: t - 84 }); };
function manual(h, intro) {
  const m = message();
  shell(h, `<p>${intro}</p><textarea id="msg" readonly aria-label="Texto do pedido"></textarea>
    <div class="nav"><a class="btn dark" href="https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(m)}" target="_blank" rel="noopener">${ic('whatsapp')}<span>Enviar por WhatsApp</span></a>
    <a class="link" href="mailto:${CONFIG.email}?subject=${encodeURIComponent('Pedido de orçamento: ' + A.name)}&body=${encodeURIComponent(m)}">${ic('contact')}Enviar por email</a>
    <button class="link" type="button" id="copy">${ic('copy')}<span>Copiar texto</span></button></div>`);
  $('msg').value = m;
  $('copy').onclick = async () => { try { await navigator.clipboard.writeText(m); $('copy').lastElementChild.textContent = 'Copiado'; } catch { $('msg').select(); $('copy').lastElementChild.textContent = 'Texto seleccionado'; } };
}
async function finish() {
  const name = esc(A.name.split(' ')[0]);
  if (!CONFIG.endpoint) return manual(`Está pronto, ${name}. Só falta enviar.`, 'Escolhe como queres enviar. O texto já vai escrito.');
  const b = $('quiz').querySelector('.btn'); b.disabled = true; b.firstElementChild.textContent = 'A enviar';
  try {
    const r = await fetch(CONFIG.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload()), signal: AbortSignal.timeout(15000) });
    if (!r.ok) throw 0;
    try { sessionStorage.removeItem('reach-pedido'); } catch {}
    shell(`Obrigado, ${name}. Recebemos o teu pedido.`, '<p>Vamos analisar as tuas respostas e entrar em contacto.</p>');
  } catch { manual('Não conseguimos enviar o pedido.', 'As tuas respostas não se perderam. Envia-as por aqui:'); }
}
step(1, false);
const pass = document.querySelector('.ticket');
const S = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, raf: 0, t: 0 };
function spring(n) {
  const dt = Math.min(.032, (n - S.t) / 1000); S.t = n; S.raf = 0;
  for (const k of ['x', 'y']) { S['v' + k] += ((S['t' + k] - S[k]) * 170 - S['v' + k] * 26) * dt; S[k] += S['v' + k] * dt; }
  const rest = Math.abs(S.tx - S.x) + Math.abs(S.ty - S.y) + Math.abs(S.vx) + Math.abs(S.vy) < .02;
  pass.style.transform = rest && !S.tx && !S.ty ? '' : `perspective(900px) rotateX(${S.y}deg) rotateY(${S.x}deg)`;
  if (!rest) S.raf = requestAnimationFrame(spring);
}
const lean = (x, y) => { S.tx = x; S.ty = y; if (!S.raf) { S.t = performance.now(); S.raf = requestAnimationFrame(spring); } };
pass.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || still.matches) return; const r = pass.getBoundingClientRect(); lean(((e.clientX - r.left) / r.width - .5) * 12, (.5 - (e.clientY - r.top) / r.height) * 8); });
pass.addEventListener('pointerleave', () => lean(0, 0));

$('take').onclick = () => {
  const o = Q[2].o; A.orcamentoMensal = budget < 150000 ? o[0] : budget <= 350000 ? o[1] : budget <= 800000 ? o[2] : o[3];
  at = 0; step(1, false); $('orcamento').scrollIntoView();
};
onScroll();
}
