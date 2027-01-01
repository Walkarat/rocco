// Les jeux. Chaque jeu : icône + round(ctx) qui renvoie [clé apprise, réussi du premier coup].
let ctx={};
const stage=()=>$('#stage'),put=h=>{stage().innerHTML=h;return stage()};
const numOpts=(n,k,max)=>{const near=shuffle(range(Math.max(1,n-3),Math.min(max,n+3)).filter(x=>x!==n)).slice(0,k-1);return shuffle([n,...near])};
const dots=n=>n>10?'':`<small>${'<i></i>'.repeat(n)}</small>`;
const numeral=n=>`<b class="big">${n}</b>${dots(n)}`;
const nopt=g=>[2,2,3,3,4,4][Math.min(5,lv(g))]; // nombre de réponses proposées
const recount=()=>{const el=$$('.pile span,.eggs .ic,.wag');$('.nest')?.classList.remove('hide');return['recompte',...el.flatMap((x,i)=>[()=>x.animate([{transform:'none'},{transform:'translateY(-18%) scale(1.15)'},{transform:'none'}],480),'d_'+(i+1),80])]}; // une erreur : on recompte ensemble
const askNum=async(n,g,prompt,max=S.max)=>{const opts=numOpts(n,nopt(g),Math.max(Math.min(max,n+3),n+1)),a=$('.answers');a.innerHTML=optn(opts,numeral,'nums');a.classList.toggle('help',lv(g)<3);return choose({box:stage(),opts,good:n,prompt,wrong:recount})};
const word=w=>FR.words[w];

const STROKES={A:['M50 14L20 86','M50 14L80 86','M31 60H69'],B:['M28 14V86','M28 14H50A17 17 0 0 1 50 48H28','M28 48H54A19 19 0 0 1 54 86H28'],C:['M78 28A34 36 0 1 0 78 72'],D:['M28 14V86','M28 14H42A36 36 0 0 1 42 86H28'],E:['M30 14V86','M30 14H74','M30 50H66','M30 86H74'],F:['M30 14V86','M30 14H74','M30 50H66'],G:['M77 26A34 36 0 1 0 80 62V54H56'],H:['M26 14V86','M74 14V86','M26 50H74'],I:['M50 14V86'],J:['M62 14V64A19 19 0 0 1 24 66'],K:['M28 14V86','M74 14L28 54','M42 42L76 86'],L:['M30 14V86H74'],M:['M18 86V14','M18 14L50 58L82 14V86'],N:['M24 86V14','M24 14L76 86V14'],O:['M50 14A32 36 0 1 0 50.1 14'],P:['M30 14V86','M30 14H52A20 20 0 0 1 52 54H30'],Q:['M50 14A32 36 0 1 0 50.1 14','M58 64L82 88'],R:['M30 14V86','M30 14H52A20 20 0 0 1 52 54H30','M48 54L76 86'],S:['M74 26C66 10 28 10 28 32C28 52 76 46 76 68C76 92 32 90 24 72'],T:['M50 14V86','M20 14H80'],U:['M24 14V58A26 28 0 0 0 76 58V14'],V:['M20 14L50 86L80 14'],W:['M10 14L30 86L50 30L70 86L90 14'],X:['M22 14L78 86','M78 14L22 86'],Y:['M20 14L50 50','M80 14L50 50V86'],Z:['M22 14H78L22 86H78'],
0:['M50 14A26 36 0 1 0 50.1 14'],1:['M34 30L54 14V86'],2:['M26 32C30 6 74 8 74 34C74 54 40 66 24 86H78'],3:['M28 24C38 8 72 10 70 32C68 48 50 48 46 48C56 48 76 52 74 68C70 92 34 90 24 74'],4:['M56 14L22 62H80','M62 40V88'],5:['M70 14H34L30 46C46 36 76 42 74 64C72 90 36 90 24 76'],6:['M68 16C40 26 26 48 28 66C30 92 74 92 74 66C74 44 36 42 28 64'],7:['M24 14H76L42 86'],8:['M50 48C22 40 28 14 50 14C72 14 78 40 50 48C20 56 22 86 50 86C78 86 80 56 50 48'],9:['M72 36C70 10 28 10 28 36C28 60 68 60 72 36C74 60 64 78 46 88']};
async function traceRound(ch,name){
  const st=STROKES[ch];
  put(`<svg id="road" viewBox="0 0 100 100"><g fill="none" stroke-linecap="round" stroke-linejoin="round">${st.map(d=>`<path d="${d}" stroke="#fff" stroke-width="21"/>`).join('')}${st.map(d=>`<path d="${d}" stroke="#434b5c" stroke-width="18"/>`).join('')}${st.map(d=>`<path class="fill" d="${d}" stroke="#ffc21a" stroke-width="18"/>`).join('')}${st.map(d=>`<path d="${d}" stroke="#fff" stroke-width="1.200" stroke-dasharray="4 4"/>`).join('')}</g><g id="goal"><circle r="7" fill="#46b86a"/><circle r="3.500" fill="#fff"/></g><circle id="ghost" r="5" fill="#fff" opacity="0"/><g id="moto">${TOPMOTO}</g></svg>`);
  const svg=$('#road'),fills=$$('.fill'),moto=$('#moto'),goal=$('#goal'),ghost=$('#ghost');
  const P=fills.map(p=>{const L=p.getTotalLength(),n=Math.ceil(L/2);p.style.strokeDasharray=`${L} ${L+40}`;p.style.strokeDashoffset=L;p.style.opacity=0;return{L,p,pts:range(0,n).map(i=>p.getPointAtLength(L*i/n))}});
  let s=0,i=0,last=performance.now(),busy=false;
  const place=()=>{const q=P[s],a=q.pts[i],b=q.pts[Math.min(i+2,q.pts.length-1)],c=q.pts[Math.max(0,i-2)],an=Math.atan2(b.y-c.y,b.x-c.x)*57.3;moto.setAttribute('transform',`translate(${a.x} ${a.y}) rotate(${an})`);q.p.style.opacity=i?1:0;q.p.style.strokeDashoffset=q.L*(1-i/(q.pts.length-1))};
  const begin=()=>{i=0;const e=P[s].pts.at(-1);goal.setAttribute('transform',`translate(${e.x} ${e.y})`);place()};begin();
  ctx.repeat=()=>say(name,200,'trace');if(!ctx.demo)ctx.repeat();
  const e0=epoch,demo=()=>{if(e0!==epoch)return;requestAnimationFrame(demo);const t=performance.now()-last;if(t<3500||busy){ghost.setAttribute('opacity',0);return}const q=P[s].pts,k=(t-3500)%2600/1800,g=q[Math.min(q.length-1,Math.floor(i+(q.length-1-i)*Math.min(1,k)))];ghost.setAttribute('cx',g.x);ghost.setAttribute('cy',g.y);ghost.setAttribute('opacity',k<1.1?.85:0)};demo();
  return live(new Promise(done=>{
    let vr=0;
    const mv=e=>{
      if(busy||(e.pointerType==='mouse'&&!e.buttons))return;e.preventDefault();
      const m=svg.getScreenCTM().inverse();
      for(const c of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e]){
        const x=m.a*c.clientX+m.e,y=m.d*c.clientY+m.f,q=P[s].pts;let best=-1,bd=15;
        for(let j=i;j<Math.min(q.length,i+12);j++){const d=Math.hypot(q[j].x-x,q[j].y-y);if(d<=bd){bd=d;best=j}}
        if(best>i){i=best;last=performance.now();if(last-vr>650){vr=last;tone(80,0,.5,'sawtooth',.05,170)}place()}
        if(i>=q.length-3){i=q.length-1;place();sfx.pop();
          if(++s<P.length){begin()}else{busy=true;goal.remove();sfx.ok();svg.classList.add('yes');svg.removeEventListener('pointermove',mv);done(true);return}
          break}
      }};
    ctx.auto=async(move,halt)=>{for(let k=0;k<P.length;k++){const q=P[k].pts;s=k;begin();const m=svg.getScreenCTM(),at=p=>[p.x*m.a+m.e,p.y*m.d+m.f];await move(...at(q[0]),500);for(let j=0;j<q.length;j+=2){if(halt())return;i=j;place();await move(...at(q[j]),45)}i=q.length-1;place();sfx.pop()}busy=true;goal.remove();sfx.ok();done(true)};
    svg.addEventListener('pointerdown',e=>{try{svg.setPointerCapture(e.pointerId)}catch{}last=performance.now();mv(e)});svg.addEventListener('pointermove',mv);
  }));
}
const herd={savane:['lion','elephant','girafe','singe','zebre','vache'],circuit:['moto','voiture','camion','bus','tracteur','police'],volcan:['trex','dinosaure','tortue','grenouille','crocodile','poussin'],espace:['fusee','planete','soucoupe','etoile','satellite','astronaute']};
const pile=(w,n,cls='')=>`<div class="pile q${n>6?'L':n>3?'M':'S'} ${cls}">${range(1,n).map(i=>`<span style="--d:${i};--t:${rnd(16)-8}deg">${wd(w)}</span>`).join('')}</div>`;

const G={
/* ---------- savane : lettres et sons ---------- */
alphabet:{w:'savane',ico:()=>'<b class="gl">ABC</b>',free(){
  const L='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  put(`<div class="abc">${L.map((l,i)=>`<button style="--c:${COL[i%5]}">${disp(l)}</button>`).join('')}</div>`);
  say('alphabet');ctx.repeat=()=>say('alphabet');
  const open=i=>{const l=L[i],w=FR.letterWord[l];$('.zoom')?.remove();stage().insertAdjacentHTML('beforeend',`<div class="zoom"><button class="rb" id="pv" aria-label="Précédente">${ui('back')}</button><div class="zl"><b>${disp(l)}</b>${wd(w)}<span>${dispw(word(w)[1])}</span></div><button class="rb" id="nx" aria-label="Suivante">${ui('next')}</button></div>`);
    sfx.pop();const speak=()=>say('c_'+l,250,'EHCGIJOQUWXY'.includes(l)?[]:['s_'+l,'s_'+l]);speak();ctx.repeat=speak;
    tap($('#pv'),()=>open((i+25)%26));tap($('#nx'),()=>open((i+1)%26));tap($('.zl'),()=>{$('.zl .ic').animate([{transform:'none'},{transform:'translateY(-12%) rotate(-6deg)'},{transform:'none'}],420);speak()});
    $('.zoom').addEventListener('pointerdown',e=>{if(e.target.classList.contains('zoom')){e.currentTarget.remove();ctx.repeat=()=>say('alphabet')}})};
  $$('.abc button').forEach((b,i)=>tap(b,()=>open(i)));
}},
chasse:{w:'savane',ico:()=>`${ic('lion')}<b class="tag">A</b>`,async round(){
  const all=letters(),l=choice(all,x=>'l'+x),k=[2,2,3,3,4,5][lv('chasse')];
  const look=LOOK[l].split(''),far=shuffle(all.filter(x=>x!==l&&!look.includes(x)));
  const others=(lv('chasse')>4?[...shuffle(look),...far]:lv('chasse')>2?[look[0],...far]:[...far,...look]).slice(0,k-1),opts=shuffle([l,...others]),an=shuffle(herd.savane);
  put(optn(opts,(o,i)=>`${wd(an[i%6])}<b class="sign">${disp(o)}</b>`,'carry'));
  const f=await choose({box:stage(),opts,good:l,prompt:()=>['q_'+l],wrong:o=>['x_'+o]});await say(praise(),150,'c_'+l);return['l'+l,f];
}},
son:{w:'savane',ico:()=>`${ic('monkey')}<b class="tag">${ui('ear')}</b>`,async round(){
  const ks=Object.keys(FR.sounds),easy='MSRLVFAZN'.split(''),s=choice(lv('son')<2?easy:ks,x=>'s'+x),w=pick(FR.sounds[s]),near={B:'PD',P:'BT',D:'TB',T:'DP',F:'VS',V:'FZ',S:'ZF',Z:'SV',M:'N',N:'M',K:'T'}[s]||'';
  const o2=shuffle(ks.filter(x=>x!==s&&(lv('son')>3||!near.includes(x)))).slice(0,[1,1,2,2,2,3][lv('son')]).map(x=>pick(FR.sounds[x])),opts=shuffle([w,...o2]);
  put(optn(opts,o=>wd(o),'pics'));const bs=$$('[data-i]');bs.forEach(b=>b.disabled=true);
  ctx.repeat=null;await say(opts.flatMap((o,i)=>[()=>{bs.forEach(b=>b.classList.remove('hop'));bs[i].classList.add('hop')},'w_'+o,120]));
  bs.forEach(b=>{b.classList.remove('hop');b.disabled=false});
  const f=await choose({box:stage(),opts,good:w,prompt:()=>['son','s_'+s,150,'s_'+s],wrong:x=>['w_'+x]});await say(praise(),150,'s_'+s,150,'w_'+w);return['s'+s,f];
}},
tamtam:{w:'savane',ico:()=>ic('drum'),async round(){
  const L=lv('tamtam'),ks=Object.keys(FR.claps).filter(w=>{const n=FR.claps[w].length;return L>2||n===2||n===1&&L>0}),w=choice(ks,x=>'t'+x),sy=FR.claps[w];
  put(`<div class="col"><div class="hero">${wd(w)}</div><div class="chips"></div><button class="drum" aria-label="Tambour">${ic('drum')}</button></div>`);
  const chips=$('.chips'),drum=$('.drum');let miss=0;
  const model=async()=>{chips.innerHTML=sy.map(s=>`<span class="chip dim">${dispw(s)}</span>`).join('');await say(sy.flatMap((_,i)=>[()=>{chips.children[i]?.classList.remove('dim');sfx.drum()},`k_${w}_${i}`,260]),200,'w_'+w)};
  ctx.repeat=()=>say('tamtam',150,'w_'+w);if(ctx.demo||L<1){await say('w_'+w,150);await model();await wait(500);chips.innerHTML=''}if(!ctx.demo)ctx.repeat();let taps=0;ctx.hint=()=>drum.disabled||taps>=sy.length?null:(taps++,drum);
  await live(new Promise(done=>{let n=0,t;tap(drum,()=>{
    if(drum.disabled)return;if(!n){chips.innerHTML='';hush()}n++;sfx.drum();chips.insertAdjacentHTML('beforeend','<span class="chip">●</span>');drum.animate([{transform:'scale(.92)'},{transform:'none'}],150);
    clearTimeout(t);const e=epoch;t=setTimeout(async()=>{if(e!==epoch)return;drum.disabled=true;if(n===sy.length){sfx.ok();await wait(300);await model();done()}else{miss++;n=0;taps=0;sfx.no();await say('r2');await model();await wait(300);chips.innerHTML='';drum.disabled=false;if(e===epoch)say('tamtam',150,'w_'+w)}},ctx.demo?3200:1900)})}));
  await say(praise());return['t'+w,!miss];
}},
/* ---------- circuit : écrire et lire ---------- */
trace:{w:'circuit',ico:()=>`<svg viewBox="0 0 100 100"><path d="M74 26C66 10 28 10 28 32C28 52 76 46 76 68C76 92 32 90 24 72" fill="none" stroke="#434b5c" stroke-width="20" stroke-linecap="round"/><g transform="translate(74 27) rotate(-120) scale(1.700)">${TOPMOTO}</g></svg>`,async round(){
  const l=choice(grow(TRACE,'e',big0(4)),x=>'e'+x);await traceRound(l,'n_'+l);await say(praise(),150,'c_'+l);return['e'+l,true];
}},
fusion:{w:'circuit',ico:()=>'<b class="gl">M+A</b>',async round(){
  const{cons,vow}=FR.sylls,F=lv('fusion'),C=cons.slice(0,[1,2,4,6,9,11][F]),V=F?vow:['A','O'],all=C.flatMap(c=>V.map(v=>c+v)),y=choice(all,x=>'y'+x);
  put(`<div class="fuse"><div class="car" id="ca">${RIDER}<b>${disp(y[0])}</b></div><div class="car" id="cb"><b>${disp(y[1])}</b></div></div>`);
  const a=$('#ca'),b=$('#cb');ctx.repeat=()=>say('s_'+y[0],250,'n_'+y[1],200,'fusion');ctx.repeat();ctx.hint=()=>$('.stuck')?null:b;
  await live(new Promise(done=>{let x0=null,dx=0,over=false;const max=()=>Math.max(10,b.getBoundingClientRect().left-a0-a.offsetWidth);const a0=a.getBoundingClientRect().left;
    const end=()=>{over=true;a.style.transform=`translateX(${max()}px)`;$('.fuse').classList.add('stuck');sfx.vroom();done()};
    a.addEventListener('pointerdown',e=>{if(over)return;x0=e.clientX-dx;try{a.setPointerCapture(e.pointerId)}catch{}tone(70,0,.4,'sawtooth',.05,140)});
    a.addEventListener('pointermove',e=>{if(x0===null||over)return;dx=Math.max(0,Math.min(max(),e.clientX-x0));a.style.transform=`translateX(${dx}px)`;if(dx>=max()*.9)end()});
    a.addEventListener('pointerup',()=>{x0=null});tap(b,()=>!over&&end())}));
  await say('s_'+y[0],60,'n_'+y[1],250,'sy_'+y);await wait(350);
  const o2=shuffle([...cons.filter(c=>c!==y[0]).map(c=>c+y[1]),...vow.filter(v=>v!==y[1]).map(v=>y[0]+v)]).slice(0,[1,1,2,2,2,3][F]),opts=shuffle([y,...o2]);
  put(optn(opts,o=>`<b class="big">${dispw(o)}</b>`,'plates'));
  const f=await choose({box:stage(),opts,good:y,prompt:()=>['trouve',150,'sy_'+y],wrong:o=>['sy_'+o]});await say(praise(),150,'sy_'+y);return['y'+y,f];
}},
mots:{w:'circuit',ico:()=>'<b class="gl">MOTO</b>',async round(r){
  const me=S.prenom&&r===0&&lv('mots')>0,pool=FR.spell.slice(0,[1,1,2,2,3,3][lv('mots')]).flat(),w=me?null:choice(pool,x=>'m'+x);
  const txt=[...(me?S.prenom.toUpperCase():word(w)[1])],tiles=shuffle(txt.map((c,i)=>({c,i})));if(txt.length>1&&tiles.every((t,i)=>t.i===i))tiles.push(tiles.shift());
  put(`<div class="col">${me?`<div class="hero">${ROCCO}</div>`:`<div class="hero">${wd(w)}</div>`}<div class="slots" style="--n:${txt.length}">${txt.map(c=>`<span class="${lv('mots')>4?'blind':''}">${esc(dispw(c))}</span>`).join('')}</div><div class="tiles" style="--n:${txt.length}">${tiles.map(t=>`<button>${esc(dispw(t.c))}</button>`).join('')}</div></div>`);
  const sl=$$('.slots span'),bs=$$('.tiles button');let n=0,miss=0,bad=0;const intro=()=>say(me?['prenom','nom']:['mots',100,'w_'+w]);ctx.repeat=intro;intro();sl[0].classList.add('cur');ctx.hint=()=>n>=txt.length?null:bs.find((b,j)=>!b.disabled&&tiles[j].c===txt[n]);
  await live(new Promise(done=>bs.forEach((b,i)=>tap(b,()=>{
    if(b.disabled)return;const c=tiles[i].c;
    if(c!==txt[n]){miss++;sfx.no();b.classList.add('no');setTimeout(()=>b.classList.remove('no'),500);const k=plain(txt[n]);if(/^[A-Z]$/.test(k))say('q_'+k);if(++bad>(lv('mots')<2?0:1))bs[tiles.findIndex((t,j)=>t.c===txt[n]&&!bs[j].disabled)].classList.add('hint');return}
    bad=0;bs.forEach(x=>x.classList.remove('hint'));b.disabled=true;b.classList.add('used');sl[n].classList.remove('cur');sl[n].classList.add('on');sfx.pop();const k=plain(c);if(/^[A-Z]$/.test(k))say('n_'+k);n++;sl[n]?.classList.add('cur');if(n===txt.length)done()}))));
  await wait(700);sfx.ok();$('.slots').classList.add('yes');await say(me?'nom':'w_'+w,200,praise());return[me?null:'m'+w,miss<2];
}},
lire:{w:'circuit',ico:()=>ic('open-book'),async round(){
  const L=lv('lire'),pool=FR.read.slice(0,[5,7,10,13,17,20][L]),w=choice(pool,x=>'r'+x),same=pool.filter(x=>x!==w&&word(x)[1][0]===word(w)[1][0]);
  const o2=[...(L>4?same:[]),...shuffle(pool.filter(x=>x!==w&&!same.includes(x)))].slice(0,[1,1,2,2,3,3][L]),opts=shuffle([w,...o2]);
  put(`<div class="col"><div class="board">${dispw(word(w)[1])}</div>${optn(opts,o=>wd(o),'pics')}</div>`);
  let help=L<1;const f=await choose({box:stage(),opts,good:w,prompt:()=>help?['w_'+w]:['lire'],wrong:o=>{help=1;return['w_'+o]}});await say('w_'+w,200,praise());return['r'+w,f];
}},
/* ---------- volcan : compter ---------- */
compter:{w:'volcan',ico:()=>`${ic('t-rex')}<b class="tag">3</b>`,async round(){
  const n=choice(range([1,1,2,3,4,4][lv('compter')],Math.min(S.max,[3,3,5,6,8,20][lv('compter')])),x=>'c'+x),w=pick(herd.volcan);
  put(`<div class="col"><div class="field">${pile(w,n)}</div><div class="answers"></div></div>`);
  ctx.repeat=()=>say('compter');if(!ctx.demo)ctx.repeat();let c=0;const sp=$$('.pile span');ctx.hint=()=>c<n?sp[c]:null;
  await live(new Promise(done=>sp.forEach(s=>tap(s,()=>{if(s.dataset.n)return;c++;s.dataset.n=c;s.classList.add('cnt');sfx.pop();const p=say('d_'+c);if(c===n)p.then(()=>done())}))));
  await wait(200);if(!lv('compter')){$('.answers').innerHTML=`<div class="opts nums"><button disabled class="yes">${numeral(n)}</button></div>`;$('.answers').classList.add('help');await say('yena','d_'+n,200,praise());return['c'+n,true]}
  const f=await askNum(n,'compter',()=>['combien']);await say('yena','d_'+n,150,praise());return['c'+n,f];
}},
nourrir:{w:'volcan',ico:()=>ic('red-apple'),async round(){
  const n=choice(range([1,1,1,2,3,4][lv('nourrir')],Math.min(S.max,10,[2,3,4,5,7,10][lv('nourrir')])),x=>'g'+x);let c=0,miss=0;
  put(`<div class="feed"><div class="tree">${range(1,Math.min(12,n+2+(lv('nourrir')>1))).map(()=>`<button aria-label="Pomme">${ic('red-apple')}</button>`).join('')}</div><div class="eater">${ROCCO}<div class="wish ${lv('nourrir')<3?'help':''}"><b>${n}</b>${dots(n)}</div></div><div class="plate"></div><button class="rb go" aria-label="C'est fini">${ui('ok')}</button></div>`);
  const plate=$('.plate'),ask=()=>say('nourrir','d_'+n,n>1?'pommes':'pomme');ctx.repeat=ask;say('nourrir','d_'+n,n>1?'pommes':'pomme',150,'fini');ctx.hint=()=>plate.dataset.done?null:c<n?$('.tree button:not(.used)'):$('.go');
  $$('.tree button').forEach(b=>tap(b,()=>{if(b.disabled)return;b.disabled=true;b.classList.add('used');c++;sfx.pop();say('d_'+c);
    const p=document.createElement('button');p.innerHTML=ic('red-apple');p.setAttribute('aria-label','Enlever');plate.append(p);tap(p,()=>{if(plate.dataset.done)return;p.remove();b.disabled=false;b.classList.remove('used');c--;sfx.pop();say(c?'d_'+c:[])})}));
  await live(new Promise(done=>tap($('.go'),()=>{if(plate.dataset.done)return;if(c===n){plate.dataset.done=1;done()}else{miss++;sfx.no();$('.wish').classList.add('hop');setTimeout(()=>$('.wish')?.classList.remove('hop'),900);say(c>n?'trop':'pasassez',150,'nourrir','d_'+n)}})));
  for(const p of $$('button',plate)){sfx.munch();p.classList.add('eaten');await wait(230)}
  sfx.ok();await say('miam',100,praise());return['g'+n,!miss];
}},
plus:{w:'volcan',ico:()=>`<span class="duo">${ic('nest-with-eggs')}${ic('egg')}</span>`,async round(){
  const L=lv('plus'),gap=[4,3,2,2,1,1][L],top=[6,6,6,7,7,9][L],a=1+rnd(L?top-gap:2),b=Math.min(top,a+gap+(L>3?0:rnd(2))),less=L>2&&Math.random()<.4,good=less?a:b,opts=shuffle([a,b]),w=pick(herd.volcan);
  put(optn(opts,o=>pile(w,o),'groups'));
  const f=await choose({box:stage(),opts,good,prompt:()=>[less?'moins':'plus'],wrong:o=>L<3?[]:['d_'+o]});
  await say('d_'+good,150,praise());return['q'+b,f];
}},
flash:{w:'volcan',ico:()=>ic('nest-with-eggs'),async round(){
  const n=choice(range(1,[2,3,3,4,5,6][lv('flash')]),x=>'f'+x);
  put(`<div class="col"><div class="nest"><div class="eggs">${range(1,n).map(()=>ic('egg')).join('')}</div><div class="leaf">${ROCCO}</div></div><div class="answers"></div></div>`);
  const nest=$('.nest');ctx.repeat=null;nest.classList.add('hide');await say('flash');nest.classList.remove('hide');await wait([4200,3800,3400,3000,2600,2300][lv('flash')]);nest.classList.add('hide');await wait(500);
  const f=await askNum(n,'flash',()=>['combien'],6);nest.classList.remove('hide');await say('yena','d_'+n,150,praise());return['f'+n,f];
}},
/* ---------- espace : nombres ---------- */
ordre:{w:'espace',ico:()=>ic('rocket'),async round(){
  const L=lv('ordre'),len=Math.min([3,3,4,5,5,7][L],S.max),from=L>3?1+rnd(Math.max(1,Math.min(S.max,20)-len+1)):1,ns=range(from,from+len-1),mix=shuffle(ns);
  put(`<div class="launch"><div class="ship">${ic('rocket')}<i class="fire"></i></div><div class="steps">${ns.map(()=>'<span></span>').join('')}</div><div class="planets">${mix.map((n,i)=>`<button style="--c:${['#ff8a4c','#4fd0d6','#ffd34d','#ff7d8c','#8ee07a'][i%5]};--d:${i}">${n}</button>`).join('')}</div></div>`);
  const st=$$('.steps span'),bs=$$('.planets button');let k=0,miss=0,bad=0;st[0].classList.add('cur');ctx.repeat=()=>say('ordre',150,'qd_'+ns[k]);if(!ctx.demo)say('ordre',150,'qd_'+ns[0]);ctx.hint=()=>k<ns.length?bs[mix.indexOf(ns[k])]:null;
  await live(new Promise(done=>bs.forEach((b,i)=>tap(b,()=>{if(b.disabled)return;if(mix[i]!==ns[k]){miss++;bad++;sfx.no();b.classList.add('no');setTimeout(()=>b.classList.remove('no'),500);if(bad>(L<2?0:1))bs[mix.indexOf(ns[k])].classList.add('hint');say('qd_'+ns[k]);return}
    bad=0;b.classList.remove('hint');b.disabled=true;b.classList.add('used');st[k].textContent=ns[k];st[k].classList.remove('cur');st[k].classList.add('on');sfx.pop();const p=say('d_'+ns[k]);k++;st[k]?.classList.add('cur');if(k===ns.length)p.then(()=>done())}))));
  sfx.boom();$('.ship').classList.add('fly');await say('decolle');await wait(1100);await say(praise());return['o'+from,miss<2];
}},
addition:{w:'espace',ico:()=>'<b class="gl">2+1</b>',async round(){ // concret d'abord : on voit ajouter, on compte ; le « + » n'arrive qu'ensuite
  const L=lv('addition'),top=Math.min(S.max,[3,4,5,6,8,10][L]),b=1+rnd(Math.min([1,1,2,3,4,5][L],top-1)),a=1+rnd(Math.min(5,top-b)),n=a+b,w=k=>'<i class="wag"><u></u><u></u></i>'.repeat(k),sign=L>1;
  put(`<div class="col"><div class="train">${ic('locomotive','loco')}<div class="tg" id="g1">${w(a)}</div><div class="tg wait" id="g2">${w(b)}</div></div><div class="sum ${sign?'':'hid'}"><b>${a}</b><span>+</span><b>${b}</b><span class="eq"></span></div><div class="answers"></div></div>`);
  sfx.vroom();const g2=$('#g2'),ws=$$('.wag');ctx.repeat=null;
  if(L<4){await wait(900);await say('rouges','d_'+a,250);g2.classList.remove('wait');sfx.vroom();await wait(700);await say('jaunes','d_'+b,250);
    let c=0;ctx.hint=()=>c<n?ws[c]:null;ctx.repeat=()=>say('tout');const p=say('tout');
    await live(new Promise(done=>ws.forEach(x=>tap(x,()=>{if(x.classList.contains('lit'))return;c++;x.classList.add('lit');x.dataset.n=c;sfx.pop();const q=say('d_'+c);if(c===n)q.then(()=>done())}))));await wait(250);
  }else{g2.classList.remove('wait');await wait(900)}
  let f=true;
  if(L)f=await askNum(n,'addition',()=>L>2?[`add_${a}_${b}`]:['combien']);
  else{$('.answers').innerHTML=`<div class="opts nums"><button disabled class="yes">${numeral(n)}</button></div>`;$('.answers').classList.add('help')}
  if(sign)$('.eq').textContent='= '+n;
  await say('font','d_'+n,200,praise());return['a'+n,f];
}},
chiffres:{w:'espace',ico:()=>'<b class="gl">123</b>',async round(){
  const n=choice(grow([1,2,3,4,7,5,0,6,9,8],'h',3),x=>'h'+x);await traceRound(n,'d_'+n);await say(praise(),150,'d_'+n);return['h'+n,true];
}},
motif:{w:'espace',ico:()=>`<span class="duo">${ic('ringed-planet')}${ic('rocket')}</span>`,async round(){
  const L=lv('motif'),pt=pick([['AB'],['AB'],['AB','AAB'],['AAB','ABB'],['ABC','ABB'],['ABC','AABB']][L]),[A,B,C]=shuffle([...herd.espace,...herd.circuit]),mp={A,B,C},len=pt.length*2+rnd(pt.length),seq=range(0,len).map(i=>mp[pt[i%pt.length]]),good=seq[len],opts=shuffle(L||/C/.test(pt)?[A,B,C]:[A,B]);
  put(`<div class="col"><div class="belt">${seq.slice(0,len).map((x,i)=>`<span style="--d:${i}">${wd(x)}</span>`).join('')}<span class="ask">?</span></div>${optn(opts,o=>wd(o),'pics')}</div>`);
  const f=await choose({box:stage(),opts,good,prompt:()=>['motif'],wrong:o=>['w_'+o]});$('.ask').innerHTML=wd(good);await say('w_'+good,120,praise());return['b'+pt,f];
}}
};
