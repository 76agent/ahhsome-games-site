/* Ahhsome Games website ads (Google AdSense Auto ads).
   Off until ADS_CLIENT is set to the AdSense publisher ID (ca-pub-...).
   Never shown to signed-in players who have made any purchase on Ahhsome Games (checked on their account, and remembered on this device).
   Website ads only: in-game ads stay unless that game's No Ads is bought, and a game's No Ads never removes another game's ads.
   Consent for personalized ads is handled by Google's own consent message, set up in AdSense > Privacy & messaging. */
(function(){
  const ADS_CLIENT='ca-pub-3106920376630138';
  if(!ADS_CLIENT)return;
  const noAds=()=>{try{return localStorage.getItem('ahhsome-noads')==='1'}catch(e){return false}};
  function load(){if(noAds()||document.getElementById('ahhAds'))return;const s=document.createElement('script');s.id='ahhAds';s.async=true;s.crossOrigin='anonymous';
    s.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+ADS_CLIENT;document.head.appendChild(s)}
  if(noAds())return;
  let signedIn=false;try{signedIn=!!localStorage.getItem('ahhsome-auth')}catch(e){}
  if(!signedIn||!window.AhhsomeAccount)return load();
  /* signed in: check for any purchase before showing anything */
  window.AhhsomeAccount.client().then(async c=>{const {data:{session}}=await c.auth.getSession();if(!session)return load();
    const {data}=await c.rpc('my_entitlements');if(Array.isArray(data)&&data.some(k=>k==='webads_off'||k==='webnoads'||k.startsWith('noads'))){try{localStorage.setItem('ahhsome-noads','1')}catch(e){}return}load()}).catch(load);
})();
