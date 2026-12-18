/* Sign-in button for pages that don't have the full account window (About, Playtest, What's new, legal pages).
   Signed out: "Sign in" opens the sign-in window on the home page.
   Signed in: shows your name and goes to your profile.
   Reads the saved session from this browser only; it doesn't load anything extra. */
(function(){
  const thm=document.getElementById('thmBtn');
  if(!thm||document.getElementById('abtn'))return;
  const a=document.createElement('a');a.className='abtn';a.id='abtn';
  const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let u=null;
  try{const s=JSON.parse(localStorage.getItem('ahhsome-auth')||'null');if(s&&s.user&&s.refresh_token)u=s.user}catch(e){}
  if(u){const n=(u.user_metadata&&u.user_metadata.username)||'';
    a.href='/profile/';
    a.innerHTML=`<span class="av" aria-hidden="true">${esc((n||u.email||'?')[0].toUpperCase())}</span>${n?esc(n):'Account'}`}
  else{a.href='/?signin=1';a.textContent='Sign in'}
  a.style.textDecoration='none';
  thm.after(a);
})();
