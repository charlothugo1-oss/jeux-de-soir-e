/* Arène : les jeux de plateau à deux du coin Solo.
   Échecs, Dames, Reversi et Dernière carte se jouent :
   contre l'IA (facile, moyen, difficile, extrême), à deux sur le même téléphone, ou en ligne (chacun son téléphone).
   Un coup = son numéro dans la liste des coups possibles : en ligne, on partage seulement la liste de ces numéros. */
GAMES.push(
  { id:"dcarte", cat:"solo", name:"Dernière carte", color:"#ff3d5e", min:0, max:1, net:true, desc:"Le jeu de cartes de couleurs : +2, +4, passe ton tour, inversion et joker. N'oublie pas de crier « Dernière carte ! ». Contre l'IA ou en ligne.", start:()=>DCarte.setup() }
);
/* Les jeux à deux qui ont déjà une IA apparaissent aussi dans la catégorie Solo */
GAMES.forEach(g=>{ if(["quatre","morpion","navale"].includes(g.id)) g.also=["solo"]; });
Object.assign(TITLES, { dcarte:["Dernière","carte"] });
Object.assign(ICONS, { dcarte:"🟥" });
Object.assign(NEON, { dcarte:"#ff3d5e" });

(()=>{ const st=document.createElement("style"); st.textContent=`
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
   Outils de cartes (jeu de 52, mélange avec une graine pour le mode en ligne), utilisés aussi par cartes.js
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

/* =====================================================================
   Dernière carte : 108 cartes de 4 couleurs (0 à 9, +2, Passe, Inversion), jokers et +4.
   À deux, l'inversion fait rejouer comme la Passe. On annonce « Dernière carte ! » en posant son avant-dernière carte,
   sinon on pioche 2 cartes de pénalité.
   ===================================================================== */
const DC = {
  CO:["#ff3d5e","#ffc53d","#3ddc84","#3d8bff"], CN:["rouge","jaune","vert","bleu"],
  DECK:(()=>{ const d=[]; for(let co=0;co<4;co++){ d.push({ co, v:"0" }); for(let k=0;k<2;k++){ for(let n=1;n<=9;n++) d.push({ co, v:""+n }); d.push({ co, v:"+2" },{ co, v:"⊘" },{ co, v:"⇄" }); } }
    for(let k=0;k<4;k++) d.push({ co:4, v:"★" },{ co:4, v:"+4" }); return d; })(),
  init(seed){ const d=[...Array(DC.DECK.length).keys()]; let r=H8.shuf(d, seed>>>0||9); const h=[d.splice(0,7), d.splice(0,7)];
    const k=d.findIndex(c=>DC.DECK[c].co<4&&/^\d$/.test(DC.DECK[c].v)); const top=d.splice(k,1)[0];
    return { draw:d, disc:[top], h, p:0, co:DC.DECK[top].co, drew:-1, pass:0, r, lack:[-1,-1], msg:"" }; },
  ok(s, c){ const x=DC.DECK[c], t=DC.DECK[s.disc[s.disc.length-1]]; return x.co===4||x.co===s.co||x.v===t.v; },
  canDraw:s=>s.draw.length+s.disc.length>1,
  moves(s){ const h=s.h[s.p], out=[], two=h.length===2;
    const add=m=>{ if(two){ out.push({ ...m, a:1 }, { ...m, a:0 }); } else out.push(m); };
    for(const c of (s.drew>=0?[s.drew]:h)){ if(!DC.ok(s,c)) continue; if(DC.DECK[c].co===4) for(let co=0;co<4;co++) add({ c, co }); else add({ c }); }
    if(s.drew>=0) return [...out,{ pass:1 }];
    out.push(DC.canDraw(s)?{ d:1 }:{ pass:1 });
    return out; },
  take(n, k, cnt){ for(let i=0;i<cnt;i++){ if(!n.draw.length){ if(n.disc.length<2) return; const top=n.disc.pop(); n.draw=n.disc; n.disc=[top]; n.r=H8.shuf(n.draw,n.r); } n.h[k].push(n.draw.pop()); } },
  apply(s, m){ const n={ ...s, h:[s.h[0].slice(),s.h[1].slice()], draw:s.draw.slice(), disc:s.disc.slice(), lack:s.lack.slice(), msg:"" }, p=s.p, o=1-p;
    if(m.d){ DC.take(n,p,1); const c=n.h[p][n.h[p].length-1]; n.drew=c; n.lack[p]=s.co; n.pass=0;
      if(c===undefined||!DC.ok(n,c)){ n.drew=-1; n.p=o; n.pass=s.pass+1; } return n; }
    if(m.pass){ n.p=o; n.drew=-1; n.pass=s.pass+1; return n; }
    n.h[p].splice(n.h[p].indexOf(m.c),1); n.disc.push(m.c); const x=DC.DECK[m.c]; n.co=x.co===4?m.co:x.co; n.drew=-1; n.pass=0; n.last=m.c;
    if(n.lack[p]===n.co) n.lack[p]=-1;
    if(n.h[p].length===1&&m.a===0){ DC.take(n,p,2); n.msg=`oubli:${p}`; } else if(n.h[p].length===1) n.msg=`dc:${p}`;
    if(x.v==="+2"){ DC.take(n,o,2); n.p=p; } else if(x.v==="+4"){ DC.take(n,o,4); n.p=p; } else if(x.v==="⊘"||x.v==="⇄") n.p=p; else n.p=o;
    if(!n.h[p].length) n.p=o;
    return n; },
  result(s){ for(const k of [0,1]) if(!s.h[k].length) return { win:k };
    if(s.pass>=4&&!DC.canDraw(s)){ const a=s.h[0].length, z=s.h[1].length; return a===z?{ draw:true, why:"plus de cartes à piocher" }:{ win:a<z?0:1, why:"moins de cartes en main" }; }
    return null; },
  best(s, lvl, ms){ const me=s.p, h=s.h[me], opp=s.h[1-me].length, forget=lvl==="facile"?.4:lvl==="moyen"?.1:0;
    const byCo=[0,1,2,3].map(co=>h.filter(c=>DC.DECK[c].co===co).length), fav=byCo.indexOf(Math.max(...byCo));
    const pick=k=>{ const m=ms[k]; if(m&&m.a!==undefined){ const want=Math.random()<forget?0:1; const j=ms.findIndex(x=>x.c===m.c&&x.co===m.co&&x.a===want); if(j>=0) return j; } return k; };
    const plays=ms.map((m,k)=>[m,k]).filter(([m])=>m.c!=null&&m.a!==0);
    if(!plays.length) return ms.findIndex(m=>m.d||m.pass);
    if(lvl==="facile") return pick(plays[rnd(plays.length)][1]);
    const val=([m])=>{ const x=DC.DECK[m.c], wild=x.co===4, co=wild?m.co:x.co, atk=x.v==="+2"||x.v==="+4"||x.v==="⊘"||x.v==="⇄"; let v=0;
      if(wild&&co!==fav) v-=6;
      if(lvl==="moyen") return (wild?-4:0)+(atk?1:0)+Math.random();
      v+=byCo[co]*2;
      if(wild) v+=(opp<=2||h.length<=2)?8:-10;
      if(atk) v+=opp<=3?9:2;
      if(x.v==="+4") v+=opp<=2?6:-3;
      if(lvl==="extreme"){ if(s.lack[1-me]===co) v+=6; if(/^\d$/.test(x.v)) v+=+x.v*.2; }
      return v+Math.random()*.5; };
    plays.sort((a,b)=>val(b)-val(a)); return pick(plays[0][1]); },
  card:(c, cls="", attr="")=>{ const x=DC.DECK[c]; return `<button class="dcc ${cls}" style="--k:${x.co<4?DC.CO[x.co]:"#222"}" ${attr}><b>${x.v}</b></button>`; }
};
(()=>{ const st=document.createElement("style"); st.textContent=`
.dcc{width:50px;height:74px;border-radius:10px;border:3px solid #fff;background:var(--k);color:#fff;display:flex;align-items:center;justify-content:center;font-family:Fredoka,sans-serif;font-weight:800;font-size:22px;box-shadow:0 4px 10px rgba(0,0,0,.35);padding:0;position:relative;overflow:hidden}
.dcc::before{content:"";position:absolute;inset:10px 6px;border-radius:50%;background:rgba(255,255,255,.22);transform:rotate(-25deg)}
.dcc b{position:relative;text-shadow:0 2px 0 rgba(0,0,0,.35)}
.dcc[style*="#222"]{background:conic-gradient(#ff3d5e 0 25%,#ffc53d 0 50%,#3ddc84 0 75%,#3d8bff 0)}
.dcc.big{width:72px;height:104px;font-size:30px}.dcc.off{opacity:.45}.dcc.ok{outline:3px solid var(--gold);transform:translateY(-4px)}
.dcc.bk{background:#1b1340;width:34px;height:50px;border-width:2px}.dcc.bk::before{background:var(--red);inset:12px 4px}
`; document.head.appendChild(st); })();
const DCarte = Arena({
  key:"dc", name:"Dernière carte", secret:true, sides:["🙂 Je commence","🤖 L'IA commence"], sym:k=>k?"🔹":"🔸",
  rules:"Chacun reçoit 7 cartes. Pose une carte de <b>la même couleur</b> ou du <b>même symbole</b> que celle du dessus. <b>+2</b> et <b>+4</b> font piocher l'autre (et tu rejoues), <b>⊘</b> le fait passer, <b>⇄</b> aussi à deux. Le <b>joker ★</b> et le +4 choisissent la couleur. Tu peux toujours piocher une carte ; si elle va, tu peux la poser. Quand tu poses ton avant-dernière carte, coche « Dernière carte ! », sinon tu pioches 2 cartes. Le premier ou la première qui vide sa main gagne.",
  init:seed=>DC.init(seed), moves:s=>DC.moves(s), apply:(s,m)=>DC.apply(s,m), turn:s=>s.p, result:s=>DC.result(s),
  best:(s,lvl,ms)=>DC.best(s,lvl,ms),
  count:(s,k)=>`${s.h[k].length} 🂠`,
  onUi:(ui,v)=>{ if(v==="ann") ui.ann=!ui.ann; else ui.wild=v==="x"?null:+v.slice(1); },
  view:(s,o)=>{ const me=o.seat, top=s.disc[s.disc.length-1], two=s.h[me].length===2, want=o.ui.ann?1:0, idx={};
    o.ms.forEach((m,k)=>{ if(m.c!=null&&m.co==null&&(m.a===undefined||m.a===want)) idx[m.c]=k; });
    const wilds=new Set(o.ms.filter(m=>m.co!=null).map(m=>m.c)), drawK=o.ms.findIndex(m=>m.d), passK=o.ms.findIndex(m=>m.pass);
    const hand=[...s.h[me]].sort((a,b)=>DC.DECK[a].co-DC.DECK[b].co||(DC.DECK[a].v>DC.DECK[b].v?1:-1));
    const chooser=o.ui.wild!=null&&wilds.has(o.ui.wild)?`<section class="panel"><p class="label">Choisis la couleur</p><div class="row">${[0,1,2,3].map(co=>{ const k=o.ms.findIndex(m=>m.c===o.ui.wild&&m.co===co&&(m.a===undefined||m.a===want)); return `<button class="btn" data-mv="${k}" style="background:${DC.CO[co]};color:#14102e">${DC.CN[co]}</button>`; }).join("")}</div></section>`:"";
    const msg=s.msg&&s.msg.split(":"), who=msg?(+msg[1]===me?"Tu":"L'autre"):"";
    return `<div class="h8">${s.h[1-me].map(()=>`<span class="dcc bk"></span>`).join("")}</div>
      <div class="h8t"><button class="dcc big bk" ${drawK>=0?`data-mv="${drawK}"`:"disabled"} aria-label="Pioche" style="${drawK>=0?"outline:3px solid var(--gold)":""}"></button>
        ${DC.card(top,"big","disabled")}<span class="h8s" title="Couleur demandée" style="background:${DC.CO[s.co]};color:#14102e;font-weight:800;font-size:16px">${DC.CN[s.co]}</span></div>
      ${msg?`<p class="note" style="margin:0 0 6px">${msg[0]==="oubli"?`${who} as oublié de dire « Dernière carte ! » : +2 cartes.`.replace("L'autre as","L'autre a"):`📣 ${who==="Tu"?"Tu cries":"L'autre crie"} « Dernière carte ! »`}</p>`:""}
      <div class="h8">${hand.map(c=>{ const k=idx[c], w=wilds.has(c); return DC.card(c, (k!==undefined||w)?"ok":o.can?"off":"", k!==undefined?`data-mv="${k}"`:w?`data-ui="w${c}"`:"disabled"); }).join("")}</div>
      ${chooser}
      ${o.can&&two?`<button class="btn ${o.ui.ann?"sun":"alt"}" data-ui="ann" style="margin-top:10px">${o.ui.ann?"✅":"⬜"} Dernière carte !</button>`:""}
      ${passK>=0?`<button class="btn alt" data-mv="${passK}" style="margin-top:10px">${s.drew>=0?"Garder la carte et passer":"Passer mon tour"}</button>`:""}`; },
  hint:(s,ms,o)=>o.can&&s.drew>=0?"Tu as pioché une carte qui va : pose-la ou garde-la.":""
});
