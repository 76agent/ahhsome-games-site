/* Light / dark / system theme.
   Signed out: the moon/sun button in the header switches light and dark.
   Signed in: that button is hidden and the choice lives in Settings on the profile page
   (Light, Dark or System, which follows the phone or computer's setting).
   Stored on this device as localStorage "ahhsome-theme": "light", "dark", or nothing for System. */
(function(){
  const KEY='ahhsome-theme',root=document.documentElement;
  const signedIn=()=>{try{const s=JSON.parse(localStorage.getItem('ahhsome-auth')||'null');return !!(s&&s.user&&s.refresh_token)}catch(e){return false}};
  const get=()=>{try{const t=localStorage.getItem(KEY);return t==='dark'||t==='light'?t:'system'}catch(e){return 'system'}};
  function set(m){
    try{if(m==='system')localStorage.removeItem(KEY);else localStorage.setItem(KEY,m)}catch(e){}
    if(m==='system')delete root.dataset.theme;else root.dataset.theme=m;
    document.dispatchEvent(new CustomEvent('ahh-theme',{detail:m}));
  }
  window.AhhTheme={get,set,signedIn};
  function sync(){const b=document.getElementById('thmBtn');if(b)b.hidden=signedIn()}
  sync();setInterval(sync,1500);addEventListener('storage',sync);addEventListener('pageshow',sync);
})();
