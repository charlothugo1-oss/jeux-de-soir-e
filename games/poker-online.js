/* Poker en ligne : chacun joue sur son propre téléphone, dans une salle avec un code.
   Même salon que le petit bac en ligne (présence MQTT). L'hôte fait le croupier : il mélange, distribue
   et publie l'état de la table. Les cartes de chaque joueur sont chiffrées pour lui seul (ECDH + AES-GCM),
   donc les autres téléphones ne peuvent pas les lire. */
GAMES.push({ id:"pokerOnline", cat:"casino", name:"Poker en ligne", color:"#1f8a5c", min:0, max:10,
  desc:"Texas Hold'em chacun sur son téléphone : tu vois tes cartes, les autres voient les leurs. On rejoint la table avec un code.", start:()=>PokerOnline.lobby() });
Object.assign(TITLES, { pokerOnline:["Poker","En ligne"] }); Object.assign(ICONS, { pokerOnline:"📲" }); Object.assign(NEON, { pokerOnline:"#3dd6ff" });

const PKC = {
  b64(u8){ let s=""; u8.forEach(b=>s+=String.fromCharCode(b)); return btoa(s); },
  u8(b){ return Uint8Array.from(atob(b), c=>c.charCodeAt(0)); },
  async init(){ if(this.kp) return this.pub; this.kp=await crypto.subtle.generateKey({name:"ECDH",namedCurve:"P-256"}, false, ["deriveKey"]);
    const j=await crypto.subtle.exportKey("jwk", this.kp.publicKey); this.pub={x:j.x,y:j.y}; this.cache={}; return this.pub; },
  async key(pub){ const k=pub.x+pub.y; if(this.cache[k]) return this.cache[k];
    const pk=await crypto.subtle.importKey("jwk",{kty:"EC",crv:"P-256",x:pub.x,y:pub.y,ext:true},{name:"ECDH",namedCurve:"P-256"},false,[]);
    return this.cache[k]=await crypto.subtle.deriveKey({name:"ECDH",public:pk}, this.kp.privateKey, {name:"AES-GCM",length:256}, false, ["encrypt","decrypt"]); },
  async enc(pub, obj, ad){ const iv=crypto.getRandomValues(new Uint8Array(12)), k=await this.key(pub);
    const ct=await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:new TextEncoder().encode(ad)}, k, new TextEncoder().encode(JSON.stringify(obj)));
    return { iv:this.b64(iv), ct:this.b64(new Uint8Array(ct)) }; },
  async dec(pub, box, ad){ const k=await this.key(pub);
    const pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:this.u8(box.iv),additionalData:new TextEncoder().encode(ad)}, k, this.u8(box.ct));
    return JSON.parse(new TextDecoder().decode(pt)); }
};

const PokerOnline = {
  STREETS:["Préflop","Flop","Turn","River"],
  lobby(msg){
    const nm=store.get("bac-name","");
    render(`${hdr("Poker en ligne")}
      <section class="panel"><p style="margin:0">Chacun joue sur <b>son propre téléphone</b>. Un joueur crée la table et donne le code aux autres. Tu vois <b>tes 2 cartes</b> sur ton écran, les cartes du milieu, les mises et le pot s'affichent chez tout le monde.</p>
        <p class="mute small" style="margin:8px 0 0">2 à 10 joueurs. Jetons fictifs, aucun argent réel. Le téléphone qui crée la table fait le croupier : il doit rester ouvert pendant la partie.</p></section>
      ${msg?`<section class="panel" style="border-color:var(--red)"><p style="margin:0">${msg}</p></section>`:""}
      <section class="panel"><p class="label">Ton prénom</p><input type="text" id="me" maxlength="16" value="${esc(nm)}" placeholder="Ton prénom" autocomplete="off"></section>
      <button class="btn sun" id="create">Créer une table</button>
      <section class="panel"><p class="label">Rejoindre une table</p><form class="add" id="jf"><input type="text" id="code" maxlength="6" placeholder="Code" autocomplete="off" autocapitalize="characters" style="text-transform:uppercase;letter-spacing:4px;font-weight:800"><button class="btn">Rejoindre</button></form></section>
      <p class="note">Il faut une connexion internet. Envoie le lien de l'appli à tes amis pour qu'ils rejoignent.</p>`);
    onBack(home);
    const getName=()=>{ const v=$("#me").value.trim(); if(!v){ $("#me").focus(); $("#me").placeholder="Écris ton prénom d'abord"; return null; } store.set("bac-name",v); return v; };
    $("#create").onclick=()=>{ const n=getName(); if(!n) return; this.connect(Array.from({length:4},()=>"ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[rnd(32)]).join(""), n, true); };
    $("#jf").onsubmit=e=>{ e.preventDefault(); const n=getName(); if(!n) return; const c=$("#code").value.toUpperCase().replace(/[^A-Z0-9]/g,""); if(c.length<4){ $("#code").focus(); return; } this.connect(c,n,false); };
  },
  async connect(code, name, host){
    render(`${hdr("Connexion…")}<div class="secret pop"><div class="big">Table ${esc(code)}</div><p class="mute" style="margin:0">Connexion en cours…</p></div>`);
    onBack(()=>this.quit());
    if(!(window.crypto&&crypto.subtle)) return this.lobby("Ton navigateur ne permet pas de cacher les cartes. Ouvre l'appli depuis son adresse https, ou joue sur un seul téléphone.");
    let pub; try{ pub=await PKC.init(); }catch(e){ return this.lobby("Ton navigateur ne permet pas de cacher les cartes. Mets-le à jour ou joue sur un seul téléphone."); }
    const R=await BacOnline.getRoom();
    if(!R) return this.lobby("Le mode en ligne n'est pas disponible ici. Vérifie ta connexion internet et réessaie.");
    try{ this.rm=await R.join("poker-"+code.toLowerCase()); }catch(e){ return this.lobby("Impossible de rejoindre la table. Vérifie ta connexion internet, puis réessaie."); }
    this.code=code; this.name=name; this.host=host; this.key=""; this.mine=null; this.raiseTo=null; this.priv=null;
    this.me=this.rm.peers().find(p=>p.isMe).peer;
    if(host){ const bb=(typeof Poker!=="undefined"&&Poker.cfg.bb)||20; this.st={ phase:"lobby", hn:0, bb, start:1000, stacks:{}, order:[], seats:[], seq:0 }; }
    this.pres({ n:name, h:host, pk:pub, st:host?this.st:null, act:null });
    this.unsub=this.rm.onPeers(()=>this.update());
    this.update();
  },
  pres(p){ if(this.rm) this.rm.presence(p).catch(()=>{}); },
  quit(){ try{ this.unsub&&this.unsub(); this.rm&&this.rm.leave(); }catch(e){} this.rm=null; this.unsub=null; this.st=null; home(); },
  players(){ return (this.rm?this.rm.peers():[]).filter(p=>p.presence&&typeof p.presence.n==="string"&&p.presence.pk); },
  hostPeer(){ const hs=this.players().filter(p=>p.presence.h&&p.presence.st); hs.sort((a,b)=>a.peer<b.peer?-1:1); return hs[0]; },
  state(){ if(this.host) return this.st; const h=this.hostPeer(); return h?h.presence.st:null; },
  publish(){ this.st.seq=(this.st.seq||0)+1; this.pres({ st:this.st }); this.update(); },

  /* ----- Côté hôte : le croupier ----- */
  hostTick(){
    const st=this.st; if(!st) return;
    if(st.phase==="lobby"){ let ch=false; this.players().forEach(p=>{ if(!st.order.includes(p.presence.n)){ st.order.push(p.presence.n); ch=true; } }); if(ch) this.publish(); return; }
    if(st.phase!=="hand") return;
    const s=st.seats[st.toAct]; if(!s||s.id===this.me) return;
    const p=this.players().find(x=>x.peer===s.id), a=p&&p.presence.act;
    if(a&&a.hn===st.hn&&a.k===st.turnKey) this.apply(st.toAct, a.a, a.to);
  },
  async startHand(){
    const st=this.st, ps=this.players();
    ps.forEach(p=>{ const n=p.presence.n; if(!st.order.includes(n)) st.order.push(n); if(typeof st.stacks[n]!=="number") st.stacks[n]=st.start; });
    const byName=new Map(ps.map(p=>[p.presence.n,p]));
    const seated=st.order.filter(n=>byName.has(n)&&st.stacks[n]>0).slice(0,10).map(n=>byName.get(n));
    if(seated.length<2){ st.phase=Object.values(st.stacks).filter(v=>v>0).length<=1&&st.hn?"over":"lobby"; return this.publish(); }
    const n=seated.length, bb=st.bb; st.btn=st.hn%n; st.hn++;
    const deck=cshoe(1); this.priv={ hn:st.hn, deck, holes:{} };
    st.seats=seated.map(p=>({ id:p.peer, n:p.presence.n, stack:st.stacks[p.presence.n], start:st.stacks[p.presence.n], bet:0, tot:0, fold:false, allin:false, acted:false }));
    st.seats.forEach(s=>this.priv.holes[s.id]=[deck.pop(),deck.pop()]);
    st.enc={};
    for(const s of st.seats){ if(s.id===this.me) continue; const p=byName.get(s.n); st.enc[s.id]=await PKC.enc(p.presence.pk, this.priv.holes[s.id], `${this.code}|${st.hn}|${s.id}`); }
    this.mine={ hn:st.hn, cards:this.priv.holes[this.me]||null };
    st.board=[]; st.street=0; st.show=null; st.log=""; st.phase="hand";
    const sb=n===2?st.btn:(st.btn+1)%n, bi=(sb+1)%n;
    this.post(sb, bb/2); this.post(bi, bb); st.cur=Math.max(st.seats[sb].bet, st.seats[bi].bet); st.minR=bb;
    st.log=`${st.seats[sb].n} met la petite blinde (${bb/2}), ${st.seats[bi].n} la grosse (${bb})`;
    st.toAct=(bi+1)%n; this.flow(); this.publish();
  },
  post(i, amt){ const x=this.st.seats[i], a=Math.max(0,Math.min(amt,x.stack)); x.stack-=a; x.bet+=a; x.tot+=a; if(!x.stack) x.allin=true; },
  can(i){ const x=this.st.seats[i]; return !x.fold&&!x.allin; },
  needs(i){ const x=this.st.seats[i]; return this.can(i)&&(!x.acted||x.bet<this.st.cur); },
  flow(){
    const st=this.st, n=st.seats.length;
    for(;;){
      if(st.seats.filter(x=>!x.fold).length===1) return this.finish(false);
      const actors=st.seats.map((_,i)=>i).filter(i=>this.can(i));
      const done=actors.length===0||(actors.length===1&&st.seats[actors[0]].bet>=st.cur)||actors.every(i=>!this.needs(i));
      if(!done){ let i=st.toAct; for(let k=0;k<n;k++,i=(i+1)%n) if(this.needs(i)) break; st.toAct=i; st.turnKey=st.hn+"-"+(st.seq+1)+"-"+i; return; }
      st.seats.forEach(x=>{ x.bet=0; x.acted=false; }); st.cur=0; st.minR=st.bb;
      if(st.street>=3) return this.finish(true);
      const d=this.priv.deck; st.street++; d.pop();
      if(st.street===1) st.board.push(d.pop(),d.pop(),d.pop()); else st.board.push(d.pop());
      st.toAct=(st.btn+1)%n;
    }
  },
  apply(i, a, to){
    const st=this.st, x=st.seats[i]; if(i!==st.toAct||!x||!this.can(i)) return;
    const call=Math.min(st.cur-x.bet, x.stack), maxTo=x.bet+x.stack, minTo=Math.min(st.cur+st.minR, maxTo);
    if(a==="fold"){ x.fold=true; st.log=`${x.n} se couche`; }
    else if(a==="raise"&&maxTo>st.cur&&x.stack>call){ const t=Math.max(minTo,Math.min(maxTo,Math.round(+to||0)));
      this.post(i, t-x.bet); if(t-st.cur>=st.minR) st.minR=t-st.cur; const was=st.cur; st.cur=t; st.seats.forEach((y,k)=>{ if(k!==i) y.acted=false; });
      st.log=`${x.n} ${x.allin?"fait tapis à":was?"relance à":"mise"} ${t}`; }
    else { this.post(i, call); st.log=call?`${x.n} ${x.allin?"fait tapis pour suivre":"suit"} (${call})`:`${x.n} dit parole`; }
    x.acted=true; st.toAct=(i+1)%st.seats.length; this.flow(); this.publish();
  },
  finish(showdown){
    const st=this.st, live=st.seats.filter(x=>!x.fold), score=new Map();
    if(showdown){ const d=this.priv.deck; while(st.board.length<5){ d.pop(); st.board.push(d.pop()); } live.forEach(x=>score.set(x,PokerEval.best([...this.priv.holes[x.id],...st.board]))); }
    const levels=[...new Set(live.map(x=>x.tot))].sort((a,b)=>a-b), pots=[]; let prev=0;
    levels.forEach((L,li)=>{ let amt=st.seats.reduce((t,x)=>t+Math.max(0,Math.min(x.tot,L)-prev),0);
      if(li===levels.length-1) amt+=st.seats.reduce((t,x)=>t+Math.max(0,x.tot-L),0);
      let best=[]; live.filter(x=>x.tot>=L).forEach(x=>{ if(!best.length) best=[x]; else { const c=showdown?PokerEval.cmp(score.get(x),score.get(best[0])):0; if(c>0) best=[x]; else if(c===0) best.push(x); } });
      const share=Math.floor(amt/best.length); let rest=amt-share*best.length;
      best.forEach(x=>{ x.stack+=share+(rest>0?1:0); if(rest>0) rest--; });
      if(amt) pots.push({ amt, w:best.map(x=>x.id) }); prev=L; });
    st.seats.forEach(x=>{ x.tot=0; x.bet=0; st.stacks[x.n]=x.stack; });
    st.show={ showdown, pots, net:Object.fromEntries(st.seats.map(x=>[x.id,x.stack-x.start])),
      cards:showdown?Object.fromEntries(live.map(x=>[x.id,this.priv.holes[x.id]])):{}, hands:showdown?Object.fromEntries(live.map(x=>[x.id,PokerEval.name(score.get(x))])):{} };
    st.phase="end"; st.toAct=-1; st.enc={};
  },

  /* ----- Côté joueur : affichage ----- */
  async decrypt(st){
    if(this.host||!st.enc||!st.enc[this.me]||(this.mine&&this.mine.hn===st.hn)||this.decrypting===st.hn) return;
    const h=this.hostPeer(); if(!h) return; this.decrypting=st.hn;
    try{ const cards=await PKC.dec(h.presence.pk, st.enc[this.me], `${this.code}|${st.hn}|${this.me}`); this.mine={ hn:st.hn, cards }; }
    catch(e){ this.mine={ hn:st.hn, cards:null, err:true }; }
    this.decrypting=null; this.key=""; this.update();
  },
  update(){
    if(!this.rm) return;
    if(this.host) this.hostTick();
    const st=this.state();
    if(!st){ if(this.key!=="wait"){ this.key="wait"; render(`${hdr("Table "+esc(this.code))}<div class="secret pop"><div class="big">En attente…</div><p class="mute" style="margin:0">Personne n'a encore créé la table ${esc(this.code)}, ou le croupier a quitté. Vérifie le code avec tes amis.</p></div><button class="btn alt" id="q">Quitter</button>`); onBack(()=>this.quit()); $("#q").onclick=()=>this.quit(); } return; }
    if(st.phase==="hand") this.decrypt(st);
    const key=[st.phase, st.hn, st.seq, this.mine&&this.mine.hn, st.phase==="lobby"?this.players().map(p=>p.presence.n).join("|"):""].join("~");
    if(key===this.key) return; const prevTurn=this.myTurn; this.key=key;
    this.myTurn=st.phase==="hand"&&st.seats[st.toAct]&&st.seats[st.toAct].id===this.me;
    if(this.myTurn&&!prevTurn){ SFX.secret(); buzz([80,60,80]); this.raiseTo=null; }
    this["show_"+st.phase](st);
  },
  plist(){ return `<div class="players">${this.players().map(p=>`<span class="pl" style="padding-right:14px">${p.presence.h?"♛ ":""}${esc(p.presence.n)}${p.isMe?" (toi)":""}</span>`).join("")}</div>`; },
  show_lobby(st){
    const n=this.players().length;
    render(`${hdr("Table "+esc(this.code))}
      <div class="secret shown pop" style="min-height:0"><p class="mute" style="margin:0">Code de la table</p><div class="big code">${esc(this.code)}</div><p style="margin:0">Les autres ouvrent « Poker en ligne » dans Casino, puis « Rejoindre » avec ce code.</p></div>
      <section class="panel"><p class="label">Joueurs à la table (${n}/10)</p>${this.plist()}</section>
      <section class="panel"><p class="mute small" style="margin:0">${st.start} jetons chacun · blindes ${st.bb/2} / ${st.bb}${this.host?" (modifiables dans le poker sur un seul téléphone)":""}</p></section>
      ${this.host?`<button class="btn" id="go" ${n<2?"disabled":""}>${n<2?"En attente d'au moins un autre joueur…":`Distribuer (${Math.min(n,10)} joueurs)`}</button>`:`<p class="note">En attente du lancement par le croupier…</p><button class="btn alt" id="q">Quitter la table</button>`}`);
    onBack(()=>this.quit()); const q=$("#q"); if(q) q.onclick=()=>this.quit();
    if(this.host) $("#go").onclick=()=>{ $("#go").disabled=true; this.startHand(); };
  },
  board(st){ return `<div class="felt pop" style="min-height:0"><p class="lbl">${this.STREETS[st.street]||""} · Pot : ${st.seats.reduce((t,x)=>t+x.tot,0)} 🪙</p><div class="cards">${[0,1,2,3,4].map(i=>st.board[i]?cface(st.board[i]):`<div class="pcard xs empty"></div>`).join("")}</div>${st.log?`<p class="small" style="margin:0;color:#ffe9a8">${esc(st.log)}</p>`:""}</div>`; },
  seats(st){ return `<ul class="seats">${st.seats.map((x,i)=>`<li class="${i===st.toAct?"cur":""} ${x.fold?"out":""}">${i===st.btn?`<span class="dbtn" title="Donneur">D</span>`:""}<span>${esc(x.n)}${x.id===this.me?" (toi)":""}</span><span class="r">🪙 ${x.stack}${x.bet?` · mise ${x.bet}`:""}${x.fold?" · couché":x.allin?" · <b>tapis</b>":""}</span></li>`).join("")}</ul>`; },
  show_hand(st){
    const i=st.seats.findIndex(x=>x.id===this.me), x=st.seats[i], cur=st.seats[st.toAct];
    const cards=this.mine&&this.mine.hn===st.hn?this.mine.cards:null;
    const hs=cards&&st.board.length>=3?PokerEval.name(PokerEval.best([...cards,...st.board])):"";
    const mineHtml=x?`<div class="felt" style="min-height:0;background:radial-gradient(90% 70% at 50% 30%,#3a1670,#140c34 75%);border-color:rgba(181,123,255,.45)"><p class="lbl">Tes cartes${x.fold?" (couché)":""}</p>
      ${cards?`<div class="cards">${cards.map(c=>cface(c,"mini")).join("")}</div>${hs?`<p style="margin:0;font-weight:800;color:#ffe9a8">${hs}</p>`:""}`:`<p class="mute" style="margin:0">${this.mine&&this.mine.err?"Impossible de lire tes cartes. Quitte et rejoins la table.":"Réception de tes cartes…"}</p>`}</div>`
      :`<p class="note">Tu regardes cette main. Tu joueras à la prochaine.</p>`;
    let act="";
    if(this.myTurn&&x){
      const call=Math.min(st.cur-x.bet,x.stack), maxTo=x.bet+x.stack, minTo=Math.min(st.cur+st.minR,maxTo), canRaise=maxTo>st.cur&&x.stack>call, pot=st.seats.reduce((t,y)=>t+y.tot,0);
      if(this.raiseTo==null||this.raiseTo<minTo||this.raiseTo>maxTo) this.raiseTo=minTo;
      act=`${canRaise?`<section class="panel"><p class="label">${st.cur?"Relancer à":"Miser"} : ${this.raiseTo}${this.raiseTo===maxTo?" (tapis)":""}</p>
        <div class="stepper" style="justify-content:center"><button id="rm" aria-label="Moins">−</button><b>${this.raiseTo}</b><button id="rp" aria-label="Plus">+</button></div>
        <div class="amts" style="margin-top:10px;justify-content:center"><button class="chip" data-to="${minTo}">Min</button><button class="chip" data-to="${Math.max(minTo,Math.min(maxTo,st.cur+Math.round(pot/2)))}">½ pot</button><button class="chip" data-to="${Math.max(minTo,Math.min(maxTo,st.cur+pot+call))}">Pot</button><button class="chip" data-to="${maxTo}">Tapis</button></div></section>`:""}
        <p class="note" style="font-weight:800;color:var(--gold)">C'est à toi !${call?` ${call} pour suivre.`:""}</p>
        <div class="picks3"><button class="btn alt" id="fold">Se coucher</button><button class="btn" id="call">${call?(call>=x.stack?`Tapis ${call}`:`Suivre ${call}`):"Parole"}</button><button class="btn sun" id="raise" ${canRaise?"":"disabled"}>${canRaise?(this.raiseTo===maxTo?"Tapis !":st.cur?"Relancer":"Miser"):"Relancer"}</button></div>`;
    } else act=`<p class="note">${cur?`Au tour de <b>${esc(cur.n)}</b>…`:""}</p>${this.host&&cur&&!this.players().some(p=>p.peer===cur.id)?`<button class="btn alt" id="kick">${esc(cur.n)} a quitté : le coucher</button>`:""}`;
    render(`<div class="top"><button class="back" id="back" aria-label="Quitter">‹</button><h2>Table ${esc(this.code)} · main ${st.hn}</h2>${muteBtn()}</div>${this.board(st)}${mineHtml}${this.seats(st)}${act}`);
    $("#back").onclick=()=>this.confirmQuit();
    const kick=$("#kick"); if(kick) kick.onclick=()=>this.apply(st.toAct,"fold");
    if(!this.myTurn||!x) return;
    const send=(a,to)=>{ app.querySelectorAll(".picks3 .btn").forEach(b=>b.disabled=true); if(this.host) this.apply(i,a,to); else this.pres({ act:{ hn:st.hn, k:st.turnKey, a, to } }); a==="fold"?SFX.bad():a==="raise"?SFX.good():beep(990,.06,"triangle",.1); };
    const set=v=>{ const maxTo=x.bet+x.stack, minTo=Math.min(st.cur+st.minR,maxTo); this.raiseTo=Math.max(minTo,Math.min(maxTo,v)); SFX.tap(); this.show_hand(st); };
    const rm=$("#rm"); if(rm){ rm.onclick=()=>set(this.raiseTo-st.bb); $("#rp").onclick=()=>set(this.raiseTo+st.bb); }
    app.querySelectorAll("[data-to]").forEach(b=>b.onclick=()=>set(+b.dataset.to));
    $("#fold").onclick=()=>send("fold"); $("#call").onclick=()=>send("call"); $("#raise").onclick=()=>{ if(!$("#raise").disabled) send("raise", this.raiseTo); };
  },
  confirmQuit(){ const b=$("#back"); if(b.dataset.sure) return this.quit(); b.dataset.sure=1; const n=document.createElement("p"); n.className="note"; n.style.color="var(--red)"; n.textContent=this.host?"Tu es le croupier : si tu quittes, la partie s'arrête. Touche encore ‹ pour quitter.":"Touche encore ‹ pour quitter la table."; app.prepend(n); },
  show_end(st){
    const sh=st.show||{pots:[],net:{},cards:{},hands:{}}, name=id=>(st.seats.find(x=>x.id===id)||{n:"?"}).n;
    const w=new Set(sh.pots.flatMap(p=>p.w)); if(w.has(this.me)) SFX.win();
    render(`<div class="top"><button class="back" id="back" aria-label="Quitter">‹</button><h2>Fin de la main ${st.hn}</h2>${muteBtn()}</div>
      ${sh.showdown?`<div class="felt pop" style="min-height:0"><p class="lbl">Abattage</p><div class="cards">${st.board.map(c=>cface(c)).join("")}</div></div>
      <ul class="seats">${Object.keys(sh.cards).map(id=>`<li class="${w.has(id)?"cur":""}"><span>${w.has(id)?"🏆 ":""}${esc(name(id))}</span><span class="r">${sh.cards[id].map(c=>`<b style="color:${c.color==="rouge"?"#ff6b8f":"#fff"}">${c.v}${c.s}</b>`).join(" ")}<br><small>${sh.hands[id]}</small></span></li>`).join("")}</ul>`
      :`<div class="secret pop shown" style="min-height:0"><div class="big who">${esc(name([...w][0]))}</div><p style="margin:0;font-weight:700">remporte le pot</p><p class="mute" style="margin:0">Tout le monde s'est couché.</p></div>`}
      ${sh.showdown?`<section class="panel">${sh.pots.map((p,k)=>`<p style="margin:${k?"6px":0} 0 0">${sh.pots.length>1?(k?`Pot secondaire ${k}`:"Pot principal"):"Pot"} (${p.amt} 🪙) : <b>${p.w.map(id=>esc(name(id))).join(" et ")}</b>${p.w.length>1?" (partagé)":""}</p>`).join("")}</section>`:""}
      <ul class="list">${st.seats.map(x=>{ const d=sh.net[x.id]||0; return `<li><span>${esc(x.n)}${x.id===this.me?" (toi)":""}</span><span>${d>0?`<span class="win">+${d}</span>`:d<0?`<span class="lose">${d}</span>`:"0"} · 🪙 ${x.stack}</span></li>`; }).join("")}</ul>
      ${this.host?`<div class="row"><button class="btn alt" id="q">Arrêter</button><button class="btn" id="next">Main suivante</button></div>`:`<p class="note">En attente de la main suivante…</p><button class="btn alt" id="q">Quitter la table</button>`}`);
    $("#back").onclick=()=>this.confirmQuit(); $("#q").onclick=()=>this.quit();
    if(this.host) $("#next").onclick=()=>{ $("#next").disabled=true; this.startHand(); };
  },
  show_over(st){
    const e=Object.entries(st.stacks).sort((a,b)=>b[1]-a[1]);
    render(`${hdr("Fin de la partie")}<div class="secret shown pop" style="min-height:0"><div class="big who">${e[0]?esc(e[0][0]):""}</div><p style="margin:0;font-weight:700">a raflé tous les jetons ! 👑</p></div>
      <ul class="list">${e.map(([n,v])=>`<li><span>${esc(n)}</span><span>🪙 ${v}</span></li>`).join("")}</ul>
      ${this.host?`<div class="row"><button class="btn alt" id="q">Quitter</button><button class="btn" id="again">Nouvelle partie</button></div>`:`<p class="note">Le croupier peut relancer une partie.</p><button class="btn alt" id="q">Quitter</button>`}`);
    onBack(()=>this.quit()); $("#q").onclick=()=>this.quit();
    if(this.host) $("#again").onclick=()=>{ Object.keys(this.st.stacks).forEach(n=>this.st.stacks[n]=this.st.start); this.st.hn=0; this.startHand(); };
  }
};
