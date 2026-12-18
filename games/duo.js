/* Mode « À deux » : des jeux faits pour deux joueurs.
   Chaque jeu se joue à deux sur un seul téléphone, contre le téléphone, ou en ligne chacun sur son téléphone.
   Le mode en ligne passe par le même salon que le petit bac (présence MQTT) : chaque joueur publie ses propres coups,
   et les deux téléphones recalculent la partie de la même façon. Rien n'est caché dans la présence, sauf à la bataille
   navale où la flotte reste sur le téléphone : on publie seulement les tirs et les réponses (à l'eau, touché, coulé). */
GAMES.push(
  { id:"quatre", cat:"duo", name:"4 à la suite", color:"#ffc53d", min:0, max:2, net:true,
    desc:"Fais tomber tes jetons dans la grille : le premier ou la première qui en aligne 4 gagne. À deux, contre le téléphone ou en ligne.", start:()=>Quatre.setup() },
  { id:"morpion", cat:"duo", name:"Morpion", color:"#3dd6ff", min:0, max:2, net:true,
    desc:"Le morpion classique, ou le morpion géant : 9 grilles dans une grille, on joue où on veut.", start:()=>Morpion.setup() },
  { id:"navale", cat:"duo", name:"Bataille navale", color:"#5cc8ff", min:0, max:2, net:true,
    desc:"Chacun cache sa flotte sur son téléphone, puis on tire à tour de rôle. À l'eau, touché… coulé !", start:()=>Navale.setup() },
  { id:"connais", cat:"duo", name:"Tu me connais ?", color:"#ff7ae0", min:0, max:2, net:true,
    desc:"Chacun répond pour soi et devine la réponse de l'autre. À la fin : votre score de complicité.", start:()=>Connais.setup() },
  { id:"yams", cat:"duo", name:"Yams", color:"#4dff9a", min:0, max:6,
    desc:"5 dés, 3 lancers par tour, 13 combinaisons à remplir. Le plus gros total gagne. De 1 à 6 joueurs.", start:()=>Yams.setup() }
);
Object.assign(TITLES, { quatre:["4 à la","suite"], morpion:["Le","Morpion"], navale:["Bataille","navale"], connais:["Tu me","connais ?"], yams:["Le","Yams"] });
Object.assign(ICONS, { quatre:"🔴", morpion:"❌", navale:"🚢", connais:"💞", yams:"🎲" });
Object.assign(NEON, { quatre:"#ffc53d", morpion:"#3dd6ff", navale:"#5cc8ff", connais:"#ff7ae0", yams:"#4dff9a" });
/* Jeux existants qui marchent très bien à deux (affichés dans la catégorie « À deux ») */
const DUO_OK = new Set(["pokerOnline","petitBac","quiDeNousDeux","actionVerite","jeNaiJamais","tuPreferes","dessine","quiSuisJe","motInterdit","pendu","blackjack","vingtEtUn"]);

document.head.insertAdjacentHTML("beforeend", `<style>
.dz-score{display:flex;gap:10px}
.dz-score>div{flex:1;display:flex;align-items:center;gap:8px;padding:10px 12px;border-radius:16px;background:var(--glass);border:1px solid var(--edge);font-weight:800;opacity:.6;transition:opacity .2s,border-color .2s}
.dz-score>div.on{opacity:1;border-color:var(--c,var(--gold));box-shadow:0 0 0 2px var(--c,var(--gold)) inset}
.dz-score b{margin-left:auto;font:700 22px Fredoka,sans-serif}
.dz-score span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dz-turn{text-align:center;font:600 20px Fredoka,sans-serif;min-height:28px}
.dz-sym{width:22px;height:22px;flex:none;display:inline-grid;place-items:center;font:700 18px/1 Fredoka,sans-serif}
.dz-disc{border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff8,transparent 45%),var(--d)}
.dz-c4{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;padding:8px;border-radius:20px;background:linear-gradient(180deg,#2d3bb8,#1d2580);box-shadow:inset 0 2px 0 rgba(255,255,255,.2),0 14px 30px rgba(0,0,0,.4)}
.dz-c4 button{display:grid;gap:4px;padding:0;border:0;background:none;cursor:pointer;border-radius:12px}
.dz-c4 button:not(:disabled):active,.dz-c4 button:not(:disabled):hover{background:rgba(255,255,255,.08)}
.dz-c4 button:disabled{cursor:default}
.dz-c4 i{display:block;aspect-ratio:1;border-radius:50%;background:#0c0d2a;box-shadow:inset 0 3px 6px rgba(0,0,0,.6)}
.dz-c4 i.p0{--d:#ff3d7f}.dz-c4 i.p1{--d:#ffc53d}
.dz-c4 i.p0,.dz-c4 i.p1{background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.55),transparent 45%),var(--d);box-shadow:inset 0 -3px 0 rgba(0,0,0,.25)}
.dz-c4 i.last{animation:dzdrop .35s cubic-bezier(.3,1.4,.6,1)}
.dz-c4 i.win{outline:3px solid #fff;outline-offset:-3px;animation:dzwin .7s ease-in-out infinite alternate}
@keyframes dzdrop{from{transform:translateY(-240%)}}
@keyframes dzwin{to{filter:brightness(1.35);transform:scale(.88)}}
.dz-ttt{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-width:360px;width:100%;margin:0 auto}
.dz-ttt button{aspect-ratio:1;border-radius:18px;border:1px solid var(--edge);background:var(--glass2);color:var(--ink);font:700 clamp(44px,16vw,72px)/1 Fredoka,sans-serif;cursor:pointer;padding:0}
.dz-ttt button:disabled{cursor:default}
.dz-x{color:#ff3d7f;text-shadow:0 0 14px rgba(255,61,127,.6)}.dz-o{color:#3dd6ff;text-shadow:0 0 14px rgba(61,214,255,.6)}
.dz-ttt .win{background:rgba(255,197,61,.22);border-color:var(--gold)}
.dz-ttt .last{box-shadow:0 0 0 2px rgba(255,255,255,.35) inset}
.dz-ult{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;width:100%;max-width:460px;margin:0 auto}
.dz-mini{position:relative;display:grid;grid-template-columns:repeat(3,1fr);gap:2px;padding:4px;border-radius:12px;background:rgba(255,255,255,.04);border:1px solid var(--edge);transition:border-color .2s,background .2s}
.dz-mini.on{border-color:var(--gold);background:rgba(255,197,61,.12);box-shadow:0 0 14px rgba(255,197,61,.25)}
.dz-mini button{aspect-ratio:1;border:0;border-radius:6px;background:rgba(255,255,255,.07);color:var(--ink);font:700 clamp(15px,5vw,24px)/1 Fredoka,sans-serif;padding:0;cursor:pointer}
.dz-mini button:disabled{cursor:default}
.dz-mini button.last{box-shadow:0 0 0 2px rgba(255,255,255,.5) inset}
.dz-mini .big{position:absolute;inset:0;display:grid;place-items:center;font:700 clamp(54px,20vw,96px)/1 Fredoka,sans-serif;background:rgba(12,13,42,.72);border-radius:12px;pointer-events:none}
.dz-mini.wl{border-color:var(--gold)}
.dz-sea{display:grid;grid-template-columns:repeat(10,1fr);gap:2px;padding:6px;border-radius:14px;background:linear-gradient(180deg,#0f3d6e,#0a2448);box-shadow:inset 0 2px 0 rgba(255,255,255,.12)}
.dz-sea>*{aspect-ratio:1;border:0;border-radius:4px;background:rgba(92,200,255,.14);padding:0;display:grid;place-items:center;color:#fff;font-size:clamp(9px,3vw,15px);line-height:1}
.dz-sea button{cursor:pointer}.dz-sea button:disabled{cursor:default}
.dz-sea button:not(:disabled):hover{background:rgba(92,200,255,.35)}
.dz-sea .sh{background:#8b93b8;box-shadow:inset 0 -2px 0 rgba(0,0,0,.25)}
.dz-sea .mi::after{content:"";width:28%;height:28%;border-radius:50%;background:rgba(255,255,255,.6)}
.dz-sea .hi{background:#ff5c3d}.dz-sea .hi::after{content:"✕";font-weight:900}
.dz-sea .sk{background:#7a1630}.dz-sea .sk::after{content:"✕";font-weight:900;opacity:.7}
.dz-sea .new{animation:pop .4s}
.dz-sea.small{max-width:240px;margin:0 auto;gap:1px;padding:4px}
.dz-sea.small>*{border-radius:2px;font-size:8px}
.dz-fleet{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;font-size:13px;color:var(--mute)}
.dz-fleet span{display:inline-flex;gap:2px;align-items:center}.dz-fleet i{width:9px;height:9px;border-radius:2px;background:#8b93b8}
.dz-fleet .down i{background:#7a1630}.dz-fleet .down{text-decoration:line-through}
.dz-q{font:600 clamp(22px,6.5vw,28px)/1.2 Fredoka,sans-serif;text-align:center;margin:6px 0}
.dz-opts{display:grid;gap:10px}
.dz-opts .btn.sel{outline:3px solid #fff;outline-offset:2px}
.dz-rev{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.dz-rev>div{padding:14px;border-radius:18px;background:var(--glass2);border:1px solid var(--edge);text-align:center}
.dz-rev b{display:block;font:700 19px Fredoka,sans-serif;margin:4px 0}
.dz-rev small{color:var(--mute)}
.dz-rev .ok{color:#4dff9a;font-weight:800}.dz-rev .ko{color:#ff7a9c;font-weight:800}
.dz-rev .who{display:block;font-size:12px;margin-top:6px}
.dz-vd{display:flex;gap:6px;margin-top:8px}
.dz-vd button{flex:1;min-height:42px;border-radius:12px;border:1px solid var(--edge);background:var(--glass);color:inherit;font:700 14px inherit;cursor:pointer;opacity:.55}
.dz-vd button.on{opacity:1}.dz-vd button.y.on{background:#4dff9a33;border-color:#4dff9a;color:#4dff9a}.dz-vd button.n.on{background:#ff7a9c33;border-color:#ff7a9c;color:#ff7a9c}
.dz-debat{text-align:center;margin:4px 0 0;font-weight:700}
.dz-ans b{font-size:22px}
.dz-same{text-align:center;margin:0;padding:8px 12px;border-radius:14px;font-weight:800}
.dz-same.y{background:#4dff9a22;color:#4dff9a}.dz-same.n{background:#ffc53d22;color:#ffc53d}
.dz-dice{display:flex;gap:8px;justify-content:center}
.dz-dice button{width:min(17vw,72px);aspect-ratio:1;border-radius:16px;border:0;padding:0;background:none;cursor:pointer;position:relative;transition:transform .15s}
.dz-dice svg{width:100%;height:100%;display:block}
.dz-dice button.held{transform:translateY(-8px)}
.dz-dice button.held::after{content:"gardé";position:absolute;left:0;right:0;bottom:-20px;font-size:11px;font-weight:800;color:var(--gold)}
.dz-dice button.roll svg{animation:dzroll .45s ease-out}
@keyframes dzroll{0%{transform:rotate(-200deg) scale(.6)}100%{transform:none}}
.dz-sheet{width:100%;border-collapse:collapse;font-size:15px}
.dz-sheet td{padding:7px 8px;border-bottom:1px solid var(--edge)}
.dz-sheet td:last-child{text-align:right;width:90px}
.dz-sheet tr.sub td{color:var(--mute);font-size:13px}
.dz-sheet tr.tot td{font:700 18px Fredoka,sans-serif;border-bottom:0}
.dz-sheet button{min-height:34px;min-width:64px;border-radius:999px;border:1px solid var(--gold);background:rgba(255,197,61,.15);color:var(--gold);font-weight:800;cursor:pointer}
.dz-sheet button.zero{border-color:var(--edge);background:none;color:var(--mute)}
.dz-sheet small{display:block;color:var(--mute);font-size:12px}
.dz-mode{display:grid;gap:10px}
.game .tag2{position:absolute;left:10px;top:10px;font-size:11px;font-weight:800;padding:3px 8px;border-radius:999px;background:rgba(0,0,0,.5);border:1px solid var(--edge);color:var(--ink)}
</style>`);

const duoNames = () => [S.players[0]||"Joueur 1", S.players[1]||"Joueur 2"];
const dzPanel = html => `<section class="panel"><p style="margin:0">${html}</p></section>`;

/* ---------- Salon en ligne à deux (code à 4 caractères) ---------- */
const Duel = {
  lobby(o, msg){
    this.o=o; this.stopConnect();
    const nm=store.get("duo-name", store.get("bac-name",""));
    render(`${hdr(esc(o.title)+" en ligne")}
      ${dzPanel(`Chacun joue sur <b>son propre téléphone</b>. L'un crée la partie et donne le code à l'autre, qui touche « ${esc(o.title)} », puis « En ligne » et « Rejoindre ».`)}
      ${msg?`<section class="panel" style="border-color:var(--red)"><p style="margin:0">${msg}</p></section>`:""}
      <section class="panel"><p class="label">Ton prénom</p><input type="text" id="me" maxlength="16" value="${esc(nm)}" placeholder="Ton prénom" autocomplete="off"></section>
      ${o.options?o.options():""}
      <button class="btn sun" id="create">Créer une partie</button>
      <section class="panel"><p class="label">Rejoindre une partie</p><form class="add" id="jf"><input type="text" id="code" maxlength="6" placeholder="Code" autocomplete="off" autocapitalize="characters" style="text-transform:uppercase;letter-spacing:4px;font-weight:800"><button class="btn">Rejoindre</button></form></section>
      <p class="note">Il faut juste une connexion internet sur les deux téléphones.</p>`);
    onBack(o.back);
    o.bindOptions&&o.bindOptions(()=>this.lobby(o, msg));
    const getName=()=>{ const v=$("#me").value.trim(); if(!v){ $("#me").focus(); $("#me").placeholder="Écris ton prénom d'abord"; return null; } store.set("duo-name",v); return v; };
    $("#create").onclick=()=>{ const n=getName(); if(!n) return; const code=Array.from({length:4},()=>"ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[rnd(32)]).join(""); this.connect(code,n,true); };
    $("#jf").onsubmit=e=>{ e.preventDefault(); const n=getName(); if(!n) return; const c=$("#code").value.toUpperCase().replace(/[^A-Z0-9]/g,""); if(c.length<4){ $("#code").focus(); return; } this.connect(c,n,false); };
  },
  stopConnect(){ this.tok=(this.tok||0)+1; },
  async connect(code,name,host){
    const tok=++this.tok, o=this.o;
    render(`${hdr("Connexion…")}<div class="secret pop"><div class="big">Salle ${esc(code)}</div><p class="mute" style="margin:0">Connexion en cours…</p></div>`);
    onBack(()=>{ this.stopConnect(); this.lobby(o); });
    const R=(typeof BacOnline!=="undefined") ? await BacOnline.getRoom() : (typeof NetRoom!=="undefined"?NetRoom:null);
    if(tok!==this.tok) return;
    if(!R) return this.lobby(o,"Le mode en ligne n'est pas disponible ici. Vérifie ta connexion internet et réessaie.");
    let rm; try{ rm=await R.join("duo-"+o.key+"-"+code.toLowerCase()); }catch(e){ if(tok===this.tok) this.lobby(o,"Impossible de rejoindre la salle. Vérifie ta connexion internet, puis réessaie."); return; }
    if(tok!==this.tok){ try{ rm.leave(); }catch(e){} return; }
    this.rm=rm; this.code=code; this.host=host; this.sig="";
    this.me={ n:name, h:host?1:0, g:0, ...o.init(host) };
    this.rm.presence(this.me).catch(()=>{});
    this.unsub=this.rm.onPeers(()=>this.update());
    this.update(true);
  },
  set(patch){ if(!this.rm) return; this.me={...this.me,...patch}; this.rm.presence(this.me).catch(()=>{}); this.update(true); },
  others(){ return this.rm.peers().filter(p=>!p.isMe&&p.presence&&typeof p.presence.n==="string"); },
  opp(){ const ps=this.others().sort((a,b)=>a.peer<b.peer?-1:1);
    const p=this.host ? ps.find(p=>!p.presence.h) : ps.find(p=>p.presence.h); return p?p.presence:null; },
  full(){ if(this.host) return false; const mine=this.rm.peers().find(p=>p.isMe); return this.others().some(p=>!p.presence.h&&p.peer<mine.peer); },
  update(force){
    if(!this.rm) return;
    const opp=this.opp(), sig=JSON.stringify([this.me,opp]);
    if(!force&&sig===this.sig) return; this.sig=sig;
    if(this.full()){ render(`${hdr("Salle "+esc(this.code))}<div class="secret pop"><div class="big">Partie complète</div><p class="mute" style="margin:0">Deux joueurs sont déjà dans cette partie. Crée ta propre partie.</p></div><button class="btn alt" id="q">Quitter</button>`); onBack(()=>this.quit()); $("#q").onclick=()=>this.quit(); return; }
    if(!opp){
      render(`${hdr("Salle "+esc(this.code))}
        <div class="secret shown pop" style="min-height:0"><p class="mute" style="margin:0">Code de la partie</p><div class="big code">${esc(this.code)}</div>
        <p style="margin:0">${this.host?`Donne ce code à l'autre personne : elle touche « ${esc(this.o.title)} », puis « En ligne » et « Rejoindre ».`:`En attente de la personne qui a créé la partie… Vérifie le code avec elle.`}</p></div>
        <p class="note">En attente de l'autre joueur…</p><button class="btn alt" id="q">Quitter</button>`);
      onBack(()=>this.quit()); $("#q").onclick=()=>this.quit(); return;
    }
    this.o.view({ me:this.me, opp, host:this.host, hostOpt:(this.host?this.me:opp).o, set:p=>this.set(p), quit:()=>this.quit() });
  },
  quit(){ this.stopConnect(); try{ this.unsub&&this.unsub(); this.rm&&this.rm.leave(); }catch(e){} this.rm=null; this.unsub=null; this.o.back(); },
  /* Revanche : chaque joueur a un numéro de partie g. Renvoie du HTML si les deux ne sont pas sur la même partie. */
  rematch(c, endHTML){
    const { me, opp }=c;
    if(opp.g>me.g) return { html:`${endHTML||""}<p class="note">${esc(opp.n)} veut une revanche !</p><button class="btn sun" id="rv">Revanche !</button><button class="btn alt" id="q">Quitter</button>`, bind:()=>{ $("#rv").onclick=()=>c.set(this.o.fresh(c, opp.g)); $("#q").onclick=c.quit; } };
    if(opp.g<me.g) return { html:`<div class="secret pop"><div class="big">Revanche</div><p class="mute" style="margin:0">En attente que ${esc(opp.n)} accepte…</p></div><button class="btn alt" id="q">Quitter</button>`, bind:()=>{ $("#q").onclick=c.quit; } };
    return null;
  }
};

const DZ_LVLS = [["facile","😊 Facile"],["moyen","🙂 Moyen"],["difficile","😈 Difficile"],["extreme","🔥 Extrême"]];
const dzLvl = () => store.get("dz-ailvl","difficile");
/* ---------- Jeux au tour par tour (4 à la suite, morpion) : à deux, contre le téléphone, ou en ligne ---------- */
function turnGame(def){
  const G = {
    def, opt: store.get(def.key+"-opt", def.defOpt),
    setup(){
      render(`${hdr(def.name)}
        ${dzPanel(def.rules)}
        ${def.options?def.options(G.opt):""}
        <section class="panel"><p class="label">Niveau du téléphone</p><div class="chips">${DZ_LVLS.map(([k,l])=>`<button class="chip ${G.lvl()===k?"on":""}" data-lvl="${k}">${l}</button>`).join("")}</div></section>
        <div class="dz-mode">
          <button class="btn" id="local">👥 À deux sur ce téléphone</button>
          <button class="btn alt" id="ai">🤖 Contre le téléphone</button>
          <button class="btn sun" id="online">📱📱 En ligne, chacun son téléphone</button>
        </div>`);
      onBack(home);
      G.bindOpt(()=>G.setup());
      app.querySelectorAll("[data-lvl]").forEach(b=>b.onclick=()=>{ store.set("dz-ailvl",b.dataset.lvl); SFX.tap(); G.setup(); });
      $("#local").onclick=()=>G.startLocal(false);
      $("#ai").onclick=()=>G.startLocal(true);
      $("#online").onclick=()=>Duel.lobby({ key:def.key, title:def.name, back:()=>G.setup(),
        options:def.options?()=>def.options(G.opt):null, bindOptions:G.bindOpt,
        init:host=>({ m:[], o:host?G.opt:null }), fresh:(c,g)=>({ g, m:[], o:c.host?G.opt:null }), view:c=>G.online(c) });
    },
    lvl(){ return dzLvl(); },
    /* Coup du téléphone selon le niveau : facile = souvent au hasard, moyen = parfois, difficile = toujours le meilleur coup */
    aiMove(s,seat){ const r={ facile:.6, moyen:.25, difficile:0, extreme:0 }[G.lvl()]||0;
      if(Math.random()<r){ const n=s.b.length, legal=[...Array(n).keys()].filter(m=>def.legal(s,m)); if(legal.length) return legal[rnd(legal.length)]; }
      return def.ai(s,seat,G.lvl()); },
    bindOpt(again){ app.querySelectorAll("[data-opt]").forEach(b=>b.onclick=()=>{ G.opt=b.dataset.opt; store.set(def.key+"-opt",G.opt); SFX.tap(); again(); }); },
    replay(moves, opt){ let s=def.init(opt); moves.forEach((m,i)=>{ s=def.apply(s,m,i%2); }); return s; },
    scoreBar(names, wins, turnSeat, seatOf){ return `<div class="dz-score">${[0,1].map(k=>{ const seat=seatOf(k); return `<div class="${turnSeat===seat?"on":""}" style="--c:${def.color[seat]}">${def.sym(seat)}<span>${esc(names[k])}</span><b>${wins[k]}</b></div>`; }).join("")}</div>`; },
    /* --- Sur ce téléphone / contre le téléphone --- */
    startLocal(ai){ G.ai=ai; G.names=ai?[S.players[0]||"Toi","Le téléphone"]:duoNames(); G.wins=[0,0]; G.round=0; G.newRound(); },
    newRound(){ G.round++; G.moves=[]; G.lopt=G.opt; G.counted=false; G.tok=(G.tok||0)+1; G.drawLocal(); },
    /* La personne k (0 ou 1) joue avec le siège seatOf(k) ; le siège 0 commence. On alterne qui commence à chaque manche. */
    seatOfLocal(k){ return (k+G.round+1)%2; },
    drawLocal(){
      const s=G.replay(G.moves,G.lopt), res=def.result(s), turn=G.moves.length%2, who=[0,1].find(k=>G.seatOfLocal(k)===turn);
      const aiTurn=G.ai&&!res&&who===1;
      if(res&&!G.counted){ G.counted=true; if(!res.draw) G.wins[[0,1].find(k=>G.seatOfLocal(k)===res.win)]++; res.draw?SFX.end():(G.ai&&[0,1].find(k=>G.seatOfLocal(k)===res.win)===1?SFX.bad():SFX.win()); }
      const winner=res&&!res.draw?G.names[[0,1].find(k=>G.seatOfLocal(k)===res.win)]:"";
      render(`${hdr(def.name)}
        ${G.scoreBar(G.names,G.wins,res?-1:turn,k=>G.seatOfLocal(k))}
        <div class="dz-turn">${res?(res.draw?"Match nul !":`🏆 ${esc(winner)} gagne !`):aiTurn?"Le téléphone réfléchit…":`À ${esc(G.names[who])} de jouer ${def.sym(turn)}`}</div>
        ${def.board(s,!res&&!aiTurn,res,G.moves[G.moves.length-1])}
        ${res?`<button class="btn" id="again">Manche suivante</button>`:G.moves.length?`<button class="btn alt" id="undo">Annuler le dernier coup</button>`:""}`);
      onBack(()=>G.setup());
      app.querySelectorAll("[data-mv]").forEach(b=>b.onclick=()=>G.playLocal(+b.dataset.mv));
      const ag=$("#again"); if(ag) ag.onclick=()=>G.newRound();
      const un=$("#undo"); if(un) un.onclick=()=>{ G.tok++; G.moves.pop(); if(G.ai&&G.moves.length&&[0,1].find(k=>G.seatOfLocal(k)===G.moves.length%2)===1) G.moves.pop(); SFX.tap(); G.drawLocal(); };
      if(aiTurn){ const t=G.tok; setTimeout(()=>{ if(t!==G.tok||!app.querySelector(".dz-turn")) return; G.moves.push(G.aiMove(s,turn)); SFX.flip(); G.drawLocal(); }, 550); }
    },
    playLocal(mv){ const s=G.replay(G.moves,G.lopt); if(def.result(s)||!def.legal(s,mv)) return; G.tok++; G.moves.push(mv); SFX.flip(); G.drawLocal(); },
    /* --- En ligne : le siège 0 (qui commence) est l'hôte aux parties paires, l'invité aux parties impaires --- */
    online(c){
      const { me, opp }=c, opt=c.hostOpt||def.defOpt;
      const r=Duel.rematch(c, G.endHTML);
      if(r){ render(`${hdr(def.name)}${r.html}`); onBack(c.quit); r.bind(); return; }
      const first=(me.g%2===0)===c.host, A=first?me.m:opp.m, B=first?opp.m:me.m, moves=[];
      for(let i=0;i<A.length;i++){ moves.push(A[i]); if(i<B.length) moves.push(B[i]); else break; }
      const s=G.replay(moves,opt), res=def.result(s), turn=moves.length%2, mySeat=first?0:1;
      if(G.og!==me.g){ G.og=me.g; G.olen=0; G.ocount=false; if(me.g===0) G.owins=[0,0]; }
      G.owins=G.owins||[0,0];
      if(moves.length>G.olen&&moves.length%2===mySeat&&!res) SFX.flip(); G.olen=moves.length;
      if(res&&!G.ocount){ G.ocount=true; if(!res.draw) G.owins[res.win===mySeat?0:1]++; res.draw?SFX.end():res.win===mySeat?SFX.win():SFX.bad(); }
      const names=[me.n,opp.n], seatOf=k=>k===0?mySeat:1-mySeat;
      const head=`${G.scoreBar(names,G.owins,res?-1:turn,seatOf)}
        <div class="dz-turn">${res?(res.draw?"Match nul !":res.win===mySeat?"🏆 Tu gagnes !":`${esc(opp.n)} gagne !`):turn===mySeat?`À toi de jouer ${def.sym(mySeat)}`:`${esc(opp.n)} réfléchit…`}</div>
        ${def.board(s,!res&&turn===mySeat,res,moves[moves.length-1])}`;
      G.endHTML=head;
      render(`${hdr(def.name)}${head}${res?`<button class="btn sun" id="rv">Revanche !</button><button class="btn alt" id="q">Quitter</button>`:""}`);
      onBack(c.quit);
      app.querySelectorAll("[data-mv]").forEach(b=>b.onclick=()=>{ const mv=+b.dataset.mv; if(res||turn!==mySeat||!def.legal(s,mv)) return; c.set({ m:[...me.m,mv] }); });
      if(res){ $("#rv").onclick=()=>c.set({ g:me.g+1, m:[], o:c.host?G.opt:null }); $("#q").onclick=c.quit; }
    }
  };
  return G;
}

/* ---------- 4 à la suite ---------- */
const C4LINES = (()=>{ const L=[]; for(let r=0;r<6;r++) for(let c=0;c<7;c++) for(const [dr,dc] of [[0,1],[1,0],[1,1],[1,-1]]){
  const l=[]; for(let k=0;k<4;k++){ const rr=r+dr*k, cc=c+dc*k; if(rr<0||rr>5||cc<0||cc>6) break; l.push(rr*7+cc); } if(l.length===4) L.push(l); } return L; })();
const c4drop = (b,c,who) => { for(let r=5;r>=0;r--) if(b[r*7+c]===-1){ const n=b.slice(); n[r*7+c]=who; return n; } return null; };
const Quatre = turnGame({
  key:"quatre", name:"4 à la suite", color:["#ff3d7f","#ffc53d"],
  rules:"Chacun son tour, fais tomber un jeton dans une colonne. Le premier ou la première qui aligne <b>4 jetons</b> (en ligne, en colonne ou en diagonale) gagne la manche.",
  sym:seat=>`<span class="dz-sym dz-disc" style="--d:${seat?"#ffc53d":"#ff3d7f"}"></span>`,
  init:()=>({ b:Array(42).fill(-1), last:-1 }),
  legal:(s,c)=>c>=0&&c<7&&s.b[c]===-1,
  apply:(s,c,seat)=>{ const n=c4drop(s.b,c,seat); if(!n) return s; let last=-1; for(let r=0;r<6;r++) if(n[r*7+c]!==s.b[r*7+c]) last=r*7+c; return { b:n, last }; },
  result:s=>{ for(const l of C4LINES){ const v=s.b[l[0]]; if(v>=0&&l.every(i=>s.b[i]===v)) return { win:v, line:l }; } return s.b.slice(0,7).every(x=>x!==-1)?{ draw:true }:null; },
  board:(s,can,res)=>{ const win=new Set(res&&res.line||[]);
    return `<div class="dz-c4">${[0,1,2,3,4,5,6].map(c=>`<button data-mv="${c}" ${can&&s.b[c]===-1?"":"disabled"} aria-label="Colonne ${c+1}">${[0,1,2,3,4,5].map(r=>{ const i=r*7+c, v=s.b[i]; return `<i class="${v>=0?"p"+v:""} ${i===s.last?"last":""} ${win.has(i)?"win":""}"></i>`; }).join("")}</button>`).join("")}</div>`; },
  ai:(s,seat,lvl)=>{
    const D=lvl==="extreme"?6:4, order=[3,2,4,1,5,0,6], winAt=(b,w)=>C4LINES.some(l=>l.every(i=>b[i]===w));
    const evalB=(b,w)=>{ let sc=0; for(const l of C4LINES){ let m=0,o=0; for(const i of l){ if(b[i]===w) m++; else if(b[i]===1-w) o++; } if(!o){ if(m===3) sc+=5; else if(m===2) sc+=2; } else if(!m&&o===3) sc-=4; } for(let r=0;r<6;r++) if(b[r*7+3]===w) sc+=3; return sc; };
    const nm=(b,d,a,be,w)=>{ let best=-Infinity; for(const c of order){ const n=c4drop(b,c,w); if(!n) continue; const v=winAt(n,w)?1000+d:d===0?evalB(n,w):-nm(n,d-1,-be,-a,1-w); if(v>best) best=v; if(best>a) a=best; if(a>=be) break; } return best===-Infinity?0:best; };
    let best=-Infinity, pick=[];
    for(const c of order){ const n=c4drop(s.b,c,seat); if(!n) continue; const v=winAt(n,seat)?1e5:-nm(n,D,-Infinity,Infinity,1-seat); if(v>best){ best=v; pick=[c]; } else if(v===best) pick.push(c); }
    return pick[rnd(pick.length)];
  }
});

/* ---------- Morpion (classique ou géant) ---------- */
const L3 = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const line3 = (a,w) => L3.find(l=>l.every(i=>a[i]===w));
const XO = seat => seat?`<span class="dz-o">◯</span>`:`<span class="dz-x">✕</span>`;
const Morpion = turnGame({
  key:"morpion", name:"Morpion", color:["#ff3d7f","#3dd6ff"], defOpt:"geant",
  rules:"<b>Classique</b> : aligne 3 symboles. <b>Géant</b> : 9 petites grilles. Tu peux jouer dans n'importe quelle grille encore ouverte. Gagne une petite grille pour y poser ton symbole, et aligne 3 petites grilles pour gagner.",
  options:o=>`<section class="panel"><p class="label">Version</p><div class="chips"><button class="chip ${o==="classique"?"on":""}" data-opt="classique">Classique 3×3</button><button class="chip ${o!=="classique"?"on":""}" data-opt="geant">Géant 9×9</button></div></section>`,
  sym:seat=>`<span class="dz-sym">${XO(seat)}</span>`,
  init:o=>o==="classique"?{ k:1, b:Array(9).fill(-1) }:{ k:2, b:Array(81).fill(-1), w:Array(9).fill(-1), nx:-1 },
  legal:(s,m)=>s.k===1?(m>=0&&m<9&&s.b[m]===-1):(m>=0&&m<81&&s.b[m]===-1&&s.w[m/9|0]===-1),
  apply:(s,m,seat)=>{ const b=s.b.slice(); b[m]=seat; if(s.k===1) return { k:1, b, last:m };
    const g=m/9|0, c=m%9, w=s.w.slice(), sub=b.slice(g*9,g*9+9);
    if(line3(sub,seat)) w[g]=seat; else if(sub.every(x=>x!==-1)) w[g]=2;
    return { k:2, b, w, nx:-1, last:m }; },
  result:s=>{ const a=s.k===1?s.b:s.w; for(const w of [0,1]){ const l=line3(a,w); if(l) return { win:w, line:l }; }
    return a.every(x=>x!==-1)?{ draw:true }:null; },
  board:(s,can,res)=>{ const win=new Set(res&&res.line||[]);
    if(s.k===1) return `<div class="dz-ttt">${s.b.map((v,i)=>`<button data-mv="${i}" class="${win.has(i)?"win":""} ${i===s.last?"last":""}" ${can&&v===-1?"":"disabled"} aria-label="Case ${i+1}">${v>=0?XO(v):""}</button>`).join("")}</div>`;
    return `<div class="dz-ult">${[...Array(9).keys()].map(g=>{ const open=can&&s.w[g]===-1;
      return `<div class="dz-mini ${open?"on":""} ${win.has(g)?"wl":""}">${[...Array(9).keys()].map(c=>{ const i=g*9+c, v=s.b[i]; return `<button data-mv="${i}" class="${i===s.last?"last":""}" ${open&&v===-1?"":"disabled"} aria-label="Grille ${g+1}, case ${c+1}">${v>=0?XO(v):""}</button>`; }).join("")}${s.w[g]>=0&&s.w[g]<2?`<div class="big">${XO(s.w[g])}</div>`:s.w[g]===2?`<div class="big" style="font-size:28px;color:var(--mute)">nul</div>`:""}</div>`; }).join("")}</div>`; },
  ai:(s,seat,lvl)=>{
    const legal=[...Array(s.b.length).keys()].filter(m=>Morpion.def.legal(s,m));
    if(s.k===1){ const mm=(b,w)=>{ if(line3(b,1-w)) return -1; if(b.every(x=>x!==-1)) return 0; let best=-2; for(let i=0;i<9;i++) if(b[i]===-1){ b[i]=w; best=Math.max(best,-mm(b,1-w)); b[i]=-1; if(best===1) break; } return best; };
      let best=-2, pick=[]; for(const m of legal){ const b=s.b.slice(); b[m]=seat; const v=-mm(b,1-seat); if(v>best){ best=v; pick=[m]; } else if(v===best) pick.push(m); } return pick[rnd(pick.length)]; }
    const canWinSmall=(st,g,w)=>{ if(st.w[g]!==-1) return false; for(let c=0;c<9;c++){ const i=g*9+c; if(st.b[i]!==-1) continue; const sub=st.b.slice(g*9,g*9+9); sub[c]=w; if(line3(sub,w)) return true; } return false; };
    let best=-1e9, pick=[];
    for(const m of legal){ const n=Morpion.def.apply(s,m,seat), r=Morpion.def.result(n), g=m/9|0, c=m%9; let v=lvl==="extreme"?Math.random()*.1:Math.random()*2;
      if(r&&r.win===seat) v+=1000;
      if(n.w[g]===seat) v+=40+(g===4?6:0);
      { const sub=s.b.slice(g*9,g*9+9); sub[c]=1-seat; if(line3(sub,1-seat)) v+=25; }
      /* L'autre peut jouer partout : on regarde ce qu'il pourrait gagner au coup suivant */
      for(let g2=0;g2<9;g2++) if(canWinSmall(n,g2,1-seat)){ v-=8; const w2=n.w.slice(); w2[g2]=1-seat; if(line3(w2,1-seat)) v-=500; }
      if(c===4) v+=3; if(g===4) v+=2;
      if(v>best){ best=v; pick=[m]; } }
    return pick[0];
  }
});

/* ---------- Bataille navale ---------- */
const Navale = {
  SIZES:[5,4,3,3,2], NAMES:{5:"Porte-avions",4:"Croiseur",3:"Sous-marin",2:"Torpilleur"},
  near(i){ const r=i/10|0, c=i%10, out=[]; for(let dr=-1;dr<=1;dr++) for(let dc=-1;dc<=1;dc++){ const rr=r+dr, cc=c+dc; if(rr>=0&&rr<10&&cc>=0&&cc<10) out.push(rr*10+cc); } return out; },
  randomFleet(){ for(;;){ const occ=new Set(), ships=[]; let ok=true;
    for(const L of this.SIZES){ let placed=false;
      for(let t=0;t<300&&!placed;t++){ const h=rnd(2), r=rnd(h?10:11-L), c=rnd(h?11-L:10), cells=[...Array(L)].map((_,k)=>h?r*10+c+k:(r+k)*10+c);
        if(cells.every(i=>!this.near(i).some(j=>occ.has(j)))){ cells.forEach(i=>occ.add(i)); ships.push(cells); placed=true; } }
      if(!placed){ ok=false; break; } }
    if(ok) return ships; } },
  /* Réponse au tir n° i : 0 = à l'eau, 1 = touché, [cases] = coulé */
  answer(fleet, shots, i){ const ship=fleet.find(s=>s.includes(shots[i])); if(!ship) return 0; const done=new Set(shots.slice(0,i+1)); return ship.every(x=>done.has(x))?ship:1; },
  hits(res){ return res.filter(r=>r!==0).length; },
  setup(){
    render(`${hdr("Bataille navale")}
      ${dzPanel(`Chacun a <b>5 bateaux</b> cachés sur une grille de 10×10 (les bateaux ne se touchent pas). À tour de rôle, on tire sur une case de l'autre : <b>à l'eau</b>, <b>touché</b> ou <b>coulé</b>. Le premier ou la première qui coule toute la flotte adverse gagne.`)}
      <section class="panel"><p class="label">Niveau du téléphone</p><div class="chips">${DZ_LVLS.map(([k,l])=>`<button class="chip ${dzLvl()===k?"on":""}" data-lvl="${k}">${l}</button>`).join("")}</div></section>
      <div class="dz-mode">
        <button class="btn sun" id="online">📱📱 En ligne, chacun son téléphone</button>
        <button class="btn alt" id="ai">🤖 Contre le téléphone</button>
      </div>
      <p class="note">À deux, il faut deux téléphones : chacun garde sa flotte secrète sur le sien.</p>`);
    onBack(home);
    app.querySelectorAll("[data-lvl]").forEach(b=>b.onclick=()=>{ store.set("dz-ailvl",b.dataset.lvl); SFX.tap(); this.setup(); });
    $("#ai").onclick=()=>{ this.aiWins=[0,0]; this.aiG=0; this.aiNew(); };
    $("#online").onclick=()=>Duel.lobby({ key:"navale", title:"Bataille navale", back:()=>this.setup(),
      init:()=>({ rd:0, s:[], r:[] }), fresh:(c,g)=>({ g, rd:0, s:[], r:[] }), view:c=>this.online(c) });
  },
  /* Bateaux adverses encore à flot (on ne sait que ceux qui ont coulé) */
  fleetBar(res){ const left=res.filter(Array.isArray).map(k=>k.length);
    return `<div class="dz-fleet">${[...this.SIZES].map(L=>{ const j=left.indexOf(L), down=j>=0; if(down) left.splice(j,1); return `<span class="${down?"down":""}" title="${this.NAMES[L]}">${"<i></i>".repeat(L)}</span>`; }).join("")}</div>`;
  },
  /* Grille de l'adversaire : mes tirs et leurs résultats */
  targetGrid(shots, res, can, lastNew){
    const mark={}; shots.forEach((c,k)=>{ const r=res[k]; mark[c]=r===undefined?"":r===0?"mi":"hi"; });
    res.filter(Array.isArray).forEach(sh=>sh.forEach(c=>mark[c]="sk"));
    return `<div class="dz-sea">${[...Array(100).keys()].map(i=>`<button data-sh="${i}" class="${mark[i]||""} ${i===lastNew?"new":""}" ${can&&!(i in mark)?"":"disabled"} aria-label="${"ABCDEFGHIJ"[i/10|0]}${i%10+1}"></button>`).join("")}</div>`;
  },
  /* Ma grille : mes bateaux et les tirs reçus */
  ownGrid(fleet, oppShots, small){
    const ship=new Set(fleet.flat()), shot=new Set(oppShots), sunkC=new Set(fleet.filter(s=>s.every(c=>shot.has(c))).flat()), last=oppShots[oppShots.length-1];
    return `<div class="dz-sea ${small?"small":""}">${[...Array(100).keys()].map(i=>`<span class="${sunkC.has(i)?"sk":shot.has(i)?(ship.has(i)?"hi":"mi"):ship.has(i)?"sh":""} ${i===last?"new":""}"></span>`).join("")}</div>`;
  },
  placeScreen(fleet, onShuffle, onReady, back){
    render(`${hdr("Bataille navale")}
      ${dzPanel("Voici ta flotte. Change la position jusqu'à ce qu'elle te plaise, puis lance la partie.")}
      ${this.ownGrid(fleet,[])}
      <div class="row"><button class="btn alt" id="mix">🔀 Autre position</button><button class="btn" id="ok">Je suis prêt·e</button></div>`);
    onBack(back); $("#mix").onclick=()=>{ SFX.tap(); onShuffle(); }; $("#ok").onclick=onReady;
  },
  playScreen({ title, myShots, myRes, oppShots, fleet, can, back, extra }){
    const myHits=this.hits(myRes), oppHits=oppShots.filter(c=>fleet.flat().includes(c)).length;
    render(`${hdr("Bataille navale")}
      <div class="dz-turn">${title}</div>
      <p class="label" style="margin:0">Chez l'adversaire · ${myHits}/17 touchés</p>
      ${this.fleetBar(myRes)}
      ${this.targetGrid(myShots,myRes,can,myShots[myShots.length-1])}
      <p class="label" style="margin:0">Ta flotte · ${17-oppHits}/17 intacts</p>
      ${this.ownGrid(fleet,oppShots,true)}
      ${extra||""}`);
    onBack(back);
  },
  /* --- Contre le téléphone --- */
  aiNew(){ this.aiG++; this.me={ fleet:this.randomFleet(), shots:[] }; this.bot={ fleet:this.randomFleet(), shots:[] }; this.aiStart=this.aiG%2; this.tok=(this.tok||0)+1;
    const place=()=>this.placeScreen(this.me.fleet,()=>{ this.me.fleet=this.randomFleet(); place(); },()=>{ SFX.reveal(); this.aiDraw(); },()=>this.setup()); place(); },
  aiDraw(){
    const myRes=this.me.shots.map((_,i)=>this.answer(this.bot.fleet,this.me.shots,i)), botRes=this.bot.shots.map((_,i)=>this.answer(this.me.fleet,this.bot.shots,i));
    const iWin=this.hits(myRes)>=17, botWin=this.hits(botRes)>=17, end=iWin||botWin;
    const myTurn=!end&&(this.aiStart?this.me.shots.length===this.bot.shots.length:this.bot.shots.length===this.me.shots.length+1);
    if(end&&!this.counted){ this.counted=true; this.aiWins[iWin?0:1]++; iWin?SFX.win():SFX.bad(); }
    const last=myRes[myRes.length-1];
    const title=iWin?"🏆 Tu as coulé toute la flotte !":botWin?"Le téléphone a coulé ta flotte…":myTurn?(this.me.shots.length?(last===0?"À l'eau. ":Array.isArray(last)?"Coulé ! ":"Touché ! "):"")+"À toi de tirer":"Le téléphone vise…";
    this.playScreen({ title, myShots:this.me.shots, myRes, oppShots:this.bot.shots, fleet:this.me.fleet, can:myTurn, back:()=>this.setup(),
      extra:`<p class="note">Toi ${this.aiWins[0]} · ${this.aiWins[1]} Le téléphone</p>${end?`<button class="btn" id="again">Nouvelle partie</button>`:""}` });
    app.querySelectorAll("[data-sh]").forEach(b=>b.onclick=()=>{ this.me.shots.push(+b.dataset.sh); const r=this.answer(this.bot.fleet,this.me.shots,this.me.shots.length-1); r===0?SFX.tap():Array.isArray(r)?SFX.good():SFX.flip(); this.aiDraw(); });
    if(end){ $("#again").onclick=()=>{ this.counted=false; this.aiNew(); }; return; }
    if(!myTurn){ const t=++this.tok; setTimeout(()=>{ if(t!==this.tok) return; this.bot.shots.push(this.aiShot(this.bot.shots,botRes)); this.aiDraw(); }, 800); }
  },
  /* Tir du téléphone selon le niveau : facile = souvent au hasard, moyen = chasse autour des touches,
     difficile = chasse + damier, extrême = carte des probabilités de toutes les positions de bateaux encore possibles */
  aiShot(shots, res){
    const shot=new Set(shots), sunk=new Set(res.filter(Array.isArray).flat()), hits=shots.filter((s,k)=>res[k]!==0&&!sunk.has(s));
    const ok=i=>i>=0&&i<100&&!shot.has(i), row=i=>i/10|0, L=dzLvl();
    if(L==="facile"&&Math.random()<.6){ const f=[...Array(100).keys()].filter(ok); return f[rnd(f.length)]; }
    if(L==="extreme"){ const banned=new Set([...sunk].flatMap(i=>this.near(i))), miss=new Set(shots.filter((s,k)=>res[k]===0)), hit=new Set(hits), w=Array(100).fill(0);
      const left=[...this.SIZES]; res.filter(Array.isArray).forEach(sh=>{ const j=left.indexOf(sh.length); if(j>=0) left.splice(j,1); });
      for(const Ln of left) for(let r=0;r<10;r++) for(let c=0;c<10;c++) for(const h of [0,1]){ if(h?c+Ln>10:r+Ln>10) continue;
        const cells=[...Array(Ln)].map((_,k)=>h?r*10+c+k:(r+k)*10+c); if(cells.some(i=>miss.has(i)||banned.has(i)||sunk.has(i))) continue;
        const nh=cells.filter(i=>hit.has(i)).length, wt=nh?1+nh*30:1; cells.forEach(i=>{ if(!shot.has(i)) w[i]+=wt; }); }
      let best=-1, pick=[]; for(let i=0;i<100;i++){ if(!ok(i)) continue; if(w[i]>best){ best=w[i]; pick=[i]; } else if(w[i]===best) pick.push(i); }
      if(pick.length) return pick[rnd(pick.length)]; }
    if(hits.length>=2){ const hr=hits.every(h=>row(h)===row(hits[0])), vc=hits.every(h=>h%10===hits[0]%10);
      if(hr||vc){ const so=[...hits].sort((a,b)=>a-b), st=hr?1:10, cand=[so[0]-st,so[so.length-1]+st].filter(i=>ok(i)&&(!hr||row(i)===row(hits[0]))); if(cand.length) return cand[rnd(cand.length)]; } }
    if(hits.length){ const cand=[...new Set(hits.flatMap(i=>[row(i)>0?i-10:-1,row(i)<9?i+10:-1,i%10>0?i-1:-1,i%10<9?i+1:-1]))].filter(ok); if(cand.length) return cand[rnd(cand.length)]; }
    const banned=new Set([...sunk].flatMap(i=>this.near(i)));
    let free=[...Array(100).keys()].filter(i=>ok(i)&&!banned.has(i)&&(L==="moyen"||(row(i)+i%10)%2===0));
    if(!free.length) free=[...Array(100).keys()].filter(i=>ok(i)&&!banned.has(i));
    if(!free.length) free=[...Array(100).keys()].filter(ok);
    return free[rnd(free.length)];
  },
  /* --- En ligne --- */
  online(c){
    const { me, opp }=c;
    const r=Duel.rematch(c, null);
    if(r){ render(`${hdr("Bataille navale")}${r.html}`); onBack(c.quit); r.bind(); return; }
    if(this.fg!==me.g||!this.fleet){ this.fg=me.g; this.fleet=this.randomFleet(); this.oc=false; }
    if(!this.wins||me.g===0&&!this.ow) { this.wins=[0,0]; this.ow=1; }
    if(!me.rd){ const place=()=>this.placeScreen(this.fleet,()=>{ this.fleet=this.randomFleet(); place(); },()=>{ SFX.reveal(); c.set({ rd:1 }); },c.quit); place(); return; }
    if(!opp.rd){ render(`${hdr("Bataille navale")}<div class="dz-turn">En attente que ${esc(opp.n)} place ses bateaux…</div>${this.ownGrid(this.fleet,[])}<button class="btn alt" id="q">Quitter</button>`); onBack(c.quit); $("#q").onclick=c.quit; return; }
    // Je réponds tout de suite aux tirs de l'autre (seul mon téléphone connaît ma flotte)
    if(opp.s.length>me.r.length){ const rr=opp.s.map((_,i)=>i<me.r.length?me.r[i]:this.answer(this.fleet,opp.s,i)); const lr=rr[rr.length-1]; lr===0?SFX.tap():SFX.bad(); c.set({ r:rr }); return; }
    const first=(me.g%2===0)===c.host, myRes=opp.r.slice(0,me.s.length);
    const iWin=this.hits(myRes)>=17, oWin=this.hits(me.r)>=17, end=iWin||oWin;
    const synced=opp.r.length>=me.s.length&&me.r.length>=opp.s.length;
    const myTurn=!end&&synced&&(first?me.s.length===opp.s.length:opp.s.length===me.s.length+1);
    if(end&&!this.oc){ this.oc=true; this.wins[iWin?0:1]++; iWin?SFX.win():SFX.bad(); }
    const last=myRes[myRes.length-1];
    const title=iWin?"🏆 Tu as coulé toute sa flotte !":oWin?`${esc(opp.n)} a coulé ta flotte…`:myTurn?(me.s.length?(last===0?"À l'eau. ":Array.isArray(last)?"Coulé ! ":"Touché ! "):"")+"À toi de tirer":!synced?"…":`${esc(opp.n)} vise…`;
    this.playScreen({ title, myShots:me.s, myRes, oppShots:opp.s, fleet:this.fleet, can:myTurn, back:c.quit,
      extra:`<p class="note">Toi ${this.wins[0]} · ${this.wins[1]} ${esc(opp.n)}</p>${end?`<button class="btn sun" id="rv">Revanche !</button><button class="btn alt" id="q">Quitter</button>`:""}` });
    app.querySelectorAll("[data-sh]").forEach(b=>b.onclick=()=>{ if(!myTurn) return; const i=+b.dataset.sh; if(me.s.includes(i)) return; SFX.tap(); c.set({ s:[...me.s,i] }); });
    if(end){ $("#rv").onclick=()=>c.set({ g:me.g+1, rd:0, s:[], r:[] }); $("#q").onclick=c.quit; }
  }
};

/* ---------- Tu me connais ? ---------- */
const CONNAIS_Q = [
  ["Plutôt mer ou montagne ?",["La mer","La montagne"]],
  ["Le petit-déjeuner idéal ?",["Sucré","Salé","Juste un café"]],
  ["Chien ou chat ?",["Chien","Chat","Aucun des deux"]],
  ["Un vendredi soir parfait ?",["Film sous la couette","Soirée entre amis","Restaurant","Boîte de nuit"]],
  ["Quel super-pouvoir ?",["Voler","Être invisible","Lire dans les pensées","Se téléporter"]],
  ["Plutôt lève-tôt ou couche-tard ?",["Lève-tôt","Couche-tard","Les deux, je dors peu"]],
  ["Les vacances de rêve ?",["Plage au soleil","Road trip","Grande ville","Chalet à la montagne"]],
  ["Pizza ou burger ?",["Pizza","Burger"]],
  ["Au restaurant, on prend…",["Toujours le même plat","Un plat qu'on ne connaît pas"]],
  ["Plutôt série ou film ?",["Série","Film"]],
  ["Quel genre de film ?",["Comédie","Horreur","Action","Romantique"]],
  ["Ton pire défaut ?",["Toujours en retard","Têtu·e","Bordélique","Râleur·se"]],
  ["En cas de dispute…",["Je boude","J'explique tout de suite","Je fais une blague","Je laisse couler"]],
  ["Le cadeau qui fait plaisir ?",["Un objet","Une sortie ou un voyage","Un mot écrit à la main","De l'argent"]],
  ["Le dessert préféré ?",["Chocolat","Fruits","Glace","Fromage plutôt que dessert"]],
  ["Avec 1 000 € à dépenser aujourd'hui ?",["Je voyage","Je fais du shopping","J'économise","J'invite tout le monde"]],
  ["Plutôt texto ou appel ?",["Texto","Appel","Message vocal"]],
  ["Sur une île déserte, tu emportes…",["Mon téléphone","Un bon livre","Un couteau","De la musique"]],
  ["Le sport, c'est…",["Tous les jours","De temps en temps","Seulement à la télé","Jamais"]],
  ["Plutôt été ou hiver ?",["Été","Hiver"]],
  ["Ton animal totem ?",["Lion","Chat","Dauphin","Paresseux"]],
  ["En soirée, tu es plutôt…",["Sur la piste de danse","Près du buffet","En grande discussion","Le premier ou la première à partir"]],
  ["Le matin, la première chose ?",["Le téléphone","Le café","La douche","Rester encore au lit"]],
  ["Quelle musique en voiture ?",["Rap","Pop","Rock","Variété française"]],
  ["Tu préfères cuisiner ou faire la vaisselle ?",["Cuisiner","La vaisselle"]],
  ["Ton rapport à l'argent ?",["Fourmi","Cigale","Ça dépend du mois"]],
  ["Face à une araignée ?",["Je hurle","Je la mets dehors","Je l'écrase","J'appelle quelqu'un"]],
  ["Le meilleur moment de la journée ?",["Le matin","Le midi","Le soir","La nuit"]],
  ["Plutôt ville ou campagne ?",["Ville","Campagne"]],
  ["Ton style de vacances ?",["Tout prévu à l'avance","À l'improviste"]],
  ["Une soirée jeux de société, tu es…",["Mauvais perdant ou mauvaise perdante","Tricheur ou tricheuse","Celui ou celle qui lit les règles","Celui ou celle qui s'en fiche"]],
  ["La boisson préférée ?",["Café","Thé","Soda","Jus de fruits"]],
  ["Si tu devais changer de métier ?",["Artiste","Chef en cuisine","Explorer le monde","Vivre de mes rentes"]],
  ["Tu chantes sous la douche ?",["Tout le temps","Parfois","Jamais"]],
  ["Ton réseau social préféré ?",["Instagram","TikTok","Snapchat","Aucun"]],
  ["Le plus gros péché mignon ?",["Le chocolat","Les chips","Le fromage","Les bonbons"]],
  ["Plutôt bain ou douche ?",["Bain","Douche"]],
  ["Quand tu es malade…",["Je fais comme si de rien n'était","Je suis à l'agonie","Je dors toute la journée"]],
  ["Tu préfères donner ou recevoir un cadeau ?",["Donner","Recevoir"]],
  ["Le voyage de rêve ?",["Japon","États-Unis","Australie","Islande"]],
  ["Ta plus grosse peur ?",["Le vide","Les araignées","Le noir","La solitude"]],
  ["Le dimanche idéal ?",["Grasse matinée","Brunch","Sport","Balade"]],
  ["Ta saison préférée ?",["Printemps","Été","Automne","Hiver"]],
  ["Pour te détendre ?",["Musique","Jeux vidéo","Lecture","Sport"]],
  ["Tu es plutôt…",["Organisé·e","Désorganisé·e mais ça marche"]],
  ["Sucré ou salé ?",["Sucré","Salé"]],
  ["Dans un film d'horreur, tu es…",["Celui ou celle qui meurt en premier","Celui ou celle qui survit","Celui ou celle qui fait les blagues"]],
  ["Le meilleur compliment ?",["Tu es drôle","Tu es beau / belle","Tu es intelligent(e)","Tu es gentil(le)"]],
  ["Ton plat réconfort ?",["Pâtes","Raclette","Pizza","Soupe"]],
  ["Plutôt câlin ou chatouilles ?",["Câlin","Chatouilles","Ni l'un ni l'autre"]],
  ["Ton petit plaisir du soir ?",["Un épisode de série","Un bon livre","Scroller sur le téléphone","Un bain chaud"]],
  ["Plutôt resto ou fait maison ?",["Restaurant","Fait maison","Livraison"]],
  ["La pizza parfaite ?",["Margherita","4 fromages","Avec de l'ananas","Chorizo"]],
  ["Au cinéma, tu prends…",["Du popcorn sucré","Du popcorn salé","Rien du tout","Des bonbons"]],
  ["Ton rapport au rangement ?",["Tout est à sa place","Bazar organisé","Le chaos total"]],
  ["Le pire moment de la journée ?",["Le réveil","Le trajet","Le ménage","Aller se coucher"]],
  ["Ta façon de te réveiller ?",["Au premier réveil","Après 5 snoozes","Sans réveil, naturellement"]],
  ["Un dimanche pluvieux, tu…",["Restes sous la couette","Cuisines","Regardes des films","Sors quand même"]],
  ["Ta boisson en soirée ?",["Bière","Vin","Cocktail","Sans alcool"]],
  ["Ton rapport au téléphone ?",["Toujours dans la main","Souvent oublié quelque part","En mode avion la moitié du temps"]],
  ["Le plat que tu cuisines le mieux ?",["Les pâtes","Les œufs","Un vrai plat mijoté","Je ne cuisine pas"]],
  ["Tu préfères les vacances…",["Actives","Farniente","Culturelles"]],
  ["Ton genre de musique pour faire la fête ?",["Années 80","Rap","Électro","Latino"]],
  ["Ton rapport aux anniversaires ?",["J'adore qu'on me fête","Je préfère rester discret ou discrète","Je déteste vieillir"]],
  ["En voiture, tu es…",["Au volant","Copilote DJ","Celui ou celle qui dort","Celui ou celle qui a faim"]],
  ["Tu es plutôt…",["Bavard·e","Discret·e","Ça dépend avec qui"]],
  ["Ton style vestimentaire ?",["Décontracté","Chic","Sportswear","Je mets ce qui est propre"]],
  ["La chose dont tu ne peux pas te passer ?",["Le café","Mon téléphone","La musique","Le sucre"]],
  ["Ton rêve de maison ?",["Appartement en ville","Maison à la campagne","Maison au bord de la mer","Chalet en montagne"]],
  ["Combien d'enfants idéalement ?",["Aucun","Un","Deux","Trois ou plus"]],
  ["Ta réaction face à une surprise ?",["J'adore","Je suis gêné·e","Je pleure","Je le savais déjà"]],
  ["Tu es plutôt…",["Économe","Dépensier·ère","Généreux ou généreuse avec les autres"]],
  ["Le jeu de société préféré ?",["Monopoly","Uno","Loup-garou","Jeux de cartes"]],
  ["Ton plus grand talent caché ?",["Cuisiner","Chanter","Danser","Imiter les gens"]],
  ["Ton moment préféré de l'année ?",["Noël","L'été","Ton anniversaire","Le Nouvel An"]],
  ["Tu te couches en général…",["Avant 23 h","Vers minuit","Après 1 h","Ça dépend des jours"]],
  ["Ton rapport au sport à la télé ?",["Je regarde tout","Seulement les grands matchs","Jamais"]],
  ["Tu préfères recevoir…",["Des fleurs","Des chocolats","Un voyage","Un bijou"]],
  ["Quel animal te ressemble le plus ?",["Un chat","Un chien","Un hibou","Un ours"]],
  ["Ton défaut au volant ?",["Trop rapide","Trop prudent·e","Je râle sur tout le monde","Je me perds"]],
  ["Le dessert au restaurant ?",["Toujours","Jamais","Seulement s'il y a du chocolat","Je pique dans celui de l'autre"]],
  ["Tu es plutôt…",["Matin pressé","Matin tranquille avec un bon petit-déj"]],
  ["Ta série préférée, c'est plutôt…",["Comédie","Policier","Fantastique","Téléréalité"]],
  ["Face à un problème, tu…",["Le règles tout de suite","Attends que ça passe","En parles à quelqu'un","Stresses beaucoup"]],
  ["Ton plus gros caprice ?",["Les vêtements","La nourriture","La technologie","Les voyages"]],
  ["Le climat idéal ?",["Chaud et sec","Doux","Froid et neige","Tropical"]],
  ["Ta pire habitude ?",["Grignoter","Procrastiner","Être en retard","Laisser traîner les affaires"]],
  ["En vacances, ton premier réflexe ?",["La plage","Visiter","Dormir","Goûter la cuisine locale"]],
  ["Tu chantes en voiture ?",["À fond","Doucement","Jamais"]],
  ["Le meilleur cadeau à recevoir pour Noël ?",["Un voyage","Des vêtements","Un gadget","Une surprise faite main"]],
  ["Tu préfères les films…",["En VF","En VO","Ça m'est égal"]],
  ["Tu as peur…",["De l'avion","Des hauteurs","Des insectes","De rien du tout"]],
  ["Ta technique pour t'endormir ?",["Lire","Regarder une série","Écouter de la musique","Je m'endors tout de suite"]],
  ["Le pire pour toi ?",["Avoir faim","Avoir froid","Être fatigué·e","Attendre"]],
  ["Tu es plutôt…",["Patient·e","Impatient·e","Ça dépend de la situation"]],
  ["Le repas le plus important ?",["Le petit-déjeuner","Le déjeuner","Le dîner","Le goûter"]],
  ["Le fast-food préféré ?",["McDo","Burger King","KFC","Un kebab"]],
  ["Tu pars en week-end, tu prends…",["Un petit sac","Une grosse valise","Tout au dernier moment"]],
  ["Le genre de livre ?",["Roman","Policier","Développement personnel","Je ne lis pas"]],
  ["Ton moyen de transport préféré ?",["Voiture","Train","Vélo","Avion"]],
  ["Tu fais du sport plutôt…",["Seul","En équipe","À la salle","Jamais"]],
  ["Ta tenue à la maison ?",["Pyjama","Jogging","Habillé·e comme dehors","Le plus léger possible"]],
  ["Ton fromage préféré ?",["Camembert","Comté","Raclette","Chèvre"]],
  ["Pour un anniversaire, tu préfères…",["Une grosse fête","Un dîner en petit comité","Rien du tout"]],
  ["Quand tu stresses, tu…",["Manges","Fais du sport","Dors","Parles beaucoup"]],
  ["Le meilleur moment pour discuter ?",["Au lit le soir","Au repas","En voiture","Pendant une balade"]],
  ["Ton rapport aux réseaux sociaux ?",["Je poste souvent","Je regarde sans poster","Je n'y vais presque jamais"]],
  ["Tu aimerais vivre…",["En France","Dans un pays chaud","Dans une grande ville étrangère","Sur une île"]],
  ["Ton super-héros préféré ?",["Spider-Man","Batman","Wonder Woman","Iron Man"]],
  ["La couleur préférée ?",["Bleu","Rouge","Vert","Noir"]],
  ["Tu es plutôt…",["Gourmand","Gourmet","Je mange pour vivre"]],
  ["Le parc d'attractions, c'est…",["Les grands huit","Les manèges tranquilles","Les spectacles","Pas pour moi"]],
  ["Ta saison pour voyager ?",["Printemps","Été","Automne","Hiver"]],
  ["Le premier truc que tu regardes chez quelqu'un ?",["Les yeux","Le sourire","Les mains","Le style"]],
  ["Tu préfères…",["Les surprises","Tout savoir à l'avance"]],
  ["En cuisine, tu suis…",["La recette à la lettre","Ton instinct","Une vidéo TikTok"]],
  ["Quand tu es en colère…",["Tu cries","Tu te tais","Tu pars faire un tour","Tu pleures"]],
  ["Ton rapport aux plantes ?",["Main verte","Je les tue toutes","Que des fausses plantes"]],
  ["Ton petit-déj de vacances ?",["Croissants","Œufs bacon","Fruits","Juste un café"]],
  ["Le loisir rêvé ?",["Apprendre un instrument","Peindre","Faire de la plongée","Piloter un avion"]],
  ["Ton goût de glace ?",["Vanille","Chocolat","Fraise","Pistache"]],
  ["Tu es plutôt…",["Casanier·ère","Toujours dehors"]],
  ["Ta réaction quand tu perds à un jeu ?",["Je rigole","Je boude","Je veux une revanche","Je triche la prochaine fois"]],
  ["Ta météo préférée ?",["Soleil","Pluie","Orage","Neige"]],
  ["Pour te faire plaisir, tu…",["Achètes un truc","Manges un bon plat","Fais une sieste","Vois tes amis"]],
  ["Le plus difficile pour toi ?",["Se lever tôt","Faire du sport","Arrêter le sucre","Ranger"]],
  ["Quel âge mental ?",["12 ans","25 ans","40 ans","80 ans"]],
  ["Ton rapport aux horaires ?",["Toujours en avance","Pile à l'heure","Toujours en retard"]],
  ["Ton film d'enfance préféré ?",["Le Roi Lion","Harry Potter","Shrek","La Reine des neiges"]],
  ["Si tu gagnais au loto ?",["Tour du monde","Maison de rêve","J'arrête de travailler","Je donne beaucoup"]],
  ["Tu préfères écrire…",["À la main","Au clavier","En vocal"]],
  ["Tu es plutôt…",["Optimiste","Pessimiste","Réaliste"]],
  ["La soirée parfaite chez soi ?",["Jeux de société","Film","Cuisine à deux","Karaoké"]],
  ["Ton plus grand rêve ?",["Voyager partout","Avoir une famille","Réussir ma carrière","Être célèbre"]],
  ["Ta façon de dire au revoir en soirée ?",["Je fais le tour de tout le monde","Je pars en douce","Je reste jusqu'au bout"]],
  ["Tu te maquilles ou te coiffes…",["Tous les jours","Pour les grandes occasions","Jamais"]],
  ["Le dernier truc avant de dormir ?",["Le téléphone","Un câlin","Un livre","Un verre d'eau"]],
  ["Tu aimes les animaux…",["Tous","Seulement les mignons","De loin"]],
  ["Le meilleur sport à regarder ?",["Football","Rugby","Tennis","Formule 1"]],
  ["La pire corvée ?",["La vaisselle","Le repassage","L'aspirateur","Les courses"]],
  ["Tu prends tes décisions…",["Vite","Après mûre réflexion","En demandant à tout le monde"]],
  ["Ta friandise de cinéma ?",["M&M's","Nachos","Glace","Rien"]],
  ["Ton rapport à la mode ?",["Je suis les tendances","J'ai mon style","Je m'en fiche"]],
  ["Ton mode de paiement ?",["Carte","Liquide","Téléphone"]],
  ["Tu dis plutôt…",["Oui à tout","Non à tout","Je vais réfléchir"]],
  ["Ton endroit préféré dans la maison ?",["Le canapé","Le lit","La cuisine","La salle de bain"]],
  ["Ton idée d'un rendez-vous parfait ?",["Pique-nique","Escape game","Concert","Dîner chic"]],
  ["Le genre de jeux vidéo ?",["Course","Combat","Aventure","Je n'y joue pas"]],
  ["Ta qualité principale ?",["Gentillesse","Humour","Loyauté","Courage"]],
  ["Si tu étais un fruit ?",["Une fraise","Une banane","Un ananas","Un citron"]]
];
const CONNAIS_HOT = [
  ["Le premier rencard idéal ?",["Restaurant","Cinéma","Balade","Verre en terrasse"]],
  ["Ce qui fait craquer en premier ?",["Le sourire","Les yeux","L'humour","La voix"]],
  ["Le bisou parfait, c'est…",["Doux","Passionné","Surprise"]],
  ["Plutôt jaloux ou jalouse ?",["Pas du tout","Un peu","Beaucoup"]],
  ["Une déclaration d'amour, plutôt…",["En face","Par écrit","En chanson","Jamais"]],
  ["Le plus romantique ?",["Dîner aux chandelles","Week-end surprise","Lettre d'amour","Petit-déjeuner au lit"]],
  ["Dans un couple, il faut avant tout…",["De la confiance","De l'humour","De la passion","De la complicité"]],
  ["Le meilleur moment pour un câlin ?",["Le matin","Devant un film","Après une dispute","N'importe quand"]],
  ["Un tatouage du prénom de l'autre ?",["Jamais","Pourquoi pas","Déjà pensé"]],
  ["La tenue qui fait craquer ?",["Costume / robe","Jogging","Jean et t-shirt","Pyjama"]],
  ["Tu stalkes les ex de l'autre ?",["Jamais","Une fois ou deux","Évidemment"]],
  ["Tu préfères qu'on te dise…",["Je t'aime","Tu es magnifique","Je suis fier(e) de toi"]],
  ["Le surnom idéal ?",["Mon cœur","Bébé","Chéri(e)","Son prénom, tout simplement"]],
  ["Faire le premier pas, c'est…",["Facile","Terrifiant","Jamais moi"]],
  ["Après une dispute, qui s'excuse ?",["Toujours le premier ou la première","Ça dépend","Jamais en premier"]],
  ["Le compliment qui fait le plus plaisir ?",["Sur le physique","Sur l'intelligence","Sur l'humour","Sur la gentillesse"]],
  ["Le moment le plus romantique ?",["Un coucher de soleil","Un slow","Un petit-déjeuner au lit","Une lettre surprise"]],
  ["Ce qui énerve le plus dans le couple ?",["Le téléphone à table","Les retards","Le bazar","Les ronflements"]],
  ["Le meilleur rendez-vous à deux ?",["Cinéma","Restaurant","Balade","Soirée à la maison"]],
  ["Le geste tendre préféré ?",["Se tenir la main","Un câlin","Un bisou dans le cou","Un massage"]],
  ["Dire « je t'aime »…",["Tous les jours","Seulement dans les grands moments","Plutôt le montrer"]],
  ["Qui fait les plus beaux cadeaux ?",["Moi","L'autre","On est à égalité"]],
  ["Le voyage en amoureux idéal ?",["Venise","Paris","Une île paradisiaque","Un road trip"]],
  ["Tu préfères les week-ends à deux…",["À la maison","Dans un hôtel","Chez des amis"]],
  ["Après une journée difficile, il te faut…",["Un câlin","Du calme","En parler","Un bon repas"]],
  ["La chanson qui vous ressemble ?",["Une chanson d'amour","Un tube de soirée","Une vieille chanson","On n'en a pas"]],
  ["Ce que tu préfères chez l'autre ?",["Son sourire","Son humour","Sa gentillesse","Son regard"]],
  ["Plutôt couple fusionnel ou indépendant ?",["Fusionnel","Indépendant","Un peu des deux"]],
  ["La plus grosse peur en couple ?",["La routine","La jalousie","La distance","Les disputes"]],
  ["Le prochain grand projet à deux ?",["Voyager","Emménager","Un animal","Un mariage"]],
  ["Le surnom que tu préfères recevoir ?",["Mon amour","Mon bébé","Ma puce","Un surnom ridicule"]],
  ["Le premier souvenir à deux le plus fort ?",["Le premier regard","Le premier bisou","Le premier voyage","La première dispute"]],
  ["Une soirée en amoureux, c'est…",["Chic","Cocooning","Improvisée","Pleine d'activités"]],
  ["En couple, qui décide ?",["Moi","L'autre","On décide ensemble","Celui ou celle qui insiste le plus"]],
  ["Le message préféré à recevoir ?",["Un mot doux","Une photo","Un mème","Un vocal"]]
];
/* Tu me connais ? : 60 questions en plus, rangées par thème (on peut jouer un seul thème) */
const CONNAIS_THEMES = {
  "Souvenirs":[
  ["Ton meilleur souvenir d'enfance, c'était…",["Les vacances","Noël","Les copains d'école","Les grands-parents"]],
  ["À l'école, tu étais plutôt…",["Premier ou première de la classe","Le clown de la classe","Discret ou discrète","Toujours puni·e"]],
  ["Ton premier téléphone, c'était…",["Un Nokia","Un téléphone à clapet","Un smartphone","Je n'en ai eu qu'au lycée"]],
  ["Petit ou petite, tu voulais devenir…",["Pompier ou astronaute","Vétérinaire","Star","Je n'en avais aucune idée"]],
  ["Ton dessin animé préféré quand tu étais petit ou petite ?",["Un Disney","Un manga","Les Simpson ou Bob l'éponge","Un dessin animé français"]],
  ["Ta pire bêtise d'enfant ?",["Une chose cassée","Un mensonge","Une fugue","Une bagarre"]],
  ["Tes vacances d'enfance, c'était plutôt…",["La mer","La montagne","La campagne","On ne partait pas"]],
  ["Ton premier concert ou spectacle ?",["Un chanteur ou une chanteuse","Un festival","Un spectacle pour enfants","Je n'y suis jamais allé·e"]],
  ["Ton jouet préféré ?",["Les Lego","Les poupées ou figurines","Les jeux vidéo","Les peluches"]],
  ["Ta matière préférée à l'école ?",["Les maths","Le français","Le sport","Les arts plastiques"]],
  ["Ton premier job ?",["Baby-sitting","Restauration","Job d'été","Pas encore"]],
  ["Ton meilleur ami ou ta meilleure amie d'enfance, tu…",["Le ou la vois toujours","Lui parles de temps en temps","L'as perdu·e de vue","N'en avais pas vraiment"]],
  ["Ta plus grosse peur d'enfant ?",["Le noir","Les monstres sous le lit","Les piqûres","Les clowns"]],
  ["Ton goûter préféré ?",["Pain au chocolat","Tartine de Nutella","Gâteau maison","Biscuits du supermarché"]],
  ["Ta première coupe de cheveux ratée, c'était…",["Une frange","Trop court","Une couleur","Jamais eu de coupe ratée"]],
  ["Ton souvenir de fête préféré ?",["Un anniversaire","Un mariage","Un Nouvel An","Une soirée entre potes"]],
  ["Le voyage qui t'a le plus marqué·e ?",["Un voyage en famille","Un voyage entre potes","Un voyage en amoureux","Un voyage seul·e"]],
  ["Ton premier animal de compagnie ?",["Un chien","Un chat","Un poisson ou un hamster","Jamais eu"]],
  ["Ta pire honte à l'école ?",["Une chute","Un fou rire","Une mauvaise note","Un oral raté"]],
  ["La musique de ton adolescence ?",["Rap","Pop","Rock","Variété française"]]],
  "Goûts":[
  ["Ta pizza idéale ?",["Margherita","Quatre fromages","Avec de l'ananas","Bien garnie de viande"]],
  ["Ton film préféré, c'est plutôt…",["Une comédie","Un film d'action","Un film d'horreur","Un film romantique"]],
  ["Ta saison préférée ?",["Le printemps","L'été","L'automne","L'hiver"]],
  ["Le dimanche idéal ?",["Grasse mat' et canapé","Balade dehors","Brunch entre potes","Sport"]],
  ["Ta boisson préférée ?",["Café","Thé","Soda","Jus de fruits"]],
  ["Ton style de musique préféré ?",["Rap","Pop","Rock","Électro"]],
  ["Les vacances idéales ?",["Plage et farniente","Visite de villes","Aventure et nature","Club tout compris"]],
  ["Ton dessert préféré ?",["Chocolat","Fruits","Glace","Pâtisserie"]],
  ["Ta série, c'est plutôt…",["Policière","Comédie","Fantastique","Téléréalité"]],
  ["Plutôt lève-tôt ou couche-tard ?",["Lève-tôt","Couche-tard","Les deux","Ni l'un ni l'autre, je dors tout le temps"]],
  ["Ta couleur préférée ?",["Bleu","Noir","Rouge","Vert"]],
  ["Ton sport préféré à regarder ?",["Football","Tennis","Rugby","Aucun"]],
  ["Ton fast-food préféré ?",["Burger","Kebab","Tacos","Sushis"]],
  ["Ton animal préféré ?",["Chien","Chat","Animal sauvage","Aucun"]],
  ["Ta façon de te détendre ?",["Musique","Série","Sport","Dormir"]],
  ["Ton parfum de glace ?",["Vanille","Chocolat","Fraise","Pistache"]],
  ["Ton genre de livre ?",["Roman","BD ou manga","Développement personnel","Je ne lis pas"]],
  ["Ton réseau social préféré ?",["Instagram","TikTok","Snapchat","Aucun"]],
  ["Ta tenue préférée ?",["Jogging","Jean-baskets","Tenue chic","Pyjama"]],
  ["Ton jeu de société préféré ?",["Un jeu de cartes","Un jeu de stratégie","Un jeu d'ambiance","Je n'aime pas ça"]]],
  "Futur":[
  ["Dans 10 ans, tu te vois…",["En ville","À la campagne","À l'étranger","Toujours au même endroit"]],
  ["Ton rêve de voyage ?",["Japon","États-Unis","Australie","Tour du monde"]],
  ["Combien d'enfants plus tard ?",["Aucun","Un","Deux","Trois ou plus"]],
  ["Ta maison de rêve ?",["Un loft en ville","Une maison avec jardin","Une villa au bord de la mer","Un chalet à la montagne"]],
  ["Si tu gagnais au loto, tu…",["Arrêterais de travailler","Voyagerais","Achèterais une maison","Donnerais beaucoup"]],
  ["Ton prochain grand objectif ?",["Le travail","Un voyage","Un projet perso","La santé ou le sport"]],
  ["Le métier de tes rêves ?",["Créatif","Aider les autres","Entrepreneur ou entrepreneuse","Celui que je fais déjà"]],
  ["À la retraite, tu…",["Voyageras","Jardineras","Garderas tes petits-enfants","Ne t'arrêteras jamais"]],
  ["La chose que tu veux apprendre ?",["Une langue","Un instrument","La cuisine","Un sport"]],
  ["Ta voiture de rêve ?",["Une sportive","Une électrique","Un van aménagé","Pas de voiture"]],
  ["Ton animal plus tard ?",["Un chien","Un chat","Un animal original","Aucun"]],
  ["Le pays où tu pourrais vivre ?",["Canada","Espagne ou Italie","Japon","Je reste en France"]],
  ["Un tatouage dans le futur ?",["Déjà fait","Oui, prévu","Peut-être","Jamais"]],
  ["Ton défi fou à réaliser ?",["Saut en parachute","Marathon","Tour du monde","Monter une entreprise"]],
  ["Ton mariage idéal ?",["Grand mariage","Petit comité","À l'étranger","Pas de mariage"]],
  ["Ce qui compte le plus pour ton avenir ?",["L'argent","L'amour","La liberté","La santé"]],
  ["Dans 5 ans, tu auras…",["Changé de travail","Déménagé","Fondé une famille","Rien changé"]],
  ["La célébrité que tu aimerais rencontrer ?",["Un ou une artiste","Un sportif ou une sportive","Un acteur ou une actrice","Aucune"]],
  ["Le projet que tu repousses depuis longtemps ?",["Le sport","Un voyage","Ranger chez moi","Apprendre quelque chose"]],
  ["À 80 ans, tu seras…",["Toujours en forme","Entouré·e de ta famille","En train de voyager","Le ou la doyen·ne du quartier"]]]
};
const CONNAIS_TH_START = CONNAIS_Q.length;
Object.values(CONNAIS_THEMES).forEach(L=>CONNAIS_Q.push(...L));
const CONNAIS_ALL = [...CONNAIS_Q, ...CONNAIS_HOT];

const Connais = {
  ROUNDS:10,
  /* Les questions déjà jouées sont gardées sur le téléphone : on ne retombe sur une question qu'après avoir fait toutes les autres. */
  qKey(i){ const [q,o]=CONNAIS_ALL[i]; return q+"|"+o.join("|"); },
  markSeen(qs){ const seen=new Set(store.get("connais-seen",[])); qs.forEach(i=>seen.add(this.qKey(i))); store.set("connais-seen",[...seen]); },
  pickFrom(ids, n){ const seen=new Set(store.get("connais-seen",[])), fresh=shuffle(ids.filter(i=>!seen.has(this.qKey(i))));
    if(fresh.length>=n) return fresh.slice(0,n);
    /* Toutes les questions de cette liste ont été jouées : on repart de zéro pour elles. */
    const keys=new Set(ids.map(i=>this.qKey(i))); store.set("connais-seen",[...seen].filter(k=>!keys.has(k)));
    return fresh.concat(shuffle(ids.filter(i=>!fresh.includes(i))).slice(0,n-fresh.length)); },
  /* Thème choisi : « » = tout, sinon un thème de CONNAIS_THEMES */
  get theme(){ const t=store.get("connais-th",""); return CONNAIS_THEMES[t]?t:""; },
  themeIds(t){ let k=CONNAIS_TH_START; for(const [n,L] of Object.entries(CONNAIS_THEMES)){ if(n===t) return L.map((_,j)=>k+j); k+=L.length; } return []; },
  pickQs(){ const th=this.theme; if(th){ const use=this.pickFrom(this.themeIds(th),this.ROUNDS); this.markSeen(use); return shuffle(use); }
    const pool=[...CONNAIS_Q.keys()], hot=CONNAIS_HOT.map((_,i)=>CONNAIS_Q.length+i);
    const use=S.hard?this.pickFrom(pool,6).concat(this.pickFrom(hot,4)):this.pickFrom(pool,this.ROUNDS);
    this.markSeen(use); return shuffle(use).slice(0,this.ROUNDS); },
  setup(){
    render(`${hdr("Tu me connais ?")}
      ${dzPanel(`À chaque question, réponds <b>pour toi</b>, puis devine <b>ce que l'autre a répondu</b>. Quand vous avez répondu tous les deux, vos réponses s'affichent côte à côte : débattez, puis validez vous-mêmes chaque devinette (vrai ou faux). Un point à chaque devinette validée. ${this.ROUNDS} questions, puis votre score de complicité.${S.hard?" Mode Hard : quelques questions de couple en plus.":""}`)}
      <section class="panel"><p class="label">Thème des questions</p><div class="chips">${["",...Object.keys(CONNAIS_THEMES)].map(t=>`<button class="chip ${this.theme===t?"on":""}" data-th="${esc(t)}">${t?esc(t):"🎲 Tout mélanger"}</button>`).join("")}</div></section>
      <div class="dz-mode">
        <button class="btn sun" id="online">📱📱 En ligne, chacun son téléphone</button>
        <button class="btn alt" id="local">👥 À deux sur ce téléphone (on se le passe)</button>
      </div>
      <p class="note">Sur un seul téléphone, ne regarde pas l'écran quand c'est le tour de l'autre ! Une question sur deux, c'est l'autre qui commence.</p>`);
    onBack(home);
    app.querySelectorAll("[data-th]").forEach(b=>b.onclick=()=>{ store.set("connais-th",b.dataset.th); SFX.tap(); this.setup(); });
    $("#local").onclick=()=>{ this.names=duoNames(); this.qs=this.pickQs(); this.k=0; this.ans=[[],[]]; this.vd=[]; this.step=0; this.localDraw(); };
    $("#online").onclick=()=>Duel.lobby({ key:"connais", title:"Tu me connais ?", back:()=>this.setup(),
      init:host=>({ q:host?this.pickQs():null, a:[], j:[] }), fresh:(c,g)=>({ g, a:[], j:[], q:c.host?this.pickQs():null }), view:c=>this.online(c) });
  },
  /* Écran de réponse : d'abord pour soi, puis on devine l'autre */
  ask(qi, k, other, back, done, first){
    const [q,opts]=CONNAIS_ALL[qi]; let self=-1;
    const draw=()=>{ render(`${hdr("Tu me connais ?")}
      <p class="note">Question ${k+1}/${this.ROUNDS}</p>
      <div class="dz-q">${esc(q)}</div>
      <p class="label" style="margin:0;text-align:center">${self<0?"Ta réponse, pour toi":`Maintenant, devine : d'après toi, ${first?"que va répondre":"qu'a répondu"} ${esc(other)} ?`}</p>
      <div class="dz-opts">${opts.map((o,i)=>`<button class="btn ${self<0?"alt":"sun"}" data-o="${i}">${esc(o)}</button>`).join("")}</div>
      ${self>=0?`<p class="note">✓ Ta réponse est enregistrée, elle reste cachée jusqu'à la fin de la question · <button class="link" id="chg">la changer</button></p>`:""}`);
      onBack(back);
      app.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>{ SFX.tap(); if(self<0){ self=+b.dataset.o; draw(); } else done([self,+b.dataset.o]); });
      const ch=$("#chg"); if(ch) ch.onclick=()=>{ self=-1; draw(); }; };
    draw();
  },
  /* vd = [verdict sur la devinette du joueur 0, verdict sur celle du joueur 1] : true/false choisi par les joueurs, sinon la correction automatique.
     can = [peut-on modifier le verdict 0, le verdict 1] ; judge = qui décide (texte affiché quand on ne peut pas modifier). */
  ok(mine,theirs,v){ return v===true||v===false ? v : mine[1]===theirs[0]; },
  revealHTML(qi, names, a0, a1, vd=[], can=[true,true], judge=[]){
    const [q,opts]=CONNAIS_ALL[qi], same=a0[0]===a1[0];
    const box=(i,n,mine,theirs)=>{ const ok=this.ok(mine,theirs,vd[i]);
      const vdHTML=can[i]
        ? `<div class="dz-vd"><button class="y ${ok?"on":""}" data-vd="${i}" data-v="1">✓ Vrai</button><button class="n ${ok?"":"on"}" data-vd="${i}" data-v="0">✗ Faux</button></div>`
        : `<p style="margin:6px 0 0" class="${ok?"ok":"ko"}">${ok?"✓ Vrai, +1":"✗ Faux"}</p>${judge[i]?`<small class="who">${vd[i]===true||vd[i]===false?`validé par ${esc(judge[i])}`:`${esc(judge[i])} valide…`}</small>`:""}`;
      return `<div><small>${esc(n)} pensait que ${esc(names[1-i])} dirait</small><b>${esc(opts[mine[1]])}</b>${vdHTML}</div>`; };
    const ans=(i,mine)=>`<div><small>${esc(names[i])}</small><b>${esc(opts[mine[0]])}</b></div>`;
    return `<div class="dz-q">${esc(q)}</div>
      <p class="label" style="margin:0;text-align:center">Vos réponses</p>
      <div class="dz-rev dz-ans pop">${ans(0,a0)}${ans(1,a1)}</div>
      <p class="dz-same ${same?"y":"n"}">${same?"💞 Même réponse tous les deux !":"↔️ Réponses différentes"}</p>
      <p class="label" style="margin:0;text-align:center">Vos devinettes</p>
      <div class="dz-rev pop">${box(0,names[0],a0,a1)}${box(1,names[1],a1,a0)}</div>
      <p class="dz-debat">🗣️ Débriefez ! Puis validez chaque devinette : vrai ou faux ?</p>`;
  },
  bindVerdict(set){ app.querySelectorAll("[data-vd]").forEach(b=>b.onclick=()=>{ SFX.tap(); set(+b.dataset.vd, b.dataset.v==="1"); }); },
  pts(a0,a1,vd=[]){ let p0=0,p1=0,same=0; for(let i=0;i<Math.min(a0.length,a1.length);i++){ const v=vd[i]||[]; if(this.ok(a0[i],a1[i],v[0])) p0++; if(this.ok(a1[i],a0[i],v[1])) p1++; if(a0[i][0]===a1[i][0]) same++; } return [p0,p1,same]; },
  finalHTML(names,a0,a1,vd){ const [p0,p1,same]=this.pts(a0,a1,vd), pc=Math.round((p0+p1)*100/(2*this.ROUNDS));
    const verdict=pc>=85?"Âmes sœurs ! Vous vous connaissez par cœur.":pc>=65?"Très belle complicité !":pc>=45?"Pas mal… mais il reste des choses à découvrir.":"Vous avez encore plein de choses à apprendre l'un sur l'autre !";
    return `<div class="secret shown pop" style="min-height:0"><p class="mute" style="margin:0">Complicité</p><div class="big code">${pc}%</div><p style="margin:0">${verdict}</p></div>
      <section class="panel"><p style="margin:0">🔮 ${esc(names[0])} a deviné <b>${p0}/${this.ROUNDS}</b><br>🔮 ${esc(names[1])} a deviné <b>${p1}/${this.ROUNDS}</b><br>💞 Même réponse sur <b>${same}</b> question${same>1?"s":""}</p></section>`; },
  localDraw(){
    const back=()=>this.setup(), n=this.names;
    if(this.k>=this.ROUNDS){ SFX.win(); render(`${hdr("Tu me connais ?")}${this.finalHTML(n,this.ans[0],this.ans[1],this.vd)}<button class="btn" id="again">Rejouer</button><button class="btn alt" id="m">Menu</button>`); onBack(back);
      $("#again").onclick=()=>{ this.qs=this.pickQs(); this.k=0; this.ans=[[],[]]; this.vd=[]; this.step=0; this.localDraw(); }; $("#m").onclick=home; return; }
    const p=this.step;
    /* Une question sur deux, c'est l'autre joueur qui commence. */
    const first=this.k%2, whoAt=q=>q<2?first:1-first;
    if(p===0||p===2){ const who=whoAt(p); render(`${hdr("Tu me connais ?")}<div class="secret pop"><p class="mute" style="margin:0">Question ${this.k+1}/${this.ROUNDS}</p><div class="big">Passe le téléphone à ${esc(n[who])}</div><p class="mute" style="margin:0">${esc(n[1-who])}, ne regarde pas !</p></div><button class="btn" id="go">C'est ${esc(n[who])}, on y va</button>`); onBack(back);
      $("#go").onclick=()=>{ this.step++; this.localDraw(); }; return; }
    if(p===1||p===3){ const who=whoAt(p); this.ask(this.qs[this.k],this.k,n[1-who],back,a=>{ this.ans[who][this.k]=a; this.step++; this.localDraw(); }, p===1); return; }
    if(p===4){ SFX.reveal(); this.step=5; }
    const k=this.k, vd=this.vd[k]||(this.vd[k]=[null,null]);
    const [p0,p1]=this.pts(this.ans[0],this.ans[1],this.vd);
    render(`${hdr("Tu me connais ?")}${this.revealHTML(this.qs[k],n,this.ans[0][k],this.ans[1][k],vd)}<p class="note">${esc(n[0])} ${p0} · ${p1} ${esc(n[1])}</p><button class="btn" id="nx">${this.k+1<this.ROUNDS?"Question suivante":"Voir le résultat"}</button>`); onBack(back);
    this.bindVerdict((i,v)=>{ vd[i]=v; this.localDraw(); });
    $("#nx").onclick=()=>{ this.k++; this.step=0; this.localDraw(); };
  },
  online(c){
    const { me, opp }=c;
    const r=Duel.rematch(c, null);
    if(r){ render(`${hdr("Tu me connais ?")}${r.html}`); onBack(c.quit); r.bind(); return; }
    if(this.vg!==me.g){ this.vg=me.g; this.view=0; }
    const qs=c.host?me.q:opp.q, names=[me.n,opp.n];
    if(!qs){ render(`${hdr("Tu me connais ?")}<div class="secret pop"><div class="big">Un instant…</div></div>`); onBack(c.quit); return; }
    if(this.seenG!==me.g+":"+qs.join()){ this.seenG=me.g+":"+qs.join(); this.markSeen(qs); }
    const v=this.view;
    if(v>=this.ROUNDS){ if(!this.fin){ this.fin=1; SFX.win(); }
      render(`${hdr("Tu me connais ?")}${this.finalHTML(names,me.a,opp.a,this.onlineVd(me,opp))}<button class="btn sun" id="rv">Rejouer</button><button class="btn alt" id="q">Quitter</button>`); onBack(c.quit);
      $("#rv").onclick=()=>{ this.fin=0; c.set({ g:me.g+1, a:[], j:[], q:c.host?this.pickQs():null }); }; $("#q").onclick=c.quit; return; }
    if(me.a.length<=v){ if(this.asking===me.g+":"+v) return; this.asking=me.g+":"+v;
      this.ask(qs[v],v,opp.n,c.quit,a=>{ this.asking=""; c.set({ a:[...me.a,a] }); }); return; }
    this.asking="";
    if(opp.a.length<=v){ render(`${hdr("Tu me connais ?")}<p class="note">Question ${v+1}/${this.ROUNDS}</p><div class="dz-q">${esc(CONNAIS_ALL[qs[v]][0])}</div><div class="secret pop" style="min-height:0"><p class="mute" style="margin:0">En attente de la réponse de ${esc(opp.n)}…</p></div>`); onBack(c.quit); return; }
    if(this.revealed!==me.g+":"+v){ this.revealed=me.g+":"+v; SFX.reveal(); }
    /* En ligne, c'est la personne devinée qui valide : tu valides la devinette de l'autre sur toi, l'autre valide la tienne. */
    const vds=this.onlineVd(me,opp), [p0,p1]=this.pts(me.a.slice(0,v+1),opp.a.slice(0,v+1),vds);
    render(`${hdr("Tu me connais ?")}<p class="note">Question ${v+1}/${this.ROUNDS}</p>${this.revealHTML(qs[v],names,me.a[v],opp.a[v],vds[v],[false,true],[opp.n,""])}
      <p class="note">C'est toi qui valides si ${esc(opp.n)} t'a bien deviné, et ${esc(opp.n)} valide ta devinette.</p><p class="note">Toi ${p0} · ${p1} ${esc(opp.n)}</p><button class="btn" id="nx">${v+1<this.ROUNDS?"Question suivante":"Voir le résultat"}</button>`); onBack(c.quit);
    this.bindVerdict((i,val)=>{ const j=[...(me.j||[])]; while(j.length<v) j.push(null); j[v]=val; c.set({ j }); });
    $("#nx").onclick=()=>{ this.view++; Duel.update(true); };
  },
  onlineVd(me,opp){ const n=Math.max(me.a.length,opp.a.length), out=[]; for(let i=0;i<n;i++) out.push([(opp.j||[])[i], (me.j||[])[i]]); return out; }
};

/* ---------- Yams ---------- */
const DIE_PIPS = { 1:[4], 2:[0,8], 3:[0,4,8], 4:[0,2,6,8], 5:[0,2,4,6,8], 6:[0,2,3,5,6,8] };
const dieSVG = (v, held) => `<svg viewBox="0 0 60 60" aria-hidden="true"><rect x="3" y="3" width="54" height="54" rx="12" fill="${held?"#ffc53d":"#f6f3ff"}" stroke="${held?"#c8901a":"#a7a6d6"}" stroke-width="2"/>${v?DIE_PIPS[v].map(p=>`<circle cx="${15+(p%3)*15}" cy="${15+(p/3|0)*15}" r="5" fill="#1a1640"/>`).join(""):`<text x="30" y="40" text-anchor="middle" font-family="Fredoka" font-size="26" fill="#a7a6d6">?</text>`}</svg>`;
const Yams = {
  ROWS:[["1","Total des 1",d=>d.filter(x=>x===1).length],["2","Total des 2",d=>2*d.filter(x=>x===2).length],["3","Total des 3",d=>3*d.filter(x=>x===3).length],
    ["4","Total des 4",d=>4*d.filter(x=>x===4).length],["5","Total des 5",d=>5*d.filter(x=>x===5).length],["6","Total des 6",d=>6*d.filter(x=>x===6).length],
    ["br","Brelan",d=>Yams.counts(d).some(n=>n>=3)?Yams.sum(d):0,"3 dés pareils : total des 5 dés"],
    ["ca","Carré",d=>Yams.counts(d).some(n=>n>=4)?Yams.sum(d):0,"4 dés pareils : total des 5 dés"],
    ["fu","Full",d=>{ const c=Yams.counts(d).filter(Boolean).sort(); return c.join()==="2,3"?25:0; },"3 pareils + 2 pareils : 25"],
    ["ps","Petite suite",d=>["1234","2345","3456"].some(s=>[...s].every(x=>d.includes(+x)))?30:0,"4 dés qui se suivent : 30"],
    ["gs","Grande suite",d=>["12345","23456"].some(s=>[...s].every(x=>d.includes(+x)))?40:0,"5 dés qui se suivent : 40"],
    ["ya","Yams",d=>Yams.counts(d).some(n=>n===5)?50:0,"5 dés pareils : 50"],
    ["ch","Chance",d=>Yams.sum(d),"Total des 5 dés"]],
  counts:d=>[1,2,3,4,5,6].map(v=>d.filter(x=>x===v).length),
  sum:d=>d.reduce((a,b)=>a+b,0),
  upper(sc){ return ["1","2","3","4","5","6"].reduce((a,k)=>a+(sc[k]||0),0); },
  total(sc){ const up=this.upper(sc); return Object.values(sc).reduce((a,b)=>a+b,0)+(up>=63?35:0); },
  setup(){
    const names=S.players.length?S.players.slice(0,6):["Joueur 1","Joueur 2"];
    render(`${hdr("Yams")}
      ${dzPanel(`À ton tour, lance les 5 dés jusqu'à <b>3 fois</b>. Touche un dé pour le garder entre deux lancers. Puis choisis une case de ta feuille de score. Chaque case ne sert qu'une fois : au bout de 13 tours, le plus gros total gagne. Bonus de <b>35 points</b> si tu fais 63 ou plus sur les cases 1 à 6.`)}
      <section class="panel"><p class="label">Joueurs</p><div class="players">${names.map(n=>`<span class="pl" style="padding-right:14px">${esc(n)}</span>`).join("")}</div>${S.players.length>6?`<p class="mute small" style="margin:8px 0 0">6 joueurs maximum : les 6 premiers jouent.</p>`:""}${!S.players.length?`<p class="mute small" style="margin:8px 0 0">Ajoutez vos prénoms avec le bouton 👥 en haut pour les voir ici.</p>`:""}</section>
      <button class="btn" id="go">Commencer</button>`);
    onBack(home);
    $("#go").onclick=()=>{ this.ps=names.map(n=>({ n, sc:{} })); this.cur=0; this.newTurn(); };
  },
  newTurn(){ this.dice=[0,0,0,0,0]; this.held=[false,false,false,false,false]; this.rolls=0; this.anim=[]; this.draw(); },
  roll(){ if(this.rolls>=3) return; this.anim=[]; this.dice=this.dice.map((v,i)=>{ if(this.held[i]&&v) return v; this.anim.push(i); return 1+rnd(6); }); this.rolls++; SFX.flip(); this.draw(); },
  draw(){
    const p=this.ps[this.cur], d=this.dice, can=this.rolls>0, up=this.upper(p.sc);
    const row=([k,label,f,hint])=>{ const has=k in p.sc, v=can&&!has?f(d):null;
      return `<tr><td>${label}${hint?`<small>${hint}</small>`:""}</td><td>${has?`<b>${p.sc[k]}</b>`:can?`<button data-k="${k}" class="${v?"":"zero"}">${v?"+"+v:"0"}</button>`:"–"}</td></tr>`; };
    render(`${hdr("Yams")}
      <div class="teambar" style="background:var(--gold);flex:none">${esc(p.n)} · tour ${Object.keys(p.sc).length+1}/13</div>
      <div class="dz-dice">${d.map((v,i)=>`<button data-d="${i}" class="${this.held[i]&&v?"held":""} ${this.anim.includes(i)?"roll":""}" ${can&&this.rolls<3?"":"disabled"} aria-label="Dé ${i+1} : ${v||"pas lancé"}${this.held[i]?" (gardé)":""}">${dieSVG(v,this.held[i]&&v)}</button>`).join("")}</div>
      <button class="btn ${this.rolls?"alt":""}" id="roll" ${this.rolls>=3?"disabled":""} style="margin-top:10px">${this.rolls===0?"🎲 Lancer les dés":this.rolls<3?`🎲 Relancer (${3-this.rolls} restant${3-this.rolls>1?"s":""})`:"Choisis une case ci-dessous"}</button>
      <section class="panel" style="padding:8px 12px"><table class="dz-sheet">
        ${this.ROWS.slice(0,6).map(row).join("")}
        <tr class="sub"><td>Sous-total (bonus +35 à partir de 63)</td><td>${up}${up>=63?" +35":""}</td></tr>
        ${this.ROWS.slice(6).map(row).join("")}
        <tr class="tot"><td>Total</td><td>${this.total(p.sc)}</td></tr>
      </table></section>
      ${this.ps.length>1?`<p class="note">${this.ps.map(q=>`${esc(q.n)} ${this.total(q.sc)}`).join(" · ")}</p>`:""}`);
    onBack(()=>this.setup());
    $("#roll").onclick=()=>this.roll();
    app.querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>{ const i=+b.dataset.d; this.held[i]=!this.held[i]; this.anim=[]; SFX.tap(); this.draw(); });
    app.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{ const r=this.ROWS.find(x=>x[0]===b.dataset.k); p.sc[r[0]]=r[2](d); r[2](d)?SFX.good():SFX.tap();
      this.cur=(this.cur+1)%this.ps.length;
      if(this.ps.every(q=>Object.keys(q.sc).length===13)) return this.end();
      if(this.ps.length>1) this.pass(); else this.newTurn(); });
  },
  pass(){ render(`${hdr("Yams")}<div class="secret pop"><div class="big">Au tour de ${esc(this.ps[this.cur].n)}</div><p class="mute" style="margin:0">${this.ps.map(q=>`${esc(q.n)} : ${this.total(q.sc)}`).join(" · ")}</p></div><button class="btn" id="go">C'est parti</button>`); onBack(()=>this.setup()); $("#go").onclick=()=>this.newTurn(); },
  end(){ SFX.win(); const rk=[...this.ps].sort((a,b)=>this.total(b.sc)-this.total(a.sc));
    render(`${hdr("Yams")}<div class="secret shown pop" style="min-height:0"><p class="mute" style="margin:0">${rk.length>1?"Victoire de":"Ton score"}</p><div class="big">${rk.length>1?esc(rk[0].n):this.total(rk[0].sc)+" points"}</div></div>
      <ol class="list">${rk.map(q=>`<li>${esc(q.n)} · <b>${this.total(q.sc)}</b> points</li>`).join("")}</ol>
      <button class="btn" id="again">Rejouer</button><button class="btn alt" id="m">Menu</button>`);
    onBack(home); $("#again").onclick=()=>{ this.ps.forEach(q=>q.sc={}); this.cur=0; this.newTurn(); }; $("#m").onclick=home; }
};
/* Le poker et le petit bac se jouent déjà chacun sur son téléphone */
GAMES.forEach(g=>{ if(g.id==="pokerOnline"||g.id==="petitBac") g.net=true; });
