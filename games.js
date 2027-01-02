/* site root, for links and images */
var AHHB='/';
var AHHL=p=>p;
/* ============================================================
   Ahhsome Games: every game on the site lives in this one list.
   Add a game by adding one entry. It shows up on the Games page
   (/games/) and, if it ranks high enough, on the home page.

   pop   = how popular it is. Higher shows first under "Most popular".
   rec   = how much you recommend it. Higher shows first under "Recommended".
   added = the day it went on the site (YYYY-MM-DD).
   Playtest games don't go here; they live on /playtest/.
   page  = the game's own page on the site (good for Google).
   progress = turns this player's saved game into a short line,
              used for "Your voyage" and "Continue playing".
   ============================================================ */
window.AHH_GAMES=[
  {id:'idleplunder',title:'Idle Plunder',pop:100,rec:100,added:'2026-11-01',page:AHHL('/games/idle-plunder/'),
   progress:s=>s&&s.level?{line:`Isle ${s.level} \u00b7 Level ${(s.prestiges||0)+1}`,t:s.t}:null,
   soon:false,beta:false,href:'/idleplunder/',img:AHHB+'img/iip-cover-card-frame.webp',framed:true,alt:'Idle Plunder cover: a pirate ship sailing between tropical islands, inside a gold frame',
   blurb:'A pirate adventure: raid islands for treasure, upgrade your ship and sail with other players.',saveKey:'plunder-isles-full1',
   about:['Sail around tropical islands with your pirate crew, send them ashore to grab the treasure and outlast the castle guns. Your ship keeps raiding while you are away, so there is always loot waiting when you come back.',
     'Level up as you loot, then prestige for big permanent boosts and start a stronger voyage. Make the game your own with ship skins and decorations like string lights, sandcastles and sea life.',
     'Head out to the Open Sea to battle other players, take on the kraken with friends, and play mini games on the boardwalk.'],
   facts:['Idle','Pirates','Multiplayer','Free to play','Phone and computer'],
   shots:[{src:AHHB+'img/ip-shot-island.webp',cap:'Loot tropical islands while sharks and krakens swim by'},{src:AHHB+'img/ip-shot-ship.webp',cap:'Upgrade your ship, looters and sword crew'},{src:AHHB+'img/ip-shot-card-raid.webp',cap:'Win collectible cards in ship battles'},{src:AHHB+'img/ip-shot-shop-island.webp',cap:'Sail the Open Sea and go ashore at the beach shop'},{src:AHHB+'img/ip-shot-beach-soccer.webp',cap:'Play beach soccer on Soccer Sands'},{src:AHHB+'img/ip-shot-rock-golem.webp',cap:'Take on the Rock Golem on every boss isle'},{src:AHHB+'img/ip-shot-cards.webp',cap:'Collect cards that boost your whole crew'},{src:AHHB+'img/ip-shot-night.webp',cap:'Keep plundering when night falls'},{src:AHHB+'img/ip-shot-party-island.webp',cap:'Warm up by the fire on the party island'},{src:AHHB+'img/ip-shot-emerald-raid.webp',cap:'Storm the beach for a chest of emeralds'},{src:AHHB+'img/ip-shot-skills.webp',cap:'Spend emeralds on skills that last through every prestige'},{src:AHHB+'img/ip-shot-trophy-case.webp',cap:'Show off your favorites in the Trophy Case'}]},
];

(()=>{
const GAMES=window.AHH_GAMES;
function readSave(key){try{return JSON.parse(localStorage.getItem(key)||'null')}catch(e){return null}}
function ago(t){const s=(Date.now()-t)/1000;if(s<90)return 'just now';const m=s/60;if(m<60)return Math.round(m)+' min ago';const h=m/60;if(h<36)return Math.round(h)+' h ago';return Math.round(h/24)+' days ago'}
const prog=g=>{try{return g.progress?g.progress(readSave(g.saveKey)):null}catch(e){return null}};
const played=g=>!!prog(g);

/* real plays from the last 30 days (counted by /track.js). Until a game has plays, its pop number decides. */
let PLAYS={};
const SB='https://noerurgaynpptcvdurad.supabase.co/rest/v1/rpc/game_popularity',SBK='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5vZXJ1cmdheW5wcHRjdmR1cmFkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ1MjA2MjksImV4cCI6MjExMDA5NjYyOX0.G0nxwzdYBw882KIazB63mgUihuL7WO7f5VazY5-BgOE';
const playsReady=(async()=>{try{const r=await fetch(SB,{method:'POST',headers:{'Content-Type':'application/json',apikey:SBK,Authorization:'Bearer '+SBK},body:'{"p_days":30}'});
  if(r.ok)(await r.json()).forEach(x=>{PLAYS[x.game]=+x.plays||0})}catch(e){}})();
const popScore=g=>(PLAYS[g.id]||0)*1000+(g.pop||0);

/* sorting: 'popular' (default), 'az' (alphabetical) or 'rec' (recommended) */
function sorted(by){const list=GAMES.slice();
  if(by==='az')return list.sort((a,b)=>a.title.localeCompare(b.title,undefined,{sensitivity:'base'}));
  if(by==='rec'){
    /* your picks first, nudged toward games like the ones this player already plays, and away from ones they already play */
    const mine=new Set();GAMES.filter(played).forEach(g=>(g.facts||[]).forEach(f=>mine.add(f)));
    const score=g=>(g.rec||0)+(g.facts||[]).filter(f=>mine.has(f)&&!/free to play|phone and computer/i.test(f)).length*15-(played(g)?40:0);
    return list.sort((a,b)=>score(b)-score(a)||popScore(b)-popScore(a));}
  return list.sort((a,b)=>popScore(b)-popScore(a)||a.title.localeCompare(b.title));}

function card(g){const p=prog(g);
  const pr=p?`<div class="progress">Your progress: ${p.line}${p.t?` &middot; played ${ago(p.t)}`:''}</div>`:'';
  return `<article class="game"><div class="thumb"${g.framed?' style="background:none;aspect-ratio:auto;padding:8px 8px 0"':''}>${g.page?`<a href="${g.page}" tabindex="-1" aria-hidden="true">`:''}<img src="${g.img}" alt="${g.alt}"${g.framed?' width="800" height="500" style="height:auto;transform:none"':''} loading="lazy">${g.page?'</a>':''}<span class="status"${g.framed?' style="top:30px;left:30px"':''}>${g.soon?'Coming soon':g.beta?'Open beta':'Play now'}</span></div>
    <div class="body"><h3>${g.page?`<a href="${g.page}">${g.title}</a>`:g.title}</h3><p>${g.blurb}</p>${g.soon?'':pr+`<div class="gbtns"><a class="play" href="${g.href}" data-game="${g.id}">${p?'Continue':'Play now'}</a><button type="button" class="ginfo" data-g="${g.id}" aria-label="About ${g.title}: screenshots and description"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 10.6v6.2" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="7.2" r="1.5" fill="currentColor"/></svg>Info</button></div>`}</div></article>`}

/* draw games into a grid. by = sort order, max = how many to show (home page shows a few) */
function render(el,by,max){if(!el)return;const draw=()=>{el.innerHTML=sorted(by).slice(0,max||Infinity).map(card).join('')};draw();
  el._by=by;if(by!=='az')playsReady.then(()=>{if(el._by===by)draw()})}

/* "Continue playing": the game this player played most recently, or null */
function lastPlayed(){let best=null;GAMES.forEach(g=>{const p=prog(g);if(p&&(!best||(p.t||0)>(best.p.t||0)))best={g,p}});return best}
function continueBar(el){if(!el)return;const c=lastPlayed();if(!c){el.hidden=true;return}
  el.innerHTML=`<div class="wrap"><img src="${c.g.img}" alt=""><div class="ctx"><b>Welcome back!</b><span>${c.g.title}: ${c.p.line}${c.p.t?` &middot; played ${ago(c.p.t)}`:''}</span></div><a class="play" href="${c.g.href}" data-game="${c.g.id}">Continue playing</a></div>`;el.hidden=false}

window.AHH={sorted,render,continueBar,lastPlayed,ago};

/* game info window: screenshots you can flip through, plus a description */
(()=>{const d=document.getElementById('gdlg'),$=id=>document.getElementById(id);let G=null,i=0;
  const show=k=>{i=(k+G.shots.length)%G.shots.length;const sh=G.shots[i];$('gdImg').src=sh.src;$('gdImg').alt=sh.cap;$('gdCap').textContent=sh.cap;$('gdThumbs').querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-current',j===i))};
  const open=g=>{G=g;$('gdT').textContent=g.title;$('gdFacts').innerHTML=(g.facts||[]).map(f=>`<span class="tag">${f}</span>`).join('');$('gdAbout').innerHTML=(g.about||[g.blurb]).map(t=>`<p>${t}</p>`).join('');$('gdPlay').href=g.href;
    $('gdThumbs').innerHTML=g.shots.map((sh,j)=>`<button type="button" aria-label="Screenshot ${j+1}: ${sh.cap}"><img src="${sh.src}" alt="" loading="lazy"></button>`).join('');$('gdThumbs').querySelectorAll('button').forEach((b,j)=>b.onclick=()=>show(j));show(0);d.showModal()};
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.ginfo');const g=b&&GAMES.find(x=>x.id===b.dataset.g);if(g&&g.shots)open(g)});
  $('gdX').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d)d.close()});$('gdPrev').onclick=()=>show(i-1);$('gdNext').onclick=()=>show(i+1);
  d.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(i-1);if(e.key==='ArrowRight')show(i+1)});
  let sx=null;$('gdImg').addEventListener('touchstart',e=>{sx=e.touches[0].clientX},{passive:true});$('gdImg').addEventListener('touchend',e=>{if(sx==null)return;const dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>40)show(i+(dx<0?1:-1));sx=null})})();
})();
