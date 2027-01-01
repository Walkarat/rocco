// Le chemin de Rocco : l'enfant pose des flèches, puis la moto suit le programme. Premiers pas de la programmation.
const DIR={d:[1,0,0],b:[0,1,90],g:[-1,0,180],h:[0,-1,-90]}; // dx, dy, angle
const ARROW='<svg viewBox="0 0 100 100"><path d="M12 38h38V16l40 34-40 34V62H12z" fill="currentColor" stroke="#1d2430" stroke-width="5" stroke-linejoin="round"/></svg>';
// niveau : colonnes, lignes, longueur min et max du trajet, virages min et max, rochers, pièces, répétitions
const MAPS=[[3,1,2,2,0,0,0,0],[5,1,3,4,0,0,0,0],[3,3,2,4,1,1,0,0],[4,3,4,5,1,1,1,0],[4,3,4,6,1,3,3,0],[5,4,5,7,2,4,5,0],[5,4,5,8,1,4,4,1],[6,4,7,10,2,5,6,2],[6,3,4,7,0,1,0,0,1],[6,4,6,10,2,3,6,0,1]];
/** Plus court trajet qui passe par toutes les pièces avant l'étoile ; à longueur égale, le moins de virages. */
function solve(m,from=m.start,got=0){
  const key=(x,y,k,d)=>[x,y,k,d].join(),full=(1<<m.gems.length)-1,pick=(x,y,k)=>{const i=m.gems.findIndex(g=>g[0]===x&&g[1]===y);return i<0?k:k|1<<i};
  const q=[[from[0],from[1],pick(from[0],from[1],got),'',0]],best=new Map();let out=null;
  while(q.length){
    const[x,y,k,p,t]=q.shift();if(out&&p.length>out.p.length)break;
    if(x===m.goal[0]&&y===m.goal[1]){if(k===full&&(!out||t<out.t))out={p,t};if(k!==full&&p)continue;if(k===full)continue}
    for(const d in DIR){const a=x+DIR[d][0],b=y+DIR[d][1];if(a<0||b<0||a>=m.c||b>=m.r||m.rocks.some(o=>o[0]===a&&o[1]===b))continue;
      const n=t+(p&&p.at(-1)!==d?1:0),kk=pick(a,b,k),id=key(a,b,kk,d),o=best.get(id);if(o&&(o[0]<p.length+1||o[1]<=n))continue;best.set(id,[p.length+1,n]);q.push([a,b,kk,p+d,n])}
  }
  return out;
}
function makeMap(L){
  const[c,r,lo,hi,t0,t1,rk,gm,rep]=MAPS[L];
  for(let tries=0;tries<4000;tries++){
    const cells=shuffle(range(0,c*r-1)).map(i=>[i%c,Math.floor(i/c)]),m={c,r,rep:!!rep,start:r===1?[0,0]:cells.pop(),goal:null,gems:[],rocks:[]};
    if(r===1){const n=lo+rnd(hi-lo+1);m.goal=[n,0]}else m.goal=cells.pop();
    m.gems=cells.splice(0,gm);m.rocks=cells.splice(0,rk);
    const s=solve(m);if(s&&s.p.length>=lo&&s.p.length<=hi&&s.t>=t0&&s.t<=t1){m.sol=s.p;return m}
  }
  return{c:3,r:1,rep:!!rep,start:[0,0],goal:[2,0],gems:[],rocks:[],sol:'dd'};
}
const runs=p=>p?p.match(/(.)\1*/g).flatMap(x=>{const o=[];for(let n=x.length;n>0;n-=4)o.push([x[0],Math.min(4,n)]);return o}):[];
G.chemin={w:'circuit',ico:()=>`<b class="arw">${ARROW}</b>`,async round(){
  const L=lv('chemin'),m=makeMap(L),max=m.rep?runs(m.sol).length:m.sol.length+(L>3?2:1),keys=L<2?['d']:['g','h','b','d'];
  const at=(x,y)=>`left:${x/m.c*100}%;top:${y/m.r*100}%`;
  put(`<div class="prog"><div class="map" style="--c:${m.c};--r:${m.r}">${range(0,m.c*m.r-1).map(i=>`<u style="${at(i%m.c,Math.floor(i/m.c))}"></u>`).join('')}${m.rocks.map(([x,y])=>`<span class="rk" style="${at(x,y)}">${ic('rock')}</span>`).join('')}${m.gems.map(([x,y])=>`<span class="gem" style="${at(x,y)}"><img src="${coinUrl()}" alt="" draggable="false"></span>`).join('')}<span class="goal" style="${at(...m.goal)}">${ic('star')}</span><span class="me" style="${at(...m.start)}"><svg viewBox="-16 -16 32 32">${TOPMOTO}</svg></span></div>
  <div class="strip2" style="--n:${max}">${range(1,max).map(()=>'<button class="slot" aria-label="Case du programme"></button>').join('')}</div>
  <div class="keys">${keys.map(k=>`<button class="key k${k}" data-k="${k}" aria-label="${{d:'à droite',g:'à gauche',h:'en haut',b:'en bas'}[k]}"><i style="transform:rotate(${DIR[k][2]}deg)">${ARROW}</i></button>`).join('')}<button class="rb go" id="pgo" aria-label="Partir">${ui('ok')}</button></div></div>`);
  const me=$('.me'),slots=$$('.slot'),go=$('#pgo'),gems=$$('.gem');let prog=[],busy=false,miss=0,over=false,ang=0;
  const face=d=>{let a=DIR[d][2];while(a-ang>180)a-=360;while(a-ang<-180)a+=360;ang=a;me.firstChild.style.transform=`rotate(${a}deg)`};
  const spot=(x,y)=>{me.style.left=x/m.c*100+'%';me.style.top=y/m.r*100+'%'};
  const draw=()=>{slots.forEach((s,i)=>{const p=prog[i];s.className='slot'+(p?' k'+p[0]:'')+(i===prog.length?' cur':'');s.innerHTML=p?`<i style="transform:rotate(${DIR[p[0]][2]}deg)">${ARROW}</i>${m.rep?`<b>×${p[1]}</b>`:''}`:''})};
  const want=()=>m.rep?runs(m.sol):[...m.sol].map(x=>[x,1]);
  // prochaine bonne action : une flèche à poser, une case à corriger, ou le départ
  const next=()=>{
    if(busy||over)return null;
    if(!m.rep){ // tout trajet correct est accepté : on suit ce que l'enfant a déjà posé
      let[x,y]=m.start,k=0;const grab=()=>{const i=m.gems.findIndex(g=>g[0]===x&&g[1]===y);if(i>=0)k|=1<<i};
      for(let i=0;i<prog.length;i++){const d=DIR[prog[i][0]];x+=d[0];y+=d[1];if(x<0||y<0||x>=m.c||y>=m.r||m.rocks.some(o=>o[0]===x&&o[1]===y))return slots[i];grab()}
      const s=solve(m,[x,y],k);if(x===m.goal[0]&&y===m.goal[1]&&k===(1<<m.gems.length)-1)return go;
      if(!s||s.p.length>max-prog.length)return slots[prog.length-1]||null;return $(`[data-k="${s.p[0]}"]`);
    }
    const w=want();for(let i=0;i<w.length;i++){if(!prog[i])return $(`[data-k="${w[i][0]}"]`);if(prog[i][0]!==w[i][0]||prog[i][1]!==w[i][1])return slots[i]}
    return go;
  };
  const light=()=>{$$('.hint').forEach(x=>x.classList.remove('hint'));if(miss>1||L<1)next()?.classList.add('hint')};
  ctx.hint=next;ctx.repeat=()=>say('chemin',m.gems.length?[200,'ch_pieces']:[],m.rep?[200,'ch_rep']:[]);if(!ctx.demo)ctx.repeat();draw();light();
  await live(new Promise(done=>{
    $$('.key').forEach(b=>tap(b,()=>{if(busy||over)return;if(prog.length>=max){sfx.no();slots.forEach(s=>s.classList.add('no'));setTimeout(()=>slots.forEach(s=>s.classList.remove('no')),500);return}prog.push([b.dataset.k,1]);sfx.pop();say('dir_'+b.dataset.k);draw();light()}));
    slots.forEach((s,i)=>tap(s,()=>{if(busy||over||!prog[i])return;sfx.pop();if(m.rep&&prog[i][1]<4&&!(miss>1&&prog[i][0]!==want()[i]?.[0])){prog[i][1]++;say('d_'+prog[i][1])}else prog.splice(i,1);draw();light()}));
    tap(go,async()=>{
      if(busy||over||!prog.length){if(!busy&&!over)ctx.repeat();return}
      busy=true;hush();$$('.hint').forEach(x=>x.classList.remove('hint'));go.disabled=true;let[x,y]=m.start,bad='',k=0;sfx.vroom();
      run:for(let i=0;i<prog.length;i++){slots.forEach((s,j)=>s.classList.toggle('now',j===i));
        for(let n=0;n<prog[i][1];n++){const d=prog[i][0],a=x+DIR[d][0],b=y+DIR[d][1];face(d);tone(85,0,.35,'sawtooth',.04,170);
          if(a<0||b<0||a>=m.c||b>=m.r||m.rocks.some(o=>o[0]===a&&o[1]===b)){spot(x+DIR[d][0]*.3,y+DIR[d][1]*.3);await wait(260);sfx.no();spot(x,y);slots[i].classList.add('bad');bad='ch_mur';await wait(300);break run}
          x=a;y=b;spot(x,y);await wait(430);const g=m.gems.findIndex(o=>o[0]===x&&o[1]===y);if(g>=0&&!(k>>g&1)){k|=1<<g;gems[g].classList.add('got');tone(880,0,.14,'triangle',.12,1175)}
        }}
      if(!bad&&(x!==m.goal[0]||y!==m.goal[1]))bad='ch_loin';else if(!bad&&k!==(1<<m.gems.length)-1)bad='ch_pieces';
      if(!bad){over=true;$('.goal').classList.add('yes');sfx.ok();confetti(18);done();return}
      miss++;await say(bad);ang=0;me.firstChild.style.transform='';spot(...m.start);gems.forEach(g=>g.classList.remove('got'));busy=false;go.disabled=false;draw();light();
    });
  }));
  await say(praise());return[null,!miss];
}};
