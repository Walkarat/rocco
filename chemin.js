// Le chemin de Rocco : aller chercher ses amis et les ramener à la maison. Un niveau sur deux se joue en direct,
// l'autre en programmant : on pose toutes les flèches, puis on regarde la moto les suivre.
const DIR={d:[1,0,0],b:[0,1,90],g:[-1,0,180],h:[0,-1,-90]}; // dx, dy, angle
const ARROW='<svg viewBox="0 0 100 100"><path d="M12 38h38V16l40 34-40 34V62H12z" fill="currentColor" stroke="#1d2430" stroke-width="5" stroke-linejoin="round"/></svg>';
const SWIRL='<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="#8a3cf0"/><path d="M50 50c0-10 16-8 16 4s-20 20-32 6 0-40 22-36 32 26 24 46" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/></svg>';
const TRAMP='<svg viewBox="0 0 100 100"><path d="M22 60l-8 30M78 60l8 30M50 66v24" stroke="#1d2430" stroke-width="7" stroke-linecap="round"/><ellipse cx="50" cy="56" rx="44" ry="17" fill="#e8372c" stroke="#1d2430" stroke-width="6"/><ellipse cx="50" cy="53" rx="29" ry="9" fill="#ffd95a"/></svg>';
const KEY='<svg viewBox="0 0 100 100"><g fill="none" stroke="#1d2430" stroke-width="20" stroke-linecap="round"><circle cx="32" cy="36" r="17"/><path d="M45 49l34 34M67 71l11-11"/></g><g fill="none" stroke="#ffc21a" stroke-width="10" stroke-linecap="round"><circle cx="32" cy="36" r="17"/><path d="M45 49l34 34M67 71l11-11"/></g></svg>';
const GATE='<svg viewBox="0 0 100 100"><path d="M12 14v76M37 14v76M63 14v76M88 14v76M8 34h84M8 70h84" stroke="#1d2430" stroke-width="15" stroke-linecap="round"/><path d="M12 14v76M37 14v76M63 14v76M88 14v76M8 34h84M8 70h84" stroke="#ffc21a" stroke-width="7" stroke-linecap="round"/></svg>';
const LANDS={ // décor, sol, rochers, amis, maison, poursuivant
  savane:['savane','#7cc04b','bloc:deciduous-tree',['singe','lapin','elephant','girafe'],'house','crocodile'],
  neige:['circuit','#d9efff','prop:pin',['pingouin','ours','otarie','lapin'],'house','wolf'],
  volcan:['volcan','#b9603c','bloc:rock',['poussin','tortue','herisson','grenouille'],'nest-with-eggs','t-rex'],
  espace:['espace','#6a62b8','bloc:rock',['robot','koala','chat','panda'],'rocket','flying-saucer']};
// c, r : taille ; n : amis ; rk : rochers ; mur : passage obligé ; foe : poursuivant ; pro : programmer ; rep : flèches qui se répètent
const MAPS=[
  {c:4,r:3,n:2,rk:2,lo:4,hi:9},{c:5,r:3,n:2,rk:0,mur:['saut'],lo:5,hi:12},{c:5,r:4,n:2,rk:3,foe:1,lo:5,hi:12},{c:4,r:3,n:1,rk:2,pro:1,lo:3,hi:5,t:1},
  {c:6,r:4,n:2,rk:2,mur:['cle','vortex'],lo:7,hi:18},{c:5,r:3,n:1,rk:1,mur:['saut','vortex'],pro:1,lo:4,hi:7,t:1},{c:6,r:4,n:3,rk:4,foe:1,lo:8,hi:18},
  {c:5,r:4,n:1,rk:1,mur:['cle','saut','vortex'],pro:1,lo:5,hi:10,t:2},{c:6,r:4,n:1,rk:4,pro:1,rep:1,lo:5,hi:9,t:1,t1:3},{c:6,r:4,n:2,rk:2,mur:['saut','cle','vortex'],pro:1,rep:1,lo:6,hi:14,t:2,t1:6}];
const is=(p,x,y)=>!!p&&p[0]===x&&p[1]===y;
const shutAt=(m,s,x,y)=>x<0||y<0||x>=m.c||y>=m.r||m.rocks.some(o=>is(o,x,y))||is(m.gate,x,y)&&!s.k;
const begin0=m=>eat(m,{x:m.start[0],y:m.start[1],k:0,f:0,t:0,fx:m.foe?.[0],fy:m.foe?.[1]});
function eat(m,s){if(is(m.key,s.x,s.y))s.k=1;const i=m.pals.findIndex(p=>is(p,s.x,s.y));if(i>=0)s.f|=1<<i;return s}
const homeOk=(m,s)=>is(m.goal,s.x,s.y)&&s.f===(1<<m.pals.length)-1;
/** Le poursuivant avance d'une case, un coup sur deux, par le plus court chemin. */
function hunt(m,s){
  const from=m.c*s.y+s.x,D={[from]:0},q=[[s.x,s.y]];
  while(q.length){const[x,y]=q.shift();if(x===s.fx&&y===s.fy)break;for(const d in DIR){const a=x+DIR[d][0],b=y+DIR[d][1],i=m.c*b+a;if(D[i]===undefined&&!shutAt(m,s,a,b)&&!is(m.goal,a,b)){D[i]=D[m.c*y+x]+1;q.push([a,b])}}}
  let best=D[m.c*s.fy+s.fx],to=null;if(best===undefined)return;
  for(const d in DIR){const a=s.fx+DIR[d][0],b=s.fy+DIR[d][1];if(a<0||a>=m.c)continue;const v=D[m.c*b+a];if(v!==undefined&&v<best){best=v;to=[a,b]}}
  if(to)[s.fx,s.fy]=to;
}
/** Un pas : renvoie le nouvel état, ou null si ça bloque. */
function pas(m,s,d){
  const[dx,dy]=DIR[d];let x=s.x+dx,y=s.y+dy,ev='';
  if(shutAt(m,s,x,y)){if(!is(m.tramp,s.x,s.y)||shutAt(m,s,x+dx,y+dy))return null;x+=dx;y+=dy;ev='saut'}
  if(m.port){const i=m.port.findIndex(p=>is(p,x,y));if(i>=0){[x,y]=m.port[1-i];ev='vortex'}}
  const n=eat(m,{...s,x,y,ev,t:1-s.t});
  if(m.foe&&!homeOk(m,n)){if(n.x===n.fx&&n.y===n.fy)n.pris=1;else if(!n.t){hunt(m,n);if(n.x===n.fx&&n.y===n.fy)n.pris=1}}
  return n;
}
/** Trajet le plus court (et le plus droit) qui sauve tous les amis. */
function solve(m,s=begin0(m)){
  let layer=[{s,p:'',t:0}];const seen=new Map(),id=(s,d)=>[s.x,s.y,s.k,s.f,d,m.foe?[s.t,s.fx,s.fy]:''].join();
  if(homeOk(m,s))return{p:'',t:0};
  for(let n=0;n<24&&layer.length;n++){const next=new Map();let win=null;
    for(const o of layer)for(const d in DIR){const a=pas(m,o.s,d);if(!a||a.pris)continue;const t=o.t+(o.p&&o.p.at(-1)!==d?1:0),e={s:a,p:o.p+d,t};if(homeOk(m,a)){if(!win||t<win.t)win=e;continue}
      const i=id(a,d);if(seen.has(i)&&seen.get(i)<=t)continue;const z=next.get(i);if(!z||z.t>t)next.set(i,e)}
    if(win)return win;for(const[i,e]of next)seen.set(i,e.t);layer=[...next.values()]}
  return null;
}
function makeMap(L){
  const o=MAPS[L],{c,r}=o;
  for(let k=0;k<600;k++){
    const m={c,r,rocks:[],pals:[]},kind=o.mur&&pick(o.mur),w=kind?2+rnd(c-4):-1;let cells=range(0,c*r-1).map(i=>[i%c,Math.floor(i/c)]).filter(p=>p[0]!==w),side=f=>{const i=cells.findIndex(f);return i<0?null:cells.splice(i,1)[0]};cells=shuffle(cells);
    if(kind){ // un mur coupe le terrain : il faut le trampoline, la clé ou le tourbillon
      const y=rnd(r);m.rocks=range(0,r-1).map(j=>[w,j]);
      if(kind==='saut'){m.tramp=side(p=>p[0]===w-1&&p[1]===y);cells=cells.filter(p=>!(p[0]===w+1&&p[1]===y))}
      else if(kind==='cle'){m.rocks=m.rocks.filter(p=>p[1]!==y);m.gate=[w,y];m.key=side(p=>p[0]<w);cells=cells.filter(p=>!(p[1]===y&&Math.abs(p[0]-w)===1))}
      else m.port=[side(p=>p[0]<w),side(p=>p[0]>w)];
      m.start=side(p=>p[0]<w);m.goal=side(p=>p[0]>w);
    }else{m.start=cells.pop();m.goal=cells.pop()}
    if(!m.start||!m.goal)continue;
    m.pals=cells.splice(0,o.n);m.rocks.push(...cells.splice(0,o.rk));
    if(o.foe)m.foe=side(p=>Math.abs(p[0]-m.start[0])+Math.abs(p[1]-m.start[1])>=4);if(o.foe&&!m.foe)continue;
    const s=solve(m);if(!s||s.p.length<o.lo||s.p.length>o.hi||s.t<(o.t||0)||s.t>(o.t1||99))continue;
    m.sol=s.p;m.kind=kind;return m;
  }
  return{c:4,r:3,rocks:[[1,1]],pals:[[3,0]],start:[0,0],goal:[3,2],sol:'dddbb'};
}
const runs=p=>p?p.match(/(.)\1*/g).flatMap(x=>{const o=[];for(let n=x.length;n>0;n-=4)o.push([x[0],Math.min(4,n)]);return o}):[];
let lastLand='';
G.chemin={w:'circuit',ico:()=>`${ic('monkey')}<b class="tag arw">${ARROW}</b>`,async round(){
  const L=lv('chemin'),o=MAPS[L],m=makeMap(L),live1=!o.pro,max=live1?0:o.rep?runs(m.sol).length:m.sol.length+2;
  const land=lastLand=pick(Object.keys(LANDS).filter(k=>k!==lastLand)),[bg,sol,rock,friends,house,foe]=LANDS[land],who=shuffle(friends).slice(0,m.pals.length),block=rock.startsWith('prop')?PROPS[rock.slice(5)]:ic(rock.slice(5));
  $('.scene').outerHTML=scene(bg);
  const at=p=>`left:${p[0]/m.c*100}%;top:${p[1]/m.r*100}%`,put1=(p,cls,h)=>p?`<span class="${cls}" style="${at(p)}">${h}</span>`:'';
  put(`<div class="prog ${live1?'':'pro'}"><div class="map" style="--c:${m.c};--r:${m.r};--sol:${sol}">${range(0,m.c*m.r-1).map(i=>`<u class="${(i%m.c+Math.floor(i/m.c))%2?'alt':''}" style="${at([i%m.c,Math.floor(i/m.c)])}"></u>`).join('')}${put1(m.goal,'goal',ic(house))}${m.rocks.map(p=>put1(p,'rk',block)).join('')}${put1(m.tramp,'tr2',TRAMP)}${put1(m.gate,'gate',GATE)}${put1(m.key,'cle',KEY)}${(m.port||[]).map(p=>put1(p,'vx',SWIRL)).join('')}${m.pals.map((p,i)=>put1(p,'pal',wd(who[i]))).join('')}${put1(m.foe,'foe',ic(foe))}<span class="me" style="${at(m.start)}"><i>${RIDER}</i></span></div>
  ${live1?'':`<div class="strip2" style="--n:${max}">${range(1,max).map(()=>'<button class="slot" aria-label="Case du programme"></button>').join('')}</div>`}
  <div class="pad4">${['h','g','d','b'].map(k=>`<button class="key k${k}" data-k="${k}" aria-label="${{d:'à droite',g:'à gauche',h:'en haut',b:'en bas'}[k]}"><i style="transform:rotate(${DIR[k][2]}deg)">${ARROW}</i></button>`).join('')}${live1?'':`<button class="rb go" id="pgo" aria-label="Partir">${ui('ok')}</button>`}</div></div>`);
  const me=$('.me'),slots=$$('.slot'),goB=$('#pgo'),pals=$$('.pal'),foeE=$('.foe'),map=$('.map');let s=begin0(m),prog=[],busy=false,over=false,miss=0,caught=0,trail=[],got=[],idle;
  const spot=(e,x,y)=>{if(e){e.style.left=x/m.c*100+'%';e.style.top=y/m.r*100+'%'}};
  const look=d=>{if(d==='g')me.classList.add('flip');if(d==='d')me.classList.remove('flip');me.dataset.d=d};
  const pop=e=>{e.firstElementChild?.animate([{transform:'none'},{transform:'scale(1.5) rotate(12deg)'},{transform:'none'}],350)};
  // un pas à l'écran : la moto, ses amis derrière elle, les objets, le poursuivant
  async function show1(d){
    look(d);const n=pas(m,s,d);
    if(!n){tone(150,0,.14,'square',.05,90);map.classList.add('bump');setTimeout(()=>map.classList.remove('bump'),220);me.firstChild.animate([{transform:'none'},{transform:`translate(${DIR[d][0]*22}%,${DIR[d][1]*22}%)`},{transform:'none'}],220);await wait(230);return false}
    const old=s;s=n;trail.unshift([old.x,old.y]);
    if(n.ev==='saut'){sfx.pop();tone(300,0,.4,'sine',.12,900);me.firstChild.animate([{transform:'none'},{transform:'translateY(-90%) rotate(-360deg)'}],{duration:480,easing:'ease-out'});me.classList.add('slow')}
    else if(n.ev==='vortex'){tone(700,0,.4,'sine',.1,150);spot(me,...m.port.find(p=>!is(p,n.x,n.y)));await wait(200);me.classList.add('gone2');await wait(230);me.style.transition='none';spot(me,n.x,n.y);me.offsetWidth;me.style.transition='';me.classList.remove('gone2')}
    else tone(85,0,.25,'sawtooth',.04,170);
    spot(me,n.x,n.y);got.forEach((i,j)=>{const p=trail[j]||trail.at(-1);spot(pals[i],...p)});
    if(m.foe)spot(foeE,n.fx,n.fy);await wait(n.ev==='saut'?460:250);me.classList.remove('slow');
    if(n.k&&!old.k){$('.cle').classList.add('got');$('.gate').classList.add('open2');sfx.ok()}
    for(let i=0;i<pals.length;i++)if(n.f>>i&1&&!(old.f>>i&1)){got.push(i);pals[i].classList.add('with');pop(pals[i]);sfx.win();say('w_'+who[i])}
    return true;
  }
  const back=all=>{s=begin0(m);trail=[];if(all){got=[];pals.forEach((p,i)=>{p.classList.remove('with');spot(p,...m.pals[i])});$('.cle')?.classList.remove('got');$('.gate')?.classList.remove('open2')}me.classList.remove('flip');spot(me,...m.start);if(m.foe)spot(foeE,...m.foe)};
  const draw=()=>slots.forEach((e,i)=>{const p=prog[i];e.className='slot'+(p?' k'+p[0]:'')+(i===prog.length?' cur':'');e.innerHTML=p?`<i style="transform:rotate(${DIR[p[0]][2]}deg)">${ARROW}</i>${o.rep?`<b>×${p[1]}</b>`:''}`:''});
  const btn=d=>$(`[data-k="${d}"]`);
  const next=()=>{ // prochaine bonne action
    if(busy||over)return null;
    if(live1){const w=solve(m,s);return w?.p?btn(w.p[0]):null}
    if(o.rep){const w=runs(m.sol);for(let i=0;i<w.length;i++){if(!prog[i])return btn(w[i][0]);if(prog[i][0]!==w[i][0]||prog[i][1]!==w[i][1])return slots[i]}return goB}
    let z=begin0(m);for(let i=0;i<prog.length;i++){z=pas(m,z,prog[i][0]);if(!z)return slots[i];if(homeOk(m,z))return goB}
    const w=solve(m,z);return!w||w.p.length>max-prog.length?slots[prog.length-1]||null:btn(w.p[0]);
  };
  const dark=()=>$$('.hint').forEach(x=>x.classList.remove('hint'));
  const nudge=()=>{clearTimeout(idle);const e=epoch;idle=setTimeout(()=>{if(e!==epoch||over||ctx.demo)return;next()?.classList.add('hint')},live1?7000:12000)};
  const light=()=>{dark();if(!live1&&miss>1)next()?.classList.add('hint');nudge()};
  const aid={saut:'ex_tramp',cle:'ex_cle',vortex:'ex_portail'}[m.kind],talk=()=>['chemin',...(o.pro?[200,'ch_pose']:[]),...(o.rep?[200,'ch_rep']:[])];
  ctx.hint=next;ctx.repeat=()=>say(talk(),aid?[200,aid]:[]);if(!ctx.demo)say(o.pro?[...fresh('ex_prog')]:[],aid?fresh(aid):[],m.foe?fresh('ex_foe'):[],talk());draw();light();
  await live(new Promise(done=>{
    const win=()=>{over=true;clearTimeout(idle);dark();$('.goal').classList.add('yes');got.forEach((i,j)=>{spot(pals[i],...m.goal);setTimeout(()=>pop(pals[i]),j*150)});map.classList.add('fete');sfx.ok();confetti(30);S.race.coins+=3;done()};
    let q=null;const move=async d=>{ // en direct
      if(over)return;if(busy){q=d;return}busy=true;dark();await show1(d);
      if(s.pris){caught++;sfx.no();foeE.classList.add('miam');await wait(350);foeE.classList.remove('miam');const f=s.f;back(false);s.f=f;s.k=s.k||($('.cle')?.classList.contains('got')?1:0);got.forEach(i=>spot(pals[i],...m.start));await say('ch_pris');q=null}
      else if(homeOk(m,s)){win();return}else if(is(m.goal,s.x,s.y))say('ch_amis');
      busy=false;nudge();if(q){const x=q;q=null;move(x)}
    };
    $$('.key').forEach(b=>tap(b,()=>{const d=b.dataset.k;if(live1)return move(d);if(busy||over)return;if(prog.length>=max){sfx.no();slots.forEach(e=>e.classList.add('no'));setTimeout(()=>slots.forEach(e=>e.classList.remove('no')),500);return}prog.push([d,1]);sfx.pop();say('dir_'+d);draw();light()}));
    if(live1)map.addEventListener('pointerdown',e=>{const r=map.getBoundingClientRect(),dx=(e.clientX-r.left)/r.width*m.c-s.x-.5,dy=(e.clientY-r.top)/r.height*m.r-s.y-.5;if(Math.max(Math.abs(dx),Math.abs(dy))<.5)return;unlock();move(Math.abs(dx)>Math.abs(dy)?dx>0?'d':'g':dy>0?'b':'h')}); // toucher le terrain marche aussi
    slots.forEach((e,i)=>tap(e,()=>{if(busy||over||!prog[i])return;sfx.pop();if(o.rep&&prog[i][1]<4&&!(miss>1&&prog[i][0]!==runs(m.sol)[i]?.[0])){prog[i][1]++;say('d_'+prog[i][1])}else prog.splice(i,1);draw();light()}));
    if(goB)tap(goB,async()=>{
      if(busy||over)return;if(!prog.length)return ctx.repeat();
      busy=true;clearTimeout(idle);hush();dark();goB.disabled=true;sfx.vroom();let bad='';
      run:for(let i=0;i<prog.length;i++){slots.forEach((e,j)=>e.classList.toggle('now',j===i));for(let n=0;n<prog[i][1];n++){if(!await show1(prog[i][0])){slots[i].classList.add('bad');bad='ch_mur';break run}if(homeOk(m,s))return win();await wait(90)}}
      miss++;sfx.no();await say(bad||(is(m.goal,s.x,s.y)?'ch_amis':'ch_loin'));back(true);busy=false;goB.disabled=false;draw();light();
    });
  }));
  await wait(500);await say('ch_sauve',150,praise());return[null,live1?caught<3:!miss];
}};
if(S.chv!==2){S.chv=2;S.lv.chemin=S.age==='g'?3:0;if(S.seen)delete S.seen.chemin} // jeu refait : on repart au début, avec une nouvelle démonstration
