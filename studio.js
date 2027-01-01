// Studio : les parents enregistrent tout le jeu avec leur voix, phrase par phrase.
const NUMS='zéro un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize dix-sept dix-huit dix-neuf vingt'.split(' ');
const nom=n=>{ // 0 à 100
  if(n<=20)return NUMS[n];const D=['','','vingt','trente','quarante','cinquante','soixante','soixante','quatre-vingt','quatre-vingt'],d=Math.floor(n/10),u=n%10,b=d===7||d===9?10+u:u;
  if(n===100)return'cent';if(n===80)return'quatre-vingts';if(!b)return D[d];return D[d]+((u===1&&d<8)?' et ':'-')+NUMS[b]};
const cap=t=>t[0].toUpperCase()+t.slice(1);
function packs(){ // [clé, grand texte à dire, aide]
  const me=S.prenom||'son prénom',D=FR.say,s=(k,h='')=>[k,D[k]||k,h],
  open='Début de phrase : ne baissez pas la voix à la fin',
  SH={A:'« a »',B:'« b », très court, sans dire « bé »',D:'« d », très court',F:'« fffff », long',K:'« k », très court',L:'« lllll », long',M:'« mmmmm », long, bouche fermée',N:'« nnnnn », long',P:'« p », très court',R:'« rrrrr », long',S:'« sssss », long',T:'« t », très court',V:'« vvvvv », long',Z:'« zzzzz », long'};
  return[
  {id:'coeur',t:"Bonjour et bravos",d:'Son prénom, l\'accueil, les félicitations',l:[['nom',cap(me),'Juste le prénom, avec le sourire'],s('hello','Ou votre propre accueil'),s('welcome'),...range(1,8).map(i=>s('p'+i,`Vous pouvez dire « ${D['p'+i].replace(/[ !]+$/,'')} ${me} ! »`)),s('r1','Ton encourageant'),s('r2','Ton encourageant'),s('r3','Ton encourageant'),s('gift'),s('album'),s('histoires'),s('again'),s('bye','Ton doux, pour finir la séance')]},
  {id:'explique',t:'Les explications de Rocco',d:'Ce que Rocco dit quand il montre comment jouer',l:[s('regarde'),s('atoi'),s('recompte'),s('ouvert'),...Object.keys(G).filter(g=>!G[g].free&&g!=='chemin').map(g=>['dm_'+g,D['dm_'+g],'Explication du jeu « '+NAMES[g]+' »']),s('yena',open),s('rouges',open),s('jaunes',open),s('tout')]},
  {id:'course',t:'La course de Rocco',d:'Nouveau : les voitures, les pistes et l\'essence',l:['course','gaz','go','vide','plein','oups','leve','saut','salto','arrivee','place2','place3','place4','surprise','ferme',...Object.keys(CARS).map(k=>'v_'+k),...Object.keys(TRACKS).map(k=>'t_'+k)].map(k=>s(k))},
  {id:'chemin',t:'Sauve les amis',d:'Nouveau : sauver les amis',l:['chemin','dm_chemin','ch_sauve','ch_amis','ch_pris','ch_pose','ch_rep','ch_mur','ch_loin','ex_tramp','ex_cle','ex_portail','ex_foe','ex_prog','dir_d','dir_g','dir_h','dir_b'].map(k=>s(k))},
  {id:'grands',t:'Les exercices des 5-6 ans',d:'Nouveau : rimes, phrases, dizaines, soustractions',l:[...['ex_rime','ex_duo','ex_ch','ex_trop','ex_phrase','ex_dix','ex_manque','ex_comp','ex_cadre','ex_moins','ex_signe','ex_trou','ex_suite','petite','phrase','paquets','complete','grand','petit','envers','deux','croiss','reste','trou','suite'].map(k=>s(k)),s('minus',open),s('rime',open),s('deja',open),s('ajoute',open),s('part',open),s('manque',open),['est_sur','est sur','Milieu de phrase : « un chat est sur un bus »'],['est_sous','est sous','Milieu de phrase'],['b_moins','moins','Milieu de phrase : « cinq moins deux »']]},
  {id:'consignes',t:'Les consignes des jeux',d:'Ce qu\'il faut faire dans chaque jeu',l:[...['m_savane','m_circuit','m_volcan','m_espace','alphabet','tamtam','trace','fusion'].map(k=>s(k)),s('son',open),s('trouve',open),s('mots',open),s('lire'),s('prenom'),s('compter'),s('combien'),s('nourrir',open),s('pomme','Suite de « Il veut manger… une »'),s('pommes','Suite de « Il veut manger… trois »'),s('fini'),s('trop'),s('pasassez'),s('miam'),s('plus'),s('moins'),s('flash'),s('ordre'),s('decolle'),s('addition'),s('font',open),s('motif'),
    ['b_q','Où est la lettre',open],['b_x',"Ça, c'est la lettre",open],['b_c','La lettre',open],['comme','comme','Milieu de phrase : « La lettre M, comme une moto »'],['b_dans','comme dans','Milieu de phrase : « La lettre X, comme dans un taxi »'],['b_qd','Où est le nombre',open],['b_plus','plus','Milieu de phrase : « deux plus trois »'],['b_comb','ça fait combien ?','']]},
  {id:'lettres',t:'Les lettres',d:'Le nom des 26 lettres',l:Object.entries(FR.names).map(([l,n])=>['n_'+l,l,`Dites « ${n} »`])},
  {id:'nombres',t:'Les nombres',d:'De zéro à vingt',l:NUMS.map((n,i)=>['d_'+i,String(i),`Dites « ${n} »`])},
  {id:'nombres2',t:'Les grands nombres',d:'De 21 à 100, pour les plus grands',l:range(21,100).map(n=>['d_'+n,String(n),`Dites « ${nom(n)} »`])},
  {id:'mots',t:'Les mots',d:'Animaux, véhicules, dinosaures, espace',l:Object.entries(FR.words).map(([w,[,,t]])=>['w_'+w,cap(t),'',w])},
  {id:'sons',t:'Les sons des lettres',d:'Le son, pas le nom : « mmm », pas « emme »',l:[...Object.keys(FR.sounds).map(l=>['s_'+l,l,SH[l]]),...FR.sylls.vow2.map(v=>['s_'+v,v,`Dites « ${v.toLowerCase()} »`]),['s_CH','CH','« chhhh », long']]},
  {id:'syllabes',t:'Les syllabes',d:'MA, MO, MI, MU…',l:FR.sylls.cons.flatMap(c=>FR.sylls.vow.map(v=>['sy_'+c+v,c+v,`Dites « ${(c+v).toLowerCase()} »`]))},
  {id:'syllabes2',t:'Les syllabes avec deux lettres',d:'MOU, LON, CHA… pour les plus grands',l:syllPool(9).map(y=>['sy_'+y,y,`Dites « ${y.toLowerCase()} »`])},
  ...Object.entries(FR.stories).map(([id,x])=>({id:'h_'+id,t:'Histoire : '+x.t,d:'Conte des frères Grimm, une image à la fois',l:[[`h_${id}_t`,x.t,'Le titre',x.c],...x.p.map((p,i)=>[`h_${id}_${i}`,p[2],'Prenez votre temps, faites les voix !',p])]})),
  {id:'tambour',t:'Les mots en morceaux',d:'Pour le jeu du tambour',l:Object.entries(FR.claps).flatMap(([w,ss])=>ss.map((x,i)=>[`k_${w}_${i}`,x,ss.length>1?`Seulement ce morceau de ${ss.join(' · ')}`:'Le mot entier',w]))}];
}
let MIC=null;
function closeMic(){MIC?.s.getTracks().forEach(t=>t.stop());MIC=null}
async function openMic(){
  if(MIC&&MIC.s.active)return MIC;
  const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:true,autoGainControl:true}});
  const an=AC.createAnalyser();an.fftSize=1024;AC.createMediaStreamSource(s).connect(an);return MIC={s,an};
}
const NOMIC=window.IPAD?.nomic||(NATIVE?"Rocco n'a pas accès au micro. Dans les réglages de la tablette : Applications, Rocco, Autorisations, Microphone.":"Le micro est bloqué ici. L'application Claude ne le laisse pas passer : installez Rocco.apk sur la tablette, ou ouvrez cette page dans Chrome sur un ordinateur.");
/** Enregistre une phrase ; s'arrête seul après le silence. */
function record(meter,tale){ // un conte laisse plus de temps pour respirer
  const{s,an}=MIC,r=new MediaRecorder(s),ch=[],d=new Float32Array(an.fftSize),t0=performance.now();let pk=0,quiet=0,last=t0,stop;
  const p=new Promise(done=>{
    const iv=setInterval(()=>{an.getFloatTimeDomainData(d);let q=0;for(const v of d)q+=v*v;const l=Math.sqrt(q/d.length),n=performance.now(),dt=n-last;last=n;meter(Math.min(1,l*7));
      if(l>.018)pk=Math.max(pk,l);quiet=pk&&l<Math.max(.008,pk*.14)?quiet+dt:0;
      if(quiet>(tale?2500:1000)||(!pk&&n-t0>7000)||n-t0>(tale?60000:15000)||!s.active)stop()},50);
    stop=()=>{clearInterval(iv);if(r.state==='recording')r.stop()};
    r.ondataavailable=e=>ch.push(e.data);r.onstop=async()=>{clearInterval(iv);meter(0);done(pk?await new Blob(ch).arrayBuffer():null)};r.start();
  });
  return{p,stop:()=>{pk=pk||.02;stop()}};
}
function pVoix(m){
  closeMic();const P=packs(),all=P.flatMap(p=>p.l),n=all.filter(x=>custom.has(x[0])).length;
  const next=P.find(p=>p.l.some(x=>!custom.has(x[0])));
  m.innerHTML=`<p>Enregistrez tout le jeu avec votre voix. Lisez la phrase affichée : l'enregistrement s'arrête tout seul, puis vous passez à la suivante. Vous pouvez faire une partie à la fois. Tant qu'une phrase n'est pas enregistrée, Rocco garde sa voix.</p>
  <div class="tot"><b>${n} sur ${all.length}</b><div class="bar"><i style="width:${n/all.length*100}%"></i></div></div><p id="vs" role="status"></p>
  ${P.map(p=>{const c=p.l.filter(x=>custom.has(x[0])).length;return `<div class="row"><div><b>${p.t}</b><span>${p.d}</span></div><div class="bar sm"><i style="width:${c/p.l.length*100}%"></i></div><button class="btn ${p===next?'':'alt'}" data-p="${p.id}">${c===p.l.length?'Revoir':c?`Continuer (${c}/${p.l.length})`:`Enregistrer (${p.l.length})`}</button></div>`}).join('')}
  <div class="row"><div><b>Sauvegarde</b><span>Garde toutes vos voix dans un fichier, pour les remettre après un problème ou sur une autre tablette</span></div><div class="acts"><button class="btn alt" id="bk" ${n?'':'disabled'} ${NATIVE?.save||window.IPAD?'':'hidden'}>Sauvegarder</button><button class="btn alt" id="rs">Restaurer</button><input type="file" id="rf" accept=".json,application/json" hidden></div></div>
  <div class="row"><div><b>Revenir à la voix de Rocco</b><span>Efface tous vos enregistrements</span></div><button class="btn alt" id="dv" ${n?'':'disabled'}>Effacer</button></div>`;
  const st=t=>{const e=$('#vs');if(e)e.textContent=t};
  $$('[data-p]').forEach(b=>b.onclick=()=>studio(b.dataset.p));
  const pack=async()=>JSON.stringify({rocco:1,prenom:S.prenom,voix:await voix.all()}),name=`rocco-voix-${today()}.json`;
  if(NATIVE?.save)$('#bk').onclick=async()=>{const t=await pack();NATIVE.begin();for(let i=0;i<t.length;i+=400000)NATIVE.chunk(t.slice(i,i+400000));NATIVE.save(name)};
  else if(window.IPAD)IPAD.backup($('#bk'),pack,name,st);
  else window.claude?.use?.('downloads').then(d=>{const b=$('#bk');if(!d||!b)return;b.hidden=false;b.onclick=async()=>{try{await d.save({filename:name,data:await pack()});st('Fichier sauvegardé.')}catch{st("Le fichier n'a pas été sauvegardé.")}}});
  const back=async t=>{let k=0;try{const o=JSON.parse(t);k=await voix.restore(o);if(k&&!S.prenom&&typeof o.prenom==='string'){S.prenom=o.prenom.slice(0,12);save()}}catch{}if($('#rf')){if(k)pVoix(m);st(k?`${k} voix restaurées.`:"Ce fichier n'est pas une sauvegarde de Rocco.")}};
  window.roccoFile=async()=>back(await(await fetch('__import')).text());window.roccoSaved=ok=>st(ok?'Fichier sauvegardé.':"Le fichier n'a pas été sauvegardé.");
  $('#rs').onclick=()=>NATIVE?.open?NATIVE.open():$('#rf').click();$('#rf').onchange=async e=>{const f=e.target.files[0];if(f)back(await f.text())};
  let sure=false;$('#dv').onclick=async e=>{if(!sure){sure=true;e.target.textContent='Oui, tout effacer';return}for(const k of[...custom.keys()])await voix.del(k);pVoix(m);$('#vs').textContent='Vos enregistrements sont effacés.'};
}
function studio(id){
  const p=packs().find(x=>x.id===id),L=p.l;let i=Math.max(0,L.findIndex(x=>!custom.has(x[0]))),R=null,busy=false;clockOn=false;
  show(`<div class="stu"><header><button class="btn alt" id="sx">Terminer</button><h1>${p.t}</h1><span id="sc"></span></header>
  <div class="say"><div id="si"></div><p id="st"></p><p id="sh"></p></div><p id="ss" role="status"></p>
  <div class="ctl"><button class="btn alt" id="sp0">Précédent</button><button class="btn alt" id="se">Écouter</button><button id="sr" aria-label="Enregistrer"><i></i><span>Enregistrer</span></button><button class="btn" id="sn">Suivant</button></div>
  <div class="strip">${L.map((_,j)=>`<button data-j="${j}" aria-label="Phrase ${j+1}"></button>`).join('')}</div></div>`,'stupage');
  const e0=epoch,ok=()=>e0===epoch,st=t=>{if(ok())$('#ss').textContent=t};
  const draw=()=>{if(!ok())return;const[k,t,h,w]=L[i];$('#st').textContent=nb(t);$('#st').className=t.length>60?'tale':t.length>34?'long':t.length>14?'mid':'';$('#sh').textContent=h;$('#si').innerHTML=Array.isArray(w)?`<div class="mini">${tableau(w)}</div>`:w?wd(w):'';$('#sc').textContent=`${i+1} / ${L.length}`;$('#sp0').disabled=!i;$('#se').disabled=!custom.has(k)&&!AUDIO[k];$('#se').textContent=custom.has(k)?'Écouter':'Voix de Rocco';
    $('#sr span').textContent=R?'Parlez…':custom.has(k)?'Refaire':'Enregistrer';$('#sr').classList.toggle('live',!!R);$('#sn').textContent=i===L.length-1?'Terminer':'Suivant';
    $$('.strip button').forEach((b,j)=>{b.className=(custom.has(L[j][0])?'done ':'')+(j===i?'cur':'')})};
  const rec=async()=>{
    if(R)return R.stop();if(busy)return;busy=true;hush();unlock();
    try{await openMic()}catch{busy=false;return st(NOMIC)}
    if(!ok())return closeMic();
    const k=L[i][0];st('');let ab=null;
    try{R=record(v=>{if(ok())$('#sr i').style.transform=`scale(${1+v*.5})`},/^(h_|dm_)/.test(k));draw();ab=await R.p}catch{st("L'enregistrement a échoué. Réessayez.")}
    R=null;if(!ok()){busy=false;return}
    if(ab?.byteLength){const kept=await voix.put(k,ab);if(!await buf(k)){await voix.del(k);st("Cet enregistrement est illisible. Réessayez.")}else{st(kept?'Enregistré. Si ça vous plaît, touchez Suivant.':"Attention : cette tablette n'a pas pu garder l'enregistrement.");busy=false;draw();return say(k)}}
    else st("Je n'ai rien entendu. Rapprochez-vous du micro et réessayez.");
    busy=false;draw();
  };
  const go=(j,auto)=>{if(R||busy)return;hush();if(j>=L.length)return parents('voix');i=j;st('');draw();if(auto&&MIC&&!custom.has(L[i][0]))setTimeout(()=>{if(ok()&&i===j)rec()},350)};
  $('#sr').onclick=rec;$('#sn').onclick=()=>go(i+1,true);$('#sp0').onclick=()=>go(i-1);$('#se').onclick=()=>{if(!R&&!busy)say(L[i][0])};$('#sx').onclick=()=>{R?.stop();closeMic();parents('voix')};
  $$('.strip button').forEach(b=>b.onclick=()=>go(+b.dataset.j));draw();
  navigator.storage?.persist?.().catch(()=>{});
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)closeMic()});
