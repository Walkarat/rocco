// Version iPad : installation sur l'écran d'accueil, jeu sans internet, sauvegarde des voix.
(()=>{
const installed=navigator.standalone||matchMedia('(display-mode:standalone)').matches;
window.IPAD={
  nomic:"Rocco n'a pas accès au micro. Fermez le jeu, rouvrez-le et touchez « Autoriser ». Sinon : Réglages de l'iPad, Safari, Micro.",
  row:'<div class="row"><div><b>Bloquer l\'iPad sur le jeu</b><span>Dans Réglages, Accessibilité, activez « Accès guidé ». Ensuite, dans le jeu, appuyez trois fois sur le bouton principal</span></div></div>',
  backup(b,pack,name,st){let f=null;b.onclick=async()=>{
    if(!f){st('Préparation du fichier…');f=new File([await pack()],name,{type:'application/json'})}
    if(navigator.canShare?.({files:[f]})){
      try{await navigator.share({files:[f]});st('Fichier sauvegardé.');f=null;b.textContent='Sauvegarder'}
      catch(e){if(e.name==='AbortError'){st('');return}b.textContent='Enregistrer le fichier';st('Le fichier est prêt : touchez « Enregistrer le fichier ».')}
      return}
    const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);st('Fichier téléchargé.');
  }}
};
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
