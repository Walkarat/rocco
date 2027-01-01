// Espace parents : accès protégé, réglages, progrès, enregistrement de voix.
function gate(ok){
  const a=6+rnd(4),b=4+rnd(5);let v='';clockOn=false;
  show(`${scene('nuit')}<div class="gate"><h2>Espace parents</h2><p>Combien font ${a} × ${b} ?</p><output id="gv">&nbsp;</output><div class="pad">${[1,2,3,4,5,6,7,8,9,'C',0].map(n=>`<button data-n="${n}">${n}</button>`).join('')}<button data-n="ok" aria-label="Valider">${ui('ok')}</button></div><button class="txt" id="gx">Retour</button></div>`,'gatepage');
  $$('[data-n]').forEach(x=>tap(x,()=>{const n=x.dataset.n;if(n==='C')v='';else if(n==='ok'){if(+v===a*b)return ok();v='';$('.pad').classList.add('no');setTimeout(()=>$('.pad')?.classList.remove('no'),500)}else if(v.length<3)v+=n;$('#gv').textContent=v||'\u00a0'}));
  tap($('#gx'),()=>timeUp()?bye():home());
}
const NATIVE=window.AndroidRocco;
function parents(tab='reglages'){
  clockOn=false;
  const T={reglages:'Réglages',parcours:'Parcours',progres:'Progrès',voix:'Ma voix',idees:'Sans écran'};
  show(`<div class="par"><header><h1>Espace parents</h1><button class="btn" id="px">Retour au jeu</button></header><nav>${Object.entries(T).map(([k,v])=>`<button data-t="${k}" class="${k===tab?'on':''}">${v}</button>`).join('')}</nav><main id="pm"></main></div>`,'parpage');
  $('#px').onclick=()=>timeUp()?bye():home();$$('[data-t]').forEach(b=>b.onclick=()=>parents(b.dataset.t));
  ({reglages:pSet,parcours:pPath,progres:pProg,voix:pVoix,idees:pIdeas})[tab]($('#pm'));
}
function pSet(m){
  const seg=(k,o)=>`<div class="seg" data-k="${k}">${o.map(([v,t])=>`<button data-v="${v}" class="${String(S[k])===String(v)?'on':''}">${t}</button>`).join('')}</div>`;
  m.innerHTML=`<div class="row"><label for="prenom"><b>Prénom</b><span>Il apprendra à l'écrire dans « Écrire les mots »</span></label><input id="prenom" maxlength="12" autocomplete="off" placeholder="Son prénom" value="${esc(S.prenom)}"></div>
  <div class="row"><div><b>Âge de l'enfant</b><span>« 5-6 ans » ouvre tous les jeux et démarre plus haut. Un jeu trop dur redescend tout seul</span></div><div class="seg"><button data-age="p" class="${S.age==='g'?'':'on'}">3-4 ans</button><button data-age="g" class="${S.age==='g'?'on':''}">5-6 ans</button></div></div>
  <div class="row"><div><b>Écriture</b><span>Le tracé au doigt reste en majuscules</span></div>${seg('casse',[['maj','ABC'],['min','abc'],['duo','Aa']])}</div>
  <div class="row"><div><b>Compter jusqu'à</b><span>La difficulté monte toute seule dans cette limite. À partir de 20 : dizaines et grands nombres</span></div>${seg('max',[[5,'5'],[10,'10'],[20,'20'],[40,'40'],[70,'70'],[100,'100']])}</div>
  <div class="row"><div><b>Temps de jeu par jour</b><span>Ensuite, Rocco s'endort. Le jeu en cours se termine toujours</span></div>${seg('mins',[[10,'10 min'],[15,'15 min'],[20,'20 min'],[30,'30 min'],[0,'Libre']])}</div>
  <div class="row"><div><b>La course de Rocco</b><span>Temps de conduite avant que le réservoir soit vide</span></div>${seg('rt',[[30,'30 s'],[60,'1 min'],[90,'1 min 30'],[120,'2 min'],[0,'Sans course']])}</div>
  <div class="row"><div><b>Difficulté de la course</b><span>Moyen : s'il accélère pendant un saut, la voiture bascule. Les adversaires s'ajustent un peu après chaque course</span></div>${seg('rd',[[0,'Facile'],[1,'Moyen'],[2,'Difficile']])}</div>
  <div class="row"><div><b>Exercices pour faire le plein</b><span>Une fois terminés, il repart d'où il s'était arrêté</span></div>${seg('rx',[[2,'2'],[3,'3'],[4,'4'],[5,'5']])}</div>
  <div class="row"><div><b>Aujourd'hui</b><span id="tt"></span></div><button class="btn alt" id="more">Accorder 5 minutes de plus</button></div>
  ${NATIVE?`<div class="row"><div><b>Bloquer la tablette sur le jeu</b><span>Il ne pourra pas ouvrir autre chose. Pour sortir : maintenez Retour et Aperçu, ou balayez vers le haut et maintenez</span></div><button class="btn alt" id="pin">Bloquer</button></div>`:window.IPAD?.row||''}
  <div class="row"><div><b>Effacer les progrès</b><span>Niveaux, collection et temps de jeu repartent de zéro</span></div><button class="btn alt" id="wipe">Effacer</button></div>
  <p class="note">Aucune publicité, aucun achat, aucune donnée envoyée. Voix : modèles Kokoro (Apache 2.0) et Piper, corpus SIWIS (CC BY 4.0). Contes : adaptations libres des frères Grimm (domaine public). Illustrations d'objets : Fluent Emoji de Microsoft (MIT). Polices : Fredoka et Andika (OFL).</p>`;
  $('#prenom').oninput=e=>{S.prenom=e.target.value.trim();save()};
  $$('[data-age]').forEach(b=>b.onclick=()=>{setAge(b.dataset.age);pSet(m)});
  $$('.seg[data-k] button').forEach(b=>b.onclick=()=>{const k=b.parentNode.dataset.k;S[k]=k==='casse'?b.dataset.v:+b.dataset.v;if(k==='rd')Object.assign(S.race,{form:0,pos:{},run:{}});save();$$('button',b.parentNode).forEach(x=>x.classList.toggle('on',x===b));tt()});
  const tt=()=>{const l=S.mins+(S.bonus[today()]||0);$('#tt').textContent=`${Math.floor((S.time[today()]||0)/60)} min jouées${S.mins?` sur ${l}`:''}`};tt();
  $('#more').onclick=()=>{const d=today(),used=Math.ceil((S.time[d]||0)/60);S.bonus[d]=Math.max(S.bonus[d]||0,used-S.mins,0)+5;save();tt()};
  if(NATIVE)$('#pin').onclick=()=>NATIVE.pin();
  let sure=false;$('#wipe').onclick=e=>{if(!sure){sure=true;e.target.textContent='Oui, tout effacer';return}Object.assign(S,{age:undefined,back:null,m:{},lv:{},seen:{},open:null,force:{},stick:[],time:{},bonus:{},race:{...R0,v:5,pos:{},run:{},cups:{},form:0,tips:0}});save();e.target.textContent='Effacé';sure=false;tt()};
}
function pPath(m){
  const T=[['Lettres et lecture',['alphabet','chasse','trace','tamtam','son','mots','fusion','lire']],['Nombres',['compter','plus','motif','chiffres','nourrir','flash','ordre','addition']],['Logique',['chemin']]];
  m.innerHTML=`<p>Les jeux s'ouvrent un par un, quand il est prêt. Chacun a jusqu'à 10 niveaux et monte tout seul après environ 5 réussites du premier coup ; il redescend si c'est trop dur. Vous pouvez aussi régler chaque jeu à la main.</p>
  <div class="row"><div><b>Ouverture des jeux</b><span>« Petit à petit » est conseillé pour commencer</span></div><div class="seg"><button data-pa="auto" class="${S.path!=='all'?'on':''}">Petit à petit</button><button data-pa="all" class="${S.path==='all'?'on':''}">Tout ouvrir</button></div></div>
  ${T.map(([h,l])=>`<h2 class="ph">${h}</h2>${l.map(g=>{const o=isOpen(g),n=lv(g),st=STEPS[g];return `<div class="row"><div><b>${NAMES[g]}</b><span>${o?(st.length>1?`Niveau ${n+1} sur ${st.length} : `:'')+st[n]+(n===roof(g)&&n<last(g)?' (pour aller plus loin, augmentez « Compter jusqu\'à »)':''):'S\'ouvre après : '+NEED[g].filter(([k,x])=>lv(k)<x).map(([k,x])=>`${NAMES[k]} (niveau ${x+1})`).join(' et ')}</span></div>${!o?`<button class="btn alt" data-op="${g}">Ouvrir maintenant</button>`:st.length>1?`<div class="acts"><button class="btn alt" data-lv="${g}" data-by="-1" ${n<1?'disabled':''}>Plus facile</button><button class="btn alt" data-lv="${g}" data-by="1" ${n>=roof(g)?'disabled':''}>Plus dur</button></div>`:''}</div>`}).join('')}`).join('')}
  <div class="row"><div><b>Revoir les explications</b><span>Rocco remontrera comment jouer au début de chaque jeu</span></div><button class="btn alt" id="rx">Remontrer</button></div>`;
  const again=()=>{S.open=openGames();save();const y=$('.par').scrollTop;pPath(m);$('.par').scrollTop=y};
  $$('[data-pa]').forEach(b=>b.onclick=()=>{S.path=b.dataset.pa;again()});$$('[data-op]').forEach(b=>b.onclick=()=>{S.force={...S.force,[b.dataset.op]:1};again()});
  $$('[data-lv]').forEach(b=>b.onclick=()=>{const g=b.dataset.lv,o=openGames();S.lv[g]=Math.max(0,Math.min(roof(g),lv(g)+ +b.dataset.by));S.force={...S.force};for(const x of o)if(!isOpen(x))S.force[x]=1;again()});
  $('#rx').onclick=e=>{S.seen={};save();e.target.textContent="C'est fait"};
}
function pProg(m){
  const sum=(c,ps)=>Math.max(...ps.map(p=>S.m[p+c]||0)),cell=(t,v)=>`<span class="c${v>=4?3:v>=2?2:v>0?1:0}">${t}</span>`;
  const days=range(0,6).map(i=>{const d=new Date();d.setDate(d.getDate()-6+i);const k=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;return[d.toLocaleDateString('fr-FR',{weekday:'short'}),Math.round((S.time[k]||0)/60)]}),mx=Math.max(10,...days.map(d=>d[1]));
  const box=(h,s,c)=>`<section><h2>${h}</h2><p>${s}</p><div class="cells">${c}</div></section>`;
  m.innerHTML=`<p class="key">${cell('',0)} pas encore vu ${cell('',1)} découverte ${cell('',2)} en bonne voie ${cell('',4)} acquis</p>
  ${box('Reconnaître les lettres','Il retrouve la lettre quand il entend son nom.','ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(l=>cell(l,sum(l,['l']))).join(''))}
  ${box('Entendre le premier son','Il trouve l\'image qui commence par ce son.',Object.keys(FR.sounds).map(l=>cell(l,sum(l,['s']))).join(''))}
  ${box('Lire des syllabes','Il reconnaît la syllabe entendue.',[...FR.sylls.cons.flatMap(c=>FR.sylls.vow.map(v=>c+v)),...syllPool(9).filter(y=>S.m['y'+y]>0)].map(y=>cell(y,sum(y,['y']))).join(''))}
  ${box('Lire des mots','Il associe le mot écrit à la bonne image.',[...FR.read,...FR.read2.filter(w=>S.m['r'+w]>0)].map(w=>cell(FR.words[w][1],sum(w,['r']))).join(''))}
  ${box('Compter une quantité','Il compte les objets, puis retrouve le nombre écrit.',range(1,Math.min(20,S.max)).map(n=>cell(n,sum(n,['c']))).join(''))}
  ${box('Donner la bonne quantité','Il prépare exactement le nombre demandé : la compétence la plus solide.',range(1,Math.min(10,S.max)).map(n=>cell(n,sum(n,['g']))).join(''))}
  ${S.max>=20?box('Lire les dizaines','Il compte des paquets de dix et trouve le grand nombre.',range(1,Math.floor(Math.min(99,S.max)/10)).map(n=>cell(n*10+(n<9||S.max>89?'…':''),sum(n,['z']))).join('')):''}
  <section><h2>Temps de jeu cette semaine</h2><div class="week">${days.map(([d,v])=>`<div><em>${v}</em><i style="height:${v/mx*100}px"></i>${d}</div>`).join('')}</div></section>`;
}
function pIdeas(m){
  const I=[['Mettre la table','« Il nous faut 4 fourchettes. » Donner la bonne quantité vaut mieux que réciter les nombres.'],['La chasse aux lettres','Dans la rue, cherchez la première lettre de son prénom sur les panneaux et les plaques.'],['Le robot','Dites « MO… TO » en séparant les syllabes : il devine le mot. Puis inversez les rôles.'],['Mmm comme moto','En voiture, trouvez à tour de rôle des mots qui commencent par le même son.'],['Le garage','Il range ses petites voitures sur des places numérotées de 1 à 10.'],['La route géante','Tracez une grande lettre au ruban adhésif par terre, il la suit avec une moto.'],['Le petit marchand','Posez des prix de 1 à 10 sur des jouets, il paie avec des jetons. Puis demandez : « Il te manque combien ? »'],['Le parcours fléché','Dessinez des flèches sur des papiers par terre : il fait le robot et suit le programme. Puis c\'est lui qui vous programme.'],['La liste de courses','Il écrit un ou deux mots de la liste, même avec des fautes, puis les retrouve au magasin.'],['L\'histoire du soir','Suivez du doigt sous le titre en lisant. C\'est encore ce qui prépare le mieux à la lecture.']];
  m.innerHTML=`<p>À cet âge, l'écran doit rester un petit complément, avec un adulte à côté. Ces jeux font travailler exactement les mêmes choses, en vrai.</p>${I.map(([a,b])=>`<div class="row"><div><b>${a}</b><span>${b}</span></div></div>`).join('')}`;
}
