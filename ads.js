/* Ahhsome Games website ads (Google AdSense).
   - Loads Google's ad script, and fills each <div data-ag-ad="NAME"></div> on the page with a display ad unit.
   - A slot stays hidden until its ad unit ID is filled in below, and collapses if Google has no ad for it.
   - Never shown to signed-in players who have made any purchase on Ahhsome Games (checked on their account, and remembered on this device).
   - Website ads only: in-game ads stay unless that game's No Ads is bought, and a game's No Ads never removes another game's ads.
   - Consent for personalized ads is handled by Google's own consent message, set up in AdSense > Privacy & messaging.
     Links marked data-ag-ad-choices reopen that message so players can change their choice.
   - Keep Auto ads OFF in AdSense for this site: these slots are the only ads on the website pages. */
(function(){
  const ADS_CLIENT='ca-pub-3106920376630138';
  /* AdSense > Ads > By ad unit > Display ads. Paste each unit's ID (digits only). Empty = that slot stays hidden. */
  const SLOTS={
    'home-mid':'',  /* home page, between Game shelf and How it works */
    'page-end':''   /* About, Roadmap, Playtest: end of the page, above the footer */
  };
  if(!ADS_CLIENT)return;
  const css=document.createElement('style');
  css.textContent='[data-ag-ad]{display:none;box-sizing:border-box;width:100%;max-width:970px;margin:32px auto;padding:0 16px;text-align:center}'+
    '[data-ag-ad].on{display:block}[data-ag-ad]::before{content:"Advertisement";display:block;margin-bottom:6px;font-size:11px;letter-spacing:.08em;text-transform:uppercase;opacity:.55}'+
    '[data-ag-ad] ins.adsbygoogle{min-height:100px}';
  document.head.appendChild(css);
  const noAds=()=>{try{return localStorage.getItem('ahhsome-noads')==='1'}catch(e){return false}};
  function fill(){document.querySelectorAll('[data-ag-ad]').forEach(el=>{const id=SLOTS[el.dataset.agAd];if(!/^\d{6,}$/.test(id||'')||el.dataset.done)return;el.dataset.done='1';
    const ins=document.createElement('ins');ins.className='adsbygoogle';ins.style.display='block';ins.dataset.adClient=ADS_CLIENT;ins.dataset.adSlot=id;ins.dataset.adFormat='auto';ins.dataset.fullWidthResponsive='true';
    el.appendChild(ins);el.classList.add('on');try{(window.adsbygoogle=window.adsbygoogle||[]).push({})}catch(e){}
    /* Google marks a unit "unfilled" when it has no ad: hide the empty box */
    if(window.MutationObserver)new MutationObserver((m,o)=>{const s=ins.dataset.adStatus;if(s==='unfilled'){el.classList.remove('on');o.disconnect()}else if(s==='filled')o.disconnect()}).observe(ins,{attributes:true,attributeFilter:['data-ad-status']})})}
  function load(){if(noAds())return;fill();if(document.getElementById('ahhAds'))return;const s=document.createElement('script');s.id='ahhAds';s.async=true;s.crossOrigin='anonymous';
    s.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+ADS_CLIENT;document.head.appendChild(s)}
  /* "Ad & cookie choices" links: reopen Google's consent message */
  document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('[data-ag-ad-choices]');if(!a)return;e.preventDefault();
    window.googlefc=window.googlefc||{};window.googlefc.callbackQueue=window.googlefc.callbackQueue||[];
    window.googlefc.callbackQueue.push(()=>{if(window.googlefc.showRevocationMessage)window.googlefc.showRevocationMessage()})});
  if(noAds())return;
  let signedIn=false;try{signedIn=!!localStorage.getItem('ahhsome-auth')}catch(e){}
  if(!signedIn||!window.AhhsomeAccount)return load();
  /* signed in: check for any purchase before showing anything */
  window.AhhsomeAccount.client().then(async c=>{const {data:{session}}=await c.auth.getSession();if(!session)return load();
    const {data}=await c.rpc('my_entitlements');if(Array.isArray(data)&&data.some(k=>k==='webads_off'||k==='webnoads'||k.startsWith('noads'))){try{localStorage.setItem('ahhsome-noads','1')}catch(e){}return}load()}).catch(load);
})();
