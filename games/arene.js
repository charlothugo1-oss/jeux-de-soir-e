/* Arène : les jeux de plateau à deux du coin Solo.
   Échecs, Dames, Reversi, Awalé, Pipopipette, Cinq en ligne et Huit américain se jouent :
   contre l'IA (facile, moyen, difficile, extrême), à deux sur le même téléphone, ou en ligne (chacun son téléphone).
   Un coup = son numéro dans la liste des coups possibles : en ligne, on partage seulement la liste de ces numéros. */
GAMES.push(
  { id:"awale", cat:"solo", name:"Awalé", color:"#d9a05b", min:0, max:2, net:true, desc:"Le grand jeu de graines africain : sème, encercle et récolte plus de 24 graines. Contre l'IA, à deux ou en ligne.", start:()=>Awale.setup() },
  { id:"pipo", cat:"solo", name:"Pipopipette", color:"#5cc8ff", min:0, max:2, net:true, desc:"Relie les points : qui ferme un carré le gagne et rejoue. Le piège : ne pas offrir de chaîne à l'autre !", start:()=>Pipo.setup() },
  { id:"cinq", cat:"solo", name:"Cinq en ligne", color:"#ff7ae0", min:0, max:2, net:true, desc:"Sur une grande grille de 15×15, le premier ou la première qui aligne 5 pierres gagne.", start:()=>Cinq.setup() },
  { id:"huit", cat:"solo", name:"Huit américain", color:"#ff5c5c", min:0, max:1, net:true, desc:"Le jeu de cartes où l'on pose même couleur ou même valeur. Le 8 change la couleur. Vide ta main en premier !", start:()=>Huit.setup() }
);
/* Les jeux à deux qui ont déjà une IA apparaissent aussi dans la catégorie Solo */
GAMES.forEach(g=>{ if(["quatre","morpion","navale"].includes(g.id)) g.also=["solo"]; });
Object.assign(TITLES, { awale:["","Awalé"], pipo:["","Pipopipette"], cinq:["Cinq","en ligne"], huit:["Huit","américain"] });
Object.assign(ICONS, { awale:"🌰", pipo:"🔲", cinq:"⚫", huit:"🃏" });
Object.assign(NEON, { awale:"#d9a05b", pipo:"#5cc8ff", cinq:"#ff7ae0", huit:"#ff5c5c" });

(()=>{ const st=document.createElement("style"); st.textContent=`
.aw{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;padding:12px;border-radius:22px;background:linear-gradient(#8a5a2b,#6b421c);box-shadow:inset 0 2px 8px rgba(0,0,0,.5);width:min(100%,460px);margin:0 auto}
.aw button{aspect-ratio:1;border-radius:50%;border:0;background:radial-gradient(circle at 50% 40%,#4a2c10,#5e3a18);box-shadow:inset 0 3px 6px rgba(0,0,0,.6);color:#ffe9c2;font-weight:800;font-size:clamp(14px,4.6vw,20px);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;cursor:pointer;padding:2px;position:relative}
.aw button i{display:flex;flex-wrap:wrap;justify-content:center;gap:1px;max-width:80%;font-style:normal;font-size:7px;line-height:1;color:#f3c77f}
.aw .tgt{box-shadow:inset 0 3px 6px rgba(0,0,0,.6),0 0 0 3px var(--gold)}.aw .last{outline:3px solid rgba(255,197,61,.7)}
.aw .sep{grid-column:1/-1;height:2px;background:rgba(0,0,0,.35);border-radius:2px}
.pp{display:grid;width:min(100%,420px);aspect-ratio:1;margin:0 auto;touch-action:manipulation}
.pp .ppd{background:var(--ink);border-radius:50%;margin:2px}
.pp .h,.pp .v{border:0;padding:0;background:transparent;position:relative;cursor:pointer}
.pp .h::after,.pp .v::after{content:"";position:absolute;border-radius:4px;background:rgba(255,255,255,.1)}
.pp .h::after{left:0;right:0;top:calc(50% - 3px);height:6px}.pp .v::after{top:0;bottom:0;left:calc(50% - 3px);width:6px}
.pp .on::after{background:var(--ink)}.pp .lst::after{background:var(--gold)}
.pp .h:not(.on):hover::after,.pp .v:not(.on):hover::after{background:rgba(255,197,61,.45)}
.pp .bx{display:flex;align-items:center;justify-content:center;font-size:clamp(16px,6vw,28px);border-radius:6px;margin:3px}
.c5{display:grid;grid-template-columns:repeat(15,1fr);grid-template-rows:repeat(15,1fr);width:min(100%,460px);aspect-ratio:1;margin:0 auto;background:#e3b96f;border-radius:10px;padding:4px;touch-action:manipulation}
.c5 button{border:0;padding:0;background:linear-gradient(#7a5426,#7a5426) center/100% 1px no-repeat,linear-gradient(#7a5426,#7a5426) center/1px 100% no-repeat;display:flex;align-items:center;justify-content:center;cursor:pointer;min-width:0}
.c5 .st{width:86%;height:86%;border-radius:50%}.c5 .s0{background:radial-gradient(circle at 35% 35%,#666,#111)}.c5 .s1{background:radial-gradient(circle at 35% 35%,#fff,#cfc8b8)}
.c5 .last .st{box-shadow:0 0 0 2px var(--red)}.c5 .win .st{box-shadow:0 0 0 3px var(--gold)}
.h8{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:0 auto;width:min(100%,470px)}
.h8c{width:52px;height:74px;border-radius:9px;background:var(--ivory);color:#1a1a1a;border:0;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:Fredoka,sans-serif;font-weight:800;font-size:20px;line-height:1;box-shadow:0 4px 10px rgba(0,0,0,.35);padding:0}
.h8c i{font-style:normal;font-size:22px}.h8c.r{color:#d62839}.h8c.off{opacity:.45}.h8c.ok{outline:3px solid var(--gold);transform:translateY(-4px)}
.h8c.bk{background:repeating-linear-gradient(45deg,#6a2bd9 0 6px,#8a4dff 6px 12px);border:3px solid var(--ivory);width:34px;height:50px}
.h8c.big{width:72px;height:102px;font-size:28px}.h8c.big i{font-size:32px}
.h8t{display:flex;gap:18px;align-items:center;justify-content:center;margin:6px 0}
.h8s{font-size:30px;padding:6px 14px;border-radius:14px;background:rgba(255,255,255,.08);border:1px solid var(--line)}
`; document.head.appendChild(st); })();

/* ---------- IA générique : negamax alpha-bêta, approfondissement progressif, temps limité ---------- */
const AIS = {
  dl:0, stop(){ return this.dl&&Date.now()>this.dl; },
  nm(def, s, d, a, be, ev){ if(this.stop()) return 0;
    const r=def.result(s), me=def.turn(s); if(r) return r.draw?0:(r.win===me?1e6+d:-1e6-d);
    if(d<=0) return ev(s,me);
    const ms=def.moves(s); let best=-Infinity;
    for(const m of (def.order?def.order(s,ms):ms)){ const c=def.apply(s,m), v=def.turn(c)===me?this.nm(def,c,d-1,a,be,ev):-this.nm(def,c,d-1,-be,-a,ev);
      if(v>best) best=v; if(best>a) a=best; if(a>=be) break; }
    return best; },
  /* Renvoie le numéro du coup choisi. depth = profondeur max, time = millisecondes (0 = sans limite), noise = hasard ajouté */
  pick(def, s, ms, depth, time, ev, noise=0){ const me=def.turn(s); this.dl=time?Date.now()+time:0;
    let order=shuffle(ms.map((_,k)=>k)), pick=order[0];
    for(let d=1; d<=depth; d++){ let bestV=-Infinity, bestK=-1, a=-Infinity;
      for(const k of order){ const c=def.apply(s,ms[k]); let v=def.turn(c)===me?this.nm(def,c,d-1,a,Infinity,ev):-this.nm(def,c,d-1,-Infinity,-a,ev);
        if(this.stop()&&d>1) break; v+=noise?rnd(noise):0; if(v>bestV){ bestV=v; bestK=k; } if(v>a) a=v; }
      if(this.stop()&&d>1) break; if(bestK>=0){ pick=bestK; order=[bestK,...order.filter(x=>x!==bestK)]; } if(bestV>=1e6) break; }
    this.dl=0; return pick; }
};
const lvlLabel = l => (LVLS.find(x=>x[0]===l)||[])[1]||"";

/* ---------- Le cadre commun : réglages, partie contre l'IA, à deux, en ligne ---------- */
function Arena(def){
  const G = { def,
    setup(){ const side=store.get("ar-side-"+def.key,"0");
      render(`${hdr(def.name)}
        <section class="panel"><p style="margin:0">${def.rules}</p></section>
        ${lvlPanel(def.key)}
        <section class="panel"><p class="label">Contre l'IA, tu joues</p><div class="chips">${[["0",def.sides[0]],["1",def.sides[1]],["r","🎲 Au hasard"]].map(([k,l])=>`<button class="chip ${side===k?"on":""}" data-side="${k}">${l}</button>`).join("")}</div></section>
        <div class="dz-mode">
          <button class="btn" id="ai">🤖 Contre l'IA</button>
          ${def.secret?"":`<button class="btn alt" id="local">👥 À deux sur ce téléphone</button>`}
          <button class="btn sun" id="online">📱📱 En ligne, chacun son téléphone</button>
        </div>`);
      onBack(home); bindLvl(def.key,()=>G.setup());
      app.querySelectorAll("[data-side]").forEach(b=>b.onclick=()=>{ store.set("ar-side-"+def.key,b.dataset.side); SFX.tap(); G.setup(); });
      $("#ai").onclick=()=>G.start("ai", side==="r"?rnd(2):+side);
      const lc=$("#local"); if(lc) lc.onclick=()=>G.start("local",0);
      $("#online").onclick=()=>Duel.lobby({ key:"ar-"+def.key, title:def.name, back:()=>G.setup(),
        init:host=>({ m:[], o:host?G.newSeed():null }), fresh:(c,g)=>({ g, m:[], o:c.host?G.newSeed():null }), view:c=>G.online(c) });
    },
    newSeed(){ return 1+rnd(2000000000); },
    replay(list, seed){ let s=def.init(seed), last=null; for(const k of list){ const ms=def.moves(s); if(ms[k]===undefined) break; last=ms[k]; s=def.apply(s,last); } return [s,last]; },
    start(mode, seat){ if(G.wmode!==mode+seat) G.wins=[0,0]; G.wmode=mode+seat; G.mode=mode; G.seat=seat; G.lvl=lvlOf(def.key); G.newGame(); },
    newGame(){ G.list=[]; G.seed=G.newSeed(); G.ui={}; G.counted=false; G.tok=(G.tok||0)+1; G.redraw=()=>G.draw(); G.draw(); },
    names(){ if(G.mode==="ai"){ const me=S.players[0]||"Toi", ai="IA "+lvlLabel(G.lvl); return G.seat===0?[me,ai]:[ai,me]; } return duoNames(); },
    statusText(o){ const r=o.res;
      if(r) return r.draw?`Match nul${r.why?" · "+r.why:""}`:`🏆 ${o.me===r.win?"Tu gagnes":esc(o.names[r.win])+" gagne"} !${r.why?" · "+r.why:""}`;
      if(o.waiting) return o.waiting;
      return o.me>=0?"À toi de jouer":`À ${esc(o.names[o.turn])} de jouer ${def.sym(o.turn)}`; },
    paint(s, last, o){ const top=1-o.view, bot=o.view;
      const tag=k=>`<span class="${o.turn===k?"on":""}">${def.sym(k)} ${esc(o.names[k])}${def.count?` · ${def.count(s,k)}`:""}${o.wins[0]+o.wins[1]?` · 🏆 ${o.wins[k]}`:""}</span>`;
      const ms=o.can?def.moves(s):[];
      render(`${hdr(def.name)}<div class="ar">
        <div class="sbar">${tag(top)}</div>
        ${def.view(s,{ can:o.can, ui:G.ui, last, seat:o.view, ms, res:o.res })}
        <div class="sbar">${tag(bot)}</div>
        <div class="dz-turn">${G.statusText(o)}</div>
        ${!o.res&&def.hint?`<p class="note" style="margin-top:0">${def.hint(s,ms,o)||""}</p>`:""}
        ${o.res&&def.final?`<p class="note" style="margin-top:0">${def.final(s,o.names)}</p>`:""}
        ${o.buttons||""}</div>`);
      return ms; },
    bind(s, ms, can, play){ if(!can) return;
      app.querySelectorAll("[data-mv]").forEach(b=>b.onclick=()=>{ const k=+b.dataset.mv; if(ms[k]===undefined) return; play(k); });
      app.querySelectorAll("[data-ui]").forEach(b=>b.onclick=()=>{ def.onUi&&def.onUi(G.ui,b.dataset.ui,s,ms); SFX.tap(); G.redraw(); }); },
    /* --- Contre l'IA ou à deux sur ce téléphone --- */
    draw(){ const [s,last]=G.replay(G.list,G.seed), res=def.result(s), turn=res?-1:def.turn(s), names=G.names();
      const aiTurn=G.mode==="ai"&&!res&&turn!==G.seat, view=G.mode==="ai"?G.seat:0;
      if(res&&!G.counted){ G.counted=true; if(!res.draw) G.wins[res.win]++; res.draw?SFX.end():(G.mode==="ai"&&res.win!==G.seat)?SFX.bad():SFX.win(); }
      const ms=G.paint(s,last,{ res, turn, names, wins:G.wins, view, can:!res&&!aiTurn, me:G.mode==="ai"?G.seat:-1, waiting:aiTurn?"L'IA réfléchit…":"",
        buttons:`<div class="row">${res?`<button class="btn alt" id="menu">Réglages</button><button class="btn" id="again">Rejouer</button>`:`<button class="btn alt" id="undo" ${G.list.length&&!aiTurn?"":"disabled"}>↩︎ Annuler ${G.mode==="ai"?"mon coup":"le coup"}</button><button class="btn alt" id="menu">Abandonner</button>`}</div>` });
      onBack(()=>G.setup());
      G.bind(s, ms, !res&&!aiTurn, k=>{ G.list.push(k); G.ui={}; SFX.flip(); G.draw(); });
      $("#menu").onclick=()=>G.setup();
      const ag=$("#again"); if(ag) ag.onclick=()=>{ if(G.mode==="ai"&&store.get("ar-side-"+def.key,"0")==="r") G.seat=rnd(2); G.newGame(); };
      const un=$("#undo"); if(un) un.onclick=()=>{ G.tok++; G.ui={};
        if(G.mode==="ai"){ do{ G.list.pop(); } while(G.list.length&&def.turn(G.replay(G.list,G.seed)[0])!==G.seat); }
        else G.list.pop();
        SFX.tap(); G.draw(); };
      if(aiTurn){ const t=G.tok; setTimeout(()=>{ if(t!==G.tok||!app.querySelector(".ar")) return;
        const all=def.moves(s); let k=all.length===1?0:def.best(s,G.lvl,all);
        if(typeof k!=="number"){ const j=JSON.stringify(k); k=all.findIndex(m=>JSON.stringify(m)===j); }
        G.list.push(k<0?0:k); G.ui={}; SFX.flip(); G.draw(); }, 120); }
    },
    /* --- En ligne : l'hôte a le premier siège aux parties paires --- */
    online(c){ G.c=c; G.redraw=()=>G.online(G.c); const { me, opp }=c;
      const r=Duel.rematch(c, null); if(r){ render(`${hdr(def.name)}${r.html}`); onBack(c.quit); r.bind(); return; }
      const seed=c.hostOpt||1, list=me.m.length>=opp.m.length?me.m:opp.m, mySeat=(me.g%2===0)===c.host?0:1;
      const [s,last]=G.replay(list,seed), res=def.result(s), turn=res?-1:def.turn(s);
      if(G.og!==me.g){ G.og=me.g; G.olen=list.length; G.ocount=false; G.ui={}; if(me.g===0||!G.owins) G.owins=[0,0]; }
      if(list.length>G.olen){ if(!res&&turn===mySeat) SFX.flip(); G.ui={}; } G.olen=list.length;
      if(res&&!G.ocount){ G.ocount=true; if(!res.draw) G.owins[res.win===mySeat?0:1]++; res.draw?SFX.end():res.win===mySeat?SFX.win():SFX.bad(); }
      const names=[], wins=[]; names[mySeat]=me.n; names[1-mySeat]=opp.n; wins[mySeat]=G.owins[0]; wins[1-mySeat]=G.owins[1];
      const ms=G.paint(s,last,{ res, turn, names, wins, view:mySeat, can:!res&&turn===mySeat, me:mySeat, waiting:!res&&turn!==mySeat?`${esc(opp.n)} réfléchit…`:"",
        buttons:res?`<button class="btn sun" id="rv">Revanche !</button><button class="btn alt" id="q">Quitter</button>`:"" });
      onBack(c.quit);
      G.bind(s, ms, !res&&turn===mySeat, k=>{ G.ui={}; SFX.flip(); c.set({ m:[...list,k] }); });
      if(res){ $("#rv").onclick=()=>c.set({ g:me.g+1, m:[], o:c.host?G.newSeed():null }); $("#q").onclick=c.quit; }
    }
  };
  return G;
}

/* =====================================================================
   Échecs, Dames, Reversi : les moteurs de solo.js, branchés sur l'arène
   ===================================================================== */
const Echecs = Arena({
  key:"ch", name:"Échecs", sides:["♔ Les blancs","♚ Les noirs"], sym:k=>k?"♚":"♔",
  rules:"Touche une de tes pièces, puis la case où tu veux aller : les coups possibles sont marqués d'un point. Roque, prise en passant et promotion sont gérés. Les blancs commencent.",
  init:()=>Chess.start(), moves:s=>Chess.legal(s), apply:(s,m)=>Chess.play(s,m), turn:s=>s.w?0:1,
  result:s=>{ if(!Chess.legal(s).length) return Chess.inCheck(s,s.w)?{ win:s.w?1:0, why:"échec et mat" }:{ draw:true, why:"pat" };
    if(s.h>=100) return { draw:true, why:"50 coups sans prise" };
    const left=s.b.filter(p=>p!==".").map(p=>p.toUpperCase()).sort().join(""); if(left==="KK"||left==="BKK"||left==="KKN") return { draw:true, why:"plus assez de pièces" };
    return null; },
  best:(s,lvl)=>Chess.best(s,lvl),
  hint:s=>Chess.inCheck(s,s.w)?"♚ Échec !":"",
  onUi:(ui,v)=>{ const t=v[0], i=+v.slice(1); if(t==="s"){ ui.sel=ui.sel===i?-1:i; ui.promo=null; } else if(t==="p") ui.promo=i; else { ui.sel=-1; ui.promo=null; } },
  view:(s,o)=>{ const ui=o.ui, sel=ui.sel==null?-1:ui.sel, chk=Chess.inCheck(s,s.w)?Chess.king(s,s.w):-1, from=new Set(o.ms.map(m=>m[0])), tg={};
    o.ms.forEach((m,k)=>{ if(m[0]===sel) (tg[m[1]]=tg[m[1]]||[]).push(k); });
    const idx=[...Array(64).keys()]; if(o.seat===1) idx.reverse();
    const promo=ui.promo!=null&&tg[ui.promo]?`<section class="panel"><p class="label">Promotion</p><div class="row">${tg[ui.promo].map(k=>{ const pr=o.ms[k][2]; return `<button class="btn ${pr==="Q"?"sun":"alt"}" data-mv="${k}">${CH_GLYPH[pr]} ${{Q:"Dame",N:"Cavalier",R:"Tour",B:"Fou"}[pr]}</button>`; }).join("")}</div></section>`:"";
    return `<div class="sb" style="grid-template-columns:repeat(8,1fr);grid-template-rows:repeat(8,1fr)">${idx.map(i=>{ const p=s.b[i], dark=((i>>3)+(i&7))%2===1, t=tg[i];
      const act=!o.can?"":t?(t.length>1?`data-ui="p${i}"`:`data-mv="${t[0]}"`):from.has(i)?`data-ui="s${i}"`:`data-ui="x"`;
      return `<button ${act} class="${dark?"d":"l"} ${i===sel?"sel":""} ${t?"tgt":""} ${o.last&&(o.last[0]===i||o.last[1]===i)?"last":""} ${i===chk?"chk":""}" aria-label="Case ${"abcdefgh"[i&7]}${8-(i>>3)}">${p==="."?"":`<span class="${Chess.white(p)?"w":"b"}">${CH_GLYPH[p.toUpperCase()]}</span>`}</button>`; }).join("")}</div>${promo}`; }
});

const Dames = Arena({
  key:"dm", name:"Dames", sides:["⚪ Les blancs","⚫ Les noirs"], sym:k=>k?"⚫":"⚪",
  rules:"Les blancs commencent. Les pions avancent en diagonale et prennent dans tous les sens en sautant par-dessus un pion adverse. <b>La prise est obligatoire</b>, et il faut prendre le plus de pions possible. Un pion qui finit sur la dernière ligne devient une <b>dame</b>, qui se déplace aussi loin qu'elle veut.",
  init:()=>DM.start(), moves:s=>DM.moves(s), apply:(s,m)=>DM.play(s,m), turn:s=>s.w?0:1,
  result:s=>!DM.moves(s).length?{ win:s.w?1:0 }:s.n>=50?{ draw:true, why:"trop de coups sans prise" }:null,
  best:(s,lvl)=>DM.best(s,lvl),
  count:(s,k)=>s.b.filter(p=>p.toLowerCase()===(k?"b":"w")).length,
  hint:(s,ms)=>ms[0]&&ms[0].caps.length?`Prise obligatoire : ${ms[0].caps.length} pion${ms[0].caps.length>1?"s":""}`:"",
  onUi:(ui,v)=>{ const i=+v.slice(1); ui.sel=v[0]==="s"&&ui.sel!==i?i:-1; },
  view:(s,o)=>{ const sel=o.ui.sel==null?-1:o.ui.sel, from=new Set(o.ms.map(m=>m.path[0])), tg={};
    o.ms.forEach((m,k)=>{ if(m.path[0]===sel){ const t=m.path[m.path.length-1]; if(tg[t]===undefined) tg[t]=k; } });
    const idx=[...Array(100).keys()]; if(o.seat===1) idx.reverse();
    return `<div class="sb" style="grid-template-columns:repeat(10,1fr);grid-template-rows:repeat(10,1fr)">${idx.map(i=>{ const p=s.b[i], dark=((i/10|0)+i%10)%2===1, lm=o.last&&(o.last.path.includes(i)||o.last.caps.includes(i));
      const act=!o.can||!dark?"":tg[i]!==undefined?`data-mv="${tg[i]}"`:from.has(i)?`data-ui="s${i}"`:`data-ui="x"`;
      return `<button ${act} class="${dark?"d":"l"} ${i===sel?"sel":""} ${tg[i]!==undefined?"tgt":""} ${lm?"last":""}" aria-label="Case ${i}">${p==="."?"":`<span class="dm ${p.toLowerCase()==="w"?"w":"b"}">${p===p.toUpperCase()?"♛":""}</span>`}</button>`; }).join("")}</div>`; }
});

const Reversi = Arena({
  key:"rv", name:"Reversi", sides:["⚪ Les blancs","⚫ Les noirs"], sym:k=>k?"⚫":"⚪",
  rules:"Les blancs commencent. Pose un pion pour <b>encadrer</b> une ligne de pions adverses (en ligne, en colonne ou en diagonale) : ils changent de couleur. Si tu ne peux pas jouer, tu passes ton tour. Quand plus personne ne peut jouer, la couleur la plus présente gagne. Astuce : les coins ne se retournent jamais !",
  init:()=>RV.start(), turn:s=>s.p===1?0:1,
  moves:s=>{ const ms=RV.moves(s); if(ms.length) return ms; return RV.moves(s,3-s.p).length?[null]:[]; },
  apply:(s,m)=>RV.play(s,m),
  result:s=>{ if(RV.moves(s).length||RV.moves(s,3-s.p).length) return null; const a=s.b.filter(x=>x===1).length, z=s.b.filter(x=>x===2).length; return a===z?{ draw:true, why:`${a} à ${z}` }:{ win:a>z?0:1, why:`${Math.max(a,z)} à ${Math.min(a,z)}` }; },
  best:(s,lvl)=>RV.best(s,lvl),
  count:(s,k)=>s.b.filter(x=>x===k+1).length,
  view:(s,o)=>{ const tg={}; o.ms.forEach((m,k)=>{ if(m) tg[m[0]]=k; }); const pass=o.can&&o.ms.length===1&&o.ms[0]===null;
    return `<div class="sb" style="grid-template-columns:repeat(8,1fr);grid-template-rows:repeat(8,1fr)">${s.b.map((p,i)=>`<button ${tg[i]!==undefined?`data-mv="${tg[i]}"`:""} class="rv ${tg[i]!==undefined?"tgt":""} ${o.last&&o.last[0]===i?"last":""}" aria-label="Case ${i}">${p?`<span class="dm ${p===1?"w":"b"}"></span>`:""}</button>`).join("")}</div>
      ${pass?`<section class="panel"><p style="margin:0 0 10px">Aucun coup possible : tu dois passer ton tour.</p><button class="btn sun" data-mv="0">Passer mon tour</button></section>`:""}`; }
});

/* =====================================================================
   Awalé (règles de l'abapa) : 6 trous chacun, 4 graines par trou
   ===================================================================== */
const AW = {
  init:()=>({ b:Array(12).fill(4), sc:[0,0], p:0, n:0 }),
  side:(p,i)=>p===0?i<6:i>=6,
  sow(s, i){ const b=s.b.slice(), sc=s.sc.slice(), p=s.p; let n=b[i], j=i; b[i]=0;
    while(n>0){ j=(j+1)%12; if(j===i) continue; b[j]++; n--; }
    const caps=[]; let k=j; while(!AW.side(p,k)&&(b[k]===2||b[k]===3)){ caps.push(k); k=(k+11)%12; }
    const oppLeft=b.reduce((a,v,x)=>a+(AW.side(p,x)?0:v),0), got=caps.reduce((a,x)=>a+b[x],0);
    if(caps.length&&got<oppLeft){ caps.forEach(x=>b[x]=0); sc[p]+=got; }   /* on ne peut pas affamer l'autre d'un coup */
    return { b, sc, p:1-p, n:s.n+1, last:i }; },
  moves(s){ const p=s.p, mine=[...Array(6).keys()].map(x=>x+(p?6:0)).filter(i=>s.b[i]>0);
    const oppEmpty=s.b.every((v,x)=>AW.side(p,x)||v===0);
    return oppEmpty?mine.filter(i=>{ const n=AW.sow(s,i); return n.b.some((v,x)=>!AW.side(p,x)&&v>0); }):mine; },
  /* Fin : 25 graines, ou plus de coup possible (chacun garde les graines de son côté), ou partie trop longue */
  final(s){ const sc=s.sc.slice(); s.b.forEach((v,x)=>sc[x<6?0:1]+=v); return sc; },
  result(s){ if(s.sc[0]>=25) return { win:0, why:`${s.sc[0]} graines` }; if(s.sc[1]>=25) return { win:1, why:`${s.sc[1]} graines` };
    if(AW.moves(s).length&&s.n<300) return null;
    const sc=AW.final(s); return sc[0]===sc[1]?{ draw:true, why:"24 à 24" }:{ win:sc[0]>sc[1]?0:1, why:`${Math.max(...sc)} à ${Math.min(...sc)}` }; }
};
const Awale = Arena({
  key:"aw", name:"Awalé", sides:["🟤 Le bas (commence)","🟠 Le haut"], sym:k=>k?"🟠":"🟤",
  rules:"Chacun a 6 trous de son côté. À ton tour, prends toutes les graines d'un de tes trous et sème-les une par une dans les trous suivants, dans le sens inverse des aiguilles d'une montre. Si ta dernière graine tombe chez l'autre et y fait <b>2 ou 3 graines</b>, tu les récoltes, ainsi que celles des trous précédents qui ont aussi 2 ou 3 graines. Interdit d'affamer l'autre : s'il n'a plus rien, tu dois lui donner des graines. Le premier ou la première à <b>25 graines</b> gagne.",
  init:()=>AW.init(), moves:s=>AW.moves(s), apply:(s,i)=>AW.sow(s,i), turn:s=>s.p, result:s=>AW.result(s),
  count:(s,k)=>`${s.sc[k]} 🌰`,
  best:(s,lvl,ms)=>{ const ev=(x,me)=>(x.sc[me]-x.sc[1-me])*10+(x.b.reduce((a,v,i)=>a+(AW.side(me,i)?v:-v),0))*.5;
    if(lvl==="facile") return Math.random()<.5?rnd(ms.length):AIS.pick(AwaleDef,s,ms,1,0,ev,6);
    const c={ moyen:[3,0,8], difficile:[6,1500,0], extreme:[16,2800,0] }[lvl]; return AIS.pick(AwaleDef,s,ms,c[0],c[1],ev,c[2]); },
  view:(s,o)=>{ const v=o.seat, top=v?[5,4,3,2,1,0]:[11,10,9,8,7,6], bot=v?[6,7,8,9,10,11]:[0,1,2,3,4,5], tg={}; o.ms.forEach((i,k)=>tg[i]=k);
    const pit=i=>`<button ${tg[i]!==undefined?`data-mv="${tg[i]}"`:""} class="${tg[i]!==undefined?"tgt":""} ${o.last===i?"last":""}" aria-label="Trou ${i+1}, ${s.b[i]} graines">${s.b[i]}<i>${"●".repeat(Math.min(s.b[i],12))}</i></button>`;
    return `<div class="aw">${top.map(pit).join("")}<div class="sep"></div>${bot.map(pit).join("")}</div>`; }
});
const AwaleDef = Awale.def;

/* =====================================================================
   Pipopipette : 4×4 carrés à fermer
   ===================================================================== */
const PP = { N:4 };
(()=>{ const N=PP.N; PP.NE=2*N*(N+1); PP.BE=[]; PP.EB=Array.from({length:PP.NE},()=>[]);
  for(let r=0;r<N;r++) for(let c=0;c<N;c++){ const b=r*N+c, e=[r*N+c,(r+1)*N+c,N*(N+1)+r*(N+1)+c,N*(N+1)+r*(N+1)+c+1]; PP.BE.push(e); e.forEach(x=>PP.EB[x].push(b)); }
  PP.P2=[...Array(PP.NE).keys()].map(i=>2**i); })();
Object.assign(PP, {
  init:()=>({ e:Array(PP.NE).fill(0), own:Array(PP.N*PP.N).fill(-1), sc:[0,0], p:0 }),
  moves:s=>{ const out=[]; s.e.forEach((v,i)=>{ if(!v) out.push(i); }); return out; },
  apply(s, i){ const e=s.e.slice(), own=s.own.slice(), sc=s.sc.slice(); e[i]=1; let got=0;
    for(const b of PP.EB[i]) if(PP.BE[b].every(x=>e[x])){ own[b]=s.p; sc[s.p]++; got++; }
    return { e, own, sc, p:got?s.p:1-s.p, last:i }; },
  result(s){ if(s.e.some(v=>!v)) return null; return s.sc[0]===s.sc[1]?{ draw:true }:{ win:s.sc[0]>s.sc[1]?0:1, why:`${Math.max(...s.sc)} carrés à ${Math.min(...s.sc)}` }; },
  sides:(e,b)=>PP.BE[b].reduce((a,x)=>a+e[x],0),
  /* Nombre de carrés que l'autre pourrait ramasser d'affilée si je joue i */
  gift(s, i){ const e=s.e.slice(); e[i]=1; let n=0, go=true;
    if(PP.EB[i].some(b=>PP.sides(e,b)===4)) return -1;
    while(go){ go=false; for(let x=0;x<PP.NE;x++){ if(e[x]) continue; if(PP.EB[x].some(b=>PP.sides(e,b)===3)){ e[x]=1; n+=PP.EB[x].filter(b=>PP.sides(e,b)===4).length; go=true; } } }
    return n; },
  /* Résolution exacte de la fin de partie (valeur = carrés gagnés en plus par celui qui joue) */
  solve(s, limit){ const e=s.e.slice(), cnt=PP.BE.map(b=>b.reduce((a,x)=>a+e[x],0)), memo=new Map(); let key=0, steps=0, dead=Date.now()+limit;
    e.forEach((v,i)=>{ if(v) key+=PP.P2[i]; });
    const step=i=>{ e[i]=1; key+=PP.P2[i]; let got=0; for(const b of PP.EB[i]) if(++cnt[b]===4) got++; return got; };
    const undo=i=>{ e[i]=0; key-=PP.P2[i]; for(const b of PP.EB[i]) cnt[b]--; };
    const rec=()=>{ const m=memo.get(key); if(m!==undefined) return m; if((++steps&4095)===0&&Date.now()>dead) throw 0;
      let best=-Infinity; for(let i=0;i<PP.NE;i++){ if(e[i]) continue; const g=step(i), v=g?g+rec():-rec(); undo(i); if(v>best) best=v; }
      if(best===-Infinity) best=0; memo.set(key,best); return best; };
    try{ let bestV=-Infinity, pick=[]; for(let i=0;i<PP.NE;i++){ if(e[i]) continue; const g=step(i), v=g?g+rec():-rec(); undo(i); if(v>bestV){ bestV=v; pick=[i]; } else if(v===bestV) pick.push(i); }
      return pick[rnd(pick.length)]; }catch(x){ return null; } }
});
const Pipo = Arena({
  key:"pp", name:"Pipopipette", sides:["🔵 Les bleus (commencent)","🔴 Les rouges"], sym:k=>k?"🔴":"🔵",
  rules:"À ton tour, trace un trait entre deux points voisins. Si ton trait <b>ferme un carré</b>, il est à toi et tu <b>rejoues</b>. Quand tous les traits sont tracés, celui ou celle qui a le plus de carrés gagne. Le piège : éviter de tracer le 3<sup>e</sup> côté d'un carré, sinon l'autre le ferme… et souvent toute une chaîne avec !",
  init:()=>PP.init(), moves:s=>PP.moves(s), apply:(s,i)=>PP.apply(s,i), turn:s=>s.p, result:s=>PP.result(s),
  count:(s,k)=>`${s.sc[k]} ◼︎`,
  hint:s=>s.last!=null&&PP.EB[s.last].some(b=>s.own[b]>=0)?"Carré fermé : on rejoue !":"",
  best:(s,lvl,ms)=>{ const free=ms, sides=b=>PP.sides(s.e,b), K=i=>ms.indexOf(i);
    const capt=free.filter(i=>PP.EB[i].some(b=>sides(b)===3)), safe=free.filter(i=>PP.EB[i].every(b=>sides(b)<2));
    const minGift=()=>{ let best=Infinity, pick=[]; for(const i of free){ const g=PP.gift(s,i); if(g<best){ best=g; pick=[i]; } else if(g===best) pick.push(i); } return pick[rnd(pick.length)]; };
    if(lvl==="facile"){ if(capt.length&&Math.random()<.6) return K(capt[rnd(capt.length)]); if(safe.length&&Math.random()<.6) return K(safe[rnd(safe.length)]); return rnd(ms.length); }
    if(lvl==="moyen"){ if(capt.length) return K(capt[0]); if(safe.length) return K(safe[rnd(safe.length)]); return rnd(ms.length); }
    const lim=lvl==="extreme"?18:11; if(free.length<=lim){ const x=PP.solve(s, lvl==="extreme"?2500:1200); if(x!=null) return K(x); }
    if(capt.length) return K(capt[0]); if(safe.length) return K(safe[rnd(safe.length)]); return K(minGift()); },
  view:(s,o)=>{ const N=PP.N, tg={}; o.ms.forEach((i,k)=>tg[i]=k); const cells=[];
    for(let R=0;R<=2*N;R++) for(let C=0;C<=2*N;C++){ const r=R>>1, c=C>>1;
      if(R%2===0&&C%2===0) cells.push(`<i class="ppd"></i>`);
      else if(R%2===0){ const i=r*N+c; cells.push(`<button ${tg[i]!==undefined?`data-mv="${tg[i]}"`:""} class="h ${s.e[i]?"on":""} ${s.last===i?"lst":""}" aria-label="Trait horizontal ${i}"></button>`); }
      else if(C%2===0){ const i=N*(N+1)+r*(N+1)+c; cells.push(`<button ${tg[i]!==undefined?`data-mv="${tg[i]}"`:""} class="v ${s.e[i]?"on":""} ${s.last===i?"lst":""}" aria-label="Trait vertical ${i}"></button>`); }
      else { const b=r*N+c, w=s.own[b]; cells.push(`<div class="bx" style="${w>=0?`background:${w?"rgba(255,92,92,.35)":"rgba(92,200,255,.35)"}`:""}">${w>=0?(w?"🔴":"🔵"):""}</div>`); } }
    const tpl=`repeat(${N},14px 1fr) 14px`;
    return `<div class="pp" style="grid-template-columns:${tpl};grid-template-rows:${tpl}">${cells.join("")}</div>`; }
});

/* =====================================================================
   Cinq en ligne : 15×15, les noirs commencent, 5 pierres (ou plus) alignées gagnent
   ===================================================================== */
const C5 = { N:15, D:[[0,1],[1,0],[1,1],[1,-1]],
  init:()=>({ b:Array(225).fill(-1), p:0, n:0, last:-1 }),
  moves:s=>{ const out=[]; for(let i=0;i<225;i++) if(s.b[i]<0) out.push(i); return out; },
  apply:(s,i)=>{ const b=s.b.slice(); b[i]=s.p; return { b, p:1-s.p, n:s.n+1, last:i }; },
  in:(r,c)=>r>=0&&r<15&&c>=0&&c<15,
  five(b, i, q){ const r=i/15|0, c=i%15;
    for(const [dr,dc] of C5.D){ const cells=[i]; for(const sg of [1,-1]){ let rr=r+dr*sg, cc=c+dc*sg; while(C5.in(rr,cc)&&b[rr*15+cc]===q){ cells.push(rr*15+cc); rr+=dr*sg; cc+=dc*sg; } } if(cells.length>=5) return cells; }
    return null; },
  result(s){ if(s.last<0) return null; const w=C5.five(s.b,s.last,s.b[s.last]); if(w) return { win:s.b[s.last], line:w }; return s.n>=225?{ draw:true }:null; },
  pat(n, open){ if(n>=5) return 1e6; if(!open) return 0; if(n===4) return open===2?1e5:1.2e4; if(n===3) return open===2?6e3:400; if(n===2) return open===2?300:40; return open===2?10:3; },
  /* Valeur d'une case vide pour le joueur q (ce que ça lui rapporte d'y jouer) */
  score(b, i, q){ const r=i/15|0, c=i%15; let t=0;
    for(const [dr,dc] of C5.D){ let n=1, open=0;
      for(const sg of [1,-1]){ let rr=r+dr*sg, cc=c+dc*sg; while(C5.in(rr,cc)&&b[rr*15+cc]===q){ n++; rr+=dr*sg; cc+=dc*sg; }
        if(C5.in(rr,cc)&&b[rr*15+cc]<0){ open++; const r2=rr+dr*sg, c2=cc+dc*sg; if(C5.in(r2,c2)&&b[r2*15+c2]===q) n+=.5; } }
      t+=C5.pat(Math.floor(n), open)+(n%1?C5.pat(Math.floor(n),open)*.4:0); }
    return t; },
  cands(b){ const out=[]; let any=false;
    for(let i=0;i<225;i++){ if(b[i]>=0){ any=true; continue; } const r=i/15|0, c=i%15; let near=false;
      for(let dr=-2;dr<=2&&!near;dr++) for(let dc=-2;dc<=2;dc++){ const rr=r+dr, cc=c+dc; if(C5.in(rr,cc)&&b[rr*15+cc]>=0){ near=true; break; } }
      if(near) out.push(i); }
    return any?out:[112]; },
  ranked(b, q, k){ return C5.cands(b).map(i=>[C5.score(b,i,q)+C5.score(b,i,1-q)*k, i]).sort((x,y)=>y[0]-x[0]); },
  evalPos(b, q){ let a=0, d=0; for(const i of C5.cands(b)){ a=Math.max(a,C5.score(b,i,q)); d=Math.max(d,C5.score(b,i,1-q)); } return a-d*.7; },
  nm(b, q, d, al, be){ const top=C5.ranked(b,q,.9).slice(0,d>1?7:6); let best=-Infinity;
    for(const [,i] of top){ if(C5.score(b,i,q)>=1e6) return 1e7; b[i]=q; const v=d<=1?-C5.evalPos(b,1-q):-C5.nm(b,1-q,d-1,-be,-al); b[i]=-1;
      if(v>best) best=v; if(best>al) al=best; if(al>=be) break; }
    return best; },
  best(s, lvl){ const b=s.b.slice(), q=s.p;
    if(lvl==="facile"){ const r=C5.ranked(b,q,.6); if(Math.random()<.3) return r[rnd(Math.min(r.length,12))][1]; return r[rnd(Math.min(r.length,4))][1]; }
    if(lvl==="moyen"){ const r=C5.ranked(b,q,.85); return r[rnd(Math.min(r.length,2))][1]; }
    const r=C5.ranked(b,q,1);
    if(lvl==="difficile"||r[0][0]>=1e5) return r[0][1];
    let best=-Infinity, pick=r[0][1];
    for(const [,i] of r.slice(0,9)){ if(C5.score(b,i,q)>=1e6) return i; b[i]=q; const v=-C5.nm(b,1-q,2,-Infinity,Infinity); b[i]=-1; if(v>best){ best=v; pick=i; } }
    return pick; }
};
const Cinq = Arena({
  key:"c5", name:"Cinq en ligne", sides:["⚫ Les noirs (commencent)","⚪ Les blancs"], sym:k=>k?"⚪":"⚫",
  rules:"Chacun son tour, pose une pierre sur un croisement libre. Le premier ou la première qui aligne <b>5 pierres</b> (ou plus) en ligne, en colonne ou en diagonale gagne. Pense à bloquer les lignes de 3 ouvertes de l'autre !",
  init:()=>C5.init(), moves:s=>C5.moves(s), apply:(s,i)=>C5.apply(s,i), turn:s=>s.p, result:s=>C5.result(s),
  best:(s,lvl,ms)=>ms.indexOf(C5.best(s,lvl)),
  view:(s,o)=>{ const tg={}; o.ms.forEach((i,k)=>tg[i]=k); const win=new Set(o.res&&o.res.line||[]);
    return `<div class="c5">${s.b.map((v,i)=>`<button ${tg[i]!==undefined?`data-mv="${tg[i]}"`:""} class="${s.last===i?"last":""} ${win.has(i)?"win":""}" aria-label="Croisement ${i}">${v>=0?`<span class="st s${v}"></span>`:""}</button>`).join("")}</div>`; }
});

/* =====================================================================
   Huit américain : 52 cartes, 7 chacun. Même couleur ou même valeur ; le 8 change la couleur.
   ===================================================================== */
const H8 = {
  SU:["♠","♥","♦","♣"], RK:["A","2","3","4","5","6","7","8","9","10","V","D","R"],
  lcg:r=>(Math.imul(r,1664525)+1013904223)>>>0,
  shuf(a, r){ for(let i=a.length-1;i>0;i--){ r=H8.lcg(r); const j=r%(i+1); [a[i],a[j]]=[a[j],a[i]]; } return r; },
  init(seed){ const d=[...Array(52).keys()]; let r=H8.shuf(d, seed>>>0||7); const h=[d.splice(0,7), d.splice(0,7)];
    let k=d.findIndex(c=>c%13!==7); const top=d.splice(k,1)[0];
    return { draw:d, disc:[top], h, p:0, suit:top/13|0, drew:false, pass:0, r, lack:[-1,-1] }; },
  ok(s, c){ const top=s.disc[s.disc.length-1]; return c%13===7||(c/13|0)===s.suit||c%13===top%13; },
  canDraw:s=>s.draw.length+s.disc.length>1,
  moves(s){ const out=[]; for(const c of s.h[s.p]){ if(!H8.ok(s,c)) continue; if(c%13===7) for(let su=0;su<4;su++) out.push({ c, su }); else out.push({ c }); }
    if(s.drew) return [...out,{ pass:1 }];
    if(!out.length) return [H8.canDraw(s)?{ d:1 }:{ pass:1 }];
    return out; },
  apply(s, m){ const n={ ...s, h:[s.h[0].slice(),s.h[1].slice()], draw:s.draw.slice(), disc:s.disc.slice(), lack:s.lack.slice() };
    if(m.d){ if(!n.draw.length){ const top=n.disc.pop(); n.draw=n.disc; n.disc=[top]; n.r=H8.shuf(n.draw,n.r); }
      n.h[s.p].push(n.draw.pop()); n.drew=true; n.lack[s.p]=s.suit; n.pass=0; return n; }
    if(m.pass){ n.p=1-s.p; n.drew=false; n.pass=s.pass+1; return n; }
    n.h[s.p].splice(n.h[s.p].indexOf(m.c),1); n.disc.push(m.c); n.suit=m.su!=null?m.su:m.c/13|0; n.p=1-s.p; n.drew=false; n.pass=0; n.lastC=m.c;
    if(n.lack[s.p]===(m.c/13|0)) n.lack[s.p]=-1;
    return n; },
  result(s){ for(const k of [0,1]) if(!s.h[k].length) return { win:k };
    if(s.pass>=2&&!H8.canDraw(s)){ const a=s.h[0].length, z=s.h[1].length; return a===z?{ draw:true, why:"plus de cartes à piocher" }:{ win:a<z?0:1, why:"moins de cartes en main" }; }
    return null; },
  best(s, lvl, ms){ if(lvl==="facile") return rnd(ms.length);
    const me=s.p, h=s.h[me], opp=s.h[1-me].length, bySuit=[0,1,2,3].map(su=>h.filter(c=>(c/13|0)===su&&c%13!==7).length);
    const favSuit=()=>{ let b=0; for(let su=1;su<4;su++) if(bySuit[su]>bySuit[b]) b=su; return b; };
    const plays=ms.map((m,k)=>[m,k]).filter(([m])=>m.c!=null);
    if(!plays.length) return 0;
    const val=([m])=>{ const eight=m.c%13===7, su=m.su!=null?m.su:m.c/13|0; let v=0;
      if(lvl==="moyen") return (eight?-5:0)+(eight&&su===favSuit()?3:0)+Math.random();
      v+=bySuit[su]*2;                                   /* garder la main dans une couleur que j'ai */
      if(eight) v+=(opp<=2||h.length<=2)?6:-12;          /* le 8 se garde pour la fin */
      if(eight&&su!==favSuit()) v-=4;
      if(lvl==="extreme"){ if(s.lack[1-me]===su) v+=7; if(opp===1&&s.lack[1-me]===su) v+=20; v+=(m.c%13)>=9?1:0; }
      return v+Math.random()*.5; };
    plays.sort((a,b)=>val(b)-val(a)); return plays[0][1]; },
  card:(c, cls="", attr="")=>`<button class="h8c ${(c/13|0)===1||(c/13|0)===2?"r":""} ${cls}" ${attr}>${H8.RK[c%13]}<i>${H8.SU[c/13|0]}</i></button>`
};
const Huit = Arena({
  key:"h8", name:"Huit américain", secret:true, sides:["🂠 Je commence","🂠 L'IA commence"], sym:k=>k?"🔹":"🔸",
  rules:"Chacun reçoit 7 cartes. À ton tour, pose une carte de <b>la même couleur</b> ou de <b>la même valeur</b> que celle du dessus. Le <b>8</b> se pose sur tout et te fait choisir la nouvelle couleur. Si tu ne peux pas jouer, tu pioches une carte : tu peux la poser si elle va, sinon tu passes. Le premier ou la première qui vide sa main gagne.",
  init:seed=>H8.init(seed), moves:s=>H8.moves(s), apply:(s,m)=>H8.apply(s,m), turn:s=>s.p, result:s=>H8.result(s),
  best:(s,lvl,ms)=>H8.best(s,lvl,ms),
  count:(s,k)=>`${s.h[k].length} 🂠`,
  onUi:(ui,v)=>{ ui.eight=v==="x"?null:+v.slice(1); },
  final:(s,names)=>s.h.some(h=>h.length)?`Cartes restantes : ${[0,1].map(k=>`${esc(names[k])} ${s.h[k].map(c=>H8.RK[c%13]+H8.SU[c/13|0]).join(" ")||"—"}`).join(" · ")}`:"",
  view:(s,o)=>{ const me=o.seat, top=s.disc[s.disc.length-1], idx={}; o.ms.forEach((m,k)=>{ if(m.c!=null&&m.su==null) idx[m.c]=k; });
    const drawK=o.ms.findIndex(m=>m.d), passK=o.ms.findIndex(m=>m.pass), eights=new Set(o.ms.filter(m=>m.su!=null).map(m=>m.c));
    const hand=[...s.h[me]].sort((a,b)=>(a/13|0)-(b/13|0)||a%13-b%13);
    const chooser=o.ui.eight!=null&&eights.has(o.ui.eight)?`<section class="panel"><p class="label">Le 8 : choisis la nouvelle couleur</p><div class="row">${[0,1,2,3].map(su=>{ const k=o.ms.findIndex(m=>m.c===o.ui.eight&&m.su===su); return `<button class="btn ${su===1||su===2?"sun":"alt"}" data-mv="${k}" style="font-size:24px">${H8.SU[su]}</button>`; }).join("")}</div></section>`:"";
    return `<div class="h8">${s.h[1-me].map(()=>`<span class="h8c bk"></span>`).join("")}</div>
      <div class="h8t"><button class="h8c big bk" ${drawK>=0?`data-mv="${drawK}"`:"disabled"} aria-label="Pioche" style="${drawK>=0?"outline:3px solid var(--gold)":""}"></button>
        ${H8.card(top,"big","disabled")}<span class="h8s" title="Couleur demandée" style="color:${s.suit===1||s.suit===2?"var(--red)":"var(--ink)"}">${H8.SU[s.suit]}</span></div>
      <p class="mute small" style="text-align:center;margin:0 0 6px">Pioche : ${s.draw.length} carte${s.draw.length>1?"s":""} · couleur demandée : ${H8.SU[s.suit]}</p>
      <div class="h8">${hand.map(c=>{ const k=idx[c], e=eights.has(c); return H8.card(c, (k!==undefined||e)?"ok":o.can?"off":"", k!==undefined?`data-mv="${k}"`:e?`data-ui="e${c}"`:"disabled"); }).join("")}</div>
      ${chooser}${passK>=0?`<button class="btn alt" data-mv="${passK}" style="margin-top:10px">${s.drew?"Garder la carte et passer":"Passer mon tour"}</button>`:""}`; },
  hint:(s,ms,o)=>o.can?(ms.some(m=>m.d)?"Aucune carte ne va : touche la pioche.":s.drew?"Tu as pioché : pose une carte si elle va, sinon passe.":""):""
});
