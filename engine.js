// Moteur : mémoire, sons, écrans, choix adaptatifs.
const app=document.getElementById('app'),fx=document.getElementById('fx');
const $=(s,r=app)=>r.querySelector(s),$$=(s,r=app)=>[...r.querySelectorAll(s)];
const rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)],shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const range=(a,b)=>Array.from({length:Math.max(0,b-a+1)},(_,i)=>a+i);
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};

/* ---- mémoire locale ---- */
let NEW=true;try{NEW=!localStorage.getItem('rocco')}catch{}
const S=Object.assign({prenom:'',casse:'maj',max:10,mins:15,m:{},lv:{},stick:[],time:{},bonus:{},met:0},(()=>{try{return JSON.parse(localStorage.getItem('rocco'))||{}}catch{return{}}})());
const save=()=>{try{localStorage.setItem('rocco',JSON.stringify(S))}catch{}};
const timeUp=()=>S.mins>0&&(S.time[today()]||0)>=(S.mins+(S.bonus[today()]||0))*60;
let clockOn=false;
setInterval(()=>{if(clockOn&&!document.hidden){const d=today();S.time[d]=(S.time[d]||0)+1;if(S.time[d]%10===0)save()}},1000);
addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{if(document.hidden){save();hush()}});

/* ---- écrans : tout ce qui attend un ancien écran est abandonné ---- */
let epoch=0;
const live=p=>{const e=epoch;return new Promise(r=>p.then(v=>{if(e===epoch)r(v)}))};
// minuterie doublée par l'affichage : sur un appareil surchargé, l'une peut prendre du retard sur l'autre
const sleep=ms=>new Promise(r=>{const t=performance.now()+ms;let d=false;const ok=()=>{d=true;r()};setTimeout(ok,ms);(function f(){if(!d)performance.now()>=t?ok():requestAnimationFrame(f)})()});
const wait=ms=>live(sleep(ms));
function show(html,cls=''){epoch++;hush();fx.textContent='';app.className=cls;app.innerHTML=html}
function tap(el,fn){ // réagit dès que le doigt touche : plus fiable pour les petites mains
  if(!el)return;el.addEventListener('pointerdown',e=>{if(el.disabled)return;unlock();fn(e)});
  el.addEventListener('click',e=>{if(e.detail===0&&!el.disabled)fn(e)});
}

/* ---- sons ---- */
const AC=new (window.AudioContext||window.webkitAudioContext)();
const unlock=()=>{if(AC.state!=='running')AC.resume().catch(()=>{})};
addEventListener('pointerup',unlock);addEventListener('click',unlock);
const cache=new Map(),custom=new Map(); // custom : enregistrements des parents
async function buf(k){
  if(cache.has(k))return cache.get(k);
  let raw=custom.get(k)?.slice(0);
  if(!raw){if(!AUDIO[k])return null;raw=Uint8Array.from(atob(AUDIO[k]),c=>c.charCodeAt(0)).buffer}
  const mine=custom.has(k);let b=await AC.decodeAudioData(raw).catch(()=>null);if(b&&mine)b=clean(b);cache.set(k,b);
  if(cache.size>150)cache.delete(cache.keys().next().value);
  return b;
}
function clean(b){ // voix des parents : coupe les silences et égalise le volume
  const x=b.getChannelData(0),sr=b.sampleRate,W=Math.round(sr*.02),e=[];
  for(let i=0;i+W<=x.length;i+=W){let s=0;for(let j=i;j<i+W;j++)s+=x[j]*x[j];e.push(Math.sqrt(s/W))}
  const top=[...e].sort((a,c)=>c-a)[Math.floor(e.length*.03)]||0,on=e.map(v=>v>Math.max(.004,top*.09));
  let a=on.findIndex((v,i)=>v&&on[i+1]),z=on.length-1;while(z>0&&!(on[z]&&on[z-1]))z--;
  if(a<0||z<=a)return b;
  const s0=Math.max(0,a*W-Math.round(sr*.06)),s1=Math.min(x.length,(z+1)*W+Math.round(sr*.14)),n=s1-s0;
  let q=0,c=0,pk=0;for(let i=s0;i<s1;i++){const v=Math.abs(x[i]);pk=Math.max(pk,v);if(v>top*.1){q+=v*v;c++}}
  const g=Math.min(8,.17/Math.sqrt(q/Math.max(1,c)),.97/pk),o=AC.createBuffer(1,n,sr),y=o.getChannelData(0),f=Math.round(sr*.012);
  for(let i=0;i<n;i++)y[i]=x[s0+i]*g*Math.min(1,i/f,(n-i)/f);
  return o;
}
// Phrases composées : avec quelques débuts de phrase, les parents n'ont pas à tout dire 26 fois.
function parts(k){
  const[p,a,b]=k.split('_');
  if(p==='q')return['b_q','n_'+a];if(p==='x')return['b_x','n_'+a];if(p==='qd')return['b_qd','d_'+a];
  if(p==='c')return['b_c','n_'+a,a==='X'?'b_dans':'comme','w_'+FR.letterWord[a]];
  if(p==='add')return['d_'+a,'b_plus','d_'+b,'b_comb'];
  return null;
}
const resolve=k=>{if(typeof k!=='string'||custom.has(k))return[k];const p=parts(k);return p&&(p.every(x=>custom.has(x))||!AUDIO[k])?p:[k]};
let voice=null,turn=0;
function hush(){turn++;try{voice?.stop()}catch{}voice=null;document.body.classList.remove('talk')}
function say(...ks){ // enchaîne des clips ; un nombre = une pause en ms
  hush();const me=turn;
  return live((async()=>{
    for(const k of ks.flat().flatMap(resolve)){
      if(me!==turn)return;
      if(typeof k==='number'){await sleep(k);continue}
      if(typeof k==='function'){k();continue}
      const b=k&&await buf(k);if(!b||me!==turn)continue;
      const s=voice=AC.createBufferSource();s.buffer=b;s.connect(AC.destination);
      document.body.classList.add('talk');
      await new Promise(r=>{s.onended=r;s.start();setTimeout(r,b.duration*1000+400)});
    }
    if(me===turn)document.body.classList.remove('talk');
  })());
}
function tone(f,t=0,d=.15,type='sine',v=.12,f2){
  const o=AC.createOscillator(),g=AC.createGain(),a=AC.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,a);if(f2)o.frequency.exponentialRampToValueAtTime(f2,a+d);
  g.gain.setValueAtTime(0.0001,a);g.gain.exponentialRampToValueAtTime(v,a+.015);g.gain.exponentialRampToValueAtTime(.0001,a+d);o.connect(g).connect(AC.destination);o.start(a);o.stop(a+d+.02);
}
const sfx={pop:()=>tone(420,0,.12,'sine',.16,820),no:()=>{tone(240,0,.16,'triangle',.12,190)},ok:()=>[523,659,784].forEach((f,i)=>tone(f,i*.09,.22,'triangle',.13)),
 win:()=>[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,i*.12,.3,'triangle',.14)),drum:()=>{tone(170,0,.28,'sine',.45,70);tone(900,0,.04,'square',.03)},vroom:()=>{tone(70,0,.7,'sawtooth',.09,210);tone(74,0,.7,'square',.04,216)},boom:()=>{tone(60,0,1.8,'sawtooth',.12,240);tone(110,0,1.8,'triangle',.1,900)},munch:()=>{tone(200,0,.07,'square',.06,120);tone(200,.12,.07,'square',.06,120)}};

/* ---- fête ---- */
const COL=['#e8372c','#ffc21a','#46b86a','#1e9be8','#ff8a3c','#fff'];
function confetti(n=26){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  fx.innerHTML=Array.from({length:n},(_,i)=>`<i style="left:${rnd(100)}%;background:${COL[i%6]};animation-delay:${rnd(400)}ms;--x:${rnd(40)-20}vw;--r:${rnd(900)}deg"></i>`).join('');
  setTimeout(()=>{fx.textContent=''},2600);
}
const praise=()=>'p'+(1+rnd(8));

/* ---- apprentissage adaptatif ---- */
const ORDER='AMOLIRSTPUVENDBFCJKGZHQXYW'.split('');
const TRACE='ILTHFEVXNMAKZYWOCUJDPBRSGQ'.split(''); // du trait droit aux courbes
const grow=(all,pre,start)=>all.slice(0,start+all.filter(x=>(S.m[pre+x]||0)>=2).length); // le lot s'agrandit avec les réussites
const big0=n=>S.age==='g'?Math.max(n,16):n;
const letters=()=>{const p=plain(S.prenom)[0];return grow(p?[p,...ORDER.filter(l=>l!==p)]:ORDER,'l',big0(4))}; // on commence par l'initiale de son prénom
const recent=[];
function choice(items,key){ // revoit plus souvent ce qui est fragile
  let pool=items.filter(i=>!recent.includes(key(i)));if(!pool.length)pool=items;
  const w=pool.map(i=>1+(5-(S.m[key(i)]||0))*1.4);let r=Math.random()*w.reduce((a,b)=>a+b,0),j=0;while((r-=w[j])>0&&j<pool.length-1)j++;
  recent.push(key(pool[j]));if(recent.length>4)recent.shift();return pool[j];
}
function learned(key,first){if(!key)return;const v=S.m[key]||0;S.m[key]=Math.max(0,Math.min(5,first?v+1:v-1))}
const lv=g=>ctx.demo&&ctx.g===g?0:Math.min(roof(g),Math.floor((S.lv[g]||0)+1e-9)); // la démonstration est toujours au plus facile
function level(g,first){S.lv[g]=Math.max(0,Math.min(Math.max(roof(g),Math.min(last(g),S.lv[g]||0)),(S.lv[g]||0)+(first?(g==='chemin'?.34:.2):-.3)))}
const LOOK={O:'QCG',Q:'OCG',C:'OGQ',G:'COQ',M:'NWV',N:'MHZ',W:'MVN',V:'UYW',U:'VJO',E:'FHL',F:'EPT',P:'BRF',B:'PRD',R:'PBK',D:'OBP',I:'LTJ',L:'IET',T:'IFL',J:'ULI',K:'XRH',X:'KYV',Y:'VXT',Z:'NSX',S:'ZGC',A:'VHR',H:'NMK'};
const disp=l=>S.casse==='min'?l.toLowerCase():S.casse==='duo'&&/[A-Z]/.test(l)?l+l.toLowerCase():l;
const dispw=w=>S.casse==='min'?w.toLowerCase():w;
const plain=c=>c.normalize('NFD').replace(/[^A-Za-z]/g,'').toUpperCase();

/* ---- question à choix : pas d'échec, seulement de l'aide ---- */
function choose({box,opts,good,prompt,wrong}){
  return live(new Promise(done=>{
    let miss=0,over=false,idle;const easy=lv(ctx.g)<2;
    const bs=$$('[data-i]',box),right=bs[opts.indexOf(good)];
    const nudge=()=>{clearTimeout(idle);const e=epoch;idle=setTimeout(()=>{if(e!==epoch||over||ctx.demo)return;say(prompt());right.classList.add('hint');nudge()},easy?7000:11000)};
    ctx.repeat=()=>{say(prompt());nudge()};ctx.repeat();
    ctx.hint=()=>over?null:right;
    bs.forEach((b,i)=>tap(b,async()=>{
      if(over)return;
      if(b===right){over=true;clearTimeout(idle);bs.forEach(x=>x.disabled=true);right.classList.remove('hint');right.classList.add('yes');bs.forEach(x=>x!==right&&x.classList.add('gone'));sfx.ok();ctx.repeat=null;done(miss===0);return}
      if(b.classList.contains('out'))return;
      miss++;b.classList.add('no','out');sfx.no();setTimeout(()=>b.classList.remove('no'),500);
      if(miss>1||easy)right.classList.add('hint');
      box.classList.add('help');nudge();say('r'+(1+rnd(3)),200,wrong?wrong(opts[i]):[],250,prompt());
    }));
  }));
}
const optn=(opts,f,cls='')=>`<div class="opts n${opts.length} ${cls}">${opts.map((o,i)=>`<button data-i="${i}" style="--d:${i}">${f(o,i)}</button>`).join('')}</div>`;

/* ---- enregistrements des parents (IndexedDB) ---- */
const vdb=new Promise(r=>{try{const q=indexedDB.open('rocco-voix',1);q.onupgradeneeded=()=>q.result.createObjectStore('v');q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch{r(null)}});
const voix={
  async load(){const d=await vdb;if(!d)return;await new Promise(r=>{const q=d.transaction('v').objectStore('v').openCursor();q.onsuccess=()=>{const c=q.result;if(c){custom.set(c.key,c.value);c.continue()}else r()};q.onerror=r})},
  async put(k,ab){custom.set(k,ab);cache.delete(k);const d=await vdb;if(!d)return false;return new Promise(r=>{const t=d.transaction('v','readwrite');t.objectStore('v').put(ab,k);t.oncomplete=()=>r(true);t.onerror=t.onabort=()=>r(false)})},
  async all(){return Object.fromEntries([...custom].map(([k,ab])=>{const u=new Uint8Array(ab);let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return[k,btoa(s)]}))},
  async restore(o){let n=0;for(const[k,v]of Object.entries(o?.voix||{})){if(typeof v!=='string'||!/^[A-Za-z0-9_]+$/.test(k))continue;if(await voix.put(k,Uint8Array.from(atob(v),c=>c.charCodeAt(0)).buffer))n++}return n},
  async del(k){custom.delete(k);cache.delete(k);const d=await vdb;d?.transaction('v','readwrite').objectStore('v').delete(k)}
};
