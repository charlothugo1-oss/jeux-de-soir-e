/* Le petit bac en ligne : chacun sur son téléphone, dans une salle avec un code.
   Tout passe par la « présence » du salon (pas d'événements) : l'hôte y publie l'état de la partie,
   chaque joueur y publie son prénom, ses réponses et ses refus. Les points se calculent pareil sur chaque téléphone. */
const norm = s => String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
const BacOnline = {
  async getRoom(){
    if(this.R) return this.R;
    if(window.claude && typeof window.claude.use==="function"){
      try{ this.R = await Promise.race([window.claude.use("room"), new Promise(r=>setTimeout(()=>r(null),20000))]); }catch(e){ this.R=null; }
      if(this.R) return this.R;
    }
    this.R = (typeof NetRoom!=="undefined") ? NetRoom : null;
    return this.R;
  },
  lobby(msg){
    const nm=store.get("bac-name","");
    render(`${hdr("Petit bac en ligne")}
      <section class="panel"><p style="margin:0">Chacun joue sur <b>son propre téléphone</b>. Quelqu'un crée la partie et donne le code aux autres. Tout le monde voit la même lettre et le même chrono, puis on compare les réponses et on vote.</p></section>
      ${msg?`<section class="panel" style="border-color:var(--red)"><p style="margin:0">${msg}</p></section>`:""}
      <section class="panel"><p class="label">Ton prénom</p><input type="text" id="me" maxlength="16" value="${esc(nm)}" placeholder="Ton prénom" autocomplete="off"></section>
      <button class="btn sun" id="create">Créer une partie</button>
      <section class="panel"><p class="label">Rejoindre une partie</p><form class="add" id="jf"><input type="text" id="code" maxlength="6" placeholder="Code" autocomplete="off" autocapitalize="characters" style="text-transform:uppercase;letter-spacing:4px;font-weight:800"><button class="btn">Rejoindre</button></form></section>
      <p class="note">Il faut juste une connexion internet. Envoie le lien de l'appli à tes amis pour qu'ils rejoignent.</p>`);
    onBack(()=>PetitBac.setup());
    const getName=()=>{ const v=$("#me").value.trim(); if(!v){ $("#me").focus(); $("#me").placeholder="Écris ton prénom d'abord"; return null; } store.set("bac-name",v); return v; };
    $("#create").onclick=()=>{ const n=getName(); if(!n) return; const code=Array.from({length:4},()=>"ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[rnd(32)]).join(""); this.connect(code,n,true); };
    $("#jf").onsubmit=e=>{ e.preventDefault(); const n=getName(); if(!n) return; const c=$("#code").value.toUpperCase().replace(/[^A-Z0-9]/g,""); if(c.length<4){ $("#code").focus(); return; } this.connect(c,n,false); };
  },
  async connect(code,name,host){
    render(`${hdr("Connexion…")}<div class="secret pop"><div class="big">Salle ${esc(code)}</div><p class="mute" style="margin:0">Connexion en cours…</p></div>`);
    onBack(()=>this.quit());
    const R=await this.getRoom();
    if(!R) return this.lobby("Le mode en ligne n'est pas disponible ici. Vérifie ta connexion internet et réessaie. Tu peux aussi jouer sur un seul téléphone.");
    try{ this.rm=await R.join("bac-"+code.toLowerCase()); }catch(e){ return this.lobby("Impossible de rejoindre la salle. Vérifie ta connexion internet, puis réessaie."); }
    this.code=code; this.name=name; this.host=host; this.lastKey=""; this.myRound=-1;
    if(host){ const c=PetitBac.cfg; this.st={ phase:"lobby", round:0, cats:c.cats.filter(catOK).slice(0,12), sec:c.sec, letter:"", left:0, scores:{} }; }
    this.pres({ n:name, h:host, st:host?this.st:null, a:null, x:null, stop:0 });
    this.unsub=this.rm.onPeers(()=>this.update());
    this.update();
  },
  pres(p){ if(this.rm) this.rm.presence(p).catch(()=>{}); },
  quit(){ try{ this.unsub&&this.unsub(); this.rm&&this.rm.leave(); }catch(e){} clearInterval(this.loop); this.rm=null; this.unsub=null; PetitBac.setup(); },
  players(){ return (this.rm?this.rm.peers():[]).filter(p=>p.presence&&typeof p.presence.n==="string").slice(0,20); },
  hostPeer(){ const hs=this.players().filter(p=>p.presence.h&&p.presence.st); hs.sort((a,b)=>a.peer<b.peer?-1:1); return hs[0]; },
  state(){ if(this.host) return this.st; const h=this.hostPeer(); return h?h.presence.st:null; },
  setState(patch){ this.st={...this.st,...patch}; this.pres({st:this.st}); this.update(); },
  update(){
    if(!this.rm) return;
    const st=this.state();
    if(!st){ if(this.lastKey!=="wait"){ this.lastKey="wait"; render(`${hdr("Salle "+esc(this.code))}<div class="secret pop"><div class="big">En attente…</div><p class="mute" style="margin:0">Personne n'a encore créé la partie ${esc(this.code)}. Vérifie le code avec tes amis.</p></div><button class="btn alt" id="q">Quitter</button>`); onBack(()=>this.quit()); $("#q").onclick=()=>this.quit(); } return; }
    const key=st.phase+":"+st.round;
    if(key!==this.lastKey){ this.lastKey=key; this["show_"+st.phase](st); }
    else this["refresh_"+st.phase]&&this["refresh_"+st.phase](st);
  },
  plist(st){ const ps=this.players(); return `<div class="players">${ps.map(p=>`<span class="pl" style="padding-right:14px">${p.presence.h?"♛ ":""}${esc(p.presence.n)}${p.isMe&&p.sameTab?" (toi)":""}${st&&st.phase==="play"&&p.presence.a&&p.presence.a.r===st.round?` · ${Object.values(p.presence.a.w||{}).filter(Boolean).length}/${st.cats.length}`:""}</span>`).join("")}</div>`; },
  show_lobby(st){
    render(`${hdr("Salle "+esc(this.code))}
      <div class="secret shown pop" style="min-height:0"><p class="mute" style="margin:0">Code de la partie</p><div class="big code">${esc(this.code)}</div><p style="margin:0">Les autres touchent « Petit bac en ligne », puis « Rejoindre » avec ce code.</p></div>
      <section class="panel"><p class="label">Joueurs connectés</p><div id="pl">${this.plist(st)}</div></section>
      <section class="panel"><p class="label">Catégories</p><ul class="cats">${st.cats.map(c=>`<li>${esc(c)}</li>`).join("")}</ul><p class="mute small" style="margin:8px 0 0">${st.sec/60} min par manche${this.host?" · modifiables dans les réglages du petit bac":""}</p></section>
      ${this.host?`<button class="btn" id="go">Lancer la première manche</button>`:`<p class="note">En attente du lancement par l'hôte…</p>`}`);
    onBack(()=>this.quit());
    if(this.host) $("#go").onclick=()=>this.startRound();
  },
  refresh_lobby(st){ const e=$("#pl"); if(e) e.innerHTML=this.plist(st); },
  startRound(){
    const A=PetitBac.cfg.hardL?"ABCDEFGHIJKLMNOPQRSTUVWXYZ":"ABCDEFGHIJLMNOPRSTV", L=A[rnd(A.length)];
    this.end=Date.now()+this.st.sec*1000; this.setState({ phase:"play", round:this.st.round+1, letter:L, left:this.st.sec });
    clearInterval(this.loop);
    this.loop=setInterval(()=>{ if(!this.rm||this.st.phase!=="play"){ clearInterval(this.loop); return; }
      const left=Math.max(0,Math.ceil((this.end-Date.now())/1000));
      const stopped=this.players().some(p=>p.presence.stop===this.st.round);
      if(left===0||stopped){ clearInterval(this.loop); setTimeout(()=>this.setState({ phase:"review", left:0, stopBy:stopped?(this.players().find(p=>p.presence.stop===this.st.round)||{presence:{n:""}}).presence.n:"" }),1500); this.st.left=0; this.pres({st:{...this.st,left:0}}); return; }
      if(left!==this.st.left){ this.st.left=left; this.pres({st:this.st}); this.refresh_play(this.st); }
    },250);
  },
  show_play(st){
    this.answers={};
    render(`<div class="top"><button class="back" id="back" aria-label="Quitter">‹</button><div class="teambar" style="background:var(--gold)">Manche ${st.round} · lettre ${esc(st.letter)}</div></div>
      <div class="bacbar"><div class="pcard letter"><div class="mid">${esc(st.letter)}</div></div><div><div class="timer" id="t">${Math.floor(st.left/60)}:${String(st.left%60).padStart(2,"0")}</div><div id="pl" class="small">${this.plist(st)}</div></div></div>
      <form class="bacform" id="bf">${st.cats.map((c,i)=>`<label><span>${esc(c)}</span><input type="text" data-c="${esc(c)}" maxlength="30" autocomplete="off" autocapitalize="words" placeholder="${esc(st.letter)}…"></label>`).join("")}</form>
      <button class="btn" id="stop">J'ai fini : STOP !</button>`);
    $("#back").onclick=()=>this.quit();
    let tm; const push=()=>{ clearTimeout(tm); tm=setTimeout(()=>this.pres({a:{r:st.round,w:this.answers}}),300); };
    app.querySelectorAll("[data-c]").forEach(inp=>inp.oninput=()=>{ this.answers[inp.dataset.c]=inp.value.trim().slice(0,30); push(); });
    $("#bf").onsubmit=e=>e.preventDefault();
    $("#stop").onclick=()=>{ const filled=Object.values(this.answers).filter(Boolean).length; if(filled<st.cats.length&&!$("#stop").dataset.sure){ $("#stop").dataset.sure=1; $("#stop").textContent=`Il te manque ${st.cats.length-filled} case${st.cats.length-filled>1?"s":""}. Touche encore pour STOP`; return; }
      this.pres({a:{r:st.round,w:this.answers},stop:st.round}); $("#stop").disabled=true; $("#stop").textContent="STOP envoyé !"; beep(440,.3); };
    this.pres({a:{r:st.round,w:{}},x:null});
  },
  refresh_play(st){ const t=$("#t"); if(t){ t.textContent=`${Math.floor(st.left/60)}:${String(st.left%60).padStart(2,"0")}`; if(st.left<=5&&st.left>0&&this._lb!==st.left){ this._lb=st.left; SFX.tick(); } }
    const pl=$("#pl"); if(pl) pl.innerHTML=this.plist(st);
    if(st.left===0){ app.querySelectorAll("[data-c]").forEach(i=>i.disabled=true); this.pres({a:{r:st.round,w:this.answers}}); } },
  compute(st){
    const ps=this.players(), n=ps.length, L=norm(st.letter);
    const rej={}; ps.forEach(p=>{ const x=p.presence.x; if(x&&x.r===st.round&&Array.isArray(x.k)) x.k.forEach(k=>{ rej[k]=(rej[k]||0)+1; }); });
    const need=Math.max(1,Math.ceil(n/2));
    const rows={}, pts={}; ps.forEach(p=>pts[p.peer]=0);
    st.cats.forEach(c=>{
      const list=ps.map(p=>{ const a=p.presence.a, w=a&&a.r===st.round&&a.w?String(a.w[c]||""):""; const k=p.peer+"|"+c, nw=norm(w);
        const ok=!!nw && nw.startsWith(L) && (rej[k]||0)<need; return { p, w, nw, k, ok, rej:rej[k]||0 }; });
      list.forEach(r=>{ if(r.ok){ const same=list.filter(o=>o.ok&&o.nw===r.nw).length; r.pts=same>1?1:2; pts[r.p.peer]+=r.pts; } else r.pts=0; });
      rows[c]=list; });
    return { rows, pts, need };
  },
  show_review(st){
    this.myRej=new Set();
    render(`<div class="top"><button class="back" id="back" aria-label="Quitter">‹</button><div class="teambar" style="background:var(--red);color:#fff">Stop ! Lettre ${esc(st.letter)}</div></div>
      <section class="panel"><p style="margin:0">${st.stopBy?`<b>${esc(st.stopBy)}</b> a dit stop. `:""}Vérifiez les réponses. Touche une réponse pour la <b>refuser</b> si elle ne compte pas. Une réponse refusée par la moitié des joueurs vaut 0. <b>Réponse unique : 2 points, en double : 1 point.</b></p></section>
      <div id="rv"></div>
      ${this.host?`<button class="btn" id="val">Valider les points</button>`:`<p class="note">L'hôte valide les points quand tout le monde a voté.</p>`}`);
    $("#back").onclick=()=>this.quit();
    this.refresh_review(st);
    if(this.host) $("#val").onclick=()=>{ const {pts}=this.compute(st), sc={...this.st.scores}, last={};
      this.players().forEach(p=>{ const nm=p.presence.n; sc[nm]=(sc[nm]||0)+(pts[p.peer]||0); last[nm]=pts[p.peer]||0; });
      this.setState({ phase:"scores", scores:sc, last }); };
  },
  refresh_review(st){ const box=$("#rv"); if(!box) return; const {rows,pts}=this.compute(st);
    box.innerHTML=st.cats.map(c=>`<section class="panel bacrev"><p class="label">${esc(c)}</p>${rows[c].map(r=>`<button class="rv ${r.ok?"ok":"no"} ${this.myRej.has(r.k)?"mine":""}" data-k="${esc(r.k)}" ${r.w?"":"disabled"}><span>${esc(r.p.presence.n)}</span><b>${r.w?esc(r.w):"—"}</b><em>${r.w?(r.ok?`+${r.pts}`:"0"):""}${r.rej?` · ${r.rej} refus`:""}</em></button>`).join("")}</section>`).join("")
      +`<section class="panel"><p class="label">Points de la manche</p><ul class="list">${this.players().map(p=>`<li><span>${esc(p.presence.n)}</span><span>${pts[p.peer]||0} pts</span></li>`).join("")}</ul></section>`;
    box.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{ const k=b.dataset.k; if(this.myRej.has(k)) this.myRej.delete(k); else this.myRej.add(k); this.pres({x:{r:st.round,k:[...this.myRej]}}); this.refresh_review(st); });
  },
  show_scores(st){
    const e=Object.entries(st.scores||{}).sort((a,b)=>b[1]-a[1]);
    render(`${hdr("Classement")}
      <div class="secret shown pop" style="min-height:0"><p class="mute" style="margin:0">Après la manche ${st.round}</p><div class="big who">${e[0]?esc(e[0][0]):""}</div><p style="margin:0">est en tête</p></div>
      <ul class="list">${e.map(([n,v],k)=>`<li><span>${k===0?"♛ ":""}${esc(n)}</span><span>${v} pts${st.last&&st.last[n]!=null?` (+${st.last[n]})`:""}</span></li>`).join("")}</ul>
      ${this.host?`<div class="row"><button class="btn alt" id="q">Terminer</button><button class="btn" id="nx">Manche suivante</button></div>`:`<p class="note">En attente de la manche suivante…</p><button class="btn alt" id="q">Quitter la partie</button>`}`);
    onBack(()=>this.quit()); $("#q").onclick=()=>this.quit(); if(this.host) $("#nx").onclick=()=>this.startRound();
  }
};
