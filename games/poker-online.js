/* Poker en ligne : chacun joue sur son propre téléphone, dans une salle avec un code.
   Même salon que le petit bac en ligne (présence MQTT). L'hôte fait le croupier : il mélange, distribue
   et publie l'état de la table. Les cartes de chaque joueur sont chiffrées pour lui seul (ECDH + AES-GCM),
   donc les autres téléphones ne peuvent pas les lire. */
GAMES.push({ id:"pokerOnline", cat:"casino", name:"Texas Hold'em Poker", color:"#1f8a5c", min:0, max:10,
  desc:"Texas Hold'em chacun sur son téléphone : tu vois tes cartes, les autres voient les leurs. On rejoint la table avec un code.", start:()=>PokerOnline.lobby() });
Object.assign(TITLES, { pokerOnline:["Texas Hold'em","Poker"] }); Object.assign(ICONS, { pokerOnline:"♠️" }); Object.assign(NEON, { pokerOnline:"#4dff9a" });


document.head.insertAdjacentHTML("beforeend", `<style>
.pk{display:flex;flex-direction:column;gap:6px;min-height:calc(100svh - 32px)}
.pk-h{font-size:clamp(20px,5.6vw,24px)!important;line-height:1.1}.pk-h small{display:block;font:600 12.5px Nunito,sans-serif;color:var(--mute)}
.pk-stage{position:relative;height:clamp(380px,min(112vw,calc(100svh - 300px)),560px);margin:0 -6px}
.pk-arch{position:absolute;inset:0;width:100%;height:100%;filter:drop-shadow(0 0 18px rgba(255,170,40,.35))}
.pk-bulb{position:absolute;width:7px;height:7px;margin:-3.5px 0 0 -3.5px;border-radius:50%;background:#fff3c4;box-shadow:0 0 6px 2px #ffc53d,0 0 14px 4px rgba(255,170,40,.55);animation:pkb 1.2s ease-in-out infinite alternate}
@keyframes pkb{to{opacity:.45;box-shadow:0 0 3px 1px #ffc53d}}
.pk-oval{position:absolute;left:13%;right:13%;top:14%;bottom:6%;border-radius:999px;background:radial-gradient(60% 45% at 50% 45%,#b3263a,#6b0f1d 75%,#4a0913);box-shadow:0 0 0 9px #1d1016,0 0 0 11px #4a2a1a,inset 0 0 50px rgba(0,0,0,.55),0 24px 60px rgba(0,0,0,.6)}
.pk-oval::after{content:"";position:absolute;inset:10% 12%;border-radius:999px;border:2px solid rgba(255,255,255,.09)}
.pk-pot{position:absolute;left:0;right:0;top:1%;text-align:center;z-index:3;pointer-events:none}
.pk-pot small{display:block;font:800 12px Nunito,sans-serif;letter-spacing:2px;text-transform:uppercase;color:#ffe9a8;text-shadow:0 1px 4px #000}
.pk-pot b{display:inline-block;font:700 italic clamp(46px,15vw,70px)/1 Fredoka,sans-serif;color:#e8283c;-webkit-text-stroke:2.5px #fff;paint-order:stroke fill;text-shadow:0 5px 0 #6d0a16,0 10px 24px rgba(0,0,0,.6);transform:skew(-6deg)}
.pk-pot b.bump{animation:pkp .5s ease-out}@keyframes pkp{40%{transform:skew(-6deg) scale(1.18)}}
.pk-mid{position:absolute;left:16%;right:16%;top:48%;text-align:center;z-index:1}
.pk-mid p{margin:0 0 6px;font-weight:800;color:rgba(255,255,255,.75);font-size:13px;letter-spacing:.5px;text-transform:uppercase}
.pk-mid .pk-log{margin:8px 0 0;text-transform:none;font-weight:600;color:#ffe9a8;font-size:12.5px;letter-spacing:0}
.pk-board{display:flex;gap:4px;justify-content:center}.pk-board .pcard.xs{width:min(11vw,48px)}.pk-board .pcard.xs .mid{font-size:min(5.5vw,24px)}
.pk-seat{position:absolute;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;z-index:2;transition:opacity .3s}
.pk-av{width:42px;height:42px;border-radius:50%;display:grid;place-items:center;font:700 20px Fredoka,sans-serif;color:#fff;background:radial-gradient(circle at 35% 30%,color-mix(in srgb,var(--a) 70%,#fff),var(--a) 60%,color-mix(in srgb,var(--a) 50%,#000));border:2px solid rgba(255,255,255,.7);box-shadow:0 0 14px color-mix(in srgb,var(--a) 70%,transparent);margin-bottom:-6px;z-index:1}
.pk-av.big{width:56px;height:56px;font-size:26px;position:absolute;left:6px;bottom:6px}
.pk-plate{position:relative;min-width:88px;max-width:118px;padding:6px 10px 5px;border-radius:12px;background:#121735;border:2px solid #2a3166;box-shadow:0 6px 14px rgba(0,0,0,.5);text-align:center;line-height:1.1}
.pk-plate span{display:block;font-size:13px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pk-plate b{display:block;font:700 19px Fredoka,sans-serif}
.pk-plate em{display:block;font-style:normal;font-size:11px;color:#ffe9a8;font-weight:800}
.pk-seat.cur .pk-plate,.pk-me.cur .pk-plate{border-color:var(--gold);box-shadow:0 0 0 2px rgba(255,197,61,.35),0 0 22px rgba(255,197,61,.5);animation:pulse 1.2s infinite}
.pk-seat.won .pk-plate,.pk-me.won .pk-plate{background:var(--ivory);color:var(--dark);border-color:var(--gold)}
.pk-seat.sm .pk-av{width:32px;height:32px;font-size:16px}.pk-seat.sm .pk-plate{min-width:68px;max-width:84px;padding:4px 6px}.pk-seat.sm .pk-plate b{font-size:16px}.pk-seat.sm .pk-plate span{font-size:12px}
.pk-seat.out,.pk-me.out .pk-mycards{opacity:.42}
.pk-hole{display:flex;gap:2px;margin:2px 0 -4px;position:relative;z-index:0}.pk-hole .pcard.xs{width:34px;border-radius:6px}.pk-hole .pcard.xs .ix{font-size:11px}.pk-hole .pcard.xs .ix.a{top:3px;left:3px}.pk-hole .pcard.xs .ix span{font-size:9px}.pk-hole .pcard.xs .ix.b,.pk-hole .pcard.xs .mid{display:none}
.pk-hole.back i{width:24px;height:32px;border-radius:5px;background:linear-gradient(135deg,#ff5a6e,#d81f3a);border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.4)}.pk-hole.back i+i{margin-left:-10px;transform:rotate(8deg)}.pk-hole.back i:first-child{transform:rotate(-6deg)}
.pk-d{position:absolute;right:-12px;top:38px;width:22px;height:22px;border-radius:50%;background:#f4f2ff;color:#1a1640;font:800 12px Nunito,sans-serif;display:grid;place-items:center;font-style:normal;box-shadow:0 2px 4px rgba(0,0,0,.5);z-index:3}
.pk-d.me{left:62%;top:auto;bottom:4%;right:auto}
.pk-bet{position:absolute;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;font:700 15px Fredoka,sans-serif;color:#fff;text-shadow:0 1px 3px #000;z-index:2}
.pk-bet i{width:18px;height:18px;border-radius:50%;background:radial-gradient(#fff 30%,#e8283c 32% 60%,#fff 62%);border:2px solid #e8283c;box-shadow:0 2px 0 #7a0d16}
.pk-me{position:relative;margin-top:-62px;z-index:3;display:flex;flex-direction:column;align-items:center;min-height:150px}
.pk-mycards{display:flex;justify-content:center;min-height:112px;align-items:flex-end}
.pk-mycards .pcard.mini{width:min(24vw,96px);margin:0 -8px;box-shadow:0 10px 24px rgba(0,0,0,.55)}.pk-mycards .pcard.mini:first-child{transform:rotate(-6deg)}.pk-mycards .pcard.mini:last-child{transform:rotate(6deg) translateY(4px)}
.pk-mycards .pcard.mini .mid{font-size:min(14vw,56px)}
.pk-strip{margin-top:-10px;z-index:2;padding:2px 14px;border-radius:8px 8px 0 0;background:#121735;font:800 12px Nunito,sans-serif;letter-spacing:.8px;text-transform:uppercase;color:#ffe9a8;border:2px solid #2a3166;border-bottom:0}
.pk-plate.me{min-width:150px}
.pk-bar{position:sticky;bottom:0;margin:4px -16px -16px;padding:10px 12px max(12px,env(safe-area-inset-bottom));background:linear-gradient(180deg,rgba(18,23,53,.92),#0d1129);border-top:1px solid #2a3166;border-radius:18px 18px 0 0;z-index:6;display:grid;gap:8px}
.pk-acts{display:flex;gap:8px}.pk-acts>*{flex:1}
.pk-btn{min-height:54px;border-radius:12px;border:0;background:#3a4166;color:#fff;font:700 16px Fredoka,sans-serif;box-shadow:0 4px 0 #23284a;cursor:pointer;padding:0 6px}
.pk-btn:active{transform:translateY(2px);box-shadow:0 2px 0 #23284a}.pk-btn:disabled{opacity:.45}
.pk-btn.red{background:linear-gradient(#ef3b4f,#c81d33);box-shadow:0 4px 0 #7a0d16}
.pk-raise{display:grid;gap:8px;padding:10px;border-radius:14px;background:rgba(255,255,255,.05);border:1px solid #2a3166}
.pk-wait{margin:4px 0;text-align:center;color:var(--mute);font-weight:600}
.pk-endwrap{position:relative}
.pk-win{position:absolute;inset:0;z-index:5;display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:hidden;background:radial-gradient(closest-side,rgba(60,8,18,.55),rgba(12,13,42,.82));backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);animation:fade .4s}
.pk-bands{position:absolute;left:-30%;right:-30%;top:22%;display:grid;gap:0;transform:rotate(-9deg)}
.pk-band{white-space:nowrap;font:700 italic clamp(64px,22vw,110px)/.92 Fredoka,sans-serif;letter-spacing:-2px;text-transform:uppercase}
.pk-band.w{color:#fff;-webkit-text-stroke:2px #1a1640;animation:pkl 6s linear infinite}
.pk-band.r{color:#e8283c;-webkit-text-stroke:2px #fff;paint-order:stroke fill;animation:pkr 6s linear infinite}
@keyframes pkl{from{transform:translateX(0)}to{transform:translateX(-25%)}}@keyframes pkr{from{transform:translateX(-25%)}to{transform:translateX(0)}}
.pk-win:not(.me) .pk-band{opacity:.35}
.pk-star{position:relative;width:clamp(110px,34vw,150px);margin-top:-6%;filter:drop-shadow(0 8px 18px rgba(0,0,0,.5));animation:pks .7s cubic-bezier(.2,1.6,.4,1)}
@keyframes pks{from{transform:scale(0) rotate(-90deg)}to{transform:none}}
.pk-cap{position:relative;margin:14px 0 0;font:700 italic 22px Fredoka,sans-serif;color:#fff;text-shadow:0 2px 6px #000;text-align:center;padding:0 12px}.pk-cap.small{margin:2px 0 0;font-size:15px;color:#ffe9a8}
.pk-prize{position:relative;font:700 italic clamp(64px,22vw,104px)/1 Fredoka,sans-serif;color:#e8283c;-webkit-text-stroke:3px #fff;paint-order:stroke fill;text-shadow:0 6px 0 #6d0a16,0 12px 30px rgba(0,0,0,.6);transform:skew(-6deg);animation:pkp .8s ease-out}
.pk-det summary{cursor:pointer;font-weight:700;color:var(--mute)}
@media(prefers-reduced-motion:reduce){.pk-bulb,.pk-band,.pk-star,.pk-pot b,.pk-prize{animation:none!important}}
</style>`);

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
    render(`${hdr("Texas Hold'em Poker")}
      <section class="panel"><p style="margin:0">Chacun joue sur <b>son propre téléphone</b>. Quelqu'un crée la table et donne le code aux autres. Tu vois <b>tes 2 cartes</b> sur ton écran, les cartes du milieu, les mises et le pot s'affichent chez tout le monde.</p>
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
    if(host){ const bb=store.get("pk-cfg",{}).bb||20; this.st={ phase:"lobby", hn:0, bb, start:1000, stacks:{}, order:[], seats:[], seq:0 }; }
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
    if(this.myTurn&&!prevTurn){ SFX.secret(); buzz([80,60,80]); this.raiseTo=null; this.raiseOpen=false; }
    this["show_"+st.phase](st);
  },
  plist(){ return `<div class="players">${this.players().map(p=>`<span class="pl" style="padding-right:14px">${p.presence.h?"♛ ":""}${esc(p.presence.n)}${p.isMe?" (toi)":""}</span>`).join("")}</div>`; },
  show_lobby(st){
    const n=this.players().length;
    render(`${hdr("Table "+esc(this.code))}
      <div class="secret shown pop" style="min-height:0"><p class="mute" style="margin:0">Code de la table</p><div class="big code">${esc(this.code)}</div><p style="margin:0">Les autres ouvrent « Texas Hold'em Poker » dans Casino, puis « Rejoindre » avec ce code.</p></div>
      <section class="panel"><p class="label">Joueurs à la table (${n}/10)</p>${this.plist()}</section>
      <section class="panel"><p class="mute small" style="margin:0">${st.start} jetons chacun · blindes ${st.bb/2} / ${st.bb}</p>${this.host?`<div class="chips" style="margin-top:10px">${[10,20,50,100].map(b=>`<button class="chip ${st.bb===b?"on":""}" data-bb="${b}">${b/2} / ${b}</button>`).join("")}</div>`:""}</section>
      ${this.host?`<button class="btn" id="go" ${n<2?"disabled":""}>${n<2?"En attente d'au moins un autre joueur…":`Distribuer (${Math.min(n,10)} joueurs)`}</button>`:`<p class="note">En attente du lancement par le croupier…</p><button class="btn alt" id="q">Quitter la table</button>`}`);
    onBack(()=>this.quit()); const q=$("#q"); if(q) q.onclick=()=>this.quit();
    if(this.host){ $("#go").onclick=()=>{ $("#go").disabled=true; this.startHand(); }; app.querySelectorAll("[data-bb]").forEach(b=>b.onclick=()=>{ this.st.bb=+b.dataset.bb; store.set("pk-cfg",Object.assign(Poker.cfg,{bb:this.st.bb})); SFX.tap(); this.publish(); }); }
  },
  /* ----- La table : ovale rouge, arche d'ampoules, gros pot, joueurs autour ----- */
  pot(st){ return st.seats.reduce((t,x)=>t+x.tot,0); },
  fmt(n){ return String(n).replace(/\B(?=(\d{3})+(?!\d))/g," "); },
  stage(st, ended){
    const n=st.seats.length, mi=st.seats.findIndex(x=>x.id===this.me), sh=st.show||{}, win=new Set((sh.pots||[]).flatMap(p=>p.w));
    const potNow=ended?(sh.pots||[]).reduce((t,p)=>t+p.amt,0):this.pot(st);
    const bulbs=Array.from({length:23},(_,k)=>{ const a=(188+k*(164/22))*Math.PI/180; return `<i class="pk-bulb" style="left:${(50+47*Math.cos(a)).toFixed(1)}%;top:${(47+43*Math.sin(a)).toFixed(1)}%;animation-delay:${(k%3)*.4}s"></i>`; }).join("");
    const arc=(()=>{ const P=d=>{ const a=d*Math.PI/180; return `${(50+47*Math.cos(a)).toFixed(2)} ${(47+43*Math.sin(a)).toFixed(2)}`; }; return `<svg class="pk-arch" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M${P(172)} A47 43 0 0 1 ${P(368)}" fill="none" stroke="#3a220f" stroke-width="16" vector-effect="non-scaling-stroke" stroke-linecap="round"/><path d="M${P(172)} A47 43 0 0 1 ${P(368)}" fill="none" stroke="#c8901a" stroke-width="2" vector-effect="non-scaling-stroke" opacity=".6"/></svg>`; })();
    const face=(x)=>{ const c=ended&&sh.cards&&sh.cards[x.id]; if(x.fold) return ""; return c?`<div class="pk-hole">${c.map(k=>cface(k,"xs")).join("")}</div>`:`<div class="pk-hole back"><i></i><i></i></div>`; };
    const others=[]; const k=mi>=0?n-1:n;
    const sd=Math.min(3,Math.floor(k/2)), tp=k-2*sd, LY={1:[42],2:[66,40],3:[78,59,40]}[sd]||[], TX={0:[],1:[50],2:[33,67],3:[30,50,70]}[tp];
    const slots=[...LY.map(y=>[11,y,"s"]), ...TX.map(x=>[x,31,"t"]), ...LY.slice().reverse().map(y=>[89,y,"s"])];
    for(let j=0;j<k;j++){ const idx=mi>=0?(mi+1+j)%n:j, x=st.seats[idx], [px,py,kind]=slots[j];
      const bx=kind==="t"?px+(tp===1?17:px<50?14:-14):(px<50?px+19:px-19), by=kind==="t"?py+3:py-7;
      others.push(`<div class="pk-seat ${k>=4?"sm":""} ${idx===st.toAct&&!ended?"cur":""} ${x.fold?"out":""} ${ended&&win.has(x.id)?"won":""}" style="left:${px.toFixed(1)}%;top:${py.toFixed(1)}%">
        <div class="pk-av" style="--a:${AVA[st.order?st.order.indexOf(x.n)%AVA.length:idx%AVA.length]||AVA[0]}">${esc([...x.n][0].toUpperCase())}</div>${face(x)}
        <div class="pk-plate"><span>${esc(x.n)}</span><b>${x.allin&&!ended?"TAPIS":this.fmt(x.stack)}</b>${ended&&sh.hands&&sh.hands[x.id]?`<em>${sh.hands[x.id]}</em>`:""}</div>${idx===st.btn?`<i class="pk-d">D</i>`:""}</div>
        ${x.bet&&!ended?`<div class="pk-bet" style="left:${bx.toFixed(1)}%;top:${by.toFixed(1)}%"><i></i>${this.fmt(x.bet)}</div>`:""}`); }
    const me=st.seats[mi];
    return `<div class="pk-stage">${arc}${bulbs}<div class="pk-oval"></div>
      <div class="pk-pot"><small>${ended?"Pot gagné":"Pot"}</small><b class="${this._lastPot!==potNow?"bump":""}">${this.fmt(potNow)}</b></div>
      <div class="pk-mid"><p>${ended?"Abattage":(this.STREETS[st.street]||"")}</p><div class="pk-board">${[0,1,2,3,4].map(i=>st.board[i]?cface(st.board[i],"xs flip"):`<div class="pcard xs empty"></div>`).join("")}</div>${st.log&&!ended?`<p class="pk-log">${esc(st.log.length>60?st.log.slice(0,58)+"…":st.log)}</p>`:""}</div>
      ${others.join("")}
      ${me&&me.bet&&!ended?`<div class="pk-bet" style="left:72%;top:84%"><i></i>${this.fmt(me.bet)}</div>`:""}
      ${me?`<i class="pk-d me" style="${mi===st.btn?"":"display:none"}">D</i>`:""}</div>`;
  },
  meHtml(st, ended){
    const i=st.seats.findIndex(x=>x.id===this.me), x=st.seats[i];
    if(!x) return `<p class="note">Tu regardes cette main. Tu joueras à la prochaine.</p>`;
    const cards=this.mine&&this.mine.hn===st.hn?this.mine.cards:null, sh=st.show||{}, win=(sh.pots||[]).some(p=>p.w.includes(this.me));
    const hs=cards&&!x.fold?(st.board.length>=3?PokerEval.name(PokerEval.best([...cards,...st.board])):cards[0].v===cards[1].v?"Paire servie":"Carte haute"):"";
    return `<div class="pk-me ${st.toAct===i&&!ended?"cur":""} ${x.fold?"out":""} ${ended&&win?"won":""}">
      <div class="pk-av big" style="--a:${AVA[(st.order||[]).indexOf(x.n)%AVA.length]||AVA[0]}">${esc([...x.n][0].toUpperCase())}</div>
      <div class="pk-mycards">${cards?cards.map(c=>cface(c,"mini")).join(""):`<p class="mute small">${this.mine&&this.mine.err?"Impossible de lire tes cartes. Quitte et rejoins la table.":"Réception de tes cartes…"}</p>`}</div>
      ${hs?`<div class="pk-strip">${x.fold?"Couché":hs}</div>`:""}
      <div class="pk-plate me"><span>${esc(x.n)}</span><b>${x.allin&&!ended?"TAPIS":this.fmt(x.stack)}</b></div></div>`;
  },
  show_hand(st){
    const i=st.seats.findIndex(x=>x.id===this.me), x=st.seats[i], cur=st.seats[st.toAct];
    let act="";
    if(this.myTurn&&x){
      const call=Math.min(st.cur-x.bet,x.stack), maxTo=x.bet+x.stack, minTo=Math.min(st.cur+st.minR,maxTo), canRaise=maxTo>st.cur&&x.stack>call, pot=this.pot(st);
      if(this.raiseTo==null||this.raiseTo<minTo||this.raiseTo>maxTo) this.raiseTo=minTo;
      act=`${canRaise&&this.raiseOpen?`<div class="pk-raise pop"><div class="stepper" style="justify-content:center"><button id="rm" aria-label="Moins">−</button><b>${this.fmt(this.raiseTo)}</b><button id="rp" aria-label="Plus">+</button></div>
        <div class="amts" style="justify-content:center"><button class="chip" data-to="${minTo}">Min</button><button class="chip" data-to="${Math.max(minTo,Math.min(maxTo,st.cur+Math.round(pot/2)))}">½ pot</button><button class="chip" data-to="${Math.max(minTo,Math.min(maxTo,st.cur+pot+call))}">Pot</button><button class="chip" data-to="${maxTo}">Tapis</button></div></div>`:""}
        <div class="pk-acts"><button class="pk-btn" id="fold">Se coucher</button><button class="pk-btn" id="call">${call?(call>=x.stack?`Tapis ${this.fmt(call)}`:`Suivre ${this.fmt(call)}`):"Parole"}</button>${canRaise?`<button class="pk-btn red" id="raise">${this.raiseOpen?(this.raiseTo===maxTo?"Tapis !":`${st.cur?"Relancer":"Miser"} ${this.fmt(this.raiseTo)}`):(st.cur?"Relancer":"Miser")}</button>`:""}</div>`;
    } else act=`<p class="pk-wait">${cur?(x&&x.fold?"Tu es couché·e · ":"")+`Au tour de <b>${esc(cur.n)}</b>…`:""}</p>${this.host&&cur&&!this.players().some(p=>p.peer===cur.id)?`<button class="pk-btn" id="kick">${esc(cur.n)} a quitté : le coucher</button>`:""}`;
    render(`<div class="pk"><div class="top"><button class="back" id="back" aria-label="Quitter">‹</button><h2 class="pk-h">Table ${esc(this.code)} <small>main ${st.hn} · blindes ${st.bb/2}-${st.bb}</small></h2>${muteBtn()}</div>
      ${this.stage(st,false)}${this.meHtml(st,false)}<div class="pk-bar">${act}</div></div>`);
    this._lastPot=this.pot(st);
    $("#back").onclick=()=>this.confirmQuit();
    const kick=$("#kick"); if(kick) kick.onclick=()=>this.apply(st.toAct,"fold");
    if(!this.myTurn||!x) return;
    const send=(a,to)=>{ app.querySelectorAll(".pk-acts .pk-btn").forEach(b=>b.disabled=true); this.raiseOpen=false; if(this.host) this.apply(i,a,to); else this.pres({ act:{ hn:st.hn, k:st.turnKey, a, to } }); a==="fold"?SFX.bad():a==="raise"?SFX.good():beep(990,.06,"triangle",.1); };
    const set=v=>{ const maxTo=x.bet+x.stack, minTo=Math.min(st.cur+st.minR,maxTo); this.raiseTo=Math.max(minTo,Math.min(maxTo,v)); SFX.tap(); this.show_hand(st); };
    const rm=$("#rm"); if(rm){ rm.onclick=()=>set(this.raiseTo-st.bb); $("#rp").onclick=()=>set(this.raiseTo+st.bb); }
    app.querySelectorAll("[data-to]").forEach(b=>b.onclick=()=>set(+b.dataset.to));
    $("#fold").onclick=()=>send("fold"); $("#call").onclick=()=>send("call");
    const r=$("#raise"); if(r) r.onclick=()=>{ if(!this.raiseOpen){ this.raiseOpen=true; SFX.tap(); return this.show_hand(st); } send("raise", this.raiseTo); };
  },
  confirmQuit(){ const b=$("#back"); if(b.dataset.sure) return this.quit(); b.dataset.sure=1; const n=document.createElement("p"); n.className="note"; n.style.color="var(--red)"; n.textContent=this.host?"Tu fais le croupier : si tu quittes, la partie s'arrête. Touche encore ‹ pour quitter.":"Touche encore ‹ pour quitter la table."; app.prepend(n); },
  show_end(st){
    const sh=st.show||{pots:[],net:{},cards:{},hands:{}}, name=id=>(st.seats.find(x=>x.id===id)||{n:"?"}).n;
    const w=[...new Set(sh.pots.flatMap(p=>p.w))], iWon=w.includes(this.me), gain=sh.net[this.me]||0, total=sh.pots.reduce((t,p)=>t+p.amt,0);
    iWon?SFX.win():SFX.reveal();
    const star=`<svg class="pk-star" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 4l13 30 33 3-25 22 8 33-29-17-29 17 8-33L4 37l33-3z" fill="#ffd23d" stroke="#1a1640" stroke-width="4" stroke-linejoin="round"/><path d="M50 4l13 30-13 20zM96 37L71 59 50 54zM79 92L50 75V54zM21 92l8-33 21-5zM4 37l33-3 13 20z" fill="#fff" opacity=".22"/></svg>`;
    const word=iWon?"GAGNÉ":"BRAVO";
    render(`<div class="pk"><div class="top"><button class="back" id="back" aria-label="Quitter">‹</button><h2 class="pk-h">Table ${esc(this.code)} <small>fin de la main ${st.hn}</small></h2>${muteBtn()}</div>
      <div class="pk-endwrap">${this.stage(st,true)}
        <div class="pk-win ${iWon?"me":""}"><div class="pk-bands"><div class="pk-band w">${(word+" ").repeat(6)}</div><div class="pk-band r">${(word+" ").repeat(6)}</div></div>${star}
          <p class="pk-cap">${iWon?(w.length>1?"Pot partagé !":"Tu remportes la main"):`${w.map(id=>esc(name(id))).join(" et ")} remporte${w.length>1?"nt":""} la main`}</p>
          <div class="pk-prize">${iWon?"+"+this.fmt(Math.max(gain,0)):this.fmt(total)}</div><p class="pk-cap small">${sh.showdown?(w.map(id=>sh.hands[id]).filter(Boolean)[0]||""):"Tout le monde s'est couché"}</p></div></div>
      ${this.meHtml(st,true)}
      <details class="panel pk-det"><summary>Détail de la main</summary>${sh.showdown&&sh.pots.length>1?sh.pots.map((p,k)=>`<p style="margin:6px 0 0">${k?`Pot secondaire ${k}`:"Pot principal"} (${p.amt}) : <b>${p.w.map(id=>esc(name(id))).join(" et ")}</b></p>`).join(""):""}
        <ul class="list" style="margin-top:8px">${st.seats.map(x=>{ const d=sh.net[x.id]||0; return `<li><span>${esc(x.n)}${x.id===this.me?" (toi)":""}</span><span>${d>0?`<span class="win">+${d}</span>`:d<0?`<span class="lose">${d}</span>`:"0"} · 🪙 ${x.stack}</span></li>`; }).join("")}</ul></details>
      <div class="pk-bar">${this.host?`<div class="pk-acts"><button class="pk-btn" id="q">Arrêter</button><button class="pk-btn red" id="next">Main suivante</button></div>`:`<p class="pk-wait">En attente de la main suivante…</p><div class="pk-acts"><button class="pk-btn" id="q">Quitter la table</button></div>`}</div></div>`);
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
