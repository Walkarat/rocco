// Dessins originaux : Rocco, sa moto et les quatre mondes.
const urls={};
function ic(n,cls=''){ // illustration en image isolée (évite les conflits d'identifiants SVG)
  urls[n]??=URL.createObjectURL(new Blob([`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="256" height="256">${ICONS[n]||''}</svg>`],{type:'image/svg+xml'}));
  return `<img class="ic ${cls}" src="${urls[n]}" alt="" draggable="false">`;
}
const wd=(w,cls)=>ic(FR.words[w][0],cls);

const HEAD=`<g class="head">
<path d="M92 52l-14-12 2 18-16-6 6 18z" fill="#ff8a3c"/>
<path d="M84 74c0-30 22-46 50-46 32 0 54 16 54 42 0 22-16 34-44 34h-26c-22 0-34-10-34-30z" fill="#46b86a"/>
<path d="M118 104c40 4 70-6 70-34 4 34-18 48-50 46z" fill="#2f9a55"/>
<path class="jaw" d="M126 88c20 6 42 4 56-6-4 18-18 26-34 24-12-2-20-8-22-18z" fill="#7c2438"/>
<path class="jaw" d="M136 98c10-5 24-4 32 2-10 8-24 8-32-2z" fill="#ff7d8c"/>
<path d="M130 88l5 7 5-6zM158 90l5 6 5-8z" fill="#fff"/>
<path d="M80 62c2-34 26-48 54-48 26 0 40 14 42 32-32-6-66 0-96 16z" fill="#e8372c"/>
<path d="M112 17c10-3 20-3 28-2l8 29c-9 0-18 1-27 3z" fill="#fff"/>
<path d="M80 62c30-14 64-22 98-16l2 8c-36-6-68 2-98 18z" fill="#a81f1d"/>
<ellipse cx="136" cy="66" rx="13" ry="14" fill="#fff"/><g class="eye"><circle cx="140" cy="67" r="7.500" fill="#1d2430"/><circle cx="143" cy="64" r="2.500" fill="#fff"/></g>
<circle cx="178" cy="70" r="2.500" fill="#1f6b3b"/><circle cx="118" cy="84" r="7" fill="#ff9d8a" opacity=".7"/></g>`;
const ROCCO=`<svg class="rocco" viewBox="0 0 220 220" aria-hidden="true"><ellipse cx="112" cy="208" rx="62" ry="8" fill="#0003"/>
<path d="M74 150c-26 0-44 12-62 4 6 28 40 40 72 32z" fill="#2f9a55"/>
<path d="M66 134l-16-6 8 16-16 2 14 10z" fill="#ff8a3c"/>
<path d="M76 192c-6-46 4-92 42-96 34-2 46 26 42 58-3 26-16 42-44 44z" fill="#46b86a"/>
<path d="M112 116c26-6 42 10 40 36-2 24-14 38-36 40-16-22-20-54-4-76z" fill="#ffe9b0"/>
<path d="M84 180h32v24c0 5-32 5-34 0zM122 184h26c6 6 12 14 8 20h-34z" fill="#2f9a55"/>
<path class="arm" d="M134 132c14-4 26 2 32-6 6 8-2 20-14 20-8 2-16 0-20-4z" fill="#2f9a55"/>
${HEAD}</svg>`;
const wheel=(x)=>`<g class="wheel" style="transform-origin:${x}px 168px"><circle cx="${x}" cy="168" r="33" fill="#262b38"/><circle cx="${x}" cy="168" r="20" fill="#d6dde6"/><path d="M${x-20} 168h40M${x} 148v40M${x-14} 154l28 28M${x+14} 154l-28 28" stroke="#7a8597" stroke-width="3"/><circle cx="${x}" cy="168" r="6" fill="#e8372c"/></g>`;
const RIDER=`<svg class="rider" viewBox="0 0 300 210" aria-hidden="true"><ellipse cx="150" cy="202" rx="125" ry="7" fill="#0003"/>
<path d="M70 104c-28 0-44 4-60-8 0 24 30 40 66 34z" fill="#2f9a55"/>
<path d="M78 134c-4-32 10-56 40-58 26 0 36 18 34 40l-8 30z" fill="#46b86a"/>
<path d="M112 90c22-2 34 10 32 28l-8 24h-22c-8-18-10-36-2-52z" fill="#ffe9b0"/>
${wheel(62)}${wheel(238)}
<path d="M62 168l46-32h70l60 32M196 94l42 74" stroke="#5a6475" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M40 126c10-14 40-14 66-8h32c14-16 44-22 62-8l6 18c-20 22-60 30-90 26-30-4-62-8-76-28z" fill="#ffc21a"/>
<path d="M40 126c20 14 80 24 166 2-20 22-60 30-90 26-30-4-62-8-76-28z" fill="#e99a00"/>
<path d="M50 122c18-10 42-8 58-4l26 0c-10 10-66 14-84 4z" fill="#3a2b2b"/>
<circle cx="140" cy="160" r="15" fill="#8d98a8"/><circle cx="140" cy="160" r="7" fill="#5a6475"/>
<path d="M126 172H70" stroke="#aeb8c6" stroke-width="9" stroke-linecap="round"/>
<path d="M196 96l-14-16" stroke="#262b38" stroke-width="8" stroke-linecap="round"/><path d="M204 100c12-2 18 4 18 12l-16 6z" fill="#fff3b8"/>
<path d="M130 100c18 0 34-4 52-16" stroke="#2f9a55" stroke-width="13" stroke-linecap="round" fill="none"/>
<path d="M112 138c14 0 26 4 26 22" stroke="#2f9a55" stroke-width="15" stroke-linecap="round" fill="none"/>
<g transform="translate(14 -14) scale(.95)">${HEAD}</g></svg>`;
// Moto vue du dessus, tournée vers la droite (jeu de tracé)
const TOPMOTO=`<rect x="-11" y="-2.200" width="7" height="4.400" rx="2" fill="#262b38"/><rect x="5" y="-2" width="7" height="4" rx="2" fill="#262b38"/><rect x="-7" y="-3.500" width="14" height="7" rx="3.500" fill="#ffc21a"/><path d="M5-6.500L6 0 5 6.500" stroke="#262b38" stroke-width="1.600" fill="none" stroke-linecap="round"/><path d="M0-3l5-3M0 3l5 3" stroke="#46b86a" stroke-width="2.200" stroke-linecap="round"/><path d="M-6 0l-6 0" stroke="#46b86a" stroke-width="2.600" stroke-linecap="round"/><circle cx="-1" cy="0" r="4.600" fill="#e8372c"/><path d="M-5.300-1.200h8.400v2.400h-8.400z" fill="#fff"/><path d="M2-3a4.600 4.600 0 0 1 0 6z" fill="#3a2b2b"/>`;

const cloud=(x,y,s,c='#fff',d=0)=>`<g transform="translate(${x} ${y}) scale(${s})"><path class="drift" style="animation-delay:-${d}s" d="M0 40c-26 0-30-34-4-36C0-20 44-24 54 0c24-8 42 10 34 28 14 2 12 12 0 12z" fill="${c}"/></g>`;
const acacia=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6 0c2-40-10-60-34-84l8-4c16 14 28 26 34 44 4-22 16-40 34-52l6 6C20-66 8-40 10 0z" fill="#7a4a2b"/><path d="M-90-84c10-30 50-38 88-36 40-4 84 6 92 34-30 12-150 14-180 2z" fill="#5a9a3c"/><path d="M-90-84c40 8 140 8 180-2-30 14-150 16-180 2z" fill="#3c7a30"/></g>`;
const fern=(x,y,s,c='#1f8a5b')=>`<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><path d="M0 0C-10-50-50-80-90-70-60-50-30-30 0 0zM0 0C10-60 50-90 92-76 60-54 30-30 0 0zM0 0C-16-60-20-100 4-130 24-96 14-50 0 0z"/></g>`;
const stars=(n,seed)=>Array.from({length:n},(_,i)=>{const r=k=>{const v=Math.sin((i+1)*k*seed)*43758.5;return v-Math.floor(v)};return `<circle class="${i%4?'':'twk'}" style="animation-delay:-${i%7*.4}s" cx="${(r(12.9)*1200).toFixed()}" cy="${(r(78.2)*620).toFixed()}" r="${(1.5+r(3.7)*3).toFixed(1)}"/>`}).join('');
const range2=n=>Array.from({length:n},(_,i)=>i);
const SC={
savane:`<defs><linearGradient id="sa" x2="0" y2="1"><stop stop-color="#ffb23e"/><stop offset="1" stop-color="#ffe58c"/></linearGradient></defs><path fill="url(#sa)" d="M0 0h1200v800H0z"/><circle cx="900" cy="300" r="120" fill="#fff4c4"/><circle cx="900" cy="300" r="88" fill="#ff8f3d"/>${cloud(180,130,1.5,'#fff3cf')}${cloud(620,90,1,'#fff3cf',9)}
<path d="M0 470c160-70 300-60 460-10s420-70 740 0v340H0z" fill="#e99b3c"/><path d="M0 560c240-60 420-30 640 0s380-30 560-20v260H0z" fill="#cf7a2c"/>${acacia(1010,590,1.3)}${acacia(170,560,.9)}
<path d="M0 660c300-50 700-50 1200-10v150H0z" fill="#86a838"/><path d="M0 720c300-30 800-40 1200 0v80H0z" fill="#64892a"/>`,
circuit:`<defs><linearGradient id="ci" x2="0" y2="1"><stop stop-color="#1e9be8"/><stop offset="1" stop-color="#bfeaff"/></linearGradient></defs><path fill="url(#ci)" d="M0 0h1200v800H0z"/>${cloud(140,120,1.7)}${cloud(760,80,1.3,'#fff',12)}${cloud(1000,210,1,'#fff',5)}
<path d="M0 480c200-90 380-70 560-10s440-80 640-10v340H0z" fill="#5fc46a"/><path d="M0 540c300-50 820-50 1200 0v260H0z" fill="#3da552"/>
<g>${[90,210,330,870,990,1110].map((x,i)=>`<path d="M${x} 560V430" stroke="#e8eef4" stroke-width="7"/><path class="flag" d="M${x} 432c22-12 40 12 64 0v38c-24 12-42-12-64 0z" fill="${['#e8372c','#ffc21a','#fff'][i%3]}"/>`).join('')}</g>
<path d="M0 590h1200v210H0z" fill="#434b5c"/><path d="M0 578h1200v22H0z" fill="#fff"/><path d="M0 589h1200" stroke="#e8372c" stroke-width="22" stroke-dasharray="50 50"/><path d="M0 705h1200" stroke="#fff" stroke-width="12" stroke-dasharray="80 60"/>`,
volcan:`<defs><linearGradient id="vo" x2="0" y2="1"><stop stop-color="#ff6f61"/><stop offset="1" stop-color="#ffd0a1"/></linearGradient></defs><path fill="url(#vo)" d="M0 0h1200v800H0z"/>${cloud(560,60,1.9,'#b5545a')}${cloud(690,20,1.4,'#c9666a',7)}${cloud(90,200,1.2,'#ffc0a8',3)}
<path d="M260 640L540 200h130l300 440z" fill="#7b3b46"/><path d="M670 200l300 440H700l-60-180z" fill="#5c2937"/><path d="M536 206c30 16 100 16 138 0l26 40c-24 20-20 60-40 84-22 24-20-50-46-50-24 0-14 110-42 116-26 4-6-100-32-112-12-6-20-20-30-38z" fill="#ffb01f"/><ellipse cx="605" cy="204" rx="66" ry="12" fill="#ffe27a"/>
<path d="M0 560c200-60 420 10 620 10s400-60 580-20v250H0z" fill="#2f9a6a"/><path d="M0 660c260-50 860-40 1200 0v140H0z" fill="#1c7552"/>${fern(80,720,1.5)}${fern(1120,720,1.7)}${fern(950,690,.8,'#2bab74')}${fern(260,690,.7,'#2bab74')}`,
espace:`<path fill="#101d52" d="M0 0h1200v800H0z"/><path d="M0 260c300-140 700 120 1200-120v240C800 560 400 260 0 460z" fill="#1a2f78"/><g fill="#fff">${stars(70,1.37)}</g>
<g><circle cx="930" cy="230" r="96" fill="#ff8a4c"/><path d="M930 134a96 96 0 0 1 30 187c40-60 30-140-30-187z" fill="#d95f34"/><path d="M850 200c50 16 90 14 150-4M838 250c60 20 120 18 182-6" stroke="#ffb27a" stroke-width="12" fill="none"/><ellipse cx="930" cy="232" rx="170" ry="30" fill="none" stroke="#ffe08a" stroke-width="14" transform="rotate(-16 930 232)" stroke-dasharray="455 240" stroke-dashoffset="-335"/></g>
<circle cx="230" cy="190" r="46" fill="#4fd0d6"/><path d="M230 144a46 46 0 0 1 12 90c20-30 14-66-12-90z" fill="#2b9fb0"/>
<path d="M0 650c280-90 860-100 1200-10v160H0z" fill="#aab6d8"/><path d="M0 720c320-60 840-60 1200 0v80H0z" fill="#8391bd"/><g fill="#8391bd"><ellipse cx="270" cy="660" rx="60" ry="13"/><ellipse cx="860" cy="650" rx="80" ry="15"/><ellipse cx="560" cy="630" rx="36" ry="8"/></g>`,
pre:`<defs><linearGradient id="pr" x2="0" y2="1"><stop stop-color="#5cc3f0"/><stop offset="1" stop-color="#fff0c2"/></linearGradient></defs><path fill="url(#pr)" d="M0 0h1200v800H0z"/><circle cx="160" cy="150" r="66" fill="#ffd34d"/>${cloud(420,110,1.5)}${cloud(860,90,1.2,'#fff',8)}
<path d="M0 420c220-110 420-60 640-10s360-90 560-30v430H0z" fill="#8fce6a"/><path d="M0 520c300-70 760-60 1200 0v290H0z" fill="#68b64f"/><path d="M700 505c-60 60 60 90-60 160-70 40-200 70-260 145h420c20-90 120-120 110-180-8-50-150-60-100-125z" fill="#f3d9a0"/>`,
foret:`<path fill="#17305c" d="M0 0h1200v800H0z"/><g fill="#fff">${stars(45,1.91)}</g><circle cx="980" cy="130" r="62" fill="#ffeeb0"/>
<g fill="#1d4a5e">${[40,190,330,480,640,790,930,1090].map((x,i)=>`<path d="M${x} ${190+i%3*40}l120 340H${x-120}z"/>`).join('')}</g><g fill="#12384a">${[-20,150,1010,1180].map((x,i)=>`<path d="M${x} ${120+i%2*50}l130 460H${x-130}z"/>`).join('')}</g><path d="M0 510c300-50 800-50 1200 0v300H0z" fill="#1f5a4b"/><path d="M0 610c300-40 800-40 1200 0v200H0z" fill="#174639"/>`,
piece:`<path fill="#f0b46c" d="M0 0h1200v800H0z"/><path d="M0 0h1200v60H0z" fill="#8a5230"/><g fill="#dc9a50">${[150,450,750,1050].map(x=>`<path d="M${x} 60h14v440h-14z"/>`).join('')}</g><rect x="470" y="110" width="260" height="220" rx="14" fill="#8a5230"/><path d="M488 128h224v184H488z" fill="#17305c"/><path d="M594 128h12v184h-12zM488 214h224v12H488z" fill="#8a5230"/><circle cx="660" cy="170" r="20" fill="#ffeeb0"/><path d="M0 500h1200v300H0z" fill="#a5642f"/><path d="M0 560h1200M0 640h1200" stroke="#8a5230" stroke-width="6"/>`,
etang:`<defs><linearGradient id="et" x2="0" y2="1"><stop stop-color="#7fd4f5"/><stop offset="1" stop-color="#e9fbe0"/></linearGradient></defs><path fill="url(#et)" d="M0 0h1200v800H0z"/>${cloud(200,90,1.4)}${cloud(820,130,1.2,'#fff',6)}<path d="M0 360c240-90 440-20 640-20s400-60 560-10v480H0z" fill="#7cc55e"/><path d="M0 450c300-40 800-40 1200 0v360H0z" fill="#58a94a"/><ellipse cx="800" cy="560" rx="380" ry="100" fill="#2b8fc4"/><ellipse cx="800" cy="552" rx="360" ry="86" fill="#48b3e0"/><path d="M620 540c40-12 80-12 120 0M860 580c40-12 80-12 120 0" stroke="#bfeaff" stroke-width="7" fill="none" stroke-linecap="round"/><g fill="#2f9a55"><path d="M1100 560c-4-70 0-130 14-170 6 50 6 120 2 170zM1134 566c2-50 14-100 34-130 0 50-10 100-20 130z"/><ellipse cx="560" cy="600" rx="46" ry="13"/></g>`,
chateau:`<path fill="#3f6fb0" d="M0 0h1200v800H0z"/><g fill="#355f9a">${range2(8).map(i=>`<path d="M${i*160+(i%2)*10} 0h70v500h-70z"/>`).join('')}</g>${[180,600,1020].map(x=>`<path d="M${x-60} 340V170a60 60 0 0 1 120 0v170z" fill="#ffe08a"/><path d="M${x-46} 326V172a46 46 0 0 1 92 0v154z" fill="#13224f"/><circle cx="${x+14}" cy="180" r="13" fill="#fff4c4"/>`).join('')}<path d="M0 500h1200v300H0z" fill="#d8dfe8"/><path d="M0 500h1200v14H0z" fill="#b4bfcc"/><path d="M360 514h480l160 286H200z" fill="#e8372c"/><path d="M400 514h400l140 286H260z" fill="#c22a21"/>`,
nuit:`<path fill="#13224f" d="M0 0h1200v800H0z"/><g fill="#fff">${stars(80,2.11)}</g><circle cx="940" cy="190" r="86" fill="#ffeeb0"/><circle cx="905" cy="170" r="74" fill="#13224f"/><path d="M0 560c260-90 600-20 1200-60v300H0z" fill="#1d3b5f"/><path d="M0 660c300-60 800-50 1200 0v140H0z" fill="#17314a"/>`};
const scene=n=>`<svg class="scene" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${SC[n]}</svg>`;
const tableau=([bg,it])=>`${scene(bg)}<div class="items">${it.map(([n,x,b,z,flip],i)=>`<span style="left:${x}%;bottom:${b}%;--z:${z};--d:${i}">${ic(n,['','flip','light'][flip||0])}</span>`).join('')}</div>`; // décor + personnages
const UI={home:'<path d="M12 3L2 12h3v8h5v-6h4v6h5v-8h3z"/>',back:'<path d="M15 4L6 12l9 8z"/>',next:'<path d="M9 4l9 8-9 8z"/>',ok:'<path d="M4 13l5 5L20 6" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',again:'<path d="M19 12a7 7 0 1 1-2.500-5.400" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M20 2v7h-7z"/>',lock:'<path d="M7 10V7a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="2.500"/><rect x="4" y="10" width="16" height="11" rx="3"/>',ear:'<path d="M3 9v6h4l6 5V4L7 9z"/><path d="M16 8a5 5 0 0 1 0 8M18.500 5a9 9 0 0 1 0 14" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>'};
const ui=n=>`<svg class="ui" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${UI[n]}</svg>`;
