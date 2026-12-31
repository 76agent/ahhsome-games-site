/* site root, for links and images */
var AHHB='/';
var AHHL=p=>p;
/* ============================================================
   What's new on Ahhsome Games. Newest first.
   Add an update by putting a new entry at the TOP of the list.

   date  = when it happened, as YYYY-MM-DD
   game  = the game's id from games.js ('idleplunder', 'kingdom'),
           or leave it out for site news
   title = one short line
   text  = a sentence or two
   link  = optional page to send people to
   ============================================================ */
window.AHH_UPDATES=[
  {date:'2026-12-31',game:'idleplunder',title:'Idle Plunder is out now',
   text:'The full game is here. Everyone starts fresh, and beta players keep their open beta rewards.',link:'/games/idle-plunder/'},
  {date:'2026-11-30',title:'New Games page',
   text:'Every game now lives on one Games page. Sort them by most popular, A to Z or what we recommend. The roadmap now has its own page.',link:'/games/'},
  {date:'2026-11-30',game:'kingdom',title:'Kingdom Turf Wars playtest v0.4.3',
   text:'Grow your town, build an army and hold off the Gorcs. Practice against 9 bot kingdoms while online play is on the way.',link:'/playtest/'},
  {date:'2026-11-30',game:'idleplunder',title:'Idle Plunder open beta',
   text:'Idle Plunder opened to everyone as an open beta.',link:'/games/idle-plunder/'},
];

(()=>{
const NAMES={idleplunder:'Idle Plunder',kingdom:'Kingdom Turf Wars'};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const when=d=>{const t=new Date(d+'T12:00:00');return isNaN(t)?esc(d):t.toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'})};
/* draw updates into el. opts: {game:'idleplunder'} to show one game's, {max:3} to show a few */
window.AHH_NEWS=(el,opts)=>{if(!el)return;opts=opts||{};
  let list=window.AHH_UPDATES.filter(u=>!opts.game||u.game===opts.game);
  if(opts.max)list=list.slice(0,opts.max);
  if(!list.length){el.innerHTML='<p class="nempty">No updates yet.</p>';return}
  el.innerHTML=list.map(u=>`<article class="news"><div class="nmeta"><time datetime="${esc(u.date)}">${when(u.date)}</time>${u.game&&!opts.game?`<span class="ngame">${esc(NAMES[u.game]||u.game)}</span>`:''}</div>
    <h3>${u.link?`<a href="${esc(AHHL(u.link))}">${esc(u.title)}</a>`:esc(u.title)}</h3><p>${esc(u.text)}</p></article>`).join('')};
})();
