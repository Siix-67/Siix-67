"""Gera guiao-video.html a partir do texto abaixo. Tempos: 130 palavras por minuto, mais as pausas."""
import base64, os, html
A = os.path.dirname(os.path.abspath(__file__))
# (título, o que fazer no ecrã, o que dizer, segundos de pausa)
C = [
 ('Abertura', ['Começa no topo, com a página acabada de recarregar.', 'Espera que os pontos formem o logótipo e passa o rato devagar por cima.'],
  ['Olá, eu sou [o teu nome]. Esta é a proposta que preparei para o novo site da REACH.', 'Cada ponto que veem aqui é uma pessoa à procura de alguma coisa. Juntos, formam a vossa marca. E reagem a quem visita o site.', 'É a vossa promessa em movimento: transformar procura em clientes reais.'], 4),
 ('Processo', ['Rola devagar. Para um pouco em cada etapa: Marketing, Venda transacional e Venda relacional.'],
  ['Ao descer, os mesmos pontos explicam como a REACH trabalha.', 'Primeiro, são atraídos. Depois, passam pelo funil, e só segue quem tem interesse a sério. No fim, entram num ciclo, porque um cliente fidelizado volta a comprar.', 'O visitante percebe o vosso método sem ter de ler um texto longo.'], 5),
 ('200.000 USD', ['Rola até às moedas e espera que caiam todas.', 'Clica em Resultados e depois em Crescimento.'],
  ['Aqui está a vossa maior prova: mais de duzentos mil dólares investidos em campanhas.', 'São duzentas moedas, e cada uma vale mil dólares. Assim, o número deixa de ser só um número.', 'E fica claro o que o cliente ganha: a campanha dele começa com a vossa experiência, não do zero.'], 5),
 ('Serviços', ['Clica no campo Nome do negócio e escreve [nome de um cliente da REACH].', 'Clica em Instagram. Depois em Google Ads e em YouTube.'],
  ['Esta é a minha parte favorita. O visitante escreve o nome do negócio dele, e vê logo a sua marca dentro dos anúncios.', 'No Facebook. No Instagram. Na pesquisa do Google. E no YouTube.', 'Ele deixa de imaginar o serviço e passa a ver-se nele.'], 9),
 ('Simulador', ['Arrasta o primeiro controlo, Investimento por mês, devagar.', 'Mostra os resultados a mudar e aponta para o botão Pedir orçamento.'],
  ['Antes de investir, qualquer pessoa quer fazer contas. Aqui, pode.', 'Escolhe quanto quer investir e vê uma estimativa de leads, de clientes e de vendas. O site diz claramente que é uma estimativa, não uma promessa.', 'Se gostar do que vê, pede o orçamento já com esse valor.'], 6),
 ('Benefícios', ['Rola até aos painéis e abre dois ou três.'],
  ['Os benefícios abrem um de cada vez, cada um com a sua animação. A página fica limpa, e quem quer saber mais, abre.'], 4),
 ('Pedido de orçamento', ['Responde a três perguntas, sem pressa.', 'Aponta para o cartão ao lado, onde o logótipo se vai enchendo.', 'Não chegues ao fim: o último passo abre o WhatsApp.'],
  ['No site atual, as dez perguntas aparecem todas juntas, logo no início. Aqui, aparece uma de cada vez.', 'Ao lado, o pedido vai-se escrevendo sozinho, e o logótipo enche-se a cada resposta.', 'No fim, a REACH recebe um pedido completo, com objetivo, orçamento e prazo.'], 8),
 ('Comparação', ['Muda para o separador comparacao.html.', 'Arrasta a linha para um lado e para o outro. Clica em Pedido e arrasta outra vez.'],
  ['Para verem a diferença, pus os dois sites lado a lado. À esquerda, o atual. À direita, a proposta.', 'Mantive o logótipo, o azul, a mensagem e as perguntas. O que muda é a forma como o visitante vive tudo isto. E mesmo com as animações, a página é mais leve.'], 7),
 ('Fecho', ['Volta ao site, no topo, e deixa os pontos formarem o logótipo.'],
  ['Este site mostra o que a REACH faz, em vez de só o dizer.', 'Preparei também uma apresentação institucional, com a mesma linguagem, para usarem nas reuniões com os vossos clientes.', 'Se fizer sentido para vocês, o próximo passo é marcarmos uma conversa para acertar os detalhes. Obrigado por verem.'], 3),
]
f = lambda s: f'{int(s // 60)}:{int(s % 60):02d}'
t, out, words = 0, [], 0
for i, (h, do, say, pausa) in enumerate(C):
    n = sum(len(x.split()) for x in say); words += n; d = round(n / 130 * 60 + pausa); 
    mark = lambda x: html.escape(x).replace('[', '<mark>').replace(']', '</mark>')
    out.append(f'<section><h2>{h}<time>{f(t)} a {f(t + d)}</time></h2><ul>{"".join(f"<li>{mark(x)}</li>" for x in do)}</ul>{"".join(f"<p>{mark(x)}</p>" for x in say)}</section>'); t += d
font = base64.b64encode(open(A + '/../fonts/hanken.woff2', 'rb').read()).decode()
page = '''<!DOCTYPE html><html lang="pt-AO"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Guião do vídeo</title><style>
@font-face{font-family:Hanken;src:url(data:font/woff2;base64,@F@) format("woff2");font-weight:100 900}
*{box-sizing:border-box;margin:0}body{font:400 18px/1.5 Hanken,Arial,sans-serif;color:#001599;background:#fbfbff;padding:32px 20px 45vh;-webkit-font-smoothing:antialiased}
main{max-width:720px;margin:auto}h1{font-size:clamp(38px,8vw,64px);font-weight:540;letter-spacing:-.045em;line-height:1}.in{margin-top:14px}
h2{display:flex;justify-content:space-between;align-items:baseline;gap:16px;font-size:28px;font-weight:560;letter-spacing:-.03em;line-height:1.1}time{font-size:16px;font-weight:600;letter-spacing:0;white-space:nowrap}
section{padding-top:44px}ul{list-style:none;padding:14px 18px;margin:16px 0 22px;background:#e9ebfb;border-radius:12px;font-size:17px;line-height:1.4}li+li{margin-top:8px}
section p{font-size:var(--s,28px);line-height:1.38;font-weight:500;letter-spacing:-.012em;margin-bottom:.7em;color:#000c5e}mark{background:#cdd2f5;color:inherit;border-radius:5px;padding:0 .2em}
.pre{margin-top:34px;padding-top:0}.pre ul{background:none;padding:0;font-size:18px}.pre li{padding:10px 0;border-top:1px solid #cdd2f5;margin:0}
.bar{position:fixed;inset:auto 0 0;display:flex;justify-content:center;flex-wrap:wrap;gap:8px;padding:12px;background:#001599}button{font:600 17px Hanken,Arial,sans-serif;min-height:48px;padding:0 16px;border:0;border-radius:9px;background:#1a30b4;color:#fff;cursor:pointer}button:active{transform:scale(.97)}#go{background:#fbfbff;color:#001599;min-width:112px}:focus-visible{outline:3px solid #0a84ff;outline-offset:2px}
@media print{.bar{display:none}body{padding:0;font-size:12pt}section{break-inside:avoid;padding-top:22px}section p{font-size:14pt}ul{background:#eee}}
</style></head><body><main><h1>Guião do vídeo</h1><p class="in">Cerca de @M@ minutos, em nove partes. O quadro lilás diz o que fazer no ecrã. O texto grande é o que lês em voz alta.</p>
<section class="pre"><h2>Antes de gravar</h2><ul><li>Abre este guião no telemóvel, ao lado do computador, para não aparecer na gravação.</li><li>No computador, abre o site e a comparação em dois separadores, em ecrã inteiro (F11 no Windows, Control + Command + F no Mac).</li><li>Desliga as notificações e ensaia uma vez com o rato.</li><li>Troca os campos <mark>assinalados</mark> pelo teu nome e pelo nome de um cliente da REACH.</li><li>Grava por partes, se for mais fácil. Se te enganares, faz uma pausa de dois segundos e repete a frase.</li></ul></section>
@C@</main><div class="bar"><button id="go">Rolar</button><button id="lento">Mais lento</button><button id="rapido">Mais rápido</button><button id="menor" aria-label="Letra mais pequena">A−</button><button id="maior" aria-label="Letra maior">A+</button></div>
<script>
const $=i=>document.getElementById(i),R=document.documentElement;let on=false,v=1,s=28,pos=0,last=0,lock=null;
const P=[...document.querySelectorAll('section:not(.pre)')];
const base=()=>(P.at(-1).getBoundingClientRect().bottom-P[0].getBoundingClientRect().top)/@S@;
function step(n){if(!on)return;const dt=Math.min(.1,(n-last)/1000);last=n;if(Math.abs(scrollY-pos)>3)pos=scrollY;pos+=base()*v*dt;scrollTo(0,pos);if(scrollY+innerHeight>=R.scrollHeight-1)return set(false);requestAnimationFrame(step)}
async function set(x){on=x;$('go').textContent=x?'Parar':'Rolar';if(x){const a=P[0].getBoundingClientRect().top;if(a>innerHeight*.5)scrollBy(0,a-80);pos=scrollY;last=performance.now();requestAnimationFrame(step);try{lock=await navigator.wakeLock.request('screen')}catch(e){}}else if(lock){lock.release();lock=null}}
$('go').onclick=()=>set(!on);$('lento').onclick=()=>v=Math.max(.4,v-.1);$('rapido').onclick=()=>v=Math.min(2.5,v+.1);
const sz=d=>{s=Math.min(44,Math.max(20,s+d));R.style.setProperty('--s',s+'px')};$('menor').onclick=()=>sz(-3);$('maior').onclick=()=>sz(3);
</script></body></html>'''
page = page.replace('@F@', font).replace('@M@', str(round(t / 60))).replace('@S@', str(t)).replace('@C@', ''.join(out))
open(A + '/../guiao-video.html', 'w').write(page); print(words, 'palavras', f(t))
