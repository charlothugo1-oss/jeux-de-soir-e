/* Jeux de cartes contre l'IA : Bataille, Président et Rami (Belote et Tarot dans belote-tarot.js).
   Tout se joue sur ce téléphone, sans internet. Les IA ont 4 niveaux (sauf la Bataille, qui est du pur hasard). */
GAMES.push(
  { id:"bataille", cat:"solo", name:"Bataille", color:"#5cc8ff", min:0, max:1, desc:"Le grand classique : la plus forte carte gagne le pli, et en cas d'égalité… bataille ! Contre l'IA, en manuel ou en automatique.", start:()=>Bataille.setup() },
  { id:"president", cat:"solo", name:"Président", color:"#ffc53d", min:0, max:1, desc:"Débarrasse-toi de tes cartes avant les 3 IA pour devenir Président. Le Trou donne ses meilleures cartes à la manche suivante !", start:()=>President.setup() },
  { id:"rami", cat:"solo", name:"Rami", color:"#3ddc84", min:0, max:1, desc:"Pioche, défausse, et range toute ta main en suites et en brelans avant les IA.", start:()=>Rami.setup() }
);
Object.assign(TITLES, { bataille:["La","Bataille"], president:["Le","Président"], rami:["Le","Rami"] });
Object.assign(ICONS, { bataille:"⚔️", president:"👑", rami:"🃏" });
Object.assign(NEON, { bataille:"#5cc8ff", president:"#ffc53d", rami:"#3ddc84" });

(()=>{ const st=document.createElement("style"); st.textContent=`
.h8c.sm{width:40px;height:58px;font-size:16px;border-radius:7px}.h8c.sm i{font-size:17px}
.h8c.sel{outline:3px solid var(--gold);transform:translateY(-8px)}
.h8c.xs{width:30px;height:44px;font-size:12px;border-radius:6px}.h8c.xs i{font-size:13px}
.tbl{display:grid;grid-template-columns:1fr 1.2fr 1fr;grid-template-rows:auto auto auto;gap:6px;align-items:center;justify-items:center;width:min(100%,460px);margin:8px auto;padding:10px;border-radius:22px;background:radial-gradient(circle,#1f7a4a,#0f4d2d);box-shadow:inset 0 2px 12px rgba(0,0,0,.5);min-height:250px}
.tbl .who{font-size:12px;font-weight:700;text-align:center;color:#fff;line-height:1.2;padding:4px 8px;border-radius:999px;background:rgba(0,0,0,.25)}
.tbl .who.on{background:var(--gold);color:var(--dark)}
.tbl .mid{grid-column:2;grid-row:2;display:grid;grid-template-columns:repeat(3,auto);grid-template-rows:repeat(3,auto);gap:2px;align-items:center;justify-items:center}
.tbl .slot{min-width:40px;min-height:58px;display:flex;gap:2px}
.hand{display:flex;flex-wrap:wrap;gap:5px;justify-content:center;margin:8px auto;width:min(100%,470px)}
.hand .grp{display:flex;gap:2px;padding:3px;border-radius:10px}.hand .grp.mld{background:rgba(61,220,132,.25);outline:2px solid #3ddc84}
.scoreb{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin:6px auto;width:min(100%,470px)}
.scoreb span{padding:5px 10px;border-radius:999px;background:rgba(255,255,255,.06);border:1px solid var(--line);font-weight:700;font-size:13px}
.scoreb .on{background:var(--gold);color:var(--dark);border-color:var(--gold)}
`; document.head.appendChild(st); })();

/* ---------- Outils de cartes communs ---------- */
const TB = {
  SU:["♠","♥","♦","♣"], red:su=>su===1||su===2,
  card:(lab, su, cls="", attr="")=>`<button class="h8c ${TB.red(su)?"r":""} ${cls}" ${attr}>${lab}<i>${TB.SU[su]}</i></button>`,
  backs:(n, max=12)=>`<span style="display:inline-flex;gap:1px">${Array.from({length:Math.min(n,max)},()=>`<span class="h8c bk" style="width:12px;height:20px;border-width:1px"></span>`).join("")}</span>`,
  /* Table à 4 places : 0 = moi (en bas), 1 = gauche, 2 = en face, 3 = droite. who[k] = étiquette, mid[k] = carte posée */
  table(who, mid, on){ const pos=[[3,2],[2,1],[1,2],[2,3]];
    return `<div class="tbl">${who.map((w,k)=>w==null?"":`<div class="who ${on===k?"on":""}" style="grid-row:${pos[k][0]};grid-column:${pos[k][1]}">${w}</div>`).join("")}
      <div class="mid">${[2,1,3,0].map(k=>{ const rc={0:[3,2],1:[2,1],2:[1,2],3:[2,3]}[k]; return `<div class="slot" style="grid-row:${rc[0]};grid-column:${rc[1]}">${mid[k]||""}</div>`; }).join("")}</div></div>`; },
  later(tok, ms, f){ setTimeout(()=>{ if(tok===TB.tok) f(); }, ms); },
  tok:0
};
const cardsLvlLabel = l => (LVLS.find(x=>x[0]===l)||[])[1]||"";

/* =====================================================================
   Bataille
   ===================================================================== */
const Bataille = {
  cfg: Object.assign({ deck:52 }, store.get("bt-cfg",{})),
  RK:["2","3","4","5","6","7","8","9","10","V","D","R","A"],
  setup(){ const c=this.cfg;
    render(`${hdr("Bataille")}<section class="panel"><p style="margin:0">Chacun retourne la carte du dessus de son paquet : la plus forte remporte les deux (l'As est la plus forte). En cas d'égalité, c'est la <b>bataille</b> : chacun pose une carte cachée puis une carte visible, et la plus forte rafle tout. Celui ou celle qui récupère toutes les cartes gagne. C'est un jeu de pur hasard : pas de niveau d'IA ici !</p></section>
      <section class="panel"><p class="label">Jeu de cartes</p><div class="chips"><button class="chip ${c.deck===52?"on":""}" data-d="52">52 cartes</button><button class="chip ${c.deck===32?"on":""}" data-d="32">32 cartes (plus rapide)</button></div></section>
      <button class="btn" id="go">Distribuer</button>`);
    onBack(home);
    app.querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>{ c.deck=+b.dataset.d; store.set("bt-cfg",c); this.setup(); });
    $("#go").onclick=()=>this.start(); },
  start(){ const min=this.cfg.deck===32?5:0, d=shuffle([...Array(4*(13-min)).keys()].map(i=>({ su:i%4, r:min+(i/4|0) })));
    this.P=[d.filter((_,i)=>i%2===0), d.filter((_,i)=>i%2===1)]; this.table=[]; this.turns=0; this.msg=""; this.auto=false; this.over=null; this.wins=this.wins||[0,0]; TB.tok++; this.draw(); },
  flip(){ if(this.over) return; const [A,B]=this.P, pile=[], show=[[],[]]; let war=0;
    for(;;){ if(!A.length||!B.length) break; const a=A.shift(), b=B.shift(); pile.push(a,b); show[0].push(a); show[1].push(b);
      if(a.r!==b.r){ const w=a.r>b.r?0:1; this.P[w].push(...shuffle(pile)); this.msg=war?`⚔️ Bataille ! ${w?"L'IA":"Tu"} rafle${w?"":"s"} ${pile.length} cartes.`:`${w?"L'IA":"Tu"} gagne${w?"":"s"} le pli.`; break; }
      war++; if(!A.length||!B.length) break; pile.push(A.shift(), B.shift()); show[0].push(null); show[1].push(null); }
    this.table=show; this.turns++;
    if(!A.length||!B.length||this.turns>=1500){ const w=A.length===B.length?-1:A.length>B.length?0:1; this.over={ w }; if(w>=0) this.wins[w]++; w===0?SFX.win():SFX.end(); }
    else SFX.flip();
    this.draw(); },
  draw(){ const [A,B]=this.P, c=(x)=>x?TB.card(this.RK[x.r],x.su,"sm","disabled"):`<span class="h8c sm bk"></span>`;
    render(`${hdr("Bataille")}
      <div class="scoreb"><span>🤖 IA · ${B.length} cartes · 🏆 ${this.wins[1]}</span></div>
      <div class="tbl" style="grid-template-columns:1fr;min-height:200px"><div style="display:flex;gap:4px">${(this.table[1]||[]).map(c).join("")||`<span class="mute small">…</span>`}</div>
        <div class="who">${esc(this.msg||"Retourne ta carte !")}</div><div style="display:flex;gap:4px">${(this.table[0]||[]).map(c).join("")||`<span class="mute small">…</span>`}</div></div>
      <div class="scoreb"><span class="on">👤 ${esc(S.players[0]||"Toi")} · ${A.length} cartes · 🏆 ${this.wins[0]}</span></div>
      ${this.over?`<div class="secret ${this.over.w===0?"shown":"imp"} pop"><div class="big">${this.over.w===0?"Tu gagnes la bataille !":this.over.w===1?"L'IA gagne":"Égalité"}</div><p style="margin:0">${this.turns} plis</p></div>
        <div class="row"><button class="btn alt" id="menu">Réglages</button><button class="btn" id="again">Rejouer</button></div>`
      :`<div class="row"><button class="btn alt" id="auto">${this.auto?"⏸️ Pause":"⏩ Automatique"}</button><button class="btn sun" id="flip">🂠 Retourner</button></div>`}`);
    onBack(()=>{ TB.tok++; this.setup(); });
    const on=(id,f)=>{ const b=$(id); if(b) b.onclick=f; };
    on("#flip",()=>{ this.auto=false; TB.tok++; this.flip(); });
    on("#auto",()=>{ this.auto=!this.auto; TB.tok++; this.draw(); });
    on("#menu",()=>this.setup()); on("#again",()=>this.start());
    if(this.auto&&!this.over){ const t=TB.tok; TB.later(t,350,()=>this.flip()); } }
};

/* =====================================================================
   Président : 4 joueurs, 52 cartes. Du 3 (le plus faible) au 2 (le plus fort).
   ===================================================================== */
const PR = {
  RK:["A","2","3","4","5","6","7","8","9","10","V","D","R"],
  str:c=>{ const r=c%13; return r===0?11:r===1?12:r-2; },
  TITLE:["👑 Président","🎩 Vice-président","🥉 Vice-trou","🕳️ Trou"],
  NAMES:["IA Renard","IA Panda","IA Grenouille"]
};
const President = {
  setup(){ render(`${hdr("Président")}<section class="panel"><p style="margin:0">Toutes les cartes sont distribuées entre toi et 3 IA. Le premier joueur pose 1, 2, 3 ou 4 cartes de même valeur. Les suivants doivent poser <b>autant de cartes, plus fortes</b>, ou passer. Ordre : 3 &lt; 4 &lt; … &lt; R &lt; As &lt; <b>2</b>. Un 2 ferme le pli. Quand tout le monde a passé, le dernier à avoir joué recommence. Le premier qui n'a plus de cartes devient <b>Président</b>, le dernier est le <b>Trou</b>. À la manche suivante, le Trou donne ses 2 meilleures cartes au Président, qui lui rend ses 2 plus faibles (1 carte entre Vice-président et Vice-trou).</p></section>
      ${lvlPanel("pr")}<button class="btn" id="go">Distribuer</button>`);
    onBack(home); bindLvl("pr",()=>this.setup()); $("#go").onclick=()=>{ this.lvl=lvlOf("pr"); this.pts=[0,0,0,0]; this.rank=null; this.manche=0; this.deal(); }; },
  names(){ return [S.players[0]||"Toi", ...PR.NAMES]; },
  deal(){ TB.tok++; this.manche++; const d=shuffle([...Array(52).keys()]); this.H=[0,1,2,3].map(k=>d.slice(k*13,k*13+13));
    this.ex=[];
    if(this.rank){ const [p,v,vt,t]=this.rank, give=(from,to,n,best)=>{ const h=this.H[from].sort((a,b)=>PR.str(a)-PR.str(b)); const cards=best?h.splice(h.length-n,n):h.splice(0,n); this.H[to].push(...cards); this.ex.push(`${this.names()[from]} donne ${cards.map(c=>PR.RK[c%13]+TB.SU[c/13|0]).join(" ")} à ${this.names()[to]}`); };
      give(t,p,2,true); give(p,t,2,false); give(vt,v,1,true); give(v,vt,1,false); }
    this.sort(); this.done=[]; this.cur=null; this.passed=new Set(); this.lastBy=-1; this.turn=this.rank?this.rank[3]:this.H.findIndex(h=>h.includes(39+2)); this.sel=[]; this.log=[];
    this.phase=this.ex.length?"ex":"play"; this.draw(); },
  sort(){ this.H.forEach(h=>h.sort((a,b)=>PR.str(a)-PR.str(b)||a-b)); },
  /* Coups possibles : tableaux de cartes de même valeur, de la bonne taille et plus forts */
  plays(k){ const h=this.H[k], by={}; h.forEach(c=>(by[PR.str(c)]=by[PR.str(c)]||[]).push(c)); const out=[];
    for(const s in by){ const g=by[s]; if(this.cur){ if(+s>this.cur.s&&g.length>=this.cur.n) out.push(g.slice(0,this.cur.n)); } else for(let n=1;n<=g.length;n++) out.push(g.slice(0,n)); }
    return out; },
  active(){ return [0,1,2,3].filter(k=>!this.done.includes(k)); },
  play(k, cards){ const nm=this.names()[k];
    if(!cards){ this.passed.add(k); this.say(`${nm} passe.`); }
    else { cards.forEach(c=>this.H[k].splice(this.H[k].indexOf(c),1)); this.cur={ s:PR.str(cards[0]), n:cards.length, cards, by:k }; this.lastBy=k;
      this.say(`${nm} pose ${cards.map(c=>PR.RK[c%13]+TB.SU[c/13|0]).join(" ")}.`);
      if(!this.H[k].length){ this.done.push(k); this.say(`🎉 ${nm} n'a plus de cartes : ${PR.TITLE[this.done.length-1]} !`); } }
    if(this.active().length<=1){ this.done.push(...this.active()); return this.endRound(); }
    const closed=cards&&PR.str(cards[0])===12;
    const others=this.active().filter(x=>x!==this.lastBy&&!this.passed.has(x));
    if(closed||!others.length){ /* pli terminé */ let lead=this.lastBy; if(this.done.includes(lead)){ do{ lead=(lead+1)%4; } while(this.done.includes(lead)); }
      this.say(closed?"Le 2 ferme le pli.":"Tout le monde passe : nouveau pli."); this.cur=null; this.passed=new Set(); this.turn=lead; }
    else { let t=k; do{ t=(t+1)%4; } while(this.done.includes(t)||this.passed.has(t)); this.turn=t; }
    this.sel=[]; this.draw(); },
  say(t){ this.log.push(t); if(this.log.length>6) this.log.shift(); },
  endRound(){ this.rank=this.done.slice(0,4); this.rank.forEach((k,i)=>this.pts[k]+=3-i); this.phase="end"; this.rank[0]===0?SFX.win():this.rank[3]===0?SFX.bad():SFX.end(); this.draw(); },
  ai(k){ const ps=this.plays(k), L=this.lvl, h=this.H[k], cnt={}; h.forEach(c=>cnt[PR.str(c)]=(cnt[PR.str(c)]||0)+1);
    if(!ps.length) return null;
    if(L==="facile") return Math.random()<.25&&this.cur?null:ps[rnd(ps.length)];
    const whole=ps.filter(g=>cnt[PR.str(g[0])]===g.length), low=a=>a.sort((x,y)=>PR.str(x[0])-PR.str(y[0]))[0];
    if(L==="moyen") return low(ps);
    const fewLeft=h.length<=5, minOpp=Math.min(...this.active().filter(x=>x!==k).map(x=>this.H[x].length));
    if(!this.cur){ /* j'ouvre : le plus gros groupe de petites cartes */
      const g=whole.filter(g=>PR.str(g[0])<9).sort((a,b)=>b.length-a.length||PR.str(a[0])-PR.str(b[0]));
      if(L==="extreme"&&h.length<=4&&whole.length<=2){ const strong=whole.sort((a,b)=>PR.str(b[0])-PR.str(a[0]))[0]; if(strong&&PR.str(strong[0])>=11) return strong; }
      return g[0]||low(whole.length?whole:ps); }
    let cand=whole.length?whole:ps; if(!fewLeft) cand=cand.filter(g=>PR.str(g[0])<11||minOpp<=3);
    if(!cand.length) return null;
    const pick=low(cand);
    if(L==="extreme"&&!fewLeft&&PR.str(pick[0])>=9&&this.cur.s<6&&minOpp>4) return null;
    return pick; },
  step(){ if(this.phase!=="play") return; const k=this.turn; if(k===0) return;
    const t=TB.tok; TB.later(t,700,()=>this.play(k,this.ai(k))); },
  draw(){ const nm=this.names(), me=this.H[0], ph=this.phase;
    const ok=this.sel.length&&this.plays(0).some(g=>g.length===this.sel.length&&PR.str(g[0])===PR.str(this.sel[0]))&&this.sel.every(c=>PR.str(c)===PR.str(this.sel[0]));
    const who=[0,1,2,3].map(k=>`${k?"🤖 ":""}${esc(nm[k])}${k?` · ${this.H[k].length} 🂠`:""}${this.done.includes(k)?" ✅":""}${this.passed.has(k)?" · passe":""}`);
    const mid={}; if(this.cur) mid[this.cur.by]=this.cur.cards.map(c=>TB.card(PR.RK[c%13],c/13|0,"xs","disabled")).join("");
    render(`${hdr("Président")}
      <div class="scoreb">${[0,1,2,3].map(k=>`<span>${esc(nm[k])} · ${this.pts[k]} pts</span>`).join("")}</div>
      ${TB.table(who, mid, ph==="play"?this.turn:-1)}
      <p class="note" style="margin:0">${this.log.slice(-3).map(esc).join("<br>")||`Manche ${this.manche} · niveau ${cardsLvlLabel(this.lvl)}`}</p>
      ${ph==="ex"?`<section class="panel"><p class="label">Échange des cartes</p>${this.ex.map(e=>`<p class="small" style="margin:0 0 4px">${esc(e)}</p>`).join("")}</section><button class="btn sun" id="goex">C'est parti</button>`:""}
      ${ph==="end"?`<section class="panel"><p class="label">Fin de la manche ${this.manche}</p><ul class="list">${this.rank.map((k,i)=>`<li><span>${PR.TITLE[i]}</span><span>${esc(nm[k])}</span></li>`).join("")}</ul></section>
        <div class="row"><button class="btn alt" id="menu">Arrêter</button><button class="btn" id="next">Manche suivante</button></div>`:""}
      <div class="hand">${me.map(c=>TB.card(PR.RK[c%13],c/13|0,`${this.sel.includes(c)?"sel":""}`,`data-c="${c}"`)).join("")}</div>
      ${ph==="play"&&this.turn===0&&!this.done.includes(0)?`<div class="row"><button class="btn alt" id="pass" ${this.cur?"":"disabled"}>Passer</button><button class="btn sun" id="play" ${ok?"":"disabled"}>Poser ${this.sel.length||""}</button></div>
        <p class="note">${this.cur?`Pose ${this.cur.n} carte${this.cur.n>1?"s":""} plus forte${this.cur.n>1?"s":""} que ${PR.RK[this.cur.cards[0]%13]}, ou passe.`:"À toi d'ouvrir : touche 1 à 4 cartes de même valeur."}</p>`:ph==="play"?`<p class="note">${this.done.includes(0)?"Tu as fini ! Les IA terminent la manche…":`${esc(nm[this.turn])} réfléchit…`}</p>`:""}`);
    onBack(()=>{ TB.tok++; this.setup(); });
    const on=(id,f)=>{ const b=$(id); if(b) b.onclick=f; };
    app.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{ if(ph!=="play"||this.turn!==0) return; const c=+b.dataset.c;
      if(this.sel.includes(c)) this.sel=this.sel.filter(x=>x!==c); else { if(this.sel.length&&PR.str(this.sel[0])!==PR.str(c)) this.sel=[]; this.sel.push(c); } SFX.tap(); this.draw(); });
    on("#play",()=>{ SFX.flip(); this.play(0,this.sel.slice()); }); on("#pass",()=>this.play(0,null));
    on("#goex",()=>{ this.phase="play"; this.draw(); });
    on("#next",()=>this.deal()); on("#menu",()=>this.setup());
    this.step(); }
};

/* =====================================================================
   Rami : 13 cartes, on pioche puis on jette. Gagne qui range toute sa main en combinaisons
   (suites de 3 cartes ou plus de même couleur, brelans ou carrés de couleurs différentes).
   ===================================================================== */
const RM = {
  RK:["A","2","3","4","5","6","7","8","9","10","V","D","R"],
  val:c=>{ const r=c%13; return r===0?1:r>=9?10:r+1; },
  /* Meilleur rangement : renvoie { dead (points non rangés), melds:[[cartes]], left:[cartes] } */
  arrange(cards){ const cs=[...cards].sort((a,b)=>a%52-b%52), memo=new Map();
    const rec=list=>{ if(!list.length) return { dead:0, melds:[], left:[] }; const key=list.join(","); if(memo.has(key)) return memo.get(key);
      const [c,...rest]=list, cv=c%52, su=cv/13|0, r=cv%13;
      let best=(()=>{ const x=rec(rest); return { dead:x.dead+RM.val(c), melds:x.melds, left:[c,...x.left] }; })();
      const tryMeld=m=>{ const remain=[...rest]; for(const x of m.slice(1)){ const i=remain.indexOf(x); remain.splice(i,1); } const x=rec(remain); if(x.dead<best.dead) best={ dead:x.dead, melds:[m,...x.melds], left:x.left }; };
      /* brelans / carrés de couleurs différentes */
      const same=rest.filter(x=>x%13===r%13&&(x%52/13|0)!==su), seen=new Set([su]), uniq=[]; same.forEach(x=>{ const s2=x%52/13|0; if(!seen.has(s2)){ seen.add(s2); uniq.push(x); } });
      if(uniq.length>=2){ for(let i=0;i<uniq.length;i++) for(let j=i+1;j<uniq.length;j++){ tryMeld([c,uniq[i],uniq[j]]); for(let k=j+1;k<uniq.length;k++) tryMeld([c,uniq[i],uniq[j],uniq[k]]); } }
      /* suites : c est la plus petite carte de la suite (l'As peut aussi finir une suite après le Roi) */
      const find=(rr)=>rest.find(x=>x%52===su*13+rr);
      let run=[c]; for(let nr=r+1; nr<=12; nr++){ const x=find(nr); if(x==null) break; run=[...run,x]; if(run.length>=3) tryMeld(run); }
      if(r===0){ let hi=[c]; for(let nr=12; nr>=1; nr--){ const x=find(nr); if(x==null) break; hi=[...hi,x]; if(hi.length>=3) tryMeld(hi); } }
      memo.set(key,best); return best; };
    return rec(cs); },
  /* Avec 14 cartes en main : quelle carte jeter pour garder le moins de points libres ? */
  bestDiscard(h){ let best=null; for(const c of new Set(h)){ const rest=h.filter((x,i)=>i!==h.indexOf(c)), a=RM.arrange(rest); if(!best||a.dead<best.dead||(a.dead===best.dead&&RM.val(c)>RM.val(best.c))) best={ c, dead:a.dead }; } return best; },
  NAMES:["IA Renard","IA Panda","IA Grenouille"]
};
const Rami = {
  cfg: Object.assign({ ais:1 }, store.get("rm-cfg",{})),
  setup(){ const c=this.cfg;
    render(`${hdr("Rami")}<section class="panel"><p style="margin:0">Chacun reçoit 13 cartes. À ton tour, <b>pioche</b> une carte (dans la pioche ou la dernière carte jetée), puis <b>jette</b> une carte. Range ta main en <b>suites</b> (3 cartes ou plus qui se suivent dans la même couleur, l'As avant le 2 ou après le Roi) et en <b>brelans ou carrés</b> (même valeur, couleurs différentes). Quand toute ta main est rangée au moment de jeter, crie <b>Rami !</b> et tu gagnes la manche. Les autres comptent leurs cartes non rangées.</p></section>
      ${lvlPanel("rm")}
      <section class="panel"><p class="label">Adversaires</p><div class="chips">${[1,2,3].map(n=>`<button class="chip ${c.ais===n?"on":""}" data-ai="${n}">${n} IA</button>`).join("")}</div></section>
      <button class="btn" id="go">Distribuer</button>`);
    onBack(home); bindLvl("rm",()=>this.setup());
    app.querySelectorAll("[data-ai]").forEach(b=>b.onclick=()=>{ c.ais=+b.dataset.ai; store.set("rm-cfg",c); this.setup(); });
    $("#go").onclick=()=>{ this.lvl=lvlOf("rm"); this.pts=Array(c.ais+1).fill(0); this.deal(); }; },
  names(){ return [S.players[0]||"Toi", ...RM.NAMES.slice(0,this.cfg.ais)]; },
  deal(){ TB.tok++; const n=this.cfg.ais+1, d=shuffle([...Array(n>2?104:52).keys()]);
    this.H=Array.from({length:n},(_,k)=>d.splice(0,13)); this.pile=d; this.disc=[this.pile.pop()]; this.turn=0; this.phase="draw"; this.sel=null; this.over=null; this.log=[]; this.taken=Array.from({length:n},()=>[]);
    this.sortMine(); this.draw(); },
  sortMine(){ this.H[0].sort((a,b)=>(a%52)-(b%52)); },
  say(t){ this.log.push(t); if(this.log.length>5) this.log.shift(); },
  drawCard(k, fromDisc){ const nm=this.names()[k];
    if(fromDisc){ const c=this.disc.pop(); this.H[k].push(c); this.taken[k].push(c); this.say(`${nm} prend ${RM.RK[c%13]}${TB.SU[c%52/13|0]} dans la défausse.`); }
    else { if(!this.pile.length){ const top=this.disc.pop(); this.pile=shuffle(this.disc); this.disc=[top]; } this.H[k].push(this.pile.pop()); this.say(`${nm} pioche.`); } },
  discard(k, c){ const h=this.H[k]; h.splice(h.indexOf(c),1); this.disc.push(c); const nm=this.names()[k];
    this.say(`${nm} jette ${RM.RK[c%13]}${TB.SU[c%52/13|0]}.`);
    if(RM.arrange(h).dead===0){ this.over={ w:k }; const loss=this.H.map((hh,j)=>j===k?0:RM.arrange(hh).dead); this.loss=loss; this.pts[k]+=loss.reduce((a,b)=>a+b,0); k===0?SFX.win():SFX.end(); this.draw(); return; }
    this.turn=(k+1)%this.H.length; this.phase="draw"; this.sel=null; this.draw(); },
  ai(k){ const h=this.H[k], L=this.lvl, top=this.disc[this.disc.length-1];
    let take=false;
    if(L==="facile") take=Math.random()<.3;
    else { const now=RM.arrange(h).dead, withTop=RM.bestDiscard([...h,top]);
      take=L==="moyen"?withTop.dead<now-(RM.val(top)>5?2:0)&&withTop.c!==top:withTop.dead<now-1&&withTop.c!==top; }
    this.drawCard(k, take);
    let c;
    if(L==="facile"){ const a=RM.arrange(this.H[k]); c=(a.left.length?a.left:this.H[k])[rnd((a.left.length?a.left:this.H[k]).length)]; }
    else if(L==="moyen"){ const a=RM.arrange(this.H[k]); c=a.left.length?a.left.sort((x,y)=>RM.val(y)-RM.val(x))[0]:this.H[k][0]; }
    else { c=RM.bestDiscard(this.H[k]).c;
      if(L==="extreme"){ const next=(k+1)%this.H.length, wants=this.taken[next]; const cand=RM.arrange(this.H[k]).left.filter(x=>!wants.some(w=>w%13===x%13||(w%52/13|0)===(x%52/13|0)&&Math.abs(w%13-x%13)<=2));
        const keepDead=RM.bestDiscard(this.H[k]).dead; const alt=cand.map(x=>({ x, d:RM.arrange(this.H[k].filter((y,i)=>i!==this.H[k].indexOf(x))).dead })).filter(o=>o.d<=keepDead+3).sort((a,b)=>a.d-b.d)[0];
        if(alt) c=alt.x; } }
    this.discard(k,c); },
  draw(){ const nm=this.names(), me=this.H[0], top=this.disc[this.disc.length-1], my=this.turn===0&&!this.over;
    const a=RM.arrange(me), inMeld=new Map(); a.melds.forEach((m,i)=>m.forEach(c=>inMeld.set(c,i)));
    const groups=[...a.melds.map(m=>({ m:true, cs:[...m].sort((x,y)=>(x%52)-(y%52)) })), { m:false, cs:a.left.sort((x,y)=>(x%52)-(y%52)) }];
    const canRami=my&&this.phase==="discard"&&this.sel!=null&&RM.arrange(me.filter((x,i)=>i!==me.indexOf(this.sel))).dead===0;
    const who=[0,1,2,3].map(k=>k>=this.H.length?null:`${k?"🤖 ":""}${esc(nm[k])}${k?` · ${this.H[k].length} 🂠`:""}`);
    const seatOf=k=>this.H.length===2?(k?2:0):k;
    const who4=[null,null,null,null]; who.forEach((w,k)=>{ if(w!=null) who4[seatOf(k)]=w; });
    render(`${hdr("Rami")}
      <div class="scoreb">${nm.map((n,k)=>`<span class="${k===this.turn&&!this.over?"on":""}">${esc(n)} · ${this.pts[k]} pts</span>`).join("")}</div>
      ${TB.table(who4, { 0:`<button class="h8c sm bk" id="pile" ${my&&this.phase==="draw"?"":"disabled"} style="${my&&this.phase==="draw"?"outline:3px solid var(--gold)":""}" aria-label="Pioche"></button>${top!=null?TB.card(RM.RK[top%13],top%52/13|0,"sm",my&&this.phase==="draw"?`id="take" style="outline:3px solid var(--gold)"`:"disabled"):""}` }, seatOf(this.turn))}
      <p class="note" style="margin:0">${this.log.slice(-2).map(esc).join("<br>")}</p>
      ${this.over?`<div class="secret ${this.over.w===0?"shown":"imp"} pop"><div class="big">${this.over.w===0?"Rami ! Tu gagnes la manche":`${esc(nm[this.over.w])} fait Rami`}</div><p style="margin:0">${nm.map((n,k)=>k===this.over.w?"":`${esc(n)} : ${this.loss[k]} points perdus`).filter(Boolean).join(" · ")}</p></div>
        <div class="row"><button class="btn alt" id="menu">Arrêter</button><button class="btn" id="again">Manche suivante</button></div>`:""}
      <div class="hand">${groups.filter(g=>g.cs.length).map(g=>`<div class="grp ${g.m?"mld":""}">${g.cs.map(c=>TB.card(RM.RK[c%13],c%52/13|0,`sm ${this.sel===c?"sel":""}`,`data-c="${c}"`)).join("")}</div>`).join("")}</div>
      <p class="mute small" style="text-align:center;margin:0">En vert : tes combinaisons. Cartes libres : ${a.dead} points.</p>
      ${my?this.phase==="draw"?`<p class="note">Pioche : touche la pioche ou la carte jetée.</p>`:`<div class="row"><button class="btn alt" id="disc" ${this.sel!=null?"":"disabled"}>Jeter cette carte</button>${canRami?`<button class="btn sun" id="rami">Rami !</button>`:""}</div><p class="note">Touche une carte pour la choisir, puis jette-la.</p>`:this.over?"":`<p class="note">${esc(nm[this.turn])} joue…</p>`}`);
    onBack(()=>{ TB.tok++; this.setup(); });
    const on=(id,f)=>{ const b=$(id); if(b) b.onclick=f; };
    on("#pile",()=>{ if(!my||this.phase!=="draw") return; this.drawCard(0,false); this.phase="discard"; SFX.flip(); this.draw(); });
    on("#take",()=>{ if(!my||this.phase!=="draw") return; this.drawCard(0,true); this.phase="discard"; SFX.flip(); this.draw(); });
    app.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{ if(!my||this.phase!=="discard") return; const c=+b.dataset.c; this.sel=this.sel===c?null:c; SFX.tap(); this.draw(); });
    on("#disc",()=>this.discard(0,this.sel)); on("#rami",()=>this.discard(0,this.sel));
    on("#again",()=>this.deal()); on("#menu",()=>this.setup());
    if(!my&&!this.over){ const t=TB.tok, k=this.turn; TB.later(t,800,()=>this.ai(k)); } }
};
