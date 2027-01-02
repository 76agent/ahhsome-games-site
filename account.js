/* Ahhsome Games accounts: one sign-in shared by every game on ahhsomegames.com.
   Each game stores its own saves in the same account (player_docs.game).
   The key below is the public "anon" key; the database's row-level security decides what it can do. */
(function(){
  const URL='https://noerurgaynpptcvdurad.supabase.co';
  const KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5vZXJ1cmdheW5wcHRjdmR1cmFkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ1MjA2MjksImV4cCI6MjExMDA5NjYyOX0.G0nxwzdYBw882KIazB63mgUihuL7WO7f5VazY5-BgOE';
  const LIB='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';
  let p=null;
  function load(){return new Promise((res,rej)=>{if(window.supabase&&window.supabase.createClient)return res();const s=document.createElement('script');s.src=LIB;s.onload=res;s.onerror=rej;document.head.appendChild(s);setTimeout(()=>rej(new Error('timeout')),15000)})}
  window.AhhsomeAccount={
    STORAGE_KEY:'ahhsome-auth',
    client(){if(!p)p=load().then(()=>window.supabase.createClient(URL,KEY,{auth:{storageKey:'ahhsome-auth',persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}}));return p},
    error(e){const t=String(e&&e.message||e||'');
      if(/invalid login/i.test(t))return "That email and password don't match. Try again or reset your password.";
      if(/already registered|already been registered/i.test(t))return 'There is already an Ahhsome Games account with that email. Sign in instead.';
      if(/email not confirmed/i.test(t))return 'Confirm your email first. Check your inbox for the link we sent.';
      if(/password should be|at least 6/i.test(t))return 'Use a password with at least 6 characters.';
      if(/rate limit|too many/i.test(t))return 'Too many tries. Wait a few minutes and try again.';
      if(/fetch|network/i.test(t))return "Couldn't reach the server. Check your connection and try again.";
      return t||'Something went wrong. Try again.'},
    /* passwords: every new password is typed twice and can't be saved until both match.
       pwFields() gives the two inputs; pwMatch() wires them to a message line and the submit button. */
    PW_MIN:6,
    pwFields(label){return `<label>${label||'Password'} (at least 6 characters)<input id="aP" type="password" autocomplete="new-password" minlength="6" required></label><label>Confirm password<input id="aP2" type="password" autocomplete="new-password" minlength="6" required></label><div class="msg" id="aPM" aria-live="polite"></div>`},
    pwMatch(a,b,out,btn){const min=this.PW_MIN;const chk=()=>{const x=a.value,y=b.value;let t='',bad=false;const ok=x.length>=min&&x===y;
        if(x&&x.length<min){t=`Use at least ${min} characters.`;bad=true}else if(y&&x!==y){t="Passwords don't match.";bad=true}else if(ok)t='Passwords match.';
        if(out){out.textContent=t;out.className='msg'+(bad?' bad':'')}if(btn)btn.disabled=!ok;b.setCustomValidity(y&&x!==y?"Passwords don't match.":'');return ok};
      a.addEventListener('input',chk);b.addEventListener('input',chk);chk();return chk},
    /* changing a password always goes through email: we send a link, and the new password is picked after opening it */
    async sendReset(c,email){const {error}=await c.auth.resetPasswordForEmail(email,{redirectTo:location.origin+'/'});return error||null},
    /* age check at sign-up: a plain dropdown that doesn't hint at the cutoff. The answer is only checked on this device; it is never sent or saved.
       If someone is too young, this device keeps the time they can try again (24 hours later, in ms), not the age. The games use the same key, so the wait counts everywhere. */
    AGE_MIN:13,AGE_KEY:'ahhsome-age-wait',
    ageField(){let o='<option value="" selected>Choose</option>';for(let i=1;i<100;i++)o+=`<option value="${i}">${i}</option>`;
      return `<label>Pick your age<select id="aG" autocomplete="off">${o}<option value="100">100 or older</option></select></label>`},
    ageWait(){try{return Date.now()<(+localStorage.getItem(this.AGE_KEY)||0)}catch(e){return !!this._young}},
    /* 'ok', 'none' (nothing picked) or 'young' (also when the wait already started, for example in another tab) */
    ageCheck(v){if(this.ageWait())return 'young';const n=+v;if(!v||!(n>=1&&n<=100))return 'none';if(n>=this.AGE_MIN)return 'ok';
      this._young=true;try{localStorage.setItem(this.AGE_KEY,Date.now()+864e5)}catch(e){}return 'young'},
    youngHtml(){return `<h2 id="accH">You can still play!</h2><p>We can't make an account for you right now, but you don't need one. Every game is free to play without an account, and your progress saves on this device.</p><div class="row"><a class="go" href="/games/" style="text-decoration:none">See the games</a><button class="lnk" type="button" id="aSw">Back to sign in</button></div>`},
    /* birthday: only the month and day are saved. It lives in its own table that nobody can read directly; these functions only reach the signed-in player's own.
       get() gives {} or {m,d,can_change,until}; it locks an hour after it's first saved (until, in ms). set() gives 'ok', 'signin', 'date', 'locked' or 'error'; set(c,null,null) removes it. */
    birthday:{
      async get(c){const {data,error}=await c.rpc('my_birthday');if(error)throw error;return data||{}},
      async set(c,m,d){try{const {data,error}=await c.rpc('birthday_set',{p_m:m,p_d:d});if(error)throw error;return data&&data.ok?'ok':data&&data.reason||'error'}catch(e){return 'error'}}},
    birthdayMsg(code){return {signin:'Sign in again to save your birthday.',date:"That isn't a real date. Pick another one.",locked:"The hour is up, so your birthday is locked. Contact us if it needs to change."}[code]||"Couldn't save that. Check your connection and try again."},
    /* usernames: what other players see instead of your email */
    NAME_RULE:'3 to 20 letters, numbers or underscores',
    nameMsg(code){return {ok:'Available!',taken:'That name is taken. Try another.',blocked:"That name isn't allowed. Try another.",format:'Use 3 to 20 letters, numbers or underscores, with no spaces.'}[code]||"Couldn't check that name. Try again."},
    async checkName(c,name){try{const {data,error}=await c.rpc('username_check',{p_name:name});if(error)throw error;return data}catch(e){return 'error'}},
    async getName(c,uid){try{const {data}=await c.from('profiles').select('username').eq('user_id',uid).maybeSingle();return data?data.username:null}catch(e){return undefined}},
    async setName(c,uid,name){const {error}=await c.from('profiles').upsert({user_id:uid,username:name,updated_at:new Date().toISOString()});
      if(!error)return 'ok';if(error.code==='23505')return 'taken';if(error.code==='23514')return 'blocked';return 'error'},
    /* profile pictures come in collections, so the picker never gets cluttered:
       - Ahhsome Games: pixel art pictures anyone can use
       - one collection per game: the characters you've unlocked in that game (Idle Plunder: the captains you've found)
       A picture is saved as "ahh:<id>" for the Ahhsome collection, or as the plain captain id for Idle Plunder (older saves used that already). */
    AHH:[['cat','Pixel Cat'],['frog','Froggo'],['ghost','Boo'],['robot','Bolt'],['slime','Blob'],['alien','Zib'],['mushroom','Shroom'],['knight','Sir Pix'],['wizard','Wiz'],['astro','Astro'],['pad','Player One'],['star','Twinkle'],['cactus','Spike']],
    AVATARS:[['bill','Barnacle Bill'],['cookie','Cookie Patch'],['pete','Peg-Leg Pete'],['sue','Salty Sue'],['tess','Two-Coin Tess'],['gripp','Bosun Gripp'],['lou','Lucky Lou'],
      ['marlo','Marlo Tidecaller'],['ruby','Ruby Hook'],['hattie','Hattie Hullbreaker'],['smokey','Smokey Quill'],['gilda','Gilda Greenwater'],['mender','Doc Mender'],
      ['jack','Iron Jack Dunmore'],['wren','Sable Wren'],['moira','Black Moira'],['brannock','Captain Brannock'],['widow','The Grey Widow'],['fenn','Doc Fennimore'],['mags','Mad Mags McCready'],['saltgrave','Tobias Saltgrave']],
    COLLECTIONS(){return [
      {id:'ahh',name:'Ahhsome Games',note:'Pixel art pictures anyone can use.',items:this.AHH.map(([id,n])=>['ahh:'+id,n])},
      {id:'iip',name:'Idle Plunder',game:'iip',note:'Captains you’ve found in Idle Plunder. Find more captains to add them here.',items:this.AVATARS}
    ]},
    avUrl(id){if(!id)return null;if(id.startsWith('ahh:')){const k=id.slice(4);return this.AHH.some(a=>a[0]===k)?'/img/av/ahh/'+k+'.png':null}
      return this.AVATARS.some(a=>a[0]===id)?'/img/av/'+id+'.webp':null},
    avName(id){for(const c of this.COLLECTIONS()){const f=c.items.find(a=>a[0]===id);if(f)return f[1]}return ''},
    /* which pictures this player has unlocked in each game, read from their own game save */
    async unlocked(c,uid){const out={ahh:null};try{const {data}=await c.from('player_docs').select('game,doc,data').eq('user_id',uid).in('doc',['save','best','save-full1','best-full1']);
        const have=new Set();for(const r of data||[]){if(r.game!=='iip')continue;let sv=r.data&&r.data.save;try{if(typeof sv==='string')sv=JSON.parse(sv)}catch(e){sv=null}
          const cards=sv&&sv.cards||{};for(const k in cards)if(cards[k]&&(cards[k].lvl|0)>0)have.add(k)}
        out.iip=have}catch(e){out.iip=new Set()}return out},
    async getProfile(c,uid){try{const {data}=await c.from('profiles').select('username,avatar').eq('user_id',uid).maybeSingle();return data||{}}catch(e){return null}},
    async setAvatar(c,uid,id){if(id!==null&&!this.avUrl(id))return 'error';const {data,error}=await c.from('profiles').update({avatar:id,updated_at:new Date().toISOString()}).eq('user_id',uid).select('user_id');
      if(error)return 'error';return data&&data.length?'ok':'noname'},
    /* the picker used on the home page and the profile page: tabs for each collection, then that collection's pictures */
    pickerHtml(sel,initial,initBg,unl,tab){const cols=this.COLLECTIONS(),cur=cols.find(c=>c.id===tab)||cols[0],e=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
      const opt=(id,n,inner)=>`<button type="button" class="avo${(sel||'')===id?' on':''}" role="radio" aria-checked="${(sel||'')===id}" data-av="${id}" title="${e(n)}">${inner}</button>`;
      const items=cur.game?cur.items.filter(([id])=>unl&&unl[cur.game]&&unl[cur.game].has(id)):cur.items;
      const tabs=`<div class="avtabs" role="tablist" aria-label="Picture collections">${cols.map(c=>`<button type="button" role="tab" class="avtab${c.id===cur.id?' on':''}" aria-selected="${c.id===cur.id}" data-tab="${c.id}">${e(c.name)}</button>`).join('')}</div>`;
      const grid=(cur.id==='ahh'?opt('','Your initial',`<span class="avi" style="background:${initBg}">${e(initial)}</span>`):'')+items.map(([id,n])=>opt(id,n,`<img src="${this.avUrl(id)}" alt="${e(n)}" loading="lazy">`)).join('');
      return `${tabs}<p class="avnote">${e(cur.note)}</p>${items.length||cur.id==='ahh'?`<div class="avgrid" role="radiogroup" aria-label="${e(cur.name)} pictures">${grid}</div>`:`<p class="avempty">No ${e(cur.name)} pictures unlocked yet.</p>`}`}
  };
})();
