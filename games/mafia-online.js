/* Mafia en ligne : chacun reçoit son rôle en secret sur son propre téléphone.
   Même salon que le poker en ligne (présence MQTT, games/room.js). Le téléphone qui crée la partie fait le meneur :
   il distribue les rôles et compte les votes. Les rôles, les actions de nuit et les résultats d'enquête sont chiffrés
   pour un seul téléphone (PKC : ECDH + AES-GCM, défini dans poker-online.js), donc personne ne peut les lire en route. */
GAMES.push({ id:"mafiaOnline", cat:"bluff", name:"Mafia en ligne", color:"#18201c", min:0, max:20, online:true,
  desc:"La Mafia chacun sur son téléphone : ton rôle s'affiche en secret chez toi, les actions de nuit et les votes se font sur ton écran. On rejoint avec un code.", start:()=>MafiaOnline.lobby() });
Object.assign(TITLES, { mafiaOnline:["La Mafia","en ligne"] }); Object.assign(ICONS, { mafiaOnline:"🕵️" }); Object.assign(NEON, { mafiaOnline:"#ff3d5e" });

const MafiaOnline = {
  MIN: 4,
  lobby(msg){
    const nm=store.get("bac-name","");
    render(`${hdr("Mafia en ligne")}
      <section class="panel"><p style="margin:0">Chacun joue sur <b>son propre téléphone</b>. Quelqu'un crée la partie et donne le code aux autres. Ton <b>rôle s'affiche en secret</b> sur ton écran, la nuit tu fais ton action sur ton téléphone, et le jour tout le monde vote depuis le sien.</p>
        <p class="mute small" style="margin:8px 0 0">4 à 20 joueurs. Le téléphone qui crée la partie fait le meneur : il doit rester ouvert pendant la partie (la personne qui l'utilise joue aussi).</p></section>
      ${msg?`<section class="panel" style="border-color:var(--red)"><p style="margin:0">${msg}</p></section>`:""}
      <section class="panel"><p class="label">Ton prénom</p><input type="text" id="me" maxlength="16" value="${esc(nm)}" placeholder="Ton prénom" autocomplete="off"></section>
      <button class="btn sun" id="create">Créer une partie</button>
      <section class="panel"><p class="label">Rejoindre une partie</p><form class="add" id="jf"><input type="text" id="code" maxlength="6" placeholder="Code" autocomplete="off" autocapitalize="characters" style="text-transform:uppercase;letter-spacing:4px;font-weight:800"><button class="btn">Rejoindre</button></form></section>
      <p class="note">Il faut une connexion internet. Envoie le lien de l'appli à tes amis pour qu'ils rejoignent.</p>`);
    onBack(home);
    const getName=()=>{ const v=$("#me").value.trim(); if(!v){ $("#me").focus(); $("#me").placeholder="Écris ton prénom d'abord"; return null; } store.set("bac-name",v); return v; };
    $("#create").onclick=()=>{ const n=getName(); if(!n) return; this.connect(Array.from({length:4},()=>"ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[rnd(32)]).join(""), n, true); };
    $("#jf").onsubmit=e=>{ e.preventDefault(); const n=getName(); if(!n) return; const c=$("#code").value.toUpperCase().replace(/[^A-Z0-9]/g,""); if(c.length<4){ $("#code").focus(); return; } this.connect(c,n,false); };
  },
  async connect(code, name, host){
    render(`${hdr("Connexion…")}<div class="secret pop"><div class="big">Partie ${esc(code)}</div><p class="mute" style="margin:0">Connexion en cours…</p></div>`);
    onBack(()=>this.quit());
    if(!(window.crypto&&crypto.subtle)) return this.lobby("Ton navigateur ne permet pas de cacher les rôles. Ouvre l'appli depuis son adresse https, ou joue sur un seul téléphone.");
    let pub; try{ pub=await PKC.init(); }catch(e){ return this.lobby("Ton navigateur ne permet pas de cacher les rôles. Mets-le à jour ou joue sur un seul téléphone."); }
    const R=await BacOnline.getRoom();
    if(!R) return this.lobby("Le mode en ligne n'est pas disponible ici. Vérifie ta connexion internet et réessaie.");
    try{ this.rm=await R.join("mafia-"+code.toLowerCase()); }catch(e){ return this.lobby("Impossible de rejoindre la partie. Vérifie ta connexion internet, puis réessaie."); }
    Object.assign(this, { code, name, host, key:"", P:null, pGen:-1, decrypting:null, sent:null, seenInv:0, peek:false, pending:new Set(), q:Promise.resolve() });
    this.me=this.rm.peers().find(p=>p.isMe).peer;
    if(host){ const c=Mafia.cfg; this.st={ phase:"lobby", cfg:{ mafia:c.mafia, doc:c.doc, det:c.det, timer:c.timer||0 }, seats:[], deal:0, night:0, gen:0, seq:0, enc:{}, done:[], voted:[], res:null, log:"" }; this.priv=null; }
    this.pres({ n:name, h:host, pk:pub, st:host?this.st:null, act:null, vote:null, rdy:0 });
    this.unsub=this.rm.onPeers(()=>this.update());
    this.update();
  },
  pres(p){ if(this.rm) this.rm.presence(p).catch(()=>{}); },
  quit(){ try{ this.unsub&&this.unsub(); this.rm&&this.rm.leave(); }catch(e){} this.rm=null; this.unsub=null; this.st=null; this.priv=null; home(); },
  confirmQuit(){ const b=$("#back"); if(!b||b.dataset.sure) return this.quit(); b.dataset.sure=1; const n=document.createElement("p"); n.className="note"; n.style.color="var(--red)"; n.textContent=this.host?"Tu mènes la partie : si tu quittes, la partie s'arrête pour tout le monde. Touche encore ‹ pour quitter.":"Touche encore ‹ pour quitter la partie."; app.prepend(n); },
  players(){ return (this.rm?this.rm.peers():[]).filter(p=>p.presence&&typeof p.presence.n==="string"&&p.presence.pk).slice(0,20); },
  hostPeer(){ const hs=this.players().filter(p=>p.presence.h&&p.presence.st); hs.sort((a,b)=>a.peer<b.peer?-1:1); return hs[0]; },
  state(){ if(this.host) return this.st; const h=this.hostPeer(); return h?h.presence.st:null; },
  publish(){ this.st.seq=(this.st.seq||0)+1; this.pres({ st:this.st }); this.update(); },
  myIdx(st){ return st&&st.seats?st.seats.findIndex(s=>s.id===this.me):-1; },
  alive(st){ return st.seats.map((s,i)=>i).filter(i=>st.seats[i].alive); },

  /* ----- Côté meneur ----- */
  payload(i){ const st=this.st, pv=this.priv, r=pv.roles[i];
    const P={ role:r, inv:pv.inv[i]||[] };
    if(r==="mafia"){ P.mates=st.seats.map((s,k)=>k).filter(k=>k!==i&&pv.roles[k]==="mafia").map(k=>st.seats[k].n);
      P.mv=Object.entries(pv.mv).filter(([k])=>+k!==i).map(([k,t])=>[st.seats[k].n, st.seats[t].n]); }
    return P; },
  seal(){ // chiffre la fiche secrète de chaque joueur, puis publie (une seule à la fois, dans l'ordre)
    this.q=this.q.then(async()=>{ const st=this.st; if(!st||!this.priv) return;
      const g=st.gen+1, enc={}, byId=new Map(this.players().map(p=>[p.peer,p]));
      for(let i=0;i<st.seats.length;i++){ const s=st.seats[i]; if(s.id===this.me) continue; const p=byId.get(s.id); if(!p) continue;
        try{ enc[s.id]=await PKC.enc(p.presence.pk, this.payload(i), `${this.code}|${g}|${s.id}`); }catch(e){} }
      if(this.st!==st) return;
      st.gen=g; st.enc=enc; const mi=this.myIdx(st); this.P=mi>=0?this.payload(mi):null; this.pGen=g; this.publish();
    }).catch(()=>{});
    return this.q; },
  hostTick(){
    const st=this.st; if(!st) return;
    if(st.phase==="lobby") return;
    const byId=new Map(this.players().map(p=>[p.peer,p]));
    // Un joueur qui recharge la page revient avec un nouvel identifiant : on lui rend sa place grâce à son prénom.
    let moved=false;
    st.seats.forEach(s=>{ if(byId.has(s.id)) return; const p=this.players().find(x=>x.presence.n===s.n&&!st.seats.some(y=>y.id===x.peer)); if(p){ s.id=p.peer; moved=true; } });
    if(moved) return this.seal();
    if(st.phase==="night"){ const k="n"+st.night;
      this.alive(st).forEach(i=>{ if(st.done.includes(i)) return; const s=st.seats[i]; const p=byId.get(s.id), a=p&&p.presence.act;
        if(s.id===this.me||!a||a.k!==k||!a.box||this.pending.has(k+"|"+i)) return; this.pending.add(k+"|"+i);
        PKC.dec(p.presence.pk, a.box, `${this.code}|act|${s.id}|${k}`).then(o=>this.night(i,o&&o.t)).catch(()=>{}); }); }
    if(st.phase==="day"){ const k="d"+st.night; let ch=false;
      this.alive(st).forEach(i=>{ const s=st.seats[i]; if(s.id===this.me) return; const p=byId.get(s.id), v=p&&p.presence.vote;
        if(v&&v.k===k&&this.dayVotes[i]!==v.t){ this.dayVotes[i]=v.t; ch=true; } });
      if(ch) this.afterVote(); }
  },
  deal(){
    const st=this.st, ps=this.players().slice(0,20), seen={};
    if(ps.length<this.MIN) return;
    st.seats=shuffle(ps).map(p=>{ let n=p.presence.n.trim()||"Joueur"; if(seen[n]){ seen[n]++; n=n+" "+seen[n]; } else seen[n]=1; return { id:p.peer, n, alive:true }; });
    const n=st.seats.length, c=st.cfg, maxM=Math.max(1,Math.floor((n-1)/3)), m=Math.min(c.mafia,maxM), roles={};
    shuffle(st.seats.map((_,i)=>i)).forEach((i,k)=>roles[i]= k<m?"mafia": (c.doc&&k===m)?"doc": (c.det&&k===m+(c.doc?1:0))?"det":"vil");
    this.priv={ roles, mv:{}, save:null, inv:{}, hist:[] };
    Object.assign(st, { phase:"roles", deal:st.deal+1, night:0, done:[], voted:[], res:null, win:null, reveal:null, log:"" });
    this.seal();
  },
  startNight(){ const st=this.st; st.night++; st.phase="night"; st.done=[]; st.res=null; this.priv.mv={}; this.priv.save=null; this.seal(); },
  night(i, t){
    const st=this.st, pv=this.priv; if(!st||st.phase!=="night"||st.done.includes(i)||!st.seats[i]||!st.seats[i].alive) return;
    const r=pv.roles[i], ok=Number.isInteger(t)&&st.seats[t]&&st.seats[t].alive;
    if(ok&&r==="mafia"&&pv.roles[t]!=="mafia") pv.mv[i]=t;
    if(ok&&r==="doc") pv.save=t;
    if(ok&&r==="det"&&t!==i) (pv.inv[i]=pv.inv[i]||[]).push({ n:st.seats[t].n, bad:pv.roles[t]==="mafia", night:st.night });
    st.done.push(i);
    if(this.alive(st).every(k=>st.done.includes(k))) return this.dawn();
    if(r==="mafia"||r==="det") this.seal(); else this.publish();
  },
  skipMissing(){ const st=this.st, ids=new Set(this.players().map(p=>p.peer));
    if(st.phase==="night"){ this.alive(st).forEach(i=>{ if(!st.done.includes(i)&&!ids.has(st.seats[i].id)) st.done.push(i); }); if(this.alive(st).every(k=>st.done.includes(k))) this.dawn(); else this.publish(); }
  },
  dawn(){ const st=this.st, pv=this.priv, tally={};
    Object.values(pv.mv).forEach(t=>tally[t]=(tally[t]||0)+1);
    const e=Object.entries(tally); let victim=null;
    if(e.length){ const max=Math.max(...e.map(x=>x[1])), tops=e.filter(x=>x[1]===max).map(x=>+x[0]); victim=tops[rnd(tops.length)]; }
    const saved=victim!=null&&victim===pv.save; if(victim!=null&&!saved) st.seats[victim].alive=false;
    const nm=k=>st.seats[k]?st.seats[k].n:"?", dets=Object.values(pv.inv).flat().filter(x=>x.night===st.night);
    (pv.hist=pv.hist||[]).push(`Nuit ${st.night} : la Mafia a visé ${victim!=null?nm(victim):"personne"}${pv.save!=null?` · le docteur a protégé ${nm(pv.save)}`:""}${dets.map(d=>` · le détective a enquêté sur ${d.n} (${d.bad?"mafia":"pas mafia"})`).join("")} → ${victim!=null&&!saved?`${nm(victim)} est mort·e`:"personne n'est mort"}.`);
    st.res={ kind:"dawn", who:victim!=null?st.seats[victim].n:null, saved, role:victim!=null&&!saved?pv.roles[victim]:null };
    st.phase="dawn"; st.win=this.winner(); this.seal();
  },
  startDay(){ const st=this.st; st.phase="day"; st.voted=[]; st.dayEnd=st.cfg&&st.cfg.timer?Date.now()+st.cfg.timer*60000:0; this.dayVotes={}; this.publish(); },
  afterVote(){ const st=this.st; if(st.phase!=="day") return; const al=this.alive(st);
    st.voted=al.filter(i=>this.dayVotes[i]!==undefined);
    if(st.voted.length===al.length) return this.closeVote(); this.publish(); },
  closeVote(){ const st=this.st, tally={}, al=this.alive(st);
    al.forEach(i=>{ const t=this.dayVotes[i]; if(t===undefined) return; const ok=t===-1||(st.seats[t]&&st.seats[t].alive); if(ok) tally[t]=(tally[t]||0)+1; });
    const e=Object.entries(tally).map(([t,c])=>[+t,c]).sort((a,b)=>b[1]-a[1]);
    const top=e.length&&e[0][1], tops=e.filter(x=>x[1]===top), out=tops.length===1&&tops[0][0]!==-1?tops[0][0]:null;
    if(out!=null) st.seats[out].alive=false;
    (this.priv.hist=this.priv.hist||[]).push(`Jour ${st.night} : ${out!=null?`le village a éliminé ${st.seats[out].n} (${ROLE[this.priv.roles[out]][0].toLowerCase()})`:"personne n'a été éliminé"}.`);
    st.res={ kind:"verdict", who:out!=null?st.seats[out].n:null, role:out!=null?this.priv.roles[out]:null, tie:tops.length>1,
      tally:e.map(([t,c])=>[t===-1?"Personne":st.seats[t].n,c]) };
    st.phase="verdict"; st.win=this.winner(); this.publish(); },
  winner(){ const st=this.st, a=this.alive(st), m=a.filter(i=>this.priv.roles[i]==="mafia").length; return m===0?"village": m>=a.length-m?"mafia":null; },
  over(){ const st=this.st; st.phase="over"; st.reveal=st.seats.map((s,i)=>this.priv.roles[i]); st.recap=this.priv.hist||[]; st.enc={}; this.publish(); },
  again(){ const st=this.st; Object.assign(st, { phase:"lobby", seats:[], enc:{}, done:[], voted:[], res:null, win:null, reveal:null, recap:null, night:0 }); this.priv=null; this.P=null; this.publish(); },

  /* ----- Côté joueur ----- */
  async decrypt(st){
    if(this.host||!st.enc||!st.enc[this.me]||this.pGen===st.gen||this.decrypting===st.gen) return;
    const h=this.hostPeer(); if(!h) return; const g=st.gen; this.decrypting=g;
    try{ this.P=await PKC.dec(h.presence.pk, st.enc[this.me], `${this.code}|${g}|${this.me}`); this.pGen=g; }
    catch(e){ this.P=null; this.pGen=g; this.pErr=true; }
    this.decrypting=null; this.key=""; this.update();
  },
  update(){
    if(!this.rm) return;
    if(this.host) this.hostTick();
    const st=this.state();
    if(!st){ if(this.key!=="wait"){ this.key="wait"; render(`${hdr("Partie "+esc(this.code))}<div class="secret pop"><div class="big">En attente…</div><p class="mute" style="margin:0">Personne n'a encore créé la partie ${esc(this.code)}, ou le meneur a quitté. Vérifie le code avec tes amis.</p></div><button class="btn alt" id="q">Quitter</button>`); onBack(()=>this.quit()); $("#q").onclick=()=>this.quit(); } return; }
    if(st.phase!=="lobby"&&st.phase!=="over") this.decrypt(st);
    if(this.lastDeal!==st.deal){ this.lastDeal=st.deal; this.seenInv=0; this.sent=null; this.peek=false; if(!this.host){ this.P=null; this.pGen=-1; } }
    const key=[st.phase, st.seq, this.pGen, this.seenInv, this.sent, this.peek, st.phase==="lobby"?this.players().map(p=>p.presence.n).join("|"):"", st.phase!=="lobby"?this.players().map(p=>p.peer+":"+(p.presence.rdy||0)).join("|"):""].join("~");
    if(key===this.key) return; const prev=this.lastPhase; this.key=key; this.lastPhase=st.phase+st.night;
    if(prev!==this.lastPhase&&prev){ st.phase==="night"?SFX.secret():st.phase==="dawn"||st.phase==="verdict"?SFX.reveal():st.phase==="over"?SFX.win():SFX.tap(); if(st.phase==="night"||st.phase==="day") buzz([80,60,80]); }
    if(this.invPending()&&this.myIdx(st)>=0&&["night","dawn","day","verdict"].includes(st.phase)) return this.showInv(this.invPending());
    this["show_"+st.phase](st);
  },
  plist(){ return `<div class="players">${this.players().map(p=>`<span class="pl" style="padding-right:14px">${p.presence.h?"♛ ":""}${esc(p.presence.n)}${p.isMe?" (toi)":""}</span>`).join("")}</div>`; },
  wire(){ onBack(()=>this.confirmQuit()); },
  roleCard(P, big){
    if(!P) return `<div class="secret pop"><p class="mute" style="margin:0">${this.pErr?"Impossible de lire ton rôle. Quitte et rejoins la partie.":"Réception de ton rôle secret…"}</p></div>`;
    const r=P.role; return `<div class="secret pop ${r==="mafia"?"imp":"shown"}" ${big?"":`style="min-height:0"`}><p style="margin:0;font-weight:700">Tu es</p><div class="big">${ROLE[r][0]}</div><p style="margin:0">${ROLE[r][1]}</p>
      ${r==="mafia"?`<p style="margin:0;font-weight:700">${P.mates&&P.mates.length?`Tes complices : ${P.mates.map(esc).join(", ")}`:"Tu es seul·e dans la Mafia."}</p>`:""}
      ${r==="det"&&P.inv&&P.inv.length?`<p style="margin:0">${P.inv.map(x=>`${esc(x.n)} : <b>${x.bad?"Mafia":"innocent"}</b>`).join(" · ")}</p>`:""}</div>`; },
  peekBtn(st){ const i=this.myIdx(st); if(i<0) return "";
    return `${this.peek?this.roleCard(this.P,false):""}<button class="btn alt" id="peek">${this.peek?"Cacher mon rôle":"Voir mon rôle en secret"}</button>`; },
  wirePeek(){ const b=$("#peek"); if(b) b.onclick=()=>{ this.peek=!this.peek; if(this.peek) SFX.secret(); this.key=""; this.update(); }; },
  aliveList(st){ return `<ul class="list">${st.seats.map(s=>`<li class="${s.alive?"":"imp"}"><span>${s.alive?"":"✝ "}${esc(s.n)}${s.id===this.me?" (toi)":""}</span><span>${s.alive?"en vie":"éliminé·e"}</span></li>`).join("")}</ul>`; },
  hostOnly(html){ return this.host?html:`<p class="note">En attente du meneur…</p>`; },

  show_lobby(st){
    const n=this.players().length, c=st.cfg, maxM=Math.max(1,Math.floor((Math.max(n,this.MIN)-1)/3)), m=Math.min(c.mafia,maxM);
    render(`${hdr("Partie "+esc(this.code))}
      <div class="secret shown pop" style="min-height:0"><p class="mute" style="margin:0">Code de la partie</p><div class="big code">${esc(this.code)}</div><p style="margin:0">Les autres ouvrent « Mafia en ligne » dans Rôles cachés, puis « Rejoindre » avec ce code.</p></div>
      <section class="panel"><p class="label">Joueurs (${n}/20)</p>${this.plist()}</section>
      <section class="panel">${this.host?`<p class="label">Mafieux</p><div class="stepper"><button id="m" aria-label="Moins">−</button><b>${m}</b><button id="p" aria-label="Plus">+</button></div>
        <p class="label" style="margin-top:16px">Rôles spéciaux</p><div class="chips"><button class="chip ${c.doc?"on":""}" id="doc">Docteur</button><button class="chip ${c.det?"on":""}" id="det">Détective</button></div>`
        :`<p class="mute small" style="margin:0">${m} mafieux${c.doc?" · docteur":""}${c.det?" · détective":""}</p>`}</section>
      ${this.host?`<button class="btn" id="go" ${n<this.MIN?"disabled":""}>${n<this.MIN?`En attente de ${this.MIN-n} joueur${this.MIN-n>1?"s":""} de plus…`:`Distribuer les rôles (${n} joueurs)`}</button>`:`<p class="note">En attente du lancement par le meneur…</p><button class="btn alt" id="q">Quitter la partie</button>`}`);
    onBack(()=>this.quit()); const q=$("#q"); if(q) q.onclick=()=>this.quit();
    if(!this.host) return;
    const save=()=>{ Object.assign(Mafia.cfg, c); store.set("maf-cfg",Mafia.cfg); SFX.tap(); this.publish(); };
    $("#m").onclick=()=>{ c.mafia=Math.max(1,m-1); save(); }; $("#p").onclick=()=>{ c.mafia=Math.min(maxM,m+1); save(); };
    $("#doc").onclick=()=>{ c.doc=!c.doc; save(); }; $("#det").onclick=()=>{ c.det=!c.det; save(); };
    $("#go").onclick=()=>{ $("#go").disabled=true; c.mafia=m; this.deal(); };
  },
  spectator(st, title){
    render(`${hdr(title)}<div class="secret pop"><div class="big">Partie en cours</div><p class="mute" style="margin:0">Tu es arrivé·e après la distribution des rôles. Tu joueras à la prochaine partie.</p></div>${this.aliveList(st)}<button class="btn alt" id="q">Quitter</button>`);
    this.wire(); $("#q").onclick=()=>this.quit(); },
  show_roles(st){
    const i=this.myIdx(st); if(i<0) return this.spectator(st,"Distribution");
    const ids=new Set(this.players().map(p=>p.peer)), ready=st.seats.filter(s=>{ const p=this.players().find(x=>x.peer===s.id); return p&&p.presence.rdy===st.deal; }).length;
    const meReady=this.readyDeal===st.deal;
    render(`${hdr("Ton rôle")}${this.peek||!meReady?this.roleCard(this.P,true):`<div class="secret pop"><div class="big">Rôle caché</div><p class="mute" style="margin:0">Garde ton rôle pour toi. La nuit va tomber.</p></div>`}
      ${meReady?`<button class="btn alt" id="peek">${this.peek?"Cacher mon rôle":"Revoir mon rôle"}</button>`:`<button class="btn" id="ok" ${this.P?"":"disabled"}>J'ai vu mon rôle, le cacher</button>`}
      <p class="note">${ready}/${st.seats.length} joueurs prêts</p>
      ${this.host?`<button class="btn sun" id="night">${ready>=st.seats.filter(s=>ids.has(s.id)).length?"La nuit tombe":"Commencer la nuit sans attendre"}</button>`:""}`);
    this.wire(); this.wirePeek();
    const ok=$("#ok"); if(ok) ok.onclick=()=>{ this.readyDeal=st.deal; this.peek=false; this.pres({ rdy:st.deal }); SFX.tap(); this.key=""; this.update(); };
    const nb=$("#night"); if(nb) nb.onclick=()=>{ nb.disabled=true; this.startNight(); };
  },
  showInv(inv){ SFX.secret();
    render(`${hdr("Ton enquête")}<p class="note" style="color:var(--red)">Cache ton écran !</p><div class="secret pop ${inv.bad?"imp":"shown"}"><div class="big who">${esc(inv.n)}</div><p style="margin:0;font-weight:700">${inv.bad?"fait partie de la Mafia !":"n'est pas dans la Mafia."}</p></div><button class="btn" id="ok">Cacher</button>`);
    this.wire(); $("#ok").onclick=()=>{ this.seenInv++; this.key=""; this.update(); }; },
  invPending(){ const inv=(this.P&&this.P.inv)||[]; return inv.length>this.seenInv?inv[inv.length-1]:null; },
  show_night(st){
    const i=this.myIdx(st); if(i<0) return this.spectator(st,`Nuit ${st.night}`);
    const k="n"+st.night, al=this.alive(st), left=al.filter(x=>!st.done.includes(x)).length, ids=new Set(this.players().map(p=>p.peer));
    const missing=al.filter(x=>!st.done.includes(x)&&!ids.has(st.seats[x].id)).length;
    const wait=`<p class="note">${left?`En attente de ${left} joueur${left>1?"s":""}…`:"Le jour se lève…"}</p>${this.host&&missing?`<button class="btn alt" id="skip">${missing} joueur${missing>1?"s ont":" a"} quitté : continuer sans ${missing>1?"eux":"lui"}</button>`:""}`;
    if(!st.seats[i].alive){ render(`${hdr(`Nuit ${st.night}`)}<div class="secret pop"><div class="big">La nuit tombe</div><p class="mute" style="margin:0">Tu as été éliminé·e. Ne dis rien et regarde la partie.</p></div>${wait}`); this.wire(); this.wireSkip(); return; }
    const done=st.done.includes(i)||this.sent===k;
    if(done||!this.P){ render(`${hdr(`Nuit ${st.night}`)}<div class="secret pop"><div class="big">${done?"C'est fait":"La nuit tombe"}</div><p class="mute" style="margin:0">${done?"Pose ton téléphone écran vers le bas et attends le lever du jour.":this.pErr?"Impossible de lire ton rôle. Quitte et rejoins la partie.":"Réception de ton rôle…"}</p></div>${wait}${done?this.peekBtn(st):""}`);
      this.wire(); this.wireSkip(); this.wirePeek(); return; }
    const r=this.P.role, mates=new Set(this.P.mates||[]);
    const opts=al.filter(x=>r==="mafia"?!mates.has(st.seats[x].n)&&x!==i: r==="doc"?true: x!==i);
    const q={ mafia:"Qui veux-tu éliminer cette nuit ?", doc:"Qui veux-tu protéger cette nuit ?", det:"Sur qui veux-tu enquêter ?", vil:"Tu dors. Touche un nom au hasard pour que personne ne devine ton rôle." }[r];
    render(`${hdr(`Nuit ${st.night}`)}<p class="note" style="color:var(--red)">Cache ton écran !</p>
      <section class="panel"><p class="label">${ROLE[r][0]}</p><p style="margin:0">${q}</p>${r==="mafia"&&this.P.mv&&this.P.mv.length?`<p style="margin:8px 0 0;font-weight:700">${this.P.mv.map(([a,b])=>`${esc(a)} a choisi ${esc(b)}`).join(" · ")}</p>`:""}</section>
      <div class="picks">${opts.map(o=>`<button class="btn alt" data-o="${o}">${esc(st.seats[o].n)}${o===i?" (toi)":""}</button>`).join("")}</div>${wait}`);
    this.wire(); this.wireSkip();
    app.querySelectorAll("[data-o]").forEach(b=>b.onclick=async()=>{ const t=+b.dataset.o; app.querySelectorAll("[data-o]").forEach(x=>x.disabled=true); SFX.tap();
      if(this.host){ this.sent=k; this.night(i,t); return; }
      const h=this.hostPeer(); if(!h) return;
      try{ const box=await PKC.enc(h.presence.pk, { t }, `${this.code}|act|${this.me}|${k}`); this.sent=k; this.pres({ act:{ k, box } }); }catch(e){}
      this.key=""; this.update(); });
  },
  wireSkip(){ const s=$("#skip"); if(s) s.onclick=()=>{ s.disabled=true; this.skipMissing(); }; },
  show_dawn(st){
    const r=st.res||{}, i=this.myIdx(st), dead=r.role&&r.who;
    render(`${hdr(`Jour ${st.night}`)}<div class="secret pop ${dead?"imp":"shown"}"><p style="margin:0;font-weight:700">Le village se réveille…</p>
      ${!r.who?`<div class="big">Personne n'a été attaqué</div>`:r.saved?`<div class="big">Le docteur a sauvé ${esc(r.who)} !</div>`:`<div class="big who">${esc(r.who)}</div><p style="margin:0;font-weight:700">a été éliminé·e par la Mafia. Son rôle : ${ROLE[r.role][0].toLowerCase()}.</p>`}</div>
      ${i>=0&&dead&&st.seats[i].n===r.who?`<p class="note" style="color:var(--red)">C'est toi ! Tu ne peux plus parler ni voter.</p>`:""}
      ${this.hostOnly(`<button class="btn" id="go">${st.win?"Voir le résultat":"Passer au vote"}</button>`)}${this.peekBtn(st)}`);
    this.wire(); this.wirePeek(); const g=$("#go"); if(g) g.onclick=()=>{ g.disabled=true; st.win?this.over():this.startDay(); };
  },
  show_day(st){
    const i=this.myIdx(st), k="d"+st.night, al=this.alive(st), me=i>=0&&st.seats[i].alive, voted=new Set(st.voted||[]);
    const mine=this.myVote&&this.myVote.k===k?this.myVote.t:undefined;
    render(`${hdr("Le vote")}<section class="panel"><p style="margin:0">Discutez, accusez, défendez-vous. Puis chacun vote sur son téléphone. La personne qui a le plus de voix est éliminée (égalité : personne).</p>${st.dayEnd?`<div class="clock" style="margin-top:10px"><div class="timer" id="mt"></div></div>`:""}</section>
      ${me?`<p class="label">Ton vote${mine!==undefined?" (tu peux changer tant que tout le monde n'a pas voté)":""}</p><div class="picks">${al.filter(x=>x!==i).map(o=>`<button class="btn ${mine===o?"":"alt"}" data-o="${o}">${esc(st.seats[o].n)}</button>`).join("")}<button class="btn ${mine===-1?"":"alt"}" data-o="-1">Personne</button></div>`
        :`<p class="note">${i>=0?"Tu es éliminé·e : tu ne votes plus.":"Tu regardes la partie."}</p>`}
      <section class="panel"><p class="label">A voté (${voted.size}/${al.length})</p><div class="players">${al.map(x=>`<span class="pl" style="padding-right:14px;${voted.has(x)?"":"opacity:.45"}">${voted.has(x)?"✓ ":""}${esc(st.seats[x].n)}</span>`).join("")}</div></section>
      ${this.host?`<button class="btn sun" id="close">Clore le vote maintenant</button>`:""}${this.peekBtn(st)}`);
    this.wire(); this.wirePeek();
    const mt=$("#mt"); if(mt){ const left=Math.ceil((st.dayEnd-Date.now())/1000); if(left>0) countdown(mt,left,()=>{ mt.textContent="Votez !"; }); else mt.textContent="Votez !"; }
    const c=$("#close"); if(c) c.onclick=()=>{ c.disabled=true; this.closeVote(); };
    app.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>{ const t=+b.dataset.o; this.myVote={ k, t }; SFX.tap();
      if(this.host){ this.dayVotes[i]=t; this.afterVote(); } else { this.pres({ vote:{ k, t } }); this.key=""; this.update(); } });
  },
  show_verdict(st){
    const r=st.res||{}, bad=r.role==="mafia";
    render(`${hdr("Verdict")}<div class="secret pop ${r.who?(bad?"shown":"imp"):""}">${r.who?`<div class="big who">${esc(r.who)}</div><p style="margin:0;font-weight:700">est éliminé·e. Son rôle : ${ROLE[r.role][0].toLowerCase()}.</p>`:`<div class="big">Personne n'est éliminé</div>${r.tie?`<p style="margin:0">Égalité dans les votes.</p>`:""}`}</div>
      ${r.tally&&r.tally.length?`<ul class="list">${r.tally.map(([n,c])=>`<li><span>${esc(n)}</span><span>${c} voix</span></li>`).join("")}</ul>`:""}
      ${this.hostOnly(`<button class="btn" id="go">${st.win?"Voir le résultat":"La nuit tombe"}</button>`)}${this.peekBtn(st)}`);
    this.wire(); this.wirePeek(); const g=$("#go"); if(g) g.onclick=()=>{ g.disabled=true; st.win?this.over():this.startNight(); };
  },
  show_over(st){
    const w=st.win, i=this.myIdx(st), rv=st.reveal||[], mineBad=i>=0&&rv[i]==="mafia", iWon=i>=0&&(w==="mafia")===mineBad;
    render(`${hdr("Fin de partie")}<div class="secret pop ${w==="mafia"?"imp":"shown"}"><div class="big">${w==="mafia"?"La Mafia gagne":"Le village gagne"}</div>${i>=0?`<p style="margin:0;font-weight:700">${iWon?"Bravo, ton camp a gagné !":"Ton camp a perdu."}</p>`:""}</div>
      <ul class="list">${st.seats.map((s,k)=>`<li class="${rv[k]==="mafia"?"imp":""}"><span>${s.alive?"":"✝ "}${esc(s.n)}${s.id===this.me?" (toi)":""}</span><span>${rv[k]?ROLE[rv[k]][0]:""}</span></li>`).join("")}</ul>
      ${st.recap&&st.recap.length?`<section class="panel"><p class="label">Le récap de la partie</p><ul class="rules">${st.recap.map(l=>`<li><span>${esc(l)}</span></li>`).join("")}</ul></section>`:""}
      ${this.host?`<div class="row"><button class="btn alt" id="q">Quitter</button><button class="btn" id="again">Rejouer</button></div>`:`<p class="note">Le meneur peut relancer une partie.</p><button class="btn alt" id="q">Quitter</button>`}`);
    onBack(()=>this.quit()); $("#q").onclick=()=>this.quit();
    const a=$("#again"); if(a) a.onclick=()=>this.again();
  }
};
