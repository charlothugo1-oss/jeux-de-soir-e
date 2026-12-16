/* Casino : Poker, Blackjack, Roulette, Machine à sous, Baccarat, Sic Bo.
   Jetons fictifs (gardés sur le téléphone) ou gorgées. Jamais d'argent réel. */
GAMES.push(
 { id:"blackjack", cat:"casino", name:"Blackjack", color:"#d8434b", min:1, max:20, desc:"Approche-toi de 21 sans dépasser et bats le croupier. Tout le monde contre le téléphone !", start:()=>Blackjack.setup() },
 { id:"roulette", cat:"casino", name:"Roulette", color:"#b8892c", min:1, max:20, desc:"Rouge ou noir, pair ou impair, ou ton numéro porte-bonheur. Faites vos jeux, rien ne va plus !", start:()=>Roulette.setup() },
 { id:"slots", cat:"casino", name:"Machine à sous", color:"#8a4dff", min:1, max:20, desc:"Tire le levier et aligne trois symboles. Trois 7, c'est le jackpot !", start:()=>Slots.setup() },
 { id:"baccarat", cat:"casino", name:"Baccarat", color:"#2c7fb8", min:1, max:20, desc:"Joueur, Banque ou Égalité : parie sur la main qui s'approche le plus de 9.", start:()=>Baccarat.setup() },
 { id:"sicbo", cat:"casino", name:"Sic Bo (les 3 dés)", color:"#ff8a3d", min:1, max:20, desc:"On lance 3 dés : petit, grand, triple ou ton chiffre préféré ?", start:()=>SicBo.setup() }
);
Object.assign(TITLES, { poker:["Texas Hold'em","Poker"], blackjack:["Le","Blackjack"], roulette:["La","Roulette"], slots:["Machine","à sous"], baccarat:["Le","Baccarat"], sicbo:["Sic Bo","3 dés"] });
Object.assign(ICONS, { poker:"♠️", blackjack:"🃏", roulette:"🎡", slots:"🎰", baccarat:"💎", sicbo:"🎲" });
Object.assign(NEON, { poker:"#4dff9a", blackjack:"#ff3d7f", roulette:"#ffc53d", slots:"#b57bff", baccarat:"#3dd6ff", sicbo:"#ff8a3d" });

document.head.insertAdjacentHTML("beforeend", `<style>
.felt{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;border-radius:26px;padding:18px 12px;min-height:44vh;background:radial-gradient(90% 70% at 50% 30%,#13604a,#0a2c24 75%);border:1.5px solid rgba(77,255,154,.35);box-shadow:inset 0 0 40px rgba(0,0,0,.45),0 0 24px rgba(77,255,154,.12);text-align:center}
.felt .lbl{font-weight:800;color:#ffe9a8;font-size:13px;letter-spacing:.6px;text-transform:uppercase;margin:0}
.felt .big{font-size:clamp(30px,9vw,44px)}
.cards{display:flex;gap:6px;justify-content:center;flex-wrap:wrap}
.pcard.xs{width:56px;border-radius:9px;box-shadow:0 6px 14px rgba(0,0,0,.4)}.pcard.xs .ix{font-size:15px}.pcard.xs .ix.a{top:5px;left:6px}.pcard.xs .ix.b{bottom:5px;right:6px}.pcard.xs .ix span{font-size:12px}.pcard.xs .mid{font-size:26px}
.pcard.xs.back{border-width:4px}.pcard.xs.back .mid{font-size:16px}
.pcard.xs.empty{background:rgba(0,0,0,.25);box-shadow:none;border:1.5px dashed rgba(255,255,255,.2)}
.tot{display:inline-block;min-width:40px;padding:2px 10px;border-radius:999px;background:rgba(0,0,0,.35);font-weight:800;color:#fff}
.amts{display:flex;flex-wrap:wrap;gap:8px}
.kinds{display:grid;grid-template-columns:repeat(auto-fill,minmax(100px,1fr));gap:8px}
.kinds .chip{min-height:54px;line-height:1.15;padding:4px 8px}
.kinds .chip small{display:block;font-size:12px;opacity:.75;font-weight:700}
.numgrid{display:grid;grid-template-columns:repeat(6,1fr);gap:5px;margin-top:12px}
.numgrid button{min-height:40px;border-radius:10px;border:2px solid transparent;color:#fff;font-weight:800;font-size:15px;cursor:pointer}
.numgrid button.on{border-color:var(--gold);box-shadow:0 0 12px var(--gold)}
.numgrid .z{grid-column:1/-1}
.wheel{position:relative;width:min(76vw,320px);aspect-ratio:1;margin:6px auto}
.wheel svg{width:100%;height:100%;display:block;filter:drop-shadow(0 0 18px rgba(255,197,61,.25))}
.wheel .ptr{position:absolute;left:50%;top:-6px;transform:translateX(-50%);border-left:12px solid transparent;border-right:12px solid transparent;border-top:22px solid var(--gold);z-index:1;filter:drop-shadow(0 2px 3px rgba(0,0,0,.6))}
.rnum{display:inline-grid;place-items:center;min-width:72px;height:72px;padding:0 10px;border-radius:999px;font:700 36px Fredoka,sans-serif;color:#fff;border:3px solid var(--gold);box-shadow:0 0 20px rgba(255,197,61,.4)}
.reels{display:flex;gap:10px;justify-content:center;padding:16px;border-radius:22px;background:linear-gradient(#1a1640,#0c0d2a);border:2px solid var(--gold);box-shadow:0 0 26px rgba(255,197,61,.3),inset 0 0 20px rgba(0,0,0,.6)}
.reels span{width:clamp(68px,22vw,96px);aspect-ratio:3/4;display:grid;place-items:center;font-size:clamp(40px,13vw,58px);background:var(--ivory);border-radius:14px;box-shadow:inset 0 -10px 18px rgba(0,0,0,.18)}
.reels.spin span{filter:blur(1.2px)}
.dice{display:flex;gap:12px;justify-content:center;font-size:clamp(66px,20vw,92px);line-height:1;color:var(--ivory)}
.dice.spin span{animation:shake .12s infinite alternate}@keyframes shake{to{transform:rotate(14deg) translateY(-6px)}}
.seats{display:grid;gap:6px;margin:0;padding:0;list-style:none}
.seats li{display:flex;align-items:center;gap:8px;padding:8px 12px;border-radius:12px;background:rgba(255,255,255,.04);border:1px solid var(--line);font-weight:600;font-size:15px}
.seats li.cur{border-color:var(--gold);box-shadow:0 0 0 1px var(--gold)}
.seats li.out{opacity:.45}
.seats li .r{margin-left:auto;text-align:right;font-size:14px}
.dbtn{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;background:var(--ivory);color:var(--dark);font-size:12px;font-weight:800;flex:none}
.win{color:#4dff9a;font-weight:800}.lose{color:#ff6b8f;font-weight:800}
</style>`);

/* ---------- Outils communs du casino ---------- */
const CRANK = { A:14, V:11, D:12, R:13 };
const crank = v => CRANK[v] || +v;
const cshoe = n => { let d=[]; for(let k=0;k<n;k++) d=d.concat(SUITS.flatMap(s=>VALUES.map(v=>({v,s:s[0],color:s[1]})))); return shuffle(d); };
const cface = (c, cls="xs") => Palmier.face(c, cls);
const cback = (cls="xs") => `<div class="pcard back ${cls}"><div class="mid">★</div></div>`;
const Casino = {
  START: 1000,
  cfg: Object.assign({ mode:"jetons" }, store.get("casino-cfg",{})),
  bank: store.get("casino-bank",{}),
  rec: store.get("casino-rec",{}),
  last: {},
  sips(){ return this.cfg.mode==="gorgees"; },
  get(p){ if(typeof this.bank[p]!=="number") this.bank[p]=this.START; return this.bank[p]; },
  set(p,v){ this.bank[p]=Math.max(0,Math.round(v)); store.set("casino-bank",this.bank);
    if(this.bank[p]>(this.rec[p]||0)){ this.rec[p]=this.bank[p]; store.set("casino-rec",this.rec); } },
  add(p,v){ this.set(p, this.get(p)+v); },
  unit(n){ return this.sips() ? `${n} gorgée${n>1?"s":""}` : `${n} jeton${n>1?"s":""}`; },
  amounts(){ return this.sips() ? [1,2,3,5] : [10,25,50,100,250]; },
  /* Applique le résultat net d'une mise et renvoie la phrase à afficher. */
  settle(p, bet, net){
    if(this.sips()){
      if(net<0) return `<span class="lose">boit ${this.unit(bet)}</span>`;
      if(net>0) return `<span class="win">distribue ${this.unit(Math.min(10,net))}</span>`;
      return `<span>récupère sa mise</span>`;
    }
    this.add(p, net);
    if(net<0) return `<span class="lose">perd ${this.unit(-net)}</span>`;
    if(net>0) return `<span class="win">gagne ${this.unit(net)}</span>`;
    return `<span>récupère sa mise</span>`;
  },
  note(){ return `<p class="note">${this.sips()?"Mode gorgées : tu bois ta mise si tu perds, tu la distribues si tu gagnes (10 gorgées max). ":""}Jetons fictifs, juste pour jouer : aucun argent réel.</p>${this.sips()&&typeof MODERATION!=="undefined"?MODERATION:""}`; },
  modeHtml(){ return `<section class="panel"><div class="phead"><p class="label" style="margin:0">On joue avec</p><div class="seg" role="group" aria-label="Mises"><button data-mode="jetons" aria-pressed="${!this.sips()}">🪙 Jetons</button><button data-mode="gorgees" aria-pressed="${this.sips()}">🍻 Gorgées</button></div></div></section>`; },
  bankHtml(force){ if(this.sips()&&!force) return "";
    const list=[...S.players].sort((a,b)=>this.get(b)-this.get(a));
    return `<section class="panel"><div class="phead"><p class="label" style="margin:0">Jetons des joueurs</p><button class="link" id="rz">Tout remettre à ${this.START}</button></div>
      <ul class="seats" style="margin-top:8px">${list.map((p,i)=>`<li><span>${i===0&&this.get(p)>0?"👑 ":""}${esc(p)}</span><span class="r">🪙 ${this.get(p)}${(this.rec[p]||0)>this.START?` <small class="mute">· record ${this.rec[p]}</small>`:""}</span></li>`).join("")}</ul>
      ${this.recHtml()}</section>`; },
  /* Classement casino : le plus gros tas de jetons jamais atteint, toutes parties confondues */
  recHtml(){ const e=Object.entries(this.rec).filter(([,v])=>v>this.START).sort((a,b)=>b[1]-a[1]).slice(0,5); if(!e.length) return "";
    return `<details style="margin-top:10px"><summary>🏆 Classement des records</summary><ol class="list" style="margin-top:8px">${e.map(([n,v],k)=>`<li><span>${["🥇","🥈","🥉"][k]||""} ${esc(n)}</span><span>🪙 ${v}</span></li>`).join("")}</ol>
      <button class="link" id="rzrec">Effacer les records</button></details>`; },
  /* Écran d'accueil d'un jeu : règles, mode, jetons, bouton. */
  intro(title, rules, go, label="Commencer", opt={}){
    render(`${hdr(title)}<section class="panel">${rules}</section>${opt.noMode?"":this.modeHtml()}${opt.extra||""}${this.bankHtml(opt.noMode)}${this.note()}<button class="btn" id="go">${label}</button>`);
    onBack(home);
    app.querySelectorAll("[data-mode]").forEach(b=>b.onclick=()=>{ this.cfg.mode=b.dataset.mode; store.set("casino-cfg",this.cfg); SFX.tap(); this.intro(title,rules,go,label,opt); if(opt.after) opt.after(); });
    const rz=$("#rz"); if(rz) rz.onclick=()=>{ if(rz.dataset.sure){ S.players.forEach(p=>this.set(p,this.START)); SFX.good(); this.intro(title,rules,go,label,opt); if(opt.after) opt.after(); } else { rz.dataset.sure=1; rz.textContent="Appuie encore pour confirmer"; } };
    $("#go").onclick=go;
    const rr=$("#rzrec"); if(rr) rr.onclick=()=>{ if(rr.dataset.sure){ this.rec={}; store.set("casino-rec",{}); this.intro(title,rules,go,label,opt); } else { rr.dataset.sure=1; rr.textContent="Appuie encore pour confirmer"; } };
  },
  /* Tour de mises : chaque joueur choisit son pari (kinds) et sa mise, ou passe. */
  betRound(o){
    const ps=S.players, bets=[]; let i=0;
    const step=()=>{
      if(i>=ps.length){
        if(!bets.length){ render(`${hdr(o.title)}<div class="secret pop"><div class="big">Personne n'a misé</div><p class="mute" style="margin:0">Au moins une personne doit miser pour lancer la partie.</p></div><div class="row"><button class="btn alt" id="menu">Menu</button><button class="btn" id="again">Recommencer les mises</button></div>`);
          onBack(o.back); $("#menu").onclick=home; $("#again").onclick=()=>this.betRound(o); return; }
        return o.done(bets);
      }
      const p=ps[i], sips=this.sips(), L=this.last[p]||{}, A=this.amounts();
      let amt=L.amt&&(sips?A.includes(L.amt):true)?L.amt:A[0], kind=o.kinds?(L[o.key]||o.kinds[0].id):null;
      const draw=()=>{ const bal=this.get(p), broke=!sips&&bal<A[0];
        if(!sips) amt=Math.min(amt, bal);
        const isNum=/^n\d+$/.test(kind||"");
        render(`${hdr(`${o.title} · Mises ${i+1}/${ps.length}`)}
          <section class="panel pop" style="text-align:center"><p class="mute" style="margin:0">Faites vos jeux</p><div class="big who" style="font-size:clamp(30px,9vw,42px)">${esc(p)}</div>${sips?"":`<p style="margin:4px 0 0;font-weight:700">🪙 ${bal} jetons</p>`}</section>
          ${broke?`<section class="panel"><p style="margin:0 0 10px">Plus de jetons ! Une petite recave ?</p><button class="btn sun" id="recave">Reprendre ${this.START} jetons</button></section>`:`
          ${o.kinds?`<section class="panel"><p class="label">Ton pari</p><div class="kinds">${o.kinds.map(k=>`<button class="chip ${kind===k.id||(k.id==="num"&&isNum)?"on":""}" data-k="${k.id}">${k.label}<small>${k.sub}</small></button>`).join("")}</div>
            ${o.numbers&&(kind==="num"||isNum)?`<div class="numgrid">${[0,...Array.from({length:36},(_,j)=>j+1)].map(n=>`<button class="${n===0?"z":""} ${kind==="n"+n?"on":""}" data-n="${n}" style="background:${Roulette.col(n)}">${n}</button>`).join("")}</div>`:""}</section>`:""}
          <section class="panel"><p class="label">Mise : ${this.unit(amt)}</p><div class="amts">${A.map(a=>`<button class="chip ${a===amt?"on":""}" data-a="${a}" ${!sips&&a>bal?"disabled":""}>${sips?a+" 🍻":a+" 🪙"}</button>`).join("")}${sips?"":`<button class="chip ${amt===bal?"on":""}" data-a="${bal}">Tapis (${bal})</button>`}</div></section>`}
          <div class="row"><button class="btn alt" id="skip">Ne joue pas</button><button class="btn" id="ok" ${broke||kind==="num"?"disabled":""}>${kind==="num"?"Choisis un numéro":`Miser ${this.unit(amt)}`}</button></div>
          ${i>0?`<button class="link" id="end" style="display:block;margin:0 auto">Lancer sans les joueurs suivants</button>`:""}`);
        onBack(()=>{ if(i>0){ i--; bets.length=Math.min(bets.length, bets.filter(b=>ps.indexOf(b.p)<i).length); step(); } else o.back(); });
        const rc=$("#recave"); if(rc) rc.onclick=()=>{ this.set(p,this.START); SFX.good(); draw(); };
        app.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{ kind=b.dataset.k; SFX.tap(); draw(); });
        app.querySelectorAll("[data-n]").forEach(b=>b.onclick=()=>{ kind="n"+b.dataset.n; SFX.tap(); draw(); });
        app.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>{ amt=+b.dataset.a; SFX.tap(); draw(); });
        $("#skip").onclick=()=>{ i++; step(); };
        $("#ok").onclick=()=>{ if(!amt) return; this.last[p]=Object.assign(this.last[p]||{}, {amt}, o.key?{[o.key]:kind}:{}); bets.push({p, amt, kind}); beep(990,.06,"triangle",.1); i++; step(); };
        const en=$("#end"); if(en) en.onclick=()=>{ i=ps.length; step(); };
      };
      draw();
    };
    step();
  },
  results(title, rows, again, back, top=""){
    render(`${hdr(title)}${top}<ul class="list">${rows.map(r=>`<li><span>${r[0]}</span><span style="text-align:right">${r[1]}</span></li>`).join("")}</ul>${this.note()}
      <div class="row"><button class="btn alt" id="menu">Menu</button><button class="btn" id="again">Nouvelle partie</button></div>`);
    onBack(back); $("#menu").onclick=home; $("#again").onclick=again;
  }
};

/* ---------- Blackjack ---------- */
const Blackjack = {
  value(cards){ let t=0, a=0; cards.forEach(c=>{ if(c.v==="A"){ a++; t+=11; } else t+=["V","D","R"].includes(c.v)?10:+c.v; }); while(t>21&&a){ t-=10; a--; } return t; },
  isBJ(cards){ return cards.length===2&&this.value(cards)===21; },
  draw(){ if(!this.shoe||this.shoe.length<60) this.shoe=cshoe(6); return this.shoe.pop(); },
  setup(){ Casino.intro("Blackjack", `<p style="margin:0">Tout le monde joue contre le croupier (le téléphone). Le but : s'approcher de <b>21</b> sans dépasser. Les figures valent 10, l'As vaut 1 ou 11.</p>
      <ul class="rules" style="margin-top:8px"><li><b>Carte</b><span>tu prends une carte de plus</span></li><li><b>Rester</b><span>tu gardes ta main</span></li><li><b>Doubler</b><span>tu doubles ta mise et tu prends une seule carte</span></li></ul>
      <p style="margin:8px 0 0">Le croupier tire jusqu'à 17. Gagné : mise × 2. <b>Blackjack</b> (As + 10 d'entrée) : mise × 2,5.</p>`, ()=>this.bet(), "Faire vos jeux"); },
  bet(){ Casino.betRound({ title:"Blackjack", back:()=>this.setup(), done:b=>this.deal(b) }); },
  deal(bets){
    this.hands=bets.map(b=>({p:b.p, bet:b.amt, cards:[this.draw(),this.draw()], done:false, dbl:false}));
    this.dealer=[this.draw(),this.draw()]; this.k=0; SFX.flip();
    if(this.isBJ(this.dealer)) return this.finish(true);
    this.turn();
  },
  table(showHole){ const d=this.dealer;
    return `<p class="lbl">Croupier ${showHole?`<span class="tot">${this.value(d)}</span>`:""}</p><div class="cards">${d.map((c,i)=>i===1&&!showHole?cback():cface(c)).join("")}</div>`; },
  others(){ return this.hands.length>1?`<ul class="seats">${this.hands.map((h,i)=>`<li class="${i===this.k?"cur":""}"><span>${esc(h.p)}</span><span class="r">${h.cards.map(c=>c.v+c.s).join(" ")} · <b>${this.value(h.cards)}</b>${h.dbl?" · doublé":""}</span></li>`).join("")}</ul>`:""; },
  turn(msg){
    const h=this.hands[this.k]; if(!h) return this.dealerPlay();
    const v=this.value(h.cards), bj=this.isBJ(h.cards);
    if(bj||v>=21){ h.done=true; }
    const canDbl=h.cards.length===2&&!h.done&&(Casino.sips()||Casino.get(h.p)>=h.bet*2);
    render(`${hdr(`Blackjack · ${esc(h.p)}`)}
      <div class="felt pop">${this.table(false)}
        <p class="lbl" style="margin-top:6px">${esc(h.p)} · mise ${Casino.unit(h.bet*(h.dbl?2:1))}</p><div class="cards">${h.cards.map((c,i)=>cface(c, i===h.cards.length-1?"xs flip":"xs")).join("")}</div>
        <div class="big">${bj?"Blackjack !":v>21?`${v} · Sauté !`:v}</div>${msg||""}</div>
      ${this.others()}
      ${h.done?`<button class="btn" id="nx">${this.k<this.hands.length-1?`Au tour de ${esc(this.hands[this.k+1].p)}`:"Le croupier joue"}</button>`
        :`<div class="picks3"><button class="btn" id="hit">Carte</button><button class="btn alt" id="st">Rester</button><button class="btn sun" id="dbl" ${canDbl?"":"disabled"}>Doubler</button></div>`}`);
    onBack(()=>this.setup());
    if(h.done){ if(bj) SFX.win(); else if(v>21) SFX.bad(); $("#nx").onclick=()=>{ this.k++; this.turn(); }; return; }
    $("#hit").onclick=()=>{ h.cards.push(this.draw()); SFX.flip(); this.turn(); };
    $("#st").onclick=()=>{ h.done=true; this.k++; this.turn(); };
    $("#dbl").onclick=()=>{ if(!canDbl) return; h.dbl=true; h.cards.push(this.draw()); h.done=true; SFX.flip(); this.turn(); };
  },
  dealerPlay(){
    const allBust=this.hands.every(h=>this.value(h.cards)>21);
    const step=()=>{ const v=this.value(this.dealer), more=!allBust&&v<17;
      render(`${hdr("Le croupier joue")}<div class="felt pop">${this.table(true)}<div class="big">${v>21?`${v} · Sauté !`:v}</div></div>${this.others()}`);
      onBack(()=>this.setup());
      if(more){ TIMERS.push(setTimeout(()=>{ this.dealer.push(this.draw()); SFX.flip(); step(); }, 850)); }
      else TIMERS.push(setTimeout(()=>this.finish(false), 1000)); };
    step();
  },
  finish(dealerBJ){
    const d=this.value(this.dealer);
    const rows=this.hands.map(h=>{ const v=this.value(h.cards), bet=h.bet*(h.dbl?2:1), bj=this.isBJ(h.cards)&&!h.dbl;
      let net, why;
      if(dealerBJ){ net=bj?0:-bet; why=bj?"Blackjack contre blackjack":"Blackjack du croupier"; }
      else if(v>21){ net=-bet; why=`${v}, sauté`; }
      else if(bj){ net=Casino.sips()?Math.ceil(bet*1.5):Math.floor(bet*1.5); why="Blackjack !"; }
      else if(d>21){ net=bet; why=`${v}, croupier sauté`; }
      else if(v>d){ net=bet; why=`${v} contre ${d}`; }
      else if(v<d){ net=-bet; why=`${v} contre ${d}`; }
      else { net=0; why=`égalité à ${v}`; }
      return [`${esc(h.p)} <small class="mute">${why}</small>`, Casino.settle(h.p, bet, net), net]; });
    rows.some(r=>r[2]>0)?SFX.win():SFX.bad();
    Casino.results("Résultats", rows, ()=>this.bet(), ()=>this.setup(), `<div class="felt pop" style="min-height:0">${this.table(true)}<div class="big">${dealerBJ?"Blackjack du croupier !":d>21?`Croupier sauté (${d})`:`Croupier : ${d}`}</div></div>`);
  }
};

/* ---------- Roulette (européenne, un seul zéro) ---------- */
const Roulette = {
  ORDER:[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26],
  RED:new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]),
  rot:0,
  col(n){ return n===0?"#1f8a5c":this.RED.has(n)?"#e0204f":"#15142e"; },
  KINDS:[{id:"rouge",label:"🔴 Rouge",sub:"gain × 2"},{id:"noir",label:"⚫ Noir",sub:"gain × 2"},{id:"pair",label:"Pair",sub:"gain × 2"},{id:"impair",label:"Impair",sub:"gain × 2"},
    {id:"manque",label:"1 à 18",sub:"gain × 2"},{id:"passe",label:"19 à 36",sub:"gain × 2"},{id:"d1",label:"1 à 12",sub:"gain × 3"},{id:"d2",label:"13 à 24",sub:"gain × 3"},{id:"d3",label:"25 à 36",sub:"gain × 3"},{id:"num",label:"🎯 Numéro",sub:"gain × 36"}],
  label(k){ if(/^n\d+$/.test(k)) return `le ${k.slice(1)}`; return (this.KINDS.find(x=>x.id===k)||{label:k}).label; },
  /* gain net pour une mise de 1 */
  pay(k, n){ if(/^n\d+$/.test(k)) return +k.slice(1)===n?35:-1; if(n===0) return -1;
    const ok={ rouge:this.RED.has(n), noir:!this.RED.has(n), pair:n%2===0, impair:n%2===1, manque:n<=18, passe:n>=19, d1:n<=12, d2:n>12&&n<=24, d3:n>24 }[k];
    return ok?(k[0]==="d"?2:1):-1; },
  svg(){ const a=360/37, R=97, r=64, pt=(ang,rad)=>{ const t=(ang-90)*Math.PI/180; return `${(rad*Math.cos(t)).toFixed(2)} ${(rad*Math.sin(t)).toFixed(2)}`; };
    return `<svg viewBox="-100 -100 200 200" aria-hidden="true" style="transform:rotate(${this.rot}deg)"><circle r="99" fill="#c8901a"/>${this.ORDER.map((n,i)=>`<path d="M${pt((i-.5)*a,R)} A${R} ${R} 0 0 1 ${pt((i+.5)*a,R)} L${pt((i+.5)*a,r)} A${r} ${r} 0 0 0 ${pt((i-.5)*a,r)}Z" fill="${this.col(n)}" stroke="#c8901a" stroke-width=".6"/><text transform="rotate(${(i*a).toFixed(2)}) translate(0 -82)" text-anchor="middle" dominant-baseline="middle" font-family="Fredoka" font-weight="700" font-size="9" fill="#fff">${n}</text>`).join("")}
      <circle r="62" fill="#0c0d2a" stroke="#ffc53d" stroke-width="2"/><circle r="40" fill="#1a1640" stroke="#c8901a" stroke-width="1.5"/><path d="M0 -36V36M-36 0H36" stroke="#ffc53d" stroke-width="4" stroke-linecap="round"/><circle r="9" fill="#ffc53d"/></svg>`; },
  setup(){ Casino.intro("Roulette", `<p style="margin:0">Chacun son tour, choisis ton pari et ta mise, puis le croupier lance la bille.</p>
      <ul class="rules" style="margin-top:8px"><li><b>× 2</b><span>rouge ou noir, pair ou impair, 1 à 18 ou 19 à 36</span></li><li><b>× 3</b><span>une douzaine : 1 à 12, 13 à 24 ou 25 à 36</span></li><li><b>× 36</b><span>un numéro plein (de 0 à 36)</span></li></ul>
      <p class="mute small" style="margin:8px 0 0">Si le 0 sort, seuls ceux qui ont misé sur le 0 gagnent.</p>`, ()=>this.bet(), "Faites vos jeux"); },
  bet(){ Casino.betRound({ title:"Roulette", kinds:this.KINDS, key:"rl", numbers:true, back:()=>this.setup(), done:b=>this.table(b) }); },
  table(bets){
    render(`${hdr("Roulette")}<div class="wheel pop"><div class="ptr"></div>${this.svg()}</div>
      <ul class="seats">${bets.map(b=>`<li><span>${esc(b.p)}</span><span class="r">${this.label(b.kind)} · ${Casino.unit(b.amt)}</span></li>`).join("")}</ul>
      <button class="btn sun" id="spin">Rien ne va plus : lancer la bille</button>`);
    onBack(()=>this.bet());
    $("#spin").onclick=()=>this.spin(bets);
  },
  spin(bets){
    const n=rnd(37), k=this.ORDER.indexOf(n), a=360/37;
    const base=this.rot-(this.rot%360)+360*6, target=base+((360-k*a)%360)+(Math.random()-.5)*a*.6;
    $("#spin").disabled=true; $("#spin").textContent="La bille tourne…";
    const svg=app.querySelector(".wheel svg"), reduce=matchMedia("(prefers-reduced-motion: reduce)").matches, dur=reduce?.3:4.6;
    svg.style.transition=`transform ${dur}s cubic-bezier(.15,.7,.15,1)`; void svg.getBoundingClientRect(); svg.style.transform=`rotate(${target}deg)`; this.rot=target;
    if(!reduce){ let t=0, g=.05; while(t<4.2){ beep(1500,.02,"square",.04,t); t+=g; g*=1.11; } }
    TIMERS.push(setTimeout(()=>this.result(bets,n), dur*1000+250));
  },
  result(bets, n){
    const rows=bets.map(b=>{ const m=this.pay(b.kind,n), net=m*b.amt; return [`${esc(b.p)} <small class="mute">${this.label(b.kind)}</small>`, Casino.settle(b.p,b.amt,net), net]; });
    rows.some(r=>r[2]>0)?SFX.win():SFX.bad();
    const col=n===0?"Zéro":this.RED.has(n)?"Rouge":"Noir";
    Casino.results("Résultat", rows, ()=>this.bet(), ()=>this.setup(),
      `<div class="wheel" style="width:min(56vw,220px)"><div class="ptr"></div>${this.svg()}</div><div class="rule pop" style="margin:0 auto"><div><span class="rnum" style="background:${this.col(n)}">${n}</span></div><h3>${col}${n?` · ${n%2?"Impair":"Pair"} · ${n<=18?"1 à 18":"19 à 36"}`:""}</h3></div>`);
  }
};

/* ---------- Machine à sous ---------- */
const Slots = {
  SYM:[["🍒",4],["🍋",4],["🍊",3],["🍇",3],["🔔",2],["⭐",2],["💎",1],["7️⃣",1]],
  TRIPLE:{ "7️⃣":50, "💎":25, "⭐":15, "🔔":10 },
  k:0, reels:["7️⃣","7️⃣","7️⃣"],
  pick(){ let r=rnd(20); for(const [s,w] of this.SYM){ if(r<w) return s; r-=w; } return "🍒"; },
  setup(){ Casino.intro("Machine à sous", `<p style="margin:0">Chacun son tour : choisis ta mise et tire le levier !</p>
      <ul class="rules" style="margin-top:8px"><li><b>7️⃣7️⃣7️⃣</b><span>JACKPOT : mise × 50</span></li><li><b>💎💎💎</b><span>mise × 25</span></li><li><b>⭐⭐⭐</b><span>mise × 15</span></li><li><b>🔔🔔🔔</b><span>mise × 10</span></li><li><b>Brelan</b><span>trois fruits pareils : mise × 5</span></li><li><b>Paire</b><span>deux symboles pareils : mise × 2</span></li></ul>`, ()=>{ this.k=0; this.turn(); }, "Jouer"); },
  player(){ return S.players[this.k%S.players.length]; },
  turn(msg, last){
    const p=this.player(), sips=Casino.sips(), A=Casino.amounts(), L=Casino.last[p]||{}; let amt=L.amt&&(sips?A.includes(L.amt):true)?L.amt:A[0];
    const bal=Casino.get(p); if(!sips) amt=Math.min(amt,bal); const broke=!sips&&bal<A[0];
    render(`${hdr("Machine à sous")}
      <div class="felt pop" style="background:radial-gradient(90% 70% at 50% 30%,#3a1670,#140c34 75%);border-color:rgba(181,123,255,.45)">
        <p class="lbl">Au tour de</p><div class="big who">${esc(p)}</div>${sips?"":`<p style="margin:0;font-weight:700">🪙 ${bal} jetons</p>`}
        <div class="reels" id="reels">${this.reels.map(s=>`<span>${s}</span>`).join("")}</div>
        <div id="msg" style="min-height:52px">${msg||""}</div></div>
      ${broke?`<button class="btn sun" id="recave">Plus de jetons : reprendre ${Casino.START} jetons</button>`:`<section class="panel"><p class="label">Mise : ${Casino.unit(amt)}</p><div class="amts">${A.map(a=>`<button class="chip ${a===amt?"on":""}" data-a="${a}" ${!sips&&a>bal?"disabled":""}>${sips?a+" 🍻":a+" 🪙"}</button>`).join("")}</div></section>`}
      <div class="row">${S.players.length>1?`<button class="btn alt" id="nx">Joueur suivant</button>`:""}<button class="btn sun" id="pull" ${broke?"disabled":""}>🎰 Tirer le levier</button></div>`);
    onBack(()=>this.setup());
    const rc=$("#recave"); if(rc) rc.onclick=()=>{ Casino.set(p,Casino.START); SFX.good(); this.turn(); };
    app.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>{ Casino.last[p]=Object.assign(L,{amt:+b.dataset.a}); SFX.tap(); this.turn(msg); });
    const nx=$("#nx"); if(nx) nx.onclick=()=>{ this.k++; this.turn(); };
    $("#pull").onclick=()=>{ if(broke||!amt) return; Casino.last[p]=Object.assign(L,{amt}); this.spin(p, amt); };
  },
  spin(p, amt){
    const res=[this.pick(),this.pick(),this.pick()], box=$("#reels"), spans=[...box.children], stopAt=[900,1400,1900];
    app.querySelectorAll("button").forEach(b=>{ if(b.id!=="back"&&!b.dataset.snd) b.disabled=true; });
    box.classList.add("spin"); $("#msg").innerHTML=""; buzz(40);
    const t0=Date.now(), id=setInterval(()=>{ const t=Date.now()-t0; spans.forEach((s,i)=>{ if(t<stopAt[i]) s.textContent=this.SYM[rnd(this.SYM.length)][0]; else if(s.textContent!==res[i]){ s.textContent=res[i]; beep(420+i*120,.08,"square",.08); } });
      if(t%3===0) beep(900+rnd(300),.02,"square",.03); if(t>=stopAt[2]){ clearInterval(id); box.classList.remove("spin"); this.reels=res; this.end(p,amt,res); } }, 70);
    TIMERS.push(id);
  },
  end(p, amt, r){
    const same=r[0]===r[1]&&r[1]===r[2], pair=!same&&(r[0]===r[1]||r[1]===r[2]||r[0]===r[2]);
    const mult=same?(this.TRIPLE[r[0]]||5):pair?2:0, net=mult?amt*mult-amt:-amt;
    let msg;
    if(same&&r[0]==="7️⃣"){ SFX.win(); SFX.reveal(); msg=`<div class="rule pop"><h3>JACKPOT ! 💰</h3><p>${esc(p)} ${Casino.settle(p,amt,net)}${Casino.sips()?" et tout le monde boit, sauf toi !":""}</p></div>`; }
    else if(mult){ SFX.win(); msg=`<div class="rule pop"><h3>${same?"Brelan !":"Une paire !"}</h3><p>${esc(p)} ${Casino.settle(p,amt,net)}</p></div>`; }
    else { SFX.bad(); msg=`<div class="rule pop"><h3>Perdu</h3><p>${esc(p)} ${Casino.settle(p,amt,net)}</p></div>`; }
    this.turn(msg);
  }
};

/* ---------- Baccarat (punto banco) ---------- */
const Baccarat = {
  KINDS:[{id:"joueur",label:"👤 Joueur",sub:"gain × 2"},{id:"banque",label:"🏦 Banque",sub:"gain × 1,95"},{id:"egalite",label:"🤝 Égalité",sub:"gain × 9"}],
  pts(c){ return c.v==="A"?1:["10","V","D","R"].includes(c.v)?0:+c.v; },
  tot(h){ return h.reduce((t,c)=>t+this.pts(c),0)%10; },
  draw(){ if(!this.shoe||this.shoe.length<30) this.shoe=cshoe(6); return this.shoe.pop(); },
  setup(){ Casino.intro("Baccarat", `<p style="margin:0">Deux mains s'affrontent : le <b>Joueur</b> et la <b>Banque</b>. Parie sur celle qui sera la plus proche de <b>9</b>, ou sur l'égalité. Le croupier tire les cartes tout seul, selon les règles du casino.</p>
      <ul class="rules" style="margin-top:8px"><li><b>Points</b><span>As = 1, 2 à 9 = leur valeur, 10 et figures = 0. On ne garde que les unités (7 + 8 = 5).</span></li><li><b>Gains</b><span>Joueur × 2, Banque × 1,95, Égalité × 9. En cas d'égalité, les mises sur Joueur et Banque sont rendues.</span></li></ul>`, ()=>this.bet(), "Faites vos jeux"); },
  bet(){ Casino.betRound({ title:"Baccarat", kinds:this.KINDS, key:"bc", back:()=>this.setup(), done:b=>this.play(b) }); },
  play(bets){
    const P=[this.draw(),this.draw()], B=[this.draw(),this.draw()], seq=[["P",0],["B",0],["P",1],["B",1]];
    let p=this.tot(P), b=this.tot(B);
    if(p<8&&b<8){ let p3=null;
      if(p<=5){ p3=this.draw(); P.push(p3); seq.push(["P",2]); }
      const t=p3?this.pts(p3):null; b=this.tot(B);
      const bd = t===null ? b<=5 : b<=2 || (b===3&&t!==8) || (b===4&&t>=2&&t<=7) || (b===5&&t>=4&&t<=7) || (b===6&&(t===6||t===7));
      if(bd){ B.push(this.draw()); seq.push(["B",2]); } }
    const shown={P:0,B:0}; let s=0;
    const view=()=>{ const hp=P.slice(0,shown.P), hb=B.slice(0,shown.B), done=s>=seq.length;
      render(`${hdr("Baccarat")}<div class="felt pop">
        <p class="lbl">Joueur <span class="tot">${this.tot(hp)}</span></p><div class="cards">${hp.map(c=>cface(c,"xs flip")).join("")||cback()}</div>
        <p class="lbl" style="margin-top:8px">Banque <span class="tot">${this.tot(hb)}</span></p><div class="cards">${hb.map(c=>cface(c,"xs flip")).join("")||cback()}</div>
        ${done?`<div class="big">${this.tot(P)>this.tot(B)?"Le Joueur gagne":this.tot(P)<this.tot(B)?"La Banque gagne":"Égalité"}</div>`:""}</div>
        <ul class="seats">${bets.map(x=>`<li><span>${esc(x.p)}</span><span class="r">${this.KINDS.find(k=>k.id===x.kind).label} · ${Casino.unit(x.amt)}</span></li>`).join("")}</ul>`);
      onBack(()=>this.setup());
      if(!done){ TIMERS.push(setTimeout(()=>{ shown[seq[s][0]]++; s++; SFX.flip(); view(); }, s?800:400)); }
      else TIMERS.push(setTimeout(()=>this.finish(bets,P,B), 1100)); };
    view();
  },
  finish(bets,P,B){
    const p=this.tot(P), b=this.tot(B), w=p>b?"joueur":p<b?"banque":"egalite";
    const rows=bets.map(x=>{ let net;
      if(w==="egalite") net=x.kind==="egalite"?x.amt*8:0;
      else if(x.kind===w) net=w==="banque"&&!Casino.sips()?Math.floor(x.amt*.95):x.amt;
      else net=-x.amt;
      return [`${esc(x.p)} <small class="mute">${this.KINDS.find(k=>k.id===x.kind).label}</small>`, Casino.settle(x.p,x.amt,net), net]; });
    rows.some(r=>r[2]>0)?SFX.win():SFX.bad();
    Casino.results("Résultat", rows, ()=>this.bet(), ()=>this.setup(), `<div class="felt pop" style="min-height:0"><p class="lbl">Joueur <span class="tot">${p}</span></p><div class="cards">${P.map(c=>cface(c)).join("")}</div><p class="lbl">Banque <span class="tot">${b}</span></p><div class="cards">${B.map(c=>cface(c)).join("")}</div><div class="big">${w==="joueur"?"Le Joueur gagne":w==="banque"?"La Banque gagne":"Égalité !"}</div></div>`);
  }
};

/* ---------- Sic Bo : trois dés ---------- */
const SicBo = {
  FACES:["⚀","⚁","⚂","⚃","⚄","⚅"],
  KINDS:[{id:"petit",label:"Petit",sub:"total 4 à 10 · × 2"},{id:"grand",label:"Grand",sub:"total 11 à 17 · × 2"},{id:"triple",label:"Triple",sub:"3 dés pareils · × 31"},
    ...[1,2,3,4,5,6].map(n=>({id:"f"+n,label:["⚀","⚁","⚂","⚃","⚄","⚅"][n-1]+" Le "+n,sub:"× 2, × 3 ou × 4"}))],
  label(k){ return this.KINDS.find(x=>x.id===k).label; },
  pay(k, d){ const sum=d[0]+d[1]+d[2], tri=d[0]===d[1]&&d[1]===d[2];
    if(k==="petit") return !tri&&sum<=10?1:-1; if(k==="grand") return !tri&&sum>=11?1:-1; if(k==="triple") return tri?30:-1;
    const c=d.filter(x=>x===+k.slice(1)).length; return c?c:-1; },
  setup(){ Casino.intro("Sic Bo", `<p style="margin:0">Le croupier lance <b>3 dés</b>. Chacun parie avant le lancer :</p>
      <ul class="rules" style="margin-top:8px"><li><b>Petit</b><span>total de 4 à 10 : mise × 2</span></li><li><b>Grand</b><span>total de 11 à 17 : mise × 2</span></li><li><b>Triple</b><span>les 3 dés pareils : mise × 31 (et Petit et Grand perdent)</span></li><li><b>Un chiffre</b><span>× 2 s'il sort sur un dé, × 3 sur deux dés, × 4 sur les trois</span></li></ul>`, ()=>this.bet(), "Faites vos jeux"); },
  bet(){ Casino.betRound({ title:"Sic Bo", kinds:this.KINDS, key:"sb", back:()=>this.setup(), done:b=>this.table(b) }); },
  table(bets){
    render(`${hdr("Sic Bo")}<div class="felt pop"><p class="lbl">Les dés</p><div class="dice" id="dice">${"⚅⚅⚅".split("").map(f=>`<span>${f}</span>`).join("")}</div></div>
      <ul class="seats">${bets.map(b=>`<li><span>${esc(b.p)}</span><span class="r">${this.label(b.kind)} · ${Casino.unit(b.amt)}</span></li>`).join("")}</ul>
      <button class="btn sun" id="roll">🎲 Lancer les dés</button>`);
    onBack(()=>this.bet());
    $("#roll").onclick=()=>{ const d=[rnd(6)+1,rnd(6)+1,rnd(6)+1], box=$("#dice"), sp=[...box.children]; $("#roll").disabled=true; box.classList.add("spin"); buzz([30,30,30]);
      const id=setInterval(()=>{ sp.forEach(s=>s.textContent=this.FACES[rnd(6)]); beep(300+rnd(200),.03,"square",.05); }, 80); TIMERS.push(id);
      TIMERS.push(setTimeout(()=>{ clearInterval(id); this.result(bets,d); }, 1300)); };
  },
  result(bets, d){
    const sum=d[0]+d[1]+d[2], tri=d[0]===d[1]&&d[1]===d[2];
    const rows=bets.map(b=>{ const net=this.pay(b.kind,d)*b.amt; return [`${esc(b.p)} <small class="mute">${this.label(b.kind)}</small>`, Casino.settle(b.p,b.amt,net), net]; });
    rows.some(r=>r[2]>0)?SFX.win():SFX.bad();
    Casino.results("Résultat", rows, ()=>this.bet(), ()=>this.setup(), `<div class="felt pop" style="min-height:0"><div class="dice">${d.map(x=>`<span>${this.FACES[x-1]}</span>`).join("")}</div><div class="big">Total ${sum}${tri?" · Triple !":sum<=10?" · Petit":" · Grand"}</div></div>`);
  }
};

/* ---------- Poker Texas Hold'em (on se passe le téléphone) ---------- */
const PokerEval = {
  NAMES:["Carte haute","Paire","Double paire","Brelan","Quinte","Couleur","Full","Carré","Quinte flush"],
  five(cs){ const r=cs.map(c=>crank(c.v)).sort((a,b)=>b-a), fl=cs.every(c=>c.s===cs[0].s);
    const cnt={}; r.forEach(x=>cnt[x]=(cnt[x]||0)+1);
    const g=Object.entries(cnt).map(([k,n])=>[+k,n]).sort((a,b)=>b[1]-a[1]||b[0]-a[0]);
    const u=[...new Set(r)]; let st=0;
    if(u.length===5){ if(u[0]-u[4]===4) st=u[0]; else if(u.join()==="14,5,4,3,2") st=5; }
    if(st&&fl) return [8,st]; if(g[0][1]===4) return [7,g[0][0],g[1][0]]; if(g[0][1]===3&&g[1][1]===2) return [6,g[0][0],g[1][0]];
    if(fl) return [5,...r]; if(st) return [4,st]; if(g[0][1]===3) return [3,...g.map(x=>x[0])];
    if(g[0][1]===2&&g[1][1]===2) return [2,...g.map(x=>x[0])]; if(g[0][1]===2) return [1,...g.map(x=>x[0])]; return [0,...r]; },
  cmp(a,b){ for(let i=0;i<Math.max(a.length,b.length);i++){ const d=(a[i]||0)-(b[i]||0); if(d) return d; } return 0; },
  best(cs){ let best=null; const n=cs.length, rec=(st,pick)=>{ if(pick.length===5){ const sc=this.five(pick); if(!best||this.cmp(sc,best)>0) best=sc; return; }
      for(let i=st;i<n;i++) rec(i+1,[...pick,cs[i]]); }; rec(0,[]); return best; },
  name(s){ return s[0]===8&&s[1]===14?"Quinte flush royale":this.NAMES[s[0]]; }
};
const Poker = {
  cfg: Object.assign({ bb:20, up:0 }, store.get("pk-cfg",{})),
  STREETS:["Préflop","Flop","Turn","River"],
  setup(){ const c=this.cfg;
    Casino.intro("Poker Texas Hold'em", `<p style="margin:0">Chacun reçoit <b>2 cartes secrètes</b>, puis 5 cartes sont retournées au milieu (flop, turn, river). Fais la meilleure main de 5 cartes avec tes 2 cartes et celles du milieu.</p>
      <p style="margin:8px 0 0">À ton tour, passe-toi le téléphone, regarde tes cartes et choisis : <b>parole</b>, <b>suivre</b>, <b>relancer</b>, <b>tapis</b> ou <b>se coucher</b>. Les petites et grosses blindes tournent à chaque main.</p>
      <details style="margin-top:8px"><summary class="mute">Ordre des mains, de la plus forte à la plus faible</summary><ul class="rules" style="margin-top:6px">${["Quinte flush","Carré","Full","Couleur","Quinte","Brelan","Double paire","Paire","Carte haute"].map((n,i)=>`<li><b>${9-i}</b><span>${n}</span></li>`).join("")}</ul></details>
      <p class="mute small" style="margin:8px 0 0">Le poker se joue toujours avec les jetons (${Casino.START} chacun au départ, 10 joueurs max autour de la table). En mode gorgées, à la fin de chaque main, chaque personne qui a perdu boit 1 gorgée par tranche de ${c.bb*5} jetons perdus.</p>`,
      ()=>{ this.hn=0; this.hand(); }, "Distribuer",
      { extra:`<button class="btn alt" id="pkon">📲 Jouer chacun sur son téléphone</button><section class="panel"><p class="label">Blindes</p><div class="chips">${[10,20,50,100].map(b=>`<button class="chip ${c.bb===b?"on":""}" data-bb="${b}">${b/2} / ${b}</button>`).join("")}</div>
        <p class="label" style="margin-top:14px">Mode tournoi : les blindes doublent</p><div class="chips">${[[0,"Jamais"],[5,"Toutes les 5 mains"],[10,"Toutes les 10 mains"]].map(([k,l])=>`<button class="chip ${(c.up||0)===k?"on":""}" data-up="${k}">${l}</button>`).join("")}</div></section>`, noMode:false, after:()=>this.bindBB() });
    this.bindBB(); },
  bindBB(){ const on=$("#pkon"); if(on) on.onclick=()=>PokerOnline.lobby(); app.querySelectorAll("[data-bb]").forEach(b=>b.onclick=()=>{ this.cfg.bb=+b.dataset.bb; store.set("pk-cfg",this.cfg); SFX.tap(); this.setup(); });
    app.querySelectorAll("[data-up]").forEach(b=>b.onclick=()=>{ this.cfg.up=+b.dataset.up; store.set("pk-cfg",this.cfg); SFX.tap(); this.setup(); }); },
  hand(){
    const seat=S.players.filter(p=>Casino.get(p)>0).slice(0,10);
    if(seat.length<2){ render(`${hdr("Poker")}<div class="secret pop"><div class="big">Fin de la partie</div><p style="margin:0">${seat.length?`${esc(seat[0])} a raflé tous les jetons ! 👑`:"Plus personne n'a de jetons."}</p></div>${Casino.bankHtml(true)}
        <div class="row"><button class="btn alt" id="menu">Menu</button><button class="btn" id="rec">Tout le monde reprend ${Casino.START} jetons</button></div>`);
      onBack(()=>this.setup()); $("#menu").onclick=home; $("#rec").onclick=()=>{ S.players.forEach(p=>Casino.set(p,Casino.START)); this.hand(); }; const rz=$("#rz"); if(rz) rz.onclick=$("#rec").onclick; return; }
    const up=this.cfg.up||0, lvl=up?Math.floor(this.hn/up):0, bb=this.cfg.bb*2**lvl, n=seat.length;
    this.raised=up&&this.hn>0&&this.hn%up===0; this.bb=bb; this.btn=this.hn%n; this.hn++;
    this.deck=cshoe(1); this.board=[]; this.street=0;
    this.P=seat.map(p=>({p, stack:Casino.get(p), start:Casino.get(p), cards:[this.deck.pop(),this.deck.pop()], bet:0, tot:0, fold:false, allin:false, acted:false}));
    const sb=n===2?this.btn:(this.btn+1)%n, bi=(sb+1)%n;
    this.post(sb, bb/2); this.post(bi, bb); this.cur=Math.max(this.P[bi].bet,this.P[sb].bet); this.minR=bb; this.sb=sb; this.bi=bi;
    this.toAct=(bi+1)%n; SFX.flip(); this.flow();
  },
  post(i, amt){ const P=this.P[i], a=Math.max(0,Math.min(amt,P.stack)); P.stack-=a; P.bet+=a; P.tot+=a; if(!P.stack) P.allin=true; },
  pot(){ return this.P.reduce((t,x)=>t+x.tot,0); },
  can(i){ const x=this.P[i]; return !x.fold&&!x.allin; },
  needs(i){ const x=this.P[i]; return this.can(i)&&(!x.acted||x.bet<this.cur); },
  flow(){
    const n=this.P.length, live=this.P.filter(x=>!x.fold);
    if(live.length===1) return this.award();
    const actors=this.P.map((_,i)=>i).filter(i=>this.can(i));
    const done = actors.length===0 || (actors.length===1&&this.P[actors[0]].bet>=this.cur) || actors.every(i=>!this.needs(i));
    if(!done){ let i=this.toAct; for(let k=0;k<n;k++,i=(i+1)%n) if(this.needs(i)) break; this.toAct=i; return this.pass(); }
    this.P.forEach(x=>{ x.bet=0; x.acted=false; }); this.cur=0; this.minR=this.bb;
    if(this.street>=3) return this.showdown();
    this.street++; this.deck.pop();
    if(this.street===1) this.board.push(this.deck.pop(),this.deck.pop(),this.deck.pop()); else this.board.push(this.deck.pop());
    SFX.flip();
    const still=this.P.map((_,i)=>i).filter(i=>this.can(i));
    if(still.length<=1){ return this.runout(); }
    this.toAct=(this.btn+1)%n; this.flow();
  },
  runout(){ render(`${hdr(`Poker · ${this.STREETS[this.street]}`)}${this.felt()}${this.seats(-1)}<p class="note">Tapis ! On retourne toutes les cartes.</p>`); onBack(()=>this.quit());
    TIMERS.push(setTimeout(()=>this.flow(), 1300)); },
  felt(){ const b=this.board; return `<div class="felt pop" style="min-height:0"><p class="lbl">${this.STREETS[this.street]} · Pot : ${this.pot()} 🪙${this.cfg.up?` · Blindes ${this.bb/2}/${this.bb}`:""}</p>${this.raised&&this.street===0?`<p class="lbl" style="color:var(--gold)">⬆️ Les blindes montent !</p>`:""}<div class="cards">${[0,1,2,3,4].map(i=>b[i]?cface(b[i]):`<div class="pcard xs empty"></div>`).join("")}</div></div>`; },
  seats(cur){ return `<ul class="seats">${this.P.map((x,i)=>`<li class="${i===cur?"cur":""} ${x.fold?"out":""}">${i===this.btn?`<span class="dbtn" title="Donneur">D</span>`:""}<span>${esc(x.p)}</span><span class="r">🪙 ${x.stack}${x.bet?` · mise ${x.bet}`:""}${x.fold?" · couché·e":x.allin?" · <b>tapis</b>":""}</span></li>`).join("")}</ul>`; },
  quit(){ this.P.forEach(x=>Casino.set(x.p, x.stack+x.tot)); this.setup(); },
  pass(){ const x=this.P[this.toAct];
    render(`${hdr(`Poker · ${this.STREETS[this.street]}`)}${this.felt()}
      <div class="secret pop" style="min-height:0;padding:18px"><p class="mute" style="margin:0">Passe le téléphone à</p><div class="big who" style="font-size:clamp(30px,9vw,44px)">${esc(x.p)}</div></div>
      ${this.seats(this.toAct)}<button class="btn sun" id="see">Je suis ${esc(x.p)}, voir mes cartes</button>`);
    onBack(()=>this.quit()); $("#see").onclick=()=>{ SFX.secret(); this.act(); }; },
  act(){
    const i=this.toAct, x=this.P[i], call=Math.min(this.cur-x.bet, x.stack), maxTo=x.bet+x.stack, minTo=Math.min(this.cur+this.minR, maxTo), bb=this.bb;
    if(this.raiseTo==null||this.raiseTo<minTo||this.raiseTo>maxTo) this.raiseTo=minTo;
    const hs=this.board.length>=3?PokerEval.name(PokerEval.best([...x.cards,...this.board])):"";
    const canRaise=maxTo>this.cur&&x.stack>call;
    render(`${hdr(esc(x.p))}
      <div class="felt pop"><p class="lbl">Tes cartes</p><div class="cards">${x.cards.map(c=>cface(c,"mini flip")).join("")}</div>${hs?`<p style="margin:0;font-weight:800;color:#ffe9a8">${hs}</p>`:""}
        <p class="lbl" style="margin-top:6px">Le milieu · Pot ${this.pot()} 🪙</p><div class="cards">${[0,1,2,3,4].map(k=>this.board[k]?cface(this.board[k]):`<div class="pcard xs empty"></div>`).join("")}</div>
        <p style="margin:0;font-weight:700">🪙 ${x.stack} devant toi${call?` · <span class="lose">${call} pour suivre</span>`:""}</p></div>
      ${canRaise?`<section class="panel"><p class="label">${this.cur?"Relancer à":"Miser"} : ${this.raiseTo}${this.raiseTo===maxTo?" (tapis)":""}</p>
        <div class="row" style="align-items:center"><div class="stepper" style="justify-content:center"><button id="rm" aria-label="Moins">−</button><b>${this.raiseTo}</b><button id="rp" aria-label="Plus">+</button></div></div>
        <div class="amts" style="margin-top:10px;justify-content:center"><button class="chip" data-to="${minTo}">Min</button><button class="chip" data-to="${Math.max(minTo,Math.min(maxTo,this.cur+Math.round(this.pot()/2)))}">½ pot</button><button class="chip" data-to="${Math.max(minTo,Math.min(maxTo,this.cur+this.pot()+call))}">Pot</button><button class="chip" data-to="${maxTo}">Tapis</button></div></section>`:""}
      <div class="picks3"><button class="btn alt" id="fold">Se coucher</button><button class="btn" id="call">${call?(call>=x.stack?`Tapis ${call}`:`Suivre ${call}`):"Parole"}</button><button class="btn sun" id="raise" ${canRaise?"":"disabled"}>${canRaise?(this.raiseTo===maxTo?"Tapis !":this.cur?"Relancer":"Miser"):"Relancer"}</button></div>`);
    onBack(()=>this.pass());
    const set=v=>{ this.raiseTo=Math.max(minTo,Math.min(maxTo,v)); SFX.tap(); this.act(); };
    const rm=$("#rm"); if(rm){ rm.onclick=()=>set(this.raiseTo-bb); $("#rp").onclick=()=>set(this.raiseTo+bb); }
    app.querySelectorAll("[data-to]").forEach(b=>b.onclick=()=>set(+b.dataset.to));
    const next=()=>{ this.raiseTo=null; this.toAct=(i+1)%this.P.length; this.flow(); };
    $("#fold").onclick=()=>{ x.fold=true; x.acted=true; SFX.bad(); next(); };
    $("#call").onclick=()=>{ this.post(i, call); x.acted=true; beep(990,.06,"triangle",.1); next(); };
    $("#raise").onclick=()=>{ if(!canRaise) return; const to=this.raiseTo, inc=to-this.cur; this.post(i, to-x.bet);
      if(to>this.cur){ if(inc>=this.minR) this.minR=inc; this.cur=to; this.P.forEach((y,k)=>{ if(k!==i) y.acted=false; }); }
      x.acted=true; SFX.good(); next(); };
  },
  /* Partage le pot (avec pots secondaires) entre les meilleures mains. */
  split(score){
    const live=this.P.filter(x=>!x.fold), levels=[...new Set(live.map(x=>x.tot))].sort((a,b)=>a-b), won=new Map(); let prev=0; const pots=[];
    levels.forEach((L,li)=>{ let amt=this.P.reduce((t,x)=>t+Math.max(0,Math.min(x.tot,L)-prev),0);
      if(li===levels.length-1) amt+=this.P.reduce((t,x)=>t+Math.max(0,x.tot-L),0);
      const el=live.filter(x=>x.tot>=L); let best=[]; el.forEach(x=>{ if(!best.length) best=[x]; else { const d=score?PokerEval.cmp(score.get(x),score.get(best[0])):0; if(d>0) best=[x]; else if(d===0) best.push(x); } });
      const share=Math.floor(amt/best.length); let rest=amt-share*best.length;
      best.forEach(x=>{ won.set(x,(won.get(x)||0)+share+(rest>0?1:0)); if(rest>0) rest--; });
      if(amt) pots.push({amt, w:best}); prev=L; });
    won.forEach((v,x)=>x.stack+=v); this.P.forEach(x=>x.tot=0);
    return pots;
  },
  award(){ const w=this.P.find(x=>!x.fold), pot=this.pot(); this.split(null); SFX.win();
    this.end(`<div class="secret pop shown" style="min-height:0"><div class="big who">${esc(w.p)}</div><p style="margin:0;font-weight:700">remporte le pot de ${pot} 🪙</p><p class="mute" style="margin:0">Tout le monde s'est couché, pas besoin de montrer ses cartes.</p></div>`); },
  showdown(){ const live=this.P.filter(x=>!x.fold), score=new Map(live.map(x=>[x,PokerEval.best([...x.cards,...this.board])]));
    const pots=this.split(score); SFX.win();
    this.end(`<div class="felt pop" style="min-height:0"><p class="lbl">Abattage</p><div class="cards">${this.board.map(c=>cface(c)).join("")}</div></div>
      <ul class="seats">${live.map(x=>{ const w=pots.some(p=>p.w.includes(x)); return `<li class="${w?"cur":""}"><span>${w?"🏆 ":""}${esc(x.p)}</span><span class="r"><span class="cards" style="display:inline-flex;gap:3px;vertical-align:middle">${x.cards.map(c=>`<b style="color:${c.color==="rouge"?"#ff6b8f":"#fff"}">${c.v}${c.s}</b>`).join(" ")}</span><br><small>${PokerEval.name(score.get(x))}</small></span></li>`; }).join("")}</ul>
      <section class="panel">${pots.map((p,k)=>`<p style="margin:${k?"6px":0} 0 0">${pots.length>1?(k?`Pot secondaire ${k}`:"Pot principal"):"Pot"} (${p.amt} 🪙) : <b>${p.w.map(x=>esc(x.p)).join(" et ")}</b>${p.w.length>1?" (partagé)":""}</p>`).join("")}</section>`); },
  end(top){
    this.P.forEach(x=>Casino.set(x.p, x.stack));
    const sips=Casino.sips(), per=this.bb*5;
    const rows=this.P.map(x=>{ const d=x.stack-x.start; return [esc(x.p), d>0?`<span class="win">+${d} 🪙</span>`:d<0?`<span class="lose">${d} 🪙</span>${sips?` · boit ${Math.min(10,Math.max(1,Math.ceil(-d/per)))} 🍻`:""}`:"0"]; });
    render(`${hdr("Fin de la main")}${top}<ul class="list">${rows.map(r=>`<li><span>${r[0]}</span><span>${r[1]}</span></li>`).join("")}</ul>${Casino.note()}
      <div class="row"><button class="btn alt" id="menu">Menu</button><button class="btn" id="next">Main suivante</button></div>`);
    onBack(()=>this.setup()); $("#menu").onclick=home; $("#next").onclick=()=>this.hand();
  }
};
