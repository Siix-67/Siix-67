const OLHO=[[1006,400],[960,490],[830,520],[680,400],[540,360],[400,400],[250,520],[400,640],[540,680],[680,640],[830,522],[960,560],[1010,760],[1014,1100]]
const FILME={dur:30,centroY:900,cenas:[
 {mundo:'escuro',ambiente:'aurora',linhas:['*Em 2027,*','fazer','+*bonito*','é fácil.']},
 {mundo:'escuro',ambiente:'faixas',troca:'puxao',y:1000,linhas:['Qualquer pessoa faz. Em','+*/segundos.*'],icones:{n:'relogio',com:'segundos'}},
 {mundo:'escuro',ambiente:'blocos',troca:{tipo:'puxao',dir:[1,0]},linhas:['E fica tudo','*igual.*'],pausa:.6},
 {mundo:'claro',ambiente:'liso',troca:'tapa',linhas:['Por isso, o','+*design*',{txt:'ficou mais importante.',tam:84}]},
 {mundo:'claro',ambiente:'liso',troca:'puxao',linhas:['Porque design é','+*_decidir._*'],pausa:.5},
 {mundo:'escuro',ambiente:'liso',troca:{tipo:'forma',palavra:'decidir.',letra:0},y:1130,traco:OLHO,html:'<div class=iris style="position:absolute;left:460px;top:440px;width:160px;height:160px;border-radius:50%;background:radial-gradient(circle at 62% 36%,#eff3ec 0 11%,transparent 12%),radial-gradient(circle,#0b2a2d 0 42%,#ff6a3d 43%)"></div><svg class=pest style="position:absolute;left:0;top:0" width=1080 height=700 fill=none stroke=#ff6a3d stroke-width=13 stroke-linecap=round><path d="M400 352L366 290M493 322L480 252M587 322L600 252M680 352L714 290"/></svg>',anima:(el,s,t,f)=>{el.firstChild.style.transform=`translateX(${70*f.sai((s-.85)/.3)}px) scale(${f.sai((s-.45)/.3)})`;el.lastChild.style.opacity=f.sai((s-.4)/.25)},linhas:['O que se vê','+*primeiro.*'],pausa:.35},
 {mundo:'escuro',ambiente:'pontos',troca:{tipo:'puxao',dir:[1,0]},y:1000,linhas:['Em quem se','+*confia.*'],icones:{n:'cadeado',com:'confia'},pausa:.35},
 {mundo:'escuro',ambiente:'particulas',troca:'puxao',linhas:['O que fica na','+*_memória._*'],pausa:.4},
 {mundo:'escuro',ambiente:'grelha',troca:'puxao',y:1000,linhas:['A ferramenta','*faz.*'],icones:{n:'engrenagem',com:'ferramenta'}},
 {mundo:'cor',ambiente:'liso',troca:'luz',linhas:['Mas quem escolhe','*és tu.*'],pausa:.7},
 {mundo:'escuro',ambiente:'raios',troca:'corte',apaga:true,linhas:['Em 2027, não ganha','*quem faz*','*mais.*']},
 {mundo:'escuro',ambiente:'raios',troca:'puxao',y:1000,linhas:['Ganha quem decide','+*melhor.*'],icones:{n:'alvo',com:'melhor'},pausa:.6},
 {mundo:'escuro',ambiente:'discos',troca:{tipo:'puxao',dir:[1,0]},linhas:['+*Guarda*','isto para o próximo projeto.'],botoes:{txt:'Guardar',depois:'Guardado',icone:'guardar',estilo:'3d',clique:1.9},dura:3}]}
