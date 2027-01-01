// Niveaux 7 à 10 (grande section, début de CP). Chaque jeu garde ses six premiers niveaux dans games.js.
const coinUrl=()=>urls.coin??=URL.createObjectURL(new Blob([COIN],{type:'image/svg+xml'}));
// Nombre le plus grand utilisé à partir d'un niveau : « Compter jusqu'à » (espace parents) arrête la montée avant.
const LIM={compter:{6:20,7:40,8:70,9:100},plus:{7:20,8:70,9:70},ordre:{8:70,9:100},addition:{9:20},motif:{8:20}};
const last=g=>STEPS[g].length-1;
const roof=g=>{let n=last(g);while(n>0&&(LIM[g]?.[n]||0)>S.max)n--;return n};
const fresh=k=>S.seen['x_'+k]?[]:(S.seen['x_'+k]=1,save(),[k,250]); // explication dite une seule fois
const few=(a,n,not=[])=>shuffle(a.filter(x=>!not.includes(x))).slice(0,n);
const digits=(opts,cls='')=>optn(opts,n=>`<b class="big">${n}</b>`,'nums '+cls);

/* ---- syllabes avec OU, ON, OI, AN, IN et CH ---- */
const cut=y=>y.startsWith('CH')?['CH',y.slice(2)]:[y[0],y.slice(1)];
const voc=v=>v.length>1?'s_'+v:'n_'+v,con=c=>'s_'+c;
function syllPool(L){const{cons,vow2}=FR.sylls,V=vow2.slice(0,[1,3,5,5][L-6]),C=[...cons.slice(0,[6,8,11,11][L-6]),...(L>8?['CH']:[])];return[...C.flatMap(c=>V.map(v=>c+v)),...(L>8?['A','O','I'].map(v=>'CH'+v):[])]}

const BIG={
async chasse(L){ // la même lettre, en minuscule
  const near={b:'dpq',d:'bqp',p:'qbd',q:'pdg',n:'uhm',m:'nuw',u:'nvy',v:'uyw',h:'nbk',i:'jl',j:'igl',l:'it',t:'fl',f:'tl',g:'qyj',a:'oeq',e:'aco',o:'aec',c:'eo',r:'nv',s:'zc',z:'s',y:'vgj',w:'vm',k:'hx',x:'kv'};
  const all=letters(),l=choice(all,x=>'i'+x),k=L>6?5:4,lk=L>6?near[l.toLowerCase()].toUpperCase().split(''):[],opts=shuffle([l,...lk,...few('ABDEFGHILMNPQRT'.split(''),5,[l,...lk])].slice(0,k)),an=shuffle(herd.savane);
  put(`<div class="col"><div class="board">${l}</div>${optn(opts,(o,i)=>`${wd(an[i%6])}<b class="sign">${o.toLowerCase()}</b>`,'carry mini')}</div>`);
  const f=await choose({box:stage(),opts,good:l,prompt:()=>[...fresh('petite'),'minus','n_'+l],wrong:o=>['x_'+o]});await say(praise(),150,'n_'+l);return['i'+l,f];
},
async son(L){ // les rimes
  const R=FR.rhymes,k=pick(Object.keys(R)),[t,w]=few(R[k],2),opts=shuffle([w,...few(Object.keys(R),L>6?3:2,[k]).map(x=>pick(R[x]))]);
  put(`<div class="col"><div class="hero">${wd(t)}</div>${optn(opts,o=>wd(o),'pics')}</div>`);const bs=$$('[data-i]');bs.forEach(b=>b.disabled=true);ctx.repeat=null;
  await say(fresh('ex_rime'),'w_'+t,300,opts.flatMap((o,i)=>[()=>{bs.forEach(b=>b.classList.remove('hop'));bs[i].classList.add('hop')},'w_'+o,120]));bs.forEach(b=>{b.classList.remove('hop');b.disabled=false});
  const f=await choose({box:stage(),opts,good:w,prompt:()=>['rime','w_'+t],wrong:o=>['w_'+o]});await say('w_'+t,120,'w_'+w,200,praise());return['j'+k,f];
},
async fusion(L){
  const all=syllPool(L),y=choice(all,x=>'y'+x),[c,v]=cut(y),n=v.length>1;
  put(`<div class="fuse"><div class="car" id="ca">${RIDER}<b class="l${c.length}">${dispw(c)}</b></div><div class="car" id="cb"><b class="l${v.length}">${dispw(v)}</b></div></div>`);
  const a=$('#ca'),b=$('#cb');ctx.repeat=()=>say(con(c),250,voc(v),200,'fusion');say(n?fresh('ex_duo'):[],c==='CH'?fresh('ex_ch'):[],con(c),250,voc(v),200,'fusion');ctx.hint=()=>$('.stuck')?null:b;
  await live(new Promise(done=>{let x0=null,dx=0,over=false;const a0=a.getBoundingClientRect().left,max=()=>Math.max(10,b.getBoundingClientRect().left-a0-a.offsetWidth);
    const end=()=>{over=true;a.style.transform=`translateX(${max()}px)`;$('.fuse').classList.add('stuck');sfx.vroom();done()};
    a.addEventListener('pointerdown',e=>{if(over)return;x0=e.clientX-dx;try{a.setPointerCapture(e.pointerId)}catch{}tone(70,0,.4,'sawtooth',.05,140)});
    a.addEventListener('pointermove',e=>{if(x0===null||over)return;dx=Math.max(0,Math.min(max(),e.clientX-x0));a.style.transform=`translateX(${dx}px)`;if(dx>=max()*.9)end()});
    a.addEventListener('pointerup',()=>{x0=null});tap(b,()=>!over&&end())}));
  await say(con(c),60,voc(v),250,'sy_'+y);await wait(350);
  const same=all.filter(o=>o!==y&&(cut(o)[0]===c||cut(o)[1]===v)),opts=shuffle([y,...few(same,L>7?3:2)]);
  put(optn(opts,o=>`<b class="big">${dispw(o)}</b>`,'plates wide'));
  const f=await choose({box:stage(),opts,good:y,prompt:()=>['trouve',150,'sy_'+y],wrong:o=>['sy_'+o]});await say(praise(),150,'sy_'+y);return['y'+y,f];
},
async mots(L){ // mots longs, puis sans modèle avec des lettres en trop
  const w=choice(FR.spell[3],x=>'m'+x),txt=[...word(w)[1]],extra=L>6?few('AEIOULRSTNMP'.split(''),2,txt.map(plain)):[],tiles=shuffle([...txt,...extra]),blind=L>6;
  put(`<div class="col"><div class="hero">${wd(w)}</div><div class="slots" style="--n:${txt.length}">${txt.map(c=>`<span class="${blind?'blind':''}">${esc(dispw(c))}</span>`).join('')}</div><div class="tiles" style="--n:${tiles.length}">${tiles.map(t=>`<button>${esc(dispw(t))}</button>`).join('')}</div></div>`);
  const sl=$$('.slots span'),bs=$$('.tiles button');let n=0,miss=0,bad=0;const need=()=>bs.find((b,j)=>!b.disabled&&tiles[j]===txt[n]);ctx.repeat=()=>say('mots',100,'w_'+w);say(blind?fresh('ex_trop'):[],'mots',100,'w_'+w);sl[0].classList.add('cur');ctx.hint=()=>n>=txt.length?null:need();
  await live(new Promise(done=>bs.forEach((b,i)=>tap(b,()=>{
    if(b.disabled||n>=txt.length)return;
    if(tiles[i]!==txt[n]){miss++;sfx.no();b.classList.add('no');setTimeout(()=>b.classList.remove('no'),500);if(++bad>1){sl[n].classList.remove('blind');need().classList.add('hint')}return}
    bad=0;bs.forEach(x=>x.classList.remove('hint'));b.disabled=true;b.classList.add('used');sl[n].classList.remove('cur');sl[n].classList.add('on');sfx.pop();const k=plain(txt[n]);if(/^[A-Z]$/.test(k))say('n_'+k);n++;sl[n]?.classList.add('cur');if(n===txt.length)done()}))));
  await wait(700);sfx.ok();$('.slots').classList.add('yes');await say('w_'+w,200,praise());return['m'+w,miss<3];
},
async lire(L){
  if(L===6){const w=choice(FR.read2,x=>'r'+x),near=FR.read2.filter(x=>x!==w&&word(x)[1][0]===word(w)[1][0]),opts=shuffle([w,...[...shuffle(near),...few(FR.read2,3,[w,...near])].slice(0,3)]);
    put(`<div class="col"><div class="board long">${dispw(word(w)[1])}</div>${optn(opts,o=>wd(o),'pics')}</div>`);let help=false;
    const f=await choose({box:stage(),opts,good:w,prompt:()=>help?['w_'+w]:['lire'],wrong:o=>{help=true;return['w_'+o]}});await say('w_'+w,200,praise());return['r'+w,f]}
  // petites phrases : qui est sur quoi, ou sous quoi
  const{who,on}=FR.scenes,a=pick(who),b=pick(on),p=L>7&&rnd(2)?'sous':'sur',id=s=>s.join(),txt=([x,q,y])=>`${word(x)[2]} est ${q} ${word(y)[2]}`,good=[a,p,b],a2=few(who,1,[a])[0],b2=few(on,1,[b])[0],q2=p==='sur'?'sous':'sur';
  const opts=shuffle([good,...(L===7?[[a2,p,b]]:L===8?[[a2,p,b],[a,q2,b]]:shuffle([[a2,p,b],[a,q2,b],[a,p,b2]]))]),aud=([x,q,y])=>['w_'+x,'est_'+q,'w_'+y];let help=false;
  const low=txt(good),t=S.casse==='maj'?low.toUpperCase():S.casse==='duo'?low[0].toUpperCase()+low.slice(1)+'.':low;
  put(`<div class="col"><div class="board phrase">${t}</div>${optn(opts,([x,q,y])=>`<span class="sc ${q}">${wd(x,'top')}${wd(y,'bot')}</span>`,'scenes')}</div>`);
  const f=await choose({box:stage(),opts,good,prompt:()=>help?aud(good):[...fresh('ex_phrase'),'phrase'],wrong:o=>{help=true;return aud(o)}});await say(aud(good),200,praise());return['k'+id([p,L]),f];
},
async compter(L){ // paquets de dix et unités
  const hi=[19,39,69,99][L-6],lo=[11,11,20,30][L-6],n=lo+rnd(hi-lo+1),d=Math.floor(n/10),u=n%10;
  put(`<div class="col"><div class="tens">${range(1,d).map(()=>`<button class="dz" aria-label="Paquet de dix">${'<i></i>'.repeat(10)}</button>`).join('')}<div class="us">${range(1,u).map(()=>'<button class="un" aria-label="Un œuf"><i></i></button>').join('')}</div></div><div class="answers"></div></div>`);
  const el=$$('.dz,.un'),val=i=>i<d?(i+1)*10:d*10+i-d+1;let c=0,first=L===6||ctx.demo;ctx.hint=()=>first&&c<el.length?el[c]:null;
  const light=()=>el.forEach((e,i)=>e.classList.toggle('lit',i<c)),all=()=>['recompte',...el.flatMap((e,i)=>[()=>{c=i+1;light()},'d_'+val(i),60])];
  const tell=()=>say(fresh('ex_dix'),'paquets');
  await live(new Promise(done=>{el.forEach((e,i)=>tap(e,()=>{if(first){if(i!==c){sfx.no();el[c]?.classList.add('hint');setTimeout(()=>el[c]?.classList.remove('hint'),900);return}c++}else c=i+1;light();sfx.pop();const p=say('d_'+val(i));if(first&&c===el.length)p.then(()=>{if(first){first=false;done()}})}));
    if(first){ctx.repeat=tell;tell()}else if(!S.seen.x_ex_dix)tell().then(done);else done()}));
  const sw=u*10+d,opts=shuffle([n,...[...new Set([sw,n+10,n-10,n+1,n-1])].filter(x=>x!==n&&x>9&&x<100).slice(0,3)]);
  const a=$('.answers');a.innerHTML=digits(opts);
  const f=await choose({box:a,opts,good:n,prompt:()=>['combien'],wrong:all});await say('yena','d_'+n,150,praise());return['z'+d,f];
},
async nourrir(L){ // compléter : il y en a déjà, il en manque
  const n=L===6?3+rnd(3):6+rnd(5),k=1+rnd(n-1),need=n-k;let c=k,miss=0;
  put(`<div class="feed"><div class="tree">${range(1,Math.min(12,need+2)).map(()=>`<button aria-label="Pomme">${ic('red-apple')}</button>`).join('')}</div><div class="eater">${ROCCO}<div class="wish"><b>${n}</b></div></div><div class="plate">${`<span class="fix">${ic('red-apple')}</span>`.repeat(k)}</div><button class="rb go" aria-label="C'est fini">${ui('ok')}</button></div>`);
  const plate=$('.plate'),ask=x=>say(x||[],'nourrir','d_'+n,'pommes',150,'deja','d_'+k,200,'complete');ctx.repeat=()=>ask();ask(fresh('ex_manque'));ctx.hint=()=>plate.dataset.done?null:c<n?$('.tree button:not(.used)'):$('.go');
  $$('.tree button').forEach(b=>tap(b,()=>{if(b.disabled||plate.dataset.done)return;b.disabled=true;b.classList.add('used');c++;sfx.pop();say('d_'+c);
    const p=document.createElement('button');p.innerHTML=ic('red-apple');p.setAttribute('aria-label','Enlever');plate.append(p);tap(p,()=>{if(plate.dataset.done)return;p.remove();b.disabled=false;b.classList.remove('used');c--;sfx.pop();say('d_'+c)})}));
  await live(new Promise(done=>tap($('.go'),()=>{if(plate.dataset.done)return;if(c===n){plate.dataset.done=1;done()}else{miss++;sfx.no();say(c>n?'trop':'pasassez',150,'nourrir','d_'+n,'pommes')}})));
  await say('deja','d_'+k,200,'ajoute','d_'+need,200,'font','d_'+n);for(const p of $$('.plate>*')){sfx.munch();p.classList.add('eaten');await wait(150)}
  sfx.ok();await say('miam',100,praise());return['u'+n,!miss];
},
async plus(L){ // comparer des nombres écrits
  const top=[9,20,69,99][L-6],low=L>7?10:1,less=rnd(2)===1;let ns;
  if(L===9){const a=1+rnd(8),b=a+1+rnd(9-a);ns=[a*10+b,b*10+a,...few([a*10+a,b*10+b],1)]}else{const s=new Set();while(s.size<(L>7?3:2))s.add(low+rnd(top-low+1));ns=[...s]}
  const good=(less?Math.min:Math.max)(...ns),opts=shuffle(ns);put(digits(opts,'xl2'));
  const f=await choose({box:stage(),opts,good,prompt:()=>[...fresh('ex_comp'),less?'petit':'grand'],wrong:o=>['d_'+o]});await say('d_'+good,150,praise());return['v'+L,f];
},
async flash(L){ // cadre de dix : cinq en haut, cinq en bas
  const n=choice(L===6?[5,6,7,8]:[6,7,8,9,10],x=>'f'+x);
  put(`<div class="col"><div class="nest box10"><div class="eggs">${range(1,10).map(i=>`<u>${i<=n?ic('egg'):''}</u>`).join('')}</div><div class="leaf">${ROCCO}</div></div><div class="answers"></div></div>`);
  const nest=$('.nest');ctx.repeat=null;nest.classList.add('hide');await say(fresh('ex_cadre'),'flash');nest.classList.remove('hide');await wait(L===6?3200:2200);nest.classList.add('hide');await wait(500);
  const opts=numOpts(n,4,10),a=$('.answers');a.innerHTML=digits(opts);
  const f=await choose({box:a,opts,good:n,prompt:()=>['combien'],wrong:recount});nest.classList.remove('hide');await say('yena','d_'+n,150,praise());return['f'+n,f];
},
async ordre(L){
  let ns,k0;
  if(L===6){const a=5+rnd(Math.max(1,Math.min(S.max,20)-4));ns=range(a-4,a).reverse();k0='envers'}
  else if(L===7){const a=1+rnd(2);ns=range(0,4).map(i=>a+i*2);k0='deux'}
  else if(L===8){ns=few(range(10,69),5).sort((a,b)=>a-b);k0='croiss'}
  else{const a=10*(1+rnd(5));ns=range(0,5).map(i=>a+i*10).filter(x=>x<=100);k0='croiss'}
  const mix=shuffle(ns);
  put(`<div class="launch"><div class="ship">${ic('rocket')}<i class="fire"></i></div><div class="steps">${ns.map(()=>'<span></span>').join('')}</div><div class="planets">${mix.map((n,i)=>`<button style="--c:${['#ff8a4c','#4fd0d6','#ffd34d','#ff7d8c','#8ee07a'][i%5]};--d:${i}">${n}</button>`).join('')}</div></div>`);
  const st=$$('.steps span'),bs=$$('.planets button');let k=0,miss=0,bad=0;if(L===7){st[0].textContent=ns[0];st[0].classList.add('on');const b=bs[mix.indexOf(ns[0])];b.disabled=true;b.classList.add('used');k=1}
  st[k].classList.add('cur');ctx.repeat=()=>say(k0);say(k0);ctx.hint=()=>k<ns.length?bs[mix.indexOf(ns[k])]:null;
  await live(new Promise(done=>bs.forEach((b,i)=>tap(b,()=>{if(b.disabled)return;if(mix[i]!==ns[k]){miss++;sfx.no();b.classList.add('no');setTimeout(()=>b.classList.remove('no'),500);if(++bad>1)bs[mix.indexOf(ns[k])].classList.add('hint');say('d_'+mix[i],250,k0);return}
    bad=0;b.classList.remove('hint');b.disabled=true;b.classList.add('used');st[k].textContent=ns[k];st[k].classList.remove('cur');st[k].classList.add('on');sfx.pop();const p=say('d_'+ns[k]);k++;st[k]?.classList.add('cur');if(k===ns.length)p.then(()=>done())}))));
  sfx.boom();$('.ship').classList.add('fly');await say('decolle');await wait(1100);await say(praise());return['o'+k0,miss<2];
},
async addition(L){
  const wg=(n,c='')=>`<i class="wag ${c}"><u></u><u></u></i>`.repeat(n);let a,b,n,good,sign,train='',ask;
  if(L<8){a=3+rnd(L===6?4:8);b=1+rnd(Math.min(a-1,L===6?3:6));good=n=a-b;sign='−';train=wg(a);ask=L===6?['reste']:['d_'+a,'b_moins','d_'+b,'b_comb']}
  else if(L===8){n=rnd(3)?10:5+rnd(5);a=1+rnd(n-1);b=good=n-a;sign='+';train=wg(a)+wg(b,'vide');ask=['manque','d_'+n]}
  else if(rnd(2)){a=5+rnd(6);b=2+rnd(Math.min(9,20-a)-1);good=a+b;sign='+';ask=['d_'+a,'b_plus','d_'+b,'b_comb']}
  else{a=10+rnd(10);b=1+rnd(6);good=a-b;sign='−';ask=['d_'+a,'b_moins','d_'+b,'b_comb']}
  const txt=L===8?`<b>${a}</b><span>+</span><b class="ask">?</b><span>= ${n}</span>`:`<b>${a}</b><span>${sign}</span><b>${b}</b><span class="eq">= ?</span>`;
  put(`<div class="col">${train?`<div class="train ${L>6?'long':''}">${ic('locomotive','loco')}<div class="tg" id="g1">${train}</div></div>`:''}<div class="sum ${L>8?'seule':''}">${txt}</div><div class="answers"></div></div>`);ctx.repeat=null;sfx.vroom();
  if(L===6){await wait(900);await say(fresh('ex_moins'),'yena','d_'+a,300,'part','d_'+b);const ws=$$('.wag');sfx.vroom();ws.slice(-b).forEach(x=>x.classList.add('parti'));await wait(1100)}
  else await say(L===7?fresh('ex_signe'):L===8?fresh('ex_trou'):[]);
  const opts=numOpts(good,4,Math.max(good+2,6)),z=$('.answers');z.innerHTML=digits(opts);
  const show=()=>{const ws=$$('.wag');if(L===7)ws.slice(-b).forEach(x=>x.classList.add('parti'));const l=L===8?ws.slice(a):ws.slice(0,L<8?good:0);return l.length?['recompte',...l.flatMap((x,i)=>[()=>x.classList.add('lit'),'d_'+(i+1),60]),()=>l.forEach(x=>x.classList.remove('lit'))]:[]};
  const f=await choose({box:z,opts,good,prompt:()=>ask,wrong:show});
  if(L===8){$('.ask').textContent=good;$$('.vide').forEach(x=>x.classList.remove('vide'));await say('d_'+a,'b_plus','d_'+b,150,'font','d_'+n,200,praise())}else{$('.eq').textContent='= '+good;await say(L===6?'yena':'font','d_'+good,200,praise())}
  return['w'+L,f];
},
async motif(L){
  if(L===6){const pt=pick(['AB','AAB','ABC','ABB']),[A,B,C]=shuffle([...herd.espace,...herd.circuit]),mp={A,B,C},len=pt.length*2+1+rnd(2),seq=range(0,len-1).map(i=>mp[pt[i%pt.length]]),h=pt.length+rnd(len-pt.length-1),good=seq[h],opts=shuffle([A,B,C]);
    put(`<div class="col"><div class="belt">${seq.map((x,i)=>`<span class="${i===h?'ask':''}" style="--d:${i}">${i===h?'?':wd(x)}</span>`).join('')}</div>${optn(opts,o=>wd(o),'pics')}</div>`);
    const f=await choose({box:stage(),opts,good,prompt:()=>['trou'],wrong:o=>['w_'+o]});$('.ask').innerHTML=wd(good);await say('w_'+good,120,praise());return['btrou',f]}
  const st=L===7?pick([1,2]):pick([2,5,10]),cap=Math.max(20,S.max),from=st>2?st*(1+rnd(st===10?Math.max(1,Math.floor(cap/10)-4):Math.max(1,Math.min(10,Math.floor(cap/5))-4))):1+rnd(L===7?4:8),seq=range(0,3).map(i=>from+i*st),good=from+4*st,opts=shuffle([good,...few([good-st===seq[3]?good+1:good-1,good+st,good+1,good-1].filter((x,i,a)=>x!==good&&!seq.includes(x)&&a.indexOf(x)===i),L===7?2:3)]);
  put(`<div class="col"><div class="belt nb">${seq.map((x,i)=>`<span style="--d:${i}">${x}</span>`).join('')}<span class="ask">?</span></div>${digits(opts)}</div>`);
  const f=await choose({box:stage(),opts,good,prompt:()=>[...fresh('ex_suite'),'suite'],wrong:()=>seq.flatMap(x=>['d_'+x,80])});$('.ask').textContent=good;await say(seq.flatMap(x=>['d_'+x,60]),'d_'+good,150,praise());return['bn'+st,f];
}};
for(const g in BIG){const base=G[g].round;G[g].round=function(r){const L=lv(g);return L>5?BIG[g](L,r):base.call(this,r)}}

/* ---- choix de l'âge : les grands démarrent plus haut ; un jeu trop dur redescend tout seul ---- */
const GRAND={chasse:5,son:4,tamtam:3,trace:3,fusion:3,mots:3,lire:2,compter:5,nourrir:4,plus:5,flash:4,ordre:4,addition:3,chiffres:3,motif:4,chemin:2};
function setAge(a){
  if(a===S.age)return;
  if(a==='g'){S.back={lv:{...S.lv},path:S.path,max:S.max};for(const g in GRAND)S.lv[g]=Math.max(S.lv[g]||0,GRAND[g]);S.path='all';S.max=Math.max(S.max,100)}
  else if(S.back){S.lv=S.back.lv;S.path=S.back.path;S.max=S.back.max;S.back=null}
  S.age=a;S.open=openGames();save();
}
function askAge(ok){
  show(`${scene('circuit')}<div class="ages"><h2>Quel âge a l'enfant ?</h2><div>${[['p','3 - 4 ans'],['g','5 - 6 ans']].map(([a,t])=>`<button data-a="${a}"><span class="age${a}">${ROCCO}</span><b>${t}</b></button>`).join('')}</div><p>Parents : vous pourrez changer dans l'espace parents.</p></div>`,'agepage');
  $$('[data-a]').forEach(b=>b.onclick=()=>{sfx.pop();setAge(b.dataset.a);ok()});
}
