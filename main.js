// Navigation : accueil, mondes, parties, cadeaux, au revoir.
const WORLDS={savane:['Lettres','lion','A'],circuit:['Mots','course','MO'],volcan:['Compter','trex','3'],espace:['Nombres','fusee','1 2 3']};
const NAMES={alphabet:'Alphabet',chasse:'Trouver la lettre',son:'Premier son',tamtam:'Syllabes au tambour',trace:'Tracer les lettres',fusion:'Coller deux lettres',mots:'Écrire les mots',lire:'Lire un mot',compter:'Compter',nourrir:'Nourrir Rocco',plus:'Plus ou moins',flash:"D'un coup d'œil",ordre:'Ranger les nombres',addition:'Ajouter',chiffres:'Tracer les chiffres',motif:'La suite',chemin:'Le chemin de Rocco'};
let greeted=false;
function start(){
  show(`${scene('circuit')}<button class="splash" id="sp" aria-label="Commencer"><h1>Rocco l'explorateur</h1>${RIDER}<span class="play">${ui('next')}</span></button>`,'splashpage');
  $('#sp').addEventListener('click',()=>{unlock();sfx.vroom();timeUp()?bye():NEW?(NEW=false,askAge(home)):home()});
}
function home(){
  if(timeUp())return bye();clockOn=true;
  show(`<div class="quad">${Object.entries(WORLDS).map(([w,[t,a,s]])=>`<button class="q" data-w="${w}">${scene(w)}<span class="who">${wd(a)}<b>${s}</b></span><em>${t}</em></button>`).join('')}</div>
  <button class="adv" aria-label="L'aventure de Rocco">${RIDER}<span class="play">${ui('next')}</span></button>
  ${S.rt?`<button class="rb racer" id="rc" aria-label="La course de Rocco">${carImg(S.race.car)}</button>`:''}<button class="rb books" id="bo" aria-label="Les histoires">${ic('open-book')}</button><button class="rb prg ${S.seen.chemin?'':'neuf'}" id="ch" aria-label="Le chemin de Rocco">${G.chemin.ico()}</button><button class="rb tl" id="al" aria-label="Collection">${ic('wrapped-gift')}</button><button class="rb tr lock" id="pk" aria-label="Espace parents">${ui('lock')}</button>`,'homepage');
  $$('[data-w]').forEach(b=>tap(b,()=>world(b.dataset.w)));tap($('.adv'),adventure);tap($('#al'),()=>album());tap($('#bo'),library);tap($('#ch'),()=>play('chemin'));tap($('#rc'),()=>garage());tap($('#pk'),()=>gate(()=>parents()));
  say(greeted?'welcome':['hello',100,'nom']);greeted=true;
}
function world(w){
  if(timeUp())return bye();clockOn=true;
  show(`${scene(w)}<button class="rb tl" id="hm" aria-label="Accueil">${ui('home')}</button><div class="menu">${Object.keys(G).filter(k=>G[k].w===w).map((k,i)=>`<button data-g="${k}" style="--d:${i}" class="${isOpen(k)?'':'shut'}" ${isOpen(k)?'':'aria-label="Pas encore ouvert"'}><span>${G[k].ico()}${isOpen(k)?'':`<i class="pad2">${ui('lock')}</i>`}</span><em>${NAMES[k]}</em></button>`).join('')}</div>`,'w-'+w);
  tap($('#hm'),home);$$('[data-g]').forEach(b=>tap(b,()=>{if(isOpen(b.dataset.g))return play(b.dataset.g);sfx.no();b.classList.add('no');setTimeout(()=>b.classList.remove('no'),500)}));say('m_'+w);
}
function shell(g,rounds,done=0,back=()=>world(G[g].w)){
  const w=G[g].w;
  show(`${scene(w)}<button class="rb tl" id="hm" aria-label="Accueil">${ui('home')}</button>${rounds?`<div class="way" style="--n:${rounds}"><i></i>${range(1,rounds).map(()=>'<s></s>').join('')}<div class="wm">${RIDER}</div></div>`:''}<div id="stage" class="g-${g}"></div><button class="host" aria-label="Répéter la consigne">${ROCCO}<span>${ui('ear')}</span></button>`,'game w-'+w);
  tap($('#hm'),back);ctx={repeat:null,g};tap($('.host'),()=>ctx.repeat?.());if(rounds)way(done,rounds);
}
const way=(i,n)=>{const m=$('.wm');if(m){m.style.left=`${i/n*100}%`;$$('.way s').forEach((s,j)=>s.classList.toggle('on',j<i));$('.way>i').style.width=`${i/n*100}%`}};
async function rounds(g,n,from,total,again,off=0){
  if(!S.seen[g]){await demo(g,again);ctx={repeat:null,g};stage().innerHTML='';await say('atoi',200)}
  for(let r=0;r<n;r++){
    ctx={repeat:null,g};const[k,first]=await G[g].round(r+off);learned(k,first);level(g,first);save();
    way(from+r+1,total);if(from+r+1<total)tone(80,0,.5,'sawtooth',.04,190);await wait(650);
  }
}
async function play(g){
  if(G[g].free){shell(g,0);G[g].free();return}
  shell(g,5);app.insertAdjacentHTML('beforeend',`<button class="rb tr show" id="dm" aria-label="Revoir l'explication">${HAND}</button>`);tap($('#dm'),()=>{S.seen[g]=0;play(g)});await rounds(g,5,0,5,()=>play(g));gift(G[g].w,()=>play(g));
}
function adventure(){ // parcours guidé : un jeu ouvert de chaque monde, 2 manches chacun
  const plan=shuffle(Object.keys(WORLDS)).map(w=>{const l=Object.keys(G).filter(k=>G[k].w===w&&!G[k].free&&isOpen(k));return pick(l.length>1?l.filter(k=>k!==S.last):l)});S.last=plan[3];trip(plan,0);
}
async function trip(plan,i){
  if(i>3)return gift(G[plan[rnd(4)]].w,adventure);
  shell(plan[i],8,i*2);sfx.vroom();await rounds(plan[i],2,i*2,8,()=>trip(plan,i));trip(plan,i+1);
}
async function gift(w,again){
  const left=l=>FR.stickers[l].filter(s=>!S.stick.includes(s)),from=left(w).length?left(w):Object.keys(FR.stickers).flatMap(left),got=from.length?pick(from):pick(FR.stickers[w]);
  if(!S.stick.includes(got))S.stick.push(got);save();
  show(`${scene(w)}<div class="gift"><button class="egg" aria-label="Ouvrir l'œuf"><svg viewBox="0 0 200 240"><path class="e2" d="M20 140c0 60 34 90 80 90s80-30 80-90l-26 16-26-20-28 20-28-20-26 20z" fill="#ffc21a"/><path class="e1" d="M20 142C20 74 56 12 100 12s80 62 80 130l-26 16-26-20-28 20-28-20-26 20z" fill="#ffd95a"/><circle class="e1" cx="74" cy="80" r="14" fill="#e8372c"/><circle class="e1" cx="126" cy="66" r="10" fill="#1e9be8"/><circle class="e1" cx="130" cy="112" r="13" fill="#46b86a"/><circle class="e2" cx="80" cy="190" r="13" fill="#1e9be8"/><circle class="e2" cx="130" cy="184" r="10" fill="#e8372c"/></svg></button></div>`,'game w-'+w);
  sfx.win();say('gift');let n=0;const egg=$('.egg');
  await live(new Promise(r=>tap(egg,()=>{if(n>2)return;n++;sfx.pop();egg.animate([{transform:'rotate(-9deg)'},{transform:'rotate(9deg)'},{transform:'none'}],260);if(n===3)r()})));
  egg.disabled=true;egg.classList.add('open');confetti(40);sfx.win();$('.gift').insertAdjacentHTML('beforeend',`<div class="prize">${wd(got)}</div>`);await wait(500);await say('w_'+got,200);const fresh=newlyOpen();if(fresh.length){$('.prize').className='prize news';$('.prize').innerHTML=fresh.slice(0,2).map(g=>`<span>${G[g].ico()}</span>`).join('');sfx.win();await say('ouvert',400)}
  if(timeUp()){await wait(900);return bye()}
  $('.gift').insertAdjacentHTML('beforeend',`<div class="next"><button class="rb xl go" id="ag" aria-label="Rejouer">${ui('again')}</button><button class="rb xl" id="hm" aria-label="Accueil">${ui('home')}</button></div>`);
  tap($('#ag'),again);tap($('#hm'),home);say('again');
}
function album(){
  if(timeUp())return bye();
  show(`${scene('savane')}<button class="rb tl" id="hm" aria-label="Accueil">${ui('home')}</button><div class="album">${Object.values(FR.stickers).flat().map(s=>{const h=S.stick.includes(s);return `<button data-s="${s}" class="${h?'':'lockd'}" ${h?'':'disabled aria-label="À découvrir"'}>${wd(s)}</button>`}).join('')}</div>`,'albumpage');
  tap($('#hm'),home);$$('[data-s]').forEach(b=>tap(b,()=>{sfx.pop();b.firstChild.animate([{transform:'none'},{transform:'scale(1.35) rotate(-8deg)'},{transform:'rotate(6deg)'},{transform:'none'}],600);say('w_'+b.dataset.s)}));say('album');
}
/* ---- histoires : calmes, sans zones à toucher, pour ne pas couper le récit ---- */
const nb=t=>t.replace(/ ([»!?:;])/g,'\u00a0$1').replace(/« /g,'«\u00a0');
function library(){
  if(timeUp())return bye();clockOn=true;
  show(`${scene('nuit')}<button class="rb tl" id="hm" aria-label="Accueil">${ui('home')}</button><div class="shelf">${Object.entries(FR.stories).map(([k,s])=>`<button data-h="${k}"><span class="cover">${tableau(s.c)}</span><em>${s.t}</em></button>`).join('')}</div>`,'librarypage');
  tap($('#hm'),home);$$('[data-h]').forEach(b=>tap(b,()=>tale(b.dataset.h,-1)));say('histoires');
}
async function tale(id,i){
  const s=FR.stories[id],n=s.p.length,end=i>=n;
  if(end&&timeUp())return bye();
  const pg=i<0||end?s.c:s.p[i];
  show(`<div class="page">${tableau(pg)}</div><button class="rb tl" id="hm" aria-label="Fermer le livre">${ui('home')}</button><button class="rb tr" id="re" aria-label="Relire">${ui(end?'again':'ear')}</button>
  <div class="txt2 ${i<0||end?'ttl':''}">${i>=0?`<button class="rb" id="pv" aria-label="Page précédente">${ui('back')}</button>`:'<span></span>'}<p>${i<0?s.t:end?'Fin':nb(s.p[i][2])}</p>${end?'<span></span>':`<button class="rb go" id="nx" aria-label="Page suivante">${ui('next')}</button>`}</div>`,'talepage');
  tap($('#hm'),library);tap($('#pv'),()=>tale(id,i-1));tap($('#nx'),()=>tale(id,i+1));
  const k=end?'p7':i<0?`h_${id}_t`:`h_${id}_${i}`;
  tap($('#re'),()=>end?tale(id,-1):say(k));await wait(350);await say(k);$('#nx')?.classList.add('ready');
}
function bye(){
  clockOn=false;save();
  show(`${scene('nuit')}<div class="sleep">${ROCCO}<b>z</b><b>z</b><b>z</b></div><button class="rb tr lock" id="pk" aria-label="Espace parents">${ui('lock')}</button>`,'byepage');
  tap($('#pk'),()=>gate(()=>parents()));say('bye');
}
window.roccoBack=()=>{const b=$('#hm')||$('#gx')||$('#sx');if(b?.id==='sx')b.click();else if(b)b.dispatchEvent(new PointerEvent('pointerdown'));else $('#px')?.click()}; // bouton Retour d'Android
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('gesturestart',e=>e.preventDefault());
newlyOpen();voix.load().finally(start);
