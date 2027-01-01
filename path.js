// Progression : quels jeux sont ouverts, et démonstration de Rocco avant chaque nouveau jeu.
if(S.v!==3){S.v=3;S.lv={};S.seen={};S.open=null;S.path=S.path||'auto'} // nouvelle échelle de niveaux ; collection, lettres apprises et voix sont gardées
S.seen=S.seen||{};
// jeu : conditions [autre jeu, niveau atteint]. Sans condition, le jeu est ouvert dès le début.
const NEED={tamtam:[['chasse',1]],son:[['tamtam',1]],mots:[['trace',1]],fusion:[['son',1],['chasse',2]],lire:[['fusion',2],['mots',1]],
  nourrir:[['compter',1]],flash:[['compter',2]],ordre:[['compter',2],['chiffres',1]],addition:[['nourrir',2],['compter',3]]};
const isOpen=g=>S.path==='all'||!!S.force?.[g]||(NEED[g]||[]).every(([k,n])=>lv(k)>=n);
const openGames=()=>Object.keys(G).filter(isOpen);
function newlyOpen(){const now=openGames(),old=S.open||now;S.open=now;save();return now.filter(g=>!old.includes(g))}
const STEPS={ // ce que l'enfant fait à chaque niveau (affiché aux parents)
  chemin:['Sauver deux amis','Le trampoline','Un poursuivant !','Prévoir son chemin avant de partir','La clé ou le tourbillon','Prévoir avec un trampoline ou un tourbillon','Trois amis et un poursuivant','Prévoir un long trajet','Répéter : une flèche vaut 2, 3 ou 4 pas','Le grand plan : tout à la fois'],
  alphabet:['Écoute libre : il touche, Rocco nomme'],
  chasse:['2 lettres au choix','2 lettres','3 lettres','3 lettres, dont une qui se ressemble','4 lettres','5 lettres qui se ressemblent','Retrouver la minuscule, 4 lettres','Minuscules qui se ressemblent : b, d, p, q'],
  son:['2 images, sons très différents','2 images','3 images','3 images','3 images, sons proches','4 images, sons proches','Les rimes, 3 images','Les rimes, 4 images'],
  tamtam:['Mots en 2 morceaux','1 ou 2 morceaux','1 ou 2 morceaux','Jusqu\'à 3 morceaux','Jusqu\'à 3 morceaux','Jusqu\'à 3 morceaux'],
  trace:['Lettres droites : I, L, T…','Plus de lettres','Plus de lettres','Lettres rondes','Tout l\'alphabet','Tout l\'alphabet'],
  fusion:['MA et MO seulement','Avec L','Avec L, R, S','Avec V, F','Avec P, T, N','Toutes les syllabes','Avec le son OU','Avec OU, ON, OI','Avec AN et IN','Avec CH'],
  mots:['3 lettres, modèle visible','3 lettres, et son prénom','4 lettres','4 lettres','Jusqu\'à 6 lettres','Sans modèle','Mots longs : TORTUE, VOITURE…','Sans modèle, avec des lettres en trop'],
  lire:['Rocco lit d\'abord, 2 images','2 images','3 images','3 images','4 images','Mots qui se ressemblent','Mots longs','Petites phrases, 2 images','Phrases avec « sur » et « sous »','Phrases, 4 images'],
  compter:['Compter 1 à 3 objets, sans question','1 à 3, puis trouver le nombre','Jusqu\'à 5','Jusqu\'à 6','Jusqu\'à 8','Jusqu\'à la limite choisie','Un paquet de dix, jusqu\'à 19','Les dizaines, jusqu\'à 39','Jusqu\'à 69','Jusqu\'à 99'],
  nourrir:['Donner 1 ou 2 pommes','Jusqu\'à 3','Jusqu\'à 4','Jusqu\'à 5','Jusqu\'à 7','Jusqu\'à 10','Compléter jusqu\'à 5','Compléter jusqu\'à 10'],
  plus:['Très différent : 1 contre 5','Très différent','Différence de 2','Le plus ou le moins','Différence de 1','Différence de 1','Comparer 2 nombres écrits','Comparer jusqu\'à 20','3 nombres, jusqu\'à 69','36 ou 63 ?'],
  flash:['1 ou 2 œufs','Jusqu\'à 3','Jusqu\'à 3','Jusqu\'à 4','Jusqu\'à 5','Jusqu\'à 6','Cadre de dix : de 5 à 8','Cadre de dix : de 6 à 10, plus vite'],
  ordre:['Ranger 1, 2, 3','Ranger 1, 2, 3','Jusqu\'à 4','Jusqu\'à 5','5 nombres, départ variable','7 nombres','Compter à l\'envers','De 2 en 2','Ranger des nombres jusqu\'à 69','De 10 en 10'],
  addition:['Voir et compter : on ajoute 1 wagon','On ajoute 1, puis il répond','On ajoute 1 ou 2, le « + » apparaît','Jusqu\'à 6, avec le « + »','Sans compter d\'abord','Jusqu\'à 10','Enlever des wagons','La soustraction, avec le « − »','Ce qu\'il manque pour faire 10','Jusqu\'à 20, sans image'],
  chiffres:['Tracer 1, 2, 3','Plus de chiffres','Plus de chiffres','Plus de chiffres','De 0 à 9','De 0 à 9'],
  motif:['Un sur deux, 2 images','Un sur deux','Avec des doubles','Avec des doubles','Suites de 3','Suites de 3','Trouver l\'image du milieu','Suites de nombres','De 2 en 2, 5 en 5, 10 en 10']};

/* ---- démonstration : une main joue une manche entière, dans le vrai jeu ---- */
const HAND='<svg viewBox="0 0 60 70"><path d="M22 6c5 0 8 3 8 8v18l16 4c6 2 9 6 8 12l-3 13c-1 4-4 6-8 6H25c-4 0-7-2-9-5L5 45c-3-5 3-10 8-6l3 3V14c0-5 2-8 6-8z" fill="#ffd9b0" stroke="#1d2430" stroke-width="3.500" stroke-linejoin="round"/></svg>';
async function demo(g,again){ // again : relance la partie si on passe l'explication
  app.insertAdjacentHTML('beforeend',`<div class="demo"><button class="rb" id="dk" aria-label="Passer l'explication">${ui('next')}</button></div><div class="hand">${HAND}</div>`);
  const veil=$('.demo'),hand=$('.hand');let stop=false,last=null;
  const move=(x,y,ms=700)=>{hand.style.transition=`transform ${ms}ms ease-in-out`;hand.style.transform=`translate(${x}px,${y}px)`;return wait(ms+60)};
  hand.style.transform=`translate(${innerWidth*.5}px,${innerHeight*.95}px)`;
  tap($('#dk'),()=>{stop=true;S.seen[g]=1;save();again()});ctx.demo=true;
  const quiet=async()=>{for(let i=0;i<120&&!stop&&document.body.classList.contains('talk');i++)await wait(80)};
  await (async()=>{
    stage().innerHTML=`<div class="teach eater">${ROCCO}</div>`;await say('regarde',150,'dm_'+g);if(stop)return;
    const round=G[g].round(1),over=round.then(()=>true);let fin=false;over.then(()=>fin=true);
    await wait(500);
    while(!stop&&!fin){
      await quiet();await wait(350);if(stop||fin)break;
      if(ctx.auto){const a=ctx.auto;ctx.auto=null;await a(move,()=>stop);continue}
      const el=ctx.hint?.();if(!el||!el.isConnected){await wait(150);continue}
      const r=el.getBoundingClientRect();await move(r.left+r.width*.5,r.top+r.height*.55,el===last?120:700);last=el;if(stop||fin||!el.isConnected)break;
      hand.firstChild.animate([{transform:'none'},{transform:'scale(.8)'},{transform:'none'}],260);
      el.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:r.left+r.width/2,clientY:r.top+r.height/2}));await wait(420);
    }
    if(!stop)await round;
  })();
  veil.remove();hand.remove();S.seen[g]=1;save();
}
