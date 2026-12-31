// Version iPad : installation sur l'écran d'accueil, jeu sans internet, sauvegarde des voix.
(()=>{
const installed=navigator.standalone||matchMedia('(display-mode:standalone)').matches;
window.IPAD={
  nomic:"Rocco n'a pas accès au micro. Fermez le jeu, rouvrez-le et touchez « Autoriser ». Sinon : Réglages de l'iPad, Safari, Micro.",
  row:'<div class="row"><div><b>Bloquer l\'iPad sur le jeu</b><span>Dans Réglages, Accessibilité, activez « Accès guidé ». Ensuite, dans le jeu, appuyez trois fois sur le bouton principal</span></div></div><div class="row"><div><b>Tester le son</b><span id="tsr">Rocco doit dire bonjour</span></div><button class="btn alt" id="tso">Tester</button></div>',
  backup(b,pack,name,st){let f=null;b.onclick=async()=>{
    if(!f){st('Préparation du fichier…');f=new File([await pack()],name,{type:'application/json'})}
    if(navigator.canShare?.({files:[f]})){
      try{await navigator.share({files:[f]});st('Fichier sauvegardé.');f=null;b.textContent='Sauvegarder'}
      catch(e){if(e.name==='AbortError'){st('');return}b.textContent='Enregistrer le fichier';st('Le fichier est prêt : touchez « Enregistrer le fichier ».')}
      return}
    const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);st('Fichier téléchargé.');
  }}
};
/* Son : iOS coupe les sons d'un jeu web quand l'iPad est en silencieux, sauf si un élément audio joue.
   On joue donc un silence en boucle, relancé à chaque toucher et arrêté pendant l'enregistrement. */
const wav=()=>{const n=8000,b=new DataView(new ArrayBuffer(44+n*2)),w=(o,t)=>[...t].forEach((c,i)=>b.setUint8(o+i,c.charCodeAt(0)));
  w(0,'RIFF');b.setUint32(4,36+n*2,true);w(8,'WAVEfmt ');b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,8000,true);b.setUint32(28,16000,true);b.setUint16(32,2,true);b.setUint16(34,16,true);w(36,'data');b.setUint32(40,n*2,true);
  return URL.createObjectURL(new Blob([b.buffer],{type:'audio/wav'}))};
const mute=document.createElement('audio');mute.loop=true;mute.preload='auto';mute.disableRemotePlayback=true;mute.setAttribute('playsinline','');mute.setAttribute('x-webkit-airplay','deny');mute.src=wav();
let err='',checking=false;
const wake=e=>{
  if(typeof AC==='undefined')return;
  if(e.target.closest?.('#sr')||MIC)mute.pause();else if(mute.paused)mute.play().then(()=>{err=''},x=>{err=x.name});
  if(AC.state!=='running')AC.resume().catch(()=>{});
  if(checking)return;checking=true;const t=AC.currentTime; // moteur annoncé « en marche » mais figé : on le relance
  setTimeout(()=>{checking=false;if(!document.hidden&&AC.currentTime===t)AC.suspend().catch(()=>{}).then(()=>AC.resume()).catch(()=>{})},400);
};
for(const n of['touchend','click'])document.addEventListener(n,wake,true);
document.addEventListener('visibilitychange',()=>{if(document.hidden)mute.pause()});
document.addEventListener('click',e=>{if(e.target.id!=='tso')return;const o=document.querySelector('#tsr'),t=AC.currentTime;say('hello');
  setTimeout(()=>{const ok=AC.state==='running'&&AC.currentTime>t;o.textContent=(ok?"Le jeu envoie bien le son. Si vous n'entendez rien : montez le volume avec les boutons de l'iPad pendant que Rocco parle, et coupez le Bluetooth.":"Le son est bloqué. Fermez complètement le jeu, puis rouvrez-le.")+` (${AC.state}, ${AC.sampleRate}, ${mute.paused?'arrêt':'lecture'}${err?', '+err:''})`},1500)});
const box=document.createElement('div');box.id='ipad';document.body.append(box);
const css=document.createElement('style');css.textContent=`#ipad{position:fixed;z-index:99;left:0;right:0;top:0;display:flex;justify-content:center;pointer-events:none;font-size:18px}#ipad>div{pointer-events:auto;background:#fff;border-radius:22px;padding:16px 22px;margin:16px;max-width:620px;box-shadow:0 6px 24px #0005;display:flex;gap:18px;align-items:center}#ipad p{margin:0}#ipad button{flex:none;background:#1d2430;color:#fff;border-radius:14px;padding:12px 18px;font-weight:700}#ipad svg{width:22px;height:26px;vertical-align:-5px}`;document.head.append(css);
const note=(t,b)=>{box.innerHTML=t?`<div role="status"><p>${t}</p>${b?`<button>${b}</button>`:''}</div>`:'';const x=box.querySelector('button');if(x)x.onclick=()=>note('')};
const debut=()=>!document.querySelector('#app')?.className||document.querySelector('#sp');
document.addEventListener('click',e=>{if(e.target.closest?.('#sp'))note('')},true); // jamais par-dessus le jeu
const share='<svg viewBox="0 0 22 26" fill="none" stroke="#1e78d0" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Partager"><path d="M7 10H3v14h16V10h-4M11 17V2M6.5 6.5L11 2l4.5 4.5"/></svg>';
const seen=localStorage.getItem('rocco-pret');
if(!installed)note(`<b>Parents :</b> pour installer le jeu, touchez ${share} en haut de Safari, puis « Sur l'écran d'accueil ». Ouvrez-le ensuite avec sa nouvelle icône.`,'Plus tard');
else if(!seen)note('Première ouverture : gardez le wifi, Rocco prépare le jeu…');
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{
  if(installed&&!seen){localStorage.setItem('rocco-pret','1');if(debut())note('Le jeu est installé. Il marche maintenant sans internet.','OK')}
}).catch(()=>{if(installed&&!seen&&debut())note("Le jeu n'est pas encore prêt sans internet. Rouvrez-le avec le wifi.",'OK')});
})();
