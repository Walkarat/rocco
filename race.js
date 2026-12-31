// La course de Rocco : collines, sauts, pièces, trois adversaires. Le réservoir vide se remplit en jouant aux exercices.
const R0={car:'jeep',track:'savane',fuel:1,step:0,pos:{},coins:0,pleins:0};
S.race={...R0,...S.race};if(S.race.v!==5)Object.assign(S.race,{v:5,pos:{},run:{},cups:{},form:0,tips:0}); // courses plus courtes depuis l'arrivée des adversaires
S.rt??=60;S.rx??=3;S.rd??=1; // rt : secondes de conduite par plein (0 = course désactivée) ; rx : exercices par plein
// Difficulté. aide : 1 = la voiture se redresse seule, 0 = tout dépend du pilote. riv : vitesse des adversaires, en part de celle du joueur.
const DIF=[{aide:1,amp:1,jump:1,riv:.66},{aide:.3,amp:1.2,jump:1.15,riv:.82},{aide:.05,amp:1.35,jump:1.3,riv:.86}];
const FIN=1000,PAN=100; // arrivée (mètres) et écart entre les panneaux 1 à 10
const has=o=>S.path==='all'||S.race.pleins>=o.n;

/* ---- piste ---- */
function makeTrack(k,df=DIF[S.rd]){
  const T0=TRACKS[k],T={...T0,amp:T0.amp*df.amp,jump:T0.jump*df.jump},D=.25,N=(FIN+90)/D,h=new Float32Array(N+1),jumps=[],s=T.seed,ease=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
  for(let x=75;x<FIN-60;x+=75+(Math.sin(x*s)+1)*14)jumps.push(Math.round(x));
  for(let i=0;i<=N;i++){const x=i*D,a=T.amp*(.45+.55*Math.min(1,x/500))*ease((x-10)/25)*ease((FIN-15-x)/40);
    let y=a*(Math.sin(x/6.300+s)*.75+Math.sin(x/11+s*2)*1.15+Math.sin(x/2.700+s*3)*.1*Math.min(1,x/500));
    for(const j of jumps){const u=(x-j)/8;if(u>0&&u<=1)y+=T.jump*u*u;else if(u>1&&u<1.12)y+=T.jump*(1-(u-1)/.12)}
    h[i]=-y}
  const g=x=>{const q=Math.max(0,Math.min(N-1.01,x/D)),i=q|0,f=q-i;return h[i]*(1-f)+h[i+1]*f},sl=x=>(g(x+.3)-g(x-.3))/.6;
  const things=[],hash=i=>{const v=Math.sin(i*12.9898+s)*43758.5;return v-Math.floor(v)};
  for(const j of jumps)for(let i=0;i<7;i++){const d=i/6;things.push({t:'c',x:j+8+d*9,y:g(j+7.9)-1.5-3.2*d*(1-d)*1.6+d*1.2})}
  for(let x=24,i=0;x<FIN-20;x+=31,i++){if(jumps.some(j=>x>j-12&&x<j+20))continue;if(i%4===3)things.push({t:'l',x:x+3,y:g(x+3)-2.1,l:pick(letters())});else for(let q=0;q<5;q++)things.push({t:'c',x:x+q*1.500,y:g(x+q*1.500)-1.1})}
  things.sort((a,b)=>a.x-b.x);
  const props=[];for(let x=9,i=0;x<FIN+60;x+=11+hash(i)*9,i++)props.push({x,k:T.props[i%T.props.length],s:.85+hash(i+50)*.4});
  return{g,sl,things,props,T,k};
}
/* ---- voiture : un châssis et deux ressorts ; aide discrète pour retomber sur ses roues ---- */
function makeCar(k,T,x,aide=1){return{aide,crash:0,crashes:0,px:x,c:CARS[k],k,x,y:T.g(x)-1.5,a:0,vx:0,vy:0,w:0,sp:[0,0],rot:[0,0],air:0,flip:0,stuck:0,turn:0,head:0,hv:0}}
const TRAV=.42;
function stepCar(b,T,gas,brk,dt){
  const c=b.c,G=T.T.g,cs=Math.cos(b.a),sn=Math.sin(b.a),k=G*4.6,I=1.15;let fx=0,fy=G,tq=0,ground=0;
  for(let i=0;i<2;i++){
    const ox=cs*c.x[i]-sn*(c.y+.12),oy=sn*c.x[i]+cs*(c.y+.12),px=b.x+ox,py=b.y+oy,s=T.sl(px),m=Math.hypot(1,s),nx=s/m,ny=-1/m,tx=1/m,ty=s/m,pen=c.r-(T.g(px)-py)/m,cos=nx*sn-ny*cs;
    let comp=0;
    if(pen>0&&cos>.25){
      comp=pen/Math.max(.5,cos);const vx=b.vx-b.w*oy,vy=b.vy+b.w*ox,vn=vx*nx+vy*ny,vt=vx*tx+vy*ty;
      let N=k*comp-vn*8;if(comp>TRAV)N+=(comp-TRAV)*k*7;N=Math.max(0,Math.min(N,G*9));
      const leve=Math.cos(b.a-Math.atan(s))>.55;let F=-vt*.12;if(gas&&leve)F+=c.pow*.5*Math.max(0,1-vt/(c.max*1.12))*1.5;if(brk)F+=vt>.6?-9:-5*Math.max(0,1+vt/4.5);if(!gas&&!brk)F-=vt*.25;
      F=Math.max(-N*1.7,Math.min(N*1.7,F));const X=nx*N+tx*F,Y=ny*N+ty*F;fx+=X;fy+=Y;tq+=ox*Y-oy*X;ground++;b.rot[i]+=(vt/c.r)*dt;
    }else b.rot[i]+=(gas?16:brk?-6:3)*dt;
    b.sp[i]+=(Math.min(TRAV,comp)-b.sp[i])*Math.min(1,dt*40);
  }
  if(b.grace>0)b.grace-=dt;const A=b.grace>0?1:1-(1-b.aide)*Math.min(1,T.T.g/15*1.15),slope=Math.atan(T.sl(b.x+b.vx*.12)),d=Math.atan2(Math.sin(b.a-slope),Math.cos(b.a-slope)),alt=T.g(b.x)-b.y;
  if(ground){tq-=d*9*Math.max(A,gas?.25:.6)+b.w*1.3+(gas?(1-A)*4:0);b.air=0;if(Math.abs(b.turn)>5&&Math.abs(d)<1)b.salto=1;b.turn=0}
  else if(b.touch)tq-=b.w*3; // renversée : l'accélérateur ne la fait plus tourner
  else{b.air+=dt;b.turn+=b.w*dt;const near=b.vy>0&&alt<1.6+b.vy*.4;
    const f=gas||brk?A:Math.max(A,.7); // pédale lâchée en l'air : la voiture se remet droite
    if(near&&Math.abs(d)<2&&f>.5)tq-=(d*34+b.w*7)*f;else if(gas&&b.air>.25*A)tq+=(-2.6-(1-A)*2.2-b.w)*(2.2+(1-A)*3);else if(brk&&b.air>.25*A)tq+=(2.6+(1-A)*1.5-b.w)*(2.2+(1-A)*3);else tq-=(d*5+b.w*2.4)*(1+(1-A)*1.5)}
  b.vx+=fx*dt;b.vy+=fy*dt;b.w+=tq/I*dt;b.w=Math.max(-6,Math.min(6,b.w));
  let touch=false,tete=false;
  for(const[lx,ly]of[[-1.7,.1],[1.7,.1],[-1,-1],[.9,-1],[(c.head[0]-230)/100,(c.head[1]-240)/100]]){
    const ox=cs*lx-sn*ly,oy=sn*lx+cs*ly,px=b.x+ox,s=T.sl(px),m=Math.hypot(1,s),pen=(b.y+oy-T.g(px))/m;if(pen<=0)continue;touch=true;if(ly<-1.01)tete=true;
    const nx=s/m,ny=-1/m,vx=b.vx-b.w*oy,vy=b.vy+b.w*ox,vn=vx*nx+vy*ny,rn=ox*ny-oy*nx;
    if(vn<0){const j=-1.15*vn/(1+rn*rn/I);b.vx+=j*nx;b.vy+=j*ny;b.w+=j*rn/I;b.vx*=.995}
    b.x+=nx*pen*.3;b.y+=ny*pen*.3;
  }
  b.vy=Math.max(b.vy,-T.T.g*.72);b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.w*dt;if(b.x<4){b.x=4;b.vx=Math.max(0,b.vx)}
  b.touch=touch;if(touch){b.turn=0;b.air=0}
  const tilt=Math.cos(Math.atan2(Math.sin(b.a-slope),Math.cos(b.a-slope)));
  b.flip=touch&&tilt<.62?b.flip+dt*(tete&&A<1?3:1.3):Math.max(0,b.flip-dt*.4); // sur le toit, le nez ou le pare-chocs
  if(!gas||b.x>b.px+1.5||!(b.px<=b.x+3)){b.px=b.x;b.stuck=0}else b.stuck+=dt; // plein gaz sans avancer
  b.ground=ground;
  b.hv+=(-b.head*90-b.hv*9+(b.w*.9+(gas?-.5:0))*14)*dt;b.head+=b.hv*dt;
}
/* remet la voiture droite */
function upright(b,T){b.y=T.g(b.x)-2.1;b.a=Math.atan(T.sl(b.x))*.6;b.vx=2.5;b.vy=0;b.w=0;b.flip=b.stuck=b.crash=0;b.px=b.x;b.grace=b.aide<1?3:0; // court répit après une chute
  b.turn=0}
/** Pilote automatique : vise une vitesse, lâche tout en l'air. */
function pilot(o,T,ref,dt,t){
  if(o.x>FIN+14+o.i*6){stepCar(o,T,false,o.vx>1,dt);return}
  const v=ref*o.v*(1+.1*Math.sin(t*.35+o.i*2.1)+.05*Math.sin(t*1.3+o.i));
  stepCar(o,T,o.vx<v,false,dt);if(o.flip>1||o.stuck>2)upright(o,T);
}
const rank=(b,riv)=>1+riv.filter(o=>o.done?o.done<(b.done||1e9):o.x>b.x).length;

/* ---- images ---- */
const sprites={};
async function sprite(id,src,w,h){
  if(sprites[id])return sprites[id];
  const im=new Image();im.src=src.startsWith('<')?URL.createObjectURL(new Blob([src],{type:'image/svg+xml'})):src;await im.decode().catch(()=>{});
  const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(im,0,0,w,h);if(im.src.startsWith('blob:')&&src.startsWith('<'))URL.revokeObjectURL(im.src);return sprites[id]=c;
}
const carParts=(car,w='')=>{const c=CARS[car],k=car+w,svg=(w,h,b)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -70 460 400" width="460" height="400">${b}</svg>`;return[['back_'+k,svg(460,330,recolor(c.back,w)),460,400],['front_'+k,svg(460,330,recolor(c.back.match(/<defs>.*?<\/defs>/)[0]+c.front,w)),460,400],['head_'+k,svg(460,330,headOf(c,w)),460,400],['tire_'+car,tireSvg(c),200,200]]};
async function loadRace(car,track,riv){
  const T=TRACKS[track],q=[...carParts(car),...riv.flatMap(o=>carParts(o.car,o.who)),['coin',COIN,100,100],['sky_'+track,svg(1600,800,T.sky),1600,800],['far_'+track,svg(1600,800,T.far()),1600,800],['near_'+track,svg(1600,800,T.near()),1600,800]];
  for(const p of new Set(T.props))if(PROPS[p]){const[,w,h]=PROPS[p].match(/viewBox="0 0 (\d+) (\d+)"/);q.push(['p_'+p,PROPS[p],+w,+h])}else{ic(FR.words[p][0]);q.push(['p_'+p,urls[FR.words[p][0]],220,220])}
  await Promise.all(q.map(a=>sprite(...a)));
}
/* ---- moteur sonore ---- */
function engine(){
  const o=AC.createOscillator(),o2=AC.createOscillator(),f=AC.createBiquadFilter(),g=AC.createGain();o.type='sawtooth';o2.type='square';f.type='lowpass';f.frequency.value=420;g.gain.value=0;
  o.connect(f);o2.connect(f);f.connect(g);g.connect(AC.destination);o.start();o2.start();
  return{set(v,gas,on){const t=AC.currentTime,hz=42+v*6.500+(gas?16:0);o.frequency.setTargetAtTime(hz,t,.08);o2.frequency.setTargetAtTime(hz*.5,t,.08);f.frequency.setTargetAtTime(gas?620:340,t,.1);g.gain.setTargetAtTime(on?(document.body.classList.contains('talk')?.012:gas?.05:.026):0,t,.08)},stop(){g.gain.setTargetAtTime(0,AC.currentTime,.05);setTimeout(()=>{try{o.stop();o2.stop();g.disconnect()}catch{}},300)}};
}

/* ---- garage ---- */
const pips=o=>`<i class="need">${range(1,o.n).map(i=>`<s class="${i<=S.race.pleins?'on':''}"></s>`).join('')}</i>`;
const coupe=()=>urls.coupe??=URL.createObjectURL(new Blob([COUPE],{type:'image/svg+xml'}));
async function garage(quiet){
  if(timeUp())return bye();clockOn=true;save();const r=S.race;if(!has(CARS[r.car]))r.car='jeep';if(!has(TRACKS[r.track]))r.track='savane';
  show(`${scene('circuit')}<button class="rb tl" id="hm" aria-label="Accueil">${ui('home')}</button><div class="garage"><div class="cars">${Object.keys(CARS).map(k=>`<button data-c="${k}" class="${k===r.car?'on':''} ${has(CARS[k])?'':'shut'}">${carImg(k)}${has(CARS[k])?'':ui('lock')+pips(CARS[k])}</button>`).join('')}</div>
  <div class="tracks">${Object.keys(TRACKS).map(k=>`<button data-r="${k}" class="${k===r.track?'on':''} ${has(TRACKS[k])?'':'shut'}"><img src="${urls['tk_'+k]??=URL.createObjectURL(new Blob([svg(1600,800,TRACKS[k].sky+TRACKS[k].far().replace(/id="s"|url\(#s\)/g,'')+TRACKS[k].near()+`<path d="M0 800V740Q400 640 800 720T1600 690V800z" fill="${TRACKS[k].top[0]}" ${O}/>`)],{type:'image/svg+xml'}))}" alt="" draggable="false">${has(TRACKS[k])?`<b>${r.cups[k]?`<img src="${coupe()}" alt="Coupes">${r.cups[k]}`:''}</b>`:ui('lock')+pips(TRACKS[k])}</button>`).join('')}</div>
  <button class="rb go drive" id="dv" aria-label="Rouler">${ui('next')}</button></div>`,'garagepage');
  tap($('#hm'),home);tap($('#dv'),()=>r.fuel>.02?drive():refuel());
  const sel=(a,key,o,v)=>$$(`[data-${a}]`).forEach(b=>tap(b,()=>{const k=b.dataset[a];if(!has(o[k])){sfx.no();b.classList.add('no');setTimeout(()=>b.classList.remove('no'),500);return say('ferme')}r[key]=k;save();sfx.pop();$$(`[data-${a}]`).forEach(x=>x.classList.toggle('on',x===b));say(v+k)}));
  sel('c','car',CARS,'v_');sel('r','track',TRACKS,'t_');if(!quiet)say('course');
}

/* ---- la partie ---- */
async function drive(){
  if(timeUp())return bye();clockOn=true;const r=S.race;
  const D=DIF[S.rd],k0=r.track,cars=shuffle(Object.keys(CARS).filter(k=>k!==r.car));
  if(!(r.pos[k0]>8)||!r.run[k0])r.run[k0]=Object.keys(DRIVERS).map((who,i)=>({who,car:cars[i],x:9+i*2.2}));
  const plan=r.run[k0];show(`<p class="load">…</p>`,'racepage');await live(loadRace(r.car,k0,plan));
  const T=makeTrack(k0),P=T.T,b=makeCar(r.car,T,Math.max(8,r.pos[k0]||0),D.aide),e0=epoch;
  // l'un mène, les autres suivent ; la vitesse s'ajuste un peu après chaque victoire ou défaite
  const riv=plan.map((o,i)=>Object.assign(makeCar(o.car,T,o.x),{who:o.who,i,v:(D.riv+r.form)*[1,.94,.87][i],done:o.done||0}));let clock=r.run[k0].t||0,ready=false,place=0,nCrash=0;
  app.innerHTML=`<canvas id="cv"></canvas><button class="rb tl" id="hm" aria-label="Retour au garage">${ui('home')}</button><div class="fuel">${BIDON}<div><i></i></div></div><div class="line"><i></i>${riv.map(o=>`<span>${headImg(o.who)}</span>`).join('')}<span class="me">${headImg()}</span></div><div class="rang"></div><div class="feux"><s></s><s></s><s></s></div><div class="coins"><img src="${urls.coin??=URL.createObjectURL(new Blob([COIN],{type:'image/svg+xml'}))}" alt=""><b>${r.coins}</b></div><div class="ped brk">${PEDALE('#ff6a50','#a31414')}</div><div class="ped gas">${PEDALE('#7be07f','#1f7a3f')}</div>`;
  const cv=$('#cv'),g=cv.getContext('2d',{alpha:false}),bar=$('.fuel i'),nb=$('.coins b'),pg=$('.ped.gas'),pb=$('.ped.brk');
  let W,H,Q=Math.min(devicePixelRatio||1,1.5,1500/innerWidth);const size=()=>{W=cv.width=Math.round(innerWidth*Q);H=cv.height=Math.round(innerHeight*Q)};size();
  const onsize=()=>size();addEventListener('resize',onsize);
  // moitié droite de l'écran : avancer ; moitié gauche : freiner puis reculer
  const ptr=new Map(),keys={};let gas=false,brk=false,moved=false;
  const upd=()=>{const v=[...ptr.values()];gas=v.includes(1)||keys.ArrowRight;brk=v.includes(-1)||keys.ArrowLeft;if(gas&&brk)brk=false;pg.classList.toggle('on',!!gas);pb.classList.toggle('on',!!brk);if(gas&&!moved){moved=true;pg.classList.remove('tip');sfx.vroom()}};
  const side=e=>e.clientX>innerWidth*.42?1:-1;
  cv.addEventListener('pointerdown',e=>{unlock();cv.setPointerCapture?.(e.pointerId);ptr.set(e.pointerId,side(e));upd()});
  cv.addEventListener('pointermove',e=>{if(ptr.has(e.pointerId)&&ptr.get(e.pointerId)!==side(e)){ptr.set(e.pointerId,side(e));upd()}});
  for(const n of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(n,e=>{ptr.delete(e.pointerId);upd()});
  const kd=e=>{keys[e.key]=e.type==='keydown';upd()};addEventListener('keydown',kd);addEventListener('keyup',kd);
  const en=engine();let over=false,last=0,acc=0,camY=b.y,zoom=1,sign=Math.floor(b.x/PAN),idle=0,slow=0,frames=0,pop=1;const parts=[],pitch={n:0,t:0};
  const quit=()=>{over=true;en.stop();removeEventListener('resize',onsize);removeEventListener('keydown',kd);removeEventListener('keyup',kd);r.pos[k0]=Math.max(8,b.x);riv.forEach((o,i)=>{plan[i].x=o.x;plan[i].done=o.done});plan.t=clock;save()};
  tap($('#hm'),()=>{quit();garage(true)});
  if(!r.known)pg.classList.add('tip');
  // départ : 3, 2, 1, partez ! (la pédale ne répond qu'au feu vert)
  let lt=0,ls=0; // calé sur les images et non sur des minuteries, qu'un appareil lent retarde
  function feu(dt){
    if(ls>4)return;lt+=Math.min(.25,dt);if(lt<[.5,1.15,1.8,2.55,3.45][ls])return;const f=$$('.feux s');
    if(ls<3){f[ls].className='r';tone(330,0,.18,'triangle',.12);say('d_'+(3-ls))}
    else if(ls===3){f.forEach(x=>x.className='v');tone(660,0,.45,'triangle',.13);ready=true;say(r.known?'go':'gaz')}
    else $('.feux')?.remove();
    ls++;
  }
  const marks=$$('.line span'),rg=$('.rang');
  const spray=(x,y,n,c,o={})=>{for(let i=0;i<n&&parts.length<90;i++)parts.push({x,y,vx:(o.vx||0)+(Math.random()-.5)*(o.s||3),vy:-Math.random()*(o.up||2.5),r:(o.r||.16)*(.5+Math.random()),t:0,d:o.d||.7,c})};
  function tick(dt){
    if(!ready){stepCar(b,T,false,false,dt);b.vx*=.9;for(const o of riv){stepCar(o,T,false,false,dt);o.vx*=.9}return}
    clock+=dt;if(!b.dry)for(const o of riv){pilot(o,T,b.c.max,dt,clock);if(!o.done&&o.x>=FIN)o.done=clock}
    if(b.crash>0){b.crash-=dt;stepCar(b,T,false,false,dt);if(b.crash>0)return;b.flip=9}
    else{stepCar(b,T,gas&&r.fuel>0,brk,dt);
      if(b.flip>1&&D.aide<1){b.crash=1.1;b.crashes++;tone(120,0,.25,'square',.1,50);spray(b.x,b.y,16,P.dust,{s:8,up:5,r:.3});say(r.tips<4?(r.tips++,'leve'):'oups');return}
      if(b.salto){b.salto=0;r.coins+=10;nb.textContent=r.coins;sfx.win();say('salto')}}
    if(b.flip>1||b.stuck>3.500){if(b.flip>1){if(D.aide===1)say('oups');sfx.pop()}upright(b,T);spray(b.x,b.y+1,14,P.dust,{s:6,up:4,r:.3})}
  }
  function logic(dt){
    if(ready&&moved)r.fuel=Math.max(0,r.fuel-dt/S.rt*(gas||brk||Math.abs(b.vx)>1?1:.3));
    idle=gas||!ready?0:idle+dt;if(idle>7&&r.fuel>0){idle=0;pg.classList.add('tip');if(!document.body.classList.contains('talk'))say('gaz')}
    if(gas&&b.ground&&Math.random()<dt*28){const i=rnd(2),x=b.x+b.c.x[0];spray(x,T.g(x),1,P.dust,{vx:-b.vx*.15-1,up:2.2,r:.2})}
    if(b.c.flame&&gas&&r.fuel>0)spray(b.x-Math.cos(b.a)*2,b.y-Math.sin(b.a)*2+.05,1,pick(['#ffc21a','#ff7a2a','#fff08a']),{vx:-b.vx*.2-5,s:1,up:.4,r:.24,d:.35});
    if(b.ground&&b.wasAir>.55){spray(b.x,T.g(b.x),10,P.dust,{s:7,up:3,r:.26});tone(90,0,.16,'sine',.16,45);if(b.wasAir>1.150&&!document.body.classList.contains('talk'))say('saut')}b.wasAir=b.air;
    for(const o of T.things){if(o.x<b.x-3||o.got)continue;if(o.x>b.x+4)break;if(Math.abs(o.x-b.x)<1.8&&Math.abs(o.y-(b.y-.3))<1.7){o.got=1;
      if(o.t==='c'){r.coins++;nb.textContent=r.coins;const t=performance.now();pitch.n=t-pitch.t<900?Math.min(9,pitch.n+1):0;pitch.t=t;tone(660*Math.pow(1.0595,[0,2,4,5,7,9,11,12,14,16][pitch.n]),0,.11,'triangle',.09);parts.push({x:o.x,y:o.y,vx:b.vx*.6,vy:-7,r:.3,t:0,d:.45,coin:1})}
      else{sfx.pop();spray(o.x,o.y,12,pick(['#e8372c','#ffc21a','#1e9be8']),{s:8,up:5,r:.16});say('n_'+o.l)}}}
    const s=Math.floor(b.x/PAN);if(s>sign){sign=s;r.known=1;r.pos[r.track]=b.x;save();spray(b.x,b.y-1,16,'#ffc21a',{s:8,up:6,r:.15});if(s*PAN>=FIN)return win();sfx.ok();say('d_'+s)}
    if(r.fuel<=0&&(Math.abs(b.vx)<.7||(b.dry=(b.dry||0)+dt)>5))return empty();
    if(r.fuel<=0&&!b.cough){b.cough=1;[0,.22,.5].forEach(t=>tone(70,t,.12,'sawtooth',.07,40));say('vide')}
    const n=rank(b,riv);if(n!==place){place=n;rg.textContent=n;rg.className='rang p'+n;rg.animate([{transform:'scale(1.5)'},{transform:'none'}],300)}
    [...riv,b].forEach((o,i)=>marks[i].style.left=Math.min(100,o.x/FIN*100)+'%');
    bar.style.width=r.fuel*100+'%';bar.parentNode.classList.toggle('low',r.fuel<.2);
  }
  async function empty(){r.fuel=0;r.step=0;r.known=1;quit();await wait(b.cough?1500:300);timeUp()?bye():refuel()}
  async function win(){
    const n=rank(b,riv),order=[...riv].sort((a,c)=>(a.done||1e9)-(c.done||1e9)||c.x-a.x).map(o=>o.who);order.splice(n-1,0,'');
    b.x=FIN;quit();r.pos[k0]=0;delete r.run[k0];r.form=Math.max(-.14,Math.min(.12,r.form+(n===1?.02:n===2?-.01:-.03)));if(n===1)r.cups[k0]=(r.cups[k0]||0)+1;save();await wait(500);podium(n,order,k0)}
  /* dessin */
  const sky=sprites['sky_'+r.track],far=sprites['far_'+r.track],near=sprites['near_'+r.track];
  const flakes=P.flakes||P.embers?Array.from({length:P.flakes?46:26},()=>[Math.random(),Math.random(),.5+Math.random()]):[];
  function layer(im,f,y0){const h=H*1.02,w=h*2,off=((camX*f*M)%w+w)%w,y=y0+camY*M*-f*.35;for(let x=-off;x<W;x+=w)g.drawImage(im,x,y,w+1,h)}
  let camX=b.x,M=1;
  function draw(now,dt){
    const sp=Math.abs(b.vx),alt=Math.max(0,T.g(b.x)-b.y-1.3);zoom+=((10.200+sp*.13+Math.min(4,alt*.8))-zoom)*Math.min(1,dt*2.2);if(zoom<5)zoom=10.2;M=H/zoom;
    const vw=W/M;camX=b.x+vw*.17;camY+=((b.y+T.g(b.x+3)-1)/2-camY)*Math.min(1,dt*5);
    const X=x=>(x-camX)*M+W/2,Y=y=>(y-camY)*M+H*.56,x0=camX-vw/2-1,x1=camX+vw/2+1;
    const sw=Math.max(W,H*2),sh=sw/2;g.drawImage(sky,(W-sw)/2,(H-sh)/2,sw,sh);
    layer(far,.08,-H*.03);layer(near,.25,-H*.07);
    // décor posé sur la piste
    for(const p of T.props){if(p.x<x0-3||p.x>x1+3)continue;const im=sprites['p_'+p.k],tree=/pin|palme|bonh/.test(p.k),h=(tree?3.6:1.9)*p.s*M,w=h*im.width/im.height,hop=!tree&&Math.abs(p.x-b.x)<5?Math.abs(Math.sin(now/130))*.35*M:0;g.drawImage(im,X(p.x)-w/2,Y(T.g(p.x))-h*.96-hop,w,h)}
    for(let i=Math.max(1,Math.ceil(x0/PAN));i*PAN<x1&&i<=10;i++)board(i,X(i*PAN),Y(T.g(i*PAN)));
    // sol
    const path=o=>{g.beginPath();for(let x=x0;x<=x1+.3;x+=.3)g.lineTo(X(x),Y(T.g(x)+o));},fill=c=>{g.lineTo(W+9,H+9);g.lineTo(-9,H+9);g.closePath();g.fillStyle=c;g.fill()};
    path(0);fill(P.dirt[0]);path(1.9);fill(P.dirt[1]);
    g.fillStyle=P.dot;for(let i=Math.floor(x0/1.7);i<x1/1.7;i++){const v=Math.sin(i*91.7)*43758.5,q=v-Math.floor(v);g.beginPath();g.ellipse(X(i*1.7),Y(T.g(i*1.7)+.95+q*3),(.1+q*.16)*M,(.07+q*.09)*M,0,0,7);g.fill()}
    g.lineJoin=g.lineCap='round';path(.2);g.strokeStyle=INK;g.lineWidth=.62*M;g.stroke();path(.24);g.strokeStyle=P.top[1];g.lineWidth=.46*M;g.stroke();path(.13);g.strokeStyle=P.top[0];g.lineWidth=.24*M;g.stroke();
    // pièces et ballons
    const coin=sprites.coin;
    for(const o of T.things){if(o.got||o.x<x0)continue;if(o.x>x1)break;const x=X(o.x),y=Y(o.y)+Math.sin(now/300+o.x)*.08*M;
      if(o.t==='c'){const w=.72*M*Math.abs(Math.cos(now/420+o.x*.3))*.8+.14*M;g.drawImage(coin,x-w/2,y-.36*M,w,.72*M)}
      else{g.lineWidth=.07*M;g.strokeStyle=INK;g.beginPath();g.moveTo(x,y+.7*M);g.quadraticCurveTo(x+.2*M,y+1.1*M,x,y+1.5*M);g.stroke();g.beginPath();g.ellipse(x,y,.62*M,.74*M,0,0,7);g.fillStyle=['#e8372c','#1e78d0','#8a3cf0'][Math.round(o.x)%3];g.fill();g.stroke();g.fillStyle='#fff';g.font=`700 ${.85*M}px Andika,Fredoka,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(o.l,x,y+.04*M);g.fillStyle='#fff8';g.beginPath();g.ellipse(x-.3*M,y-.38*M,.1*M,.17*M,.5,0,7);g.fill()}}
    // voiture
    for(const o of riv)if(o.x>x0-3&&o.x<x1+3)paint(o,o.who,-.14);
    paint(b,'',0);
    // poussière, neige, braises
    for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.t+=dt;if(p.t>p.d){parts.splice(i,1);continue}p.vy+=(p.coin?12:3)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const f=1-p.t/p.d;if(p.coin){const q=.7*M;g.globalAlpha=f;g.drawImage(coin,X(p.x)-q/2,Y(p.y)-q/2,q,q)}else{g.globalAlpha=f*.85;g.fillStyle=p.c;g.beginPath();g.arc(X(p.x),Y(p.y),p.r*M*(1+p.t),0,7);g.fill()}}g.globalAlpha=1;
    if(flakes.length){g.fillStyle=P.flakes?'#fff':'#ffb03a';for(const f of flakes){const d=P.flakes?1:-1;f[1]=(f[1]+d*dt*.12*f[2]+1)%1;const x=(((f[0]*W-camX*M*.35*f[2]+Math.sin(now/900+f[2]*9)*20)%W)+W)%W;g.globalAlpha=.85;g.beginPath();g.arc(x,f[1]*H,f[2]*H*.0045,0,7);g.fill()}g.globalAlpha=1}
  }
  function paint(b,who,lift){
    const c=b.c,now=performance.now(),X=x=>(x-camX)*M+W/2,Y=y=>(y+lift-camY)*M+H*.56,alt=Math.max(0,T.g(b.x)-b.y-1.3),z=M/100,spr=n=>sprites[n+'_'+b.k+(n==='tire'?'':who)];
    g.fillStyle='#0003';g.beginPath();g.ellipse(X(b.x),Y(T.g(b.x)+.1),Math.max(.6,1.7-alt*.15)*M,.14*M,Math.atan(T.sl(b.x)),0,7);g.fill();
    g.save();g.translate(X(b.x),Y(b.y));g.rotate(b.a);const put=n=>g.drawImage(spr(n),-230*z,-260*z,460*z,400*z);
    const wheels=()=>{for(let i=0;i<2;i++){g.save();g.translate(c.x[i]*M,(c.y+.12-b.sp[i])*M);g.rotate(b.rot[i]);const q=c.r*M*1.04;g.drawImage(spr('tire'),-q,-q,q*2,q*2);g.restore()}};
    if(b.k==='moto')wheels();put('back');
    const hx=(c.head[0]-230)*z,hy=(c.head[1]-190+50)*z;g.save();g.translate(hx,hy);g.rotate(Math.max(-.5,Math.min(.5,b.head)));g.translate(-hx,-hy+Math.sin(now/40)*.5*z);put('head');g.restore();
    if(b.k!=='moto'&&b.k!=='monstre')wheels();put('front');if(b.k==='monstre')wheels();g.restore();
  }
  function board(i,x,y){ // panneaux 1 à 10, puis l'arrivée
    const u=M;g.lineWidth=.09*u;g.strokeStyle=INK;
    if(i*PAN>=FIN){for(const d of[-1,1]){g.fillStyle='#fff';g.fillRect(x+d*2.4*u-.14*u,y-5*u,.28*u,5.2*u);g.strokeRect(x+d*2.4*u-.14*u,y-5*u,.28*u,5.2*u)}
      for(let a=0;a<12;a++)for(let c=0;c<3;c++){g.fillStyle=(a+c)%2?'#fff':INK;g.fillRect(x+(-2.7+a*.45)*u,y+(-6+c*.45)*u,.46*u,.46*u)}g.strokeRect(x-2.7*u,y-6*u,5.4*u,1.35*u);return}
    g.fillStyle='#a5642f';g.fillRect(x-.13*u,y-1.9*u,.26*u,2.1*u);g.strokeRect(x-.13*u,y-1.9*u,.26*u,2.1*u);
    g.beginPath();g.roundRect?g.roundRect(x-1*u,y-3.8*u,2*u,2*u,.35*u):g.rect(x-1*u,y-3.8*u,2*u,2*u);g.fillStyle=i<=sign?'#7be07f':'#ffd95a';g.fill();g.stroke();g.fillStyle=INK;g.font=`700 ${1.5*u}px Andika,Fredoka,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(i,x,y-2.72*u);
  }
  window.raceDbg={b,T,r,riv,get ready(){return ready},get slow(){return slow}};
  requestAnimationFrame(function loop(now){
    if(e0!==epoch){if(!over)quit();return}
    const raw=(now-last)/1000;last=now;const dt=Math.min(.05,Math.max(0,raw))||0;
    if(!document.hidden&&!over){if(raw<5)feu(raw);acc+=dt;while(acc>=1/120){tick(1/120);acc-=1/120}logic(dt);if(!over)en.set(Math.abs(b.vx),gas,r.fuel>0)}else if(document.hidden)en.set(0,0,false);
    if(e0!==epoch)return;draw(now,dt);
    if(++frames>30&&raw<.2){slow=slow*.97+raw*.03;if(slow>.022&&Q>.62){Q*=.82;size();slow=0;frames=0}} // tablette lente : image un peu moins fine, jeu toujours fluide
    requestAnimationFrame(loop);
  });
}

async function podium(n,order,k){
  show(`${scene('circuit')}<div class="podium">${[1,0,2].map(i=>`<div class="m${i+1} ${order[i]?'':'moi'}">${headImg(order[i])}<b>${i+1}</b></div>`).join('')}<div class="m4 ${order[3]?'':'moi'}">${headImg(order[3])}<b>4</b></div></div>${n===1?`<img class="coupe" src="${coupe()}" alt="">`:''}`,'podiumpage');
  if(n<4)sfx.win();if(n===1)confetti(50);await say(400,n===1?'arrivee':'place'+n,500);
  if(n===1)return gift({savane:'savane',neige:'circuit',volcan:'volcan',lune:'espace'}[k],()=>garage());
  if(timeUp())return bye();
  app.insertAdjacentHTML('beforeend',`<div class="again2"><button class="rb xl go" id="ag" aria-label="Recommencer la course">${ui('again')}</button><button class="rb xl" id="hm" aria-label="Garage">${ui('home')}</button></div>`);
  tap($('#ag'),()=>S.race.fuel>.02?drive():refuel());tap($('#hm'),()=>garage(true));
}

/* ---- faire le plein : quelques exercices, un seul jeu nouveau à la fois ---- */
const LET=['chasse','trace','tamtam','son','mots','fusion','lire'];
function planFuel(n){
  const open=openGames().filter(k=>!G[k].free),seen=open.filter(k=>S.seen[k]),fresh=open.filter(k=>!S.seen[k]),out=[];
  if(fresh.length&&(seen.length<2||S.race.pleins%2===0)){const f=pick(fresh);out.push(f);if(!seen.length)return Array(n).fill(f)}
  while(out.length<n){const p=out[out.length-1],isL=LET.includes(p),c=seen.filter(k=>!out.includes(k)&&k!==S.last),d=c.filter(k=>LET.includes(k)!==isL);out.push(pick(d.length?d:c.length?c:seen))}
  S.last=out[n-1];return out;
}
function refuel(){const n=S.rx,plan=planFuel(n);fill(plan,Math.min(S.race.step||0,n-1))}
async function fill(plan,i){
  const n=plan.length;S.race.step=i;save();clockOn=true;
  shell(plan[i],n,i,()=>garage(true));const w=$('.way');w.classList.add('tank');$('.wm').innerHTML=BIDON;
  await rounds(plan[i],1,i,n,()=>fill(plan,i),rnd(2));
  if(i+1<n)return fill(plan,i+1);full();
}
async function full(){
  const r=S.race,before=[...Object.entries(CARS).map(([k,o])=>['c',k,o]),...Object.entries(TRACKS).map(([k,o])=>['r',k,o])].filter(([,,o])=>!has(o));
  r.fuel=1;r.step=0;r.pleins++;save();const won=before.filter(([,,o])=>has(o));
  show(`${scene('circuit')}<div class="station"><div class="bigtank"><i></i>${BIDON}</div>${carImg(r.car)}</div>`,'stationpage');
  sfx.vroom();await wait(200);$('.bigtank').classList.add('up');[0,.25,.5,.75,1].forEach((t,i)=>tone(260+i*70,t,.2,'triangle',.08));await say(1300,'plein');
  if(won.length){const[t,k]=won[0];if(t==='c')r.car=k;else r.track=k;save();$('.station').innerHTML=`<div class="wonit">${t==='c'?carImg(k):`<img src="${urls['tk_'+k]||''}" alt="">`}</div>`;sfx.win();confetti(40);await say('surprise',150,(t==='c'?'v_':'t_')+k)}
  if(timeUp())return bye();
  app.insertAdjacentHTML('beforeend',`<div class="again2"><button class="rb xl go" id="ag" aria-label="Repartir">${ui('next')}</button><button class="rb xl" id="hm" aria-label="Garage">${ui('home')}</button></div>`);
  tap($('#ag'),drive);tap($('#hm'),()=>garage(true));
}
