/* Petits chevaux contre l'IA, Démineur et Sudoku (4 niveaux chacun). */
GAMES.push(
  { id:"chevaux", cat:"solo", name:"Petits chevaux", color:"#ff8a3d", min:0, max:1, desc:"Fais sortir tes chevaux avec un 6, fais le tour du plateau et renvoie ceux des IA à l'écurie !", start:()=>Chevaux.setup() },
  { id:"demineur", cat:"solo", name:"Démineur", color:"#9aa0b5", min:0, max:1, desc:"Découvre toutes les cases sans toucher une mine. Les chiffres te disent combien de mines entourent chaque case.", start:()=>Demineur.setup() },
  { id:"sudoku", cat:"solo", name:"Sudoku", color:"#4dd6ff", min:0, max:1, desc:"Remplis la grille de 1 à 9, sans doublon par ligne, colonne ou carré. Notes et indices inclus.", start:()=>Sudoku.setup() }
);
Object.assign(TITLES, { chevaux:["Petits","chevaux"], demineur:["Le","Démineur"], sudoku:["Le","Sudoku"] });
Object.assign(ICONS, { chevaux:"🐴", demineur:"💣", sudoku:"🔢" });
Object.assign(NEON, { chevaux:"#ff8a3d", demineur:"#9aa0b5", sudoku:"#4dd6ff" });

(()=>{ const st=document.createElement("style"); st.textContent=`
.pc{display:grid;grid-template-columns:repeat(15,1fr);grid-template-rows:repeat(15,1fr);gap:1px;width:min(100%,460px);aspect-ratio:1;margin:0 auto;background:#1a1440;border-radius:12px;padding:3px}
.pc div,.pc button{border:0;padding:0;border-radius:3px;display:flex;align-items:center;justify-content:center;font-size:clamp(10px,3.4vw,16px);min-width:0}
.pc .p{background:#f3efe6}.pc .st{box-shadow:inset 0 0 0 2px rgba(0,0,0,.35)}
.pc .hz{border-radius:8px}.pc .cen{border-radius:50%;background:conic-gradient(#ff3d5e 0 25%,#3ddc84 0 50%,#ffc53d 0 75%,#3d8bff 0)}
.pc .hx{width:78%;height:78%;border-radius:50%;border:2px solid #fff;box-shadow:0 2px 4px rgba(0,0,0,.5);font-size:clamp(8px,2.6vw,12px);color:#fff;font-weight:800}
.pc .mv{animation:pcb .8s infinite alternate;cursor:pointer;outline:3px solid var(--gold);outline-offset:1px}
@keyframes pcb{to{transform:scale(1.15)}}
.die{font-size:54px;line-height:1;text-align:center;margin:4px 0}
.ms{display:grid;gap:2px;margin:0 auto;width:min(100%,440px);touch-action:manipulation;user-select:none;-webkit-user-select:none}
.ms button{aspect-ratio:1;border:0;border-radius:5px;padding:0;font-weight:800;font-size:clamp(12px,4vw,18px);background:#4b4f75;color:#fff;box-shadow:inset 0 -3px 0 rgba(0,0,0,.25)}
.ms .o{background:#e9e6f5;box-shadow:none}.ms .bm{background:#ff5c5c}
.ms .n1{color:#2b6cff}.ms .n2{color:#1c9a4b}.ms .n3{color:#e0322f}.ms .n4{color:#6a2bd9}.ms .n5{color:#b0471a}.ms .n6{color:#0f8f8f}.ms .n7{color:#222}.ms .n8{color:#777}
.sd{display:grid;grid-template-columns:repeat(9,1fr);width:min(100%,440px);aspect-ratio:1;margin:0 auto;border:3px solid var(--ink);border-radius:8px;overflow:hidden;background:var(--ink);gap:1px}
.sd button{border:0;padding:0;background:#f3efe6;color:#1a1440;font-weight:800;font-size:clamp(16px,5.6vw,26px);display:flex;align-items:center;justify-content:center;position:relative;min-width:0}
.sd .g{color:#1a1440}.sd .u{color:#2b6cff}.sd .bad{color:#e0322f;background:#ffe1e1}.sd .hl{background:#e4defa}.sd .same{background:#cfe3ff}.sd .cur{background:#ffd76b}
.sd .bR{margin-right:2px}.sd .bB{margin-bottom:2px}
.sd .nt{display:grid;grid-template-columns:repeat(3,1fr);width:100%;height:100%;font-size:clamp(7px,2.2vw,10px);color:#6b6790;font-weight:600}
.sd .nt i{font-style:normal;display:flex;align-items:center;justify-content:center}
.pad{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;width:min(100%,440px);margin:10px auto}
.pad button{padding:12px 0;font-size:20px}
`; document.head.appendChild(st); })();

/* =====================================================================
   Petits chevaux (plateau en croix de 15×15, 52 cases + 5 cases d'arrivée)
   ===================================================================== */
const PC = {
  COL:["#ff3d5e","#3ddc84","#ffc53d","#3d8bff"], CN:["Rouge","Vert","Jaune","Bleu"],
  PATH:(()=>{ const P=[], seg=(r0,c0,dr,dc,n)=>{ for(let k=0;k<n;k++) P.push([r0+dr*k,c0+dc*k]); };
    seg(6,1,0,1,5); seg(5,6,-1,0,6); seg(0,7,0,0,1); seg(0,8,1,0,6); seg(6,9,0,1,6); seg(7,14,0,0,1); seg(8,14,0,-1,6); seg(9,8,1,0,6); seg(14,7,0,0,1); seg(14,6,-1,0,6); seg(8,5,0,-1,6); seg(7,0,0,0,1); seg(6,0,0,0,1); return P; })(),
  HOME:[[[7,1],[7,2],[7,3],[7,4],[7,5]],[[1,7],[2,7],[3,7],[4,7],[5,7]],[[7,13],[7,12],[7,11],[7,10],[7,9]],[[13,7],[12,7],[11,7],[10,7],[9,7]]],
  STABLE:[[[1,1],[1,3],[3,1],[3,3]],[[1,11],[1,13],[3,11],[3,13]],[[11,11],[11,13],[13,11],[13,13]],[[11,1],[11,3],[13,1],[13,3]]],
  ZONE:[[0,0],[0,9],[9,9],[9,0]],
  start:c=>c*13,
  cell(c, p){ if(p<0||p>=56) return null; if(p<=50) return PC.PATH[(PC.start(c)+p)%52]; return PC.HOME[c][p-51]; },
  pathIdx:(c,p)=>p>=0&&p<=50?(PC.start(c)+p)%52:-1,
  SAFE:new Set([0,13,26,39])
};
const Chevaux = {
  cfg: Object.assign({ ais:3, n:4 }, store.get("pc-cfg",{})),
  setup(){ const c=this.cfg;
    render(`${hdr("Petits chevaux")}<section class="panel"><p style="margin:0">Tu as les chevaux <b>rouges</b>. Lance le dé : il faut un <b>6</b> pour sortir un cheval de l'écurie, et un 6 fait rejouer. Fais le tour du plateau, puis monte dans ta colonne jusqu'au centre (il faut le nombre exact pour arriver). Si tu t'arrêtes sur un cheval adverse, il retourne à son écurie ! Les cases de départ sont protégées.</p></section>
      ${lvlPanel("pc")}
      <section class="panel"><p class="label">Adversaires</p><div class="chips">${[1,2,3].map(n=>`<button class="chip ${c.ais===n?"on":""}" data-ai="${n}">${n} IA</button>`).join("")}</div>
        <p class="label" style="margin-top:14px">Chevaux à ramener</p><div class="chips">${[2,4].map(n=>`<button class="chip ${c.n===n?"on":""}" data-n="${n}">${n===2?"2 chevaux (rapide)":"4 chevaux"}</button>`).join("")}</div></section>
      <button class="btn" id="go">Commencer</button>`);
    onBack(home); bindLvl("pc",()=>this.setup());
    app.querySelectorAll("[data-ai]").forEach(b=>b.onclick=()=>{ c.ais=+b.dataset.ai; store.set("pc-cfg",c); this.setup(); });
    app.querySelectorAll("[data-n]").forEach(b=>b.onclick=()=>{ c.n=+b.dataset.n; store.set("pc-cfg",c); this.setup(); });
    $("#go").onclick=()=>this.start(); },
  start(){ TB.tok++; this.lvl=lvlOf("pc"); const ais=this.cfg.ais;
    this.cols=[0, ...(ais===1?[2]:ais===2?[1,2]:[1,2,3])];
    this.pos={}; this.cols.forEach(c=>this.pos[c]=[-1,-1,-1,-1]); this.ti=0; this.die=0; this.phase="roll"; this.log=[]; this.over=null; this.sixes=0; this.draw(); },
  name(c){ return c===0?(S.players[0]||"Toi"):"IA "+PC.CN[c]; },
  say(t){ this.log.push(t); if(this.log.length>4) this.log.shift(); },
  movable(c, d){ return [0,1,2,3].filter(i=>{ const p=this.pos[c][i]; if(p>=56) return false; if(p<0) return d===6; return p+d<=56; }); },
  others(c){ return this.cols.filter(x=>x!==c); },
  /* Chevaux adverses sur une case du circuit */
  onCell(idx, c){ const out=[]; this.others(c).forEach(o=>this.pos[o].forEach((p,i)=>{ if(PC.pathIdx(o,p)===idx) out.push([o,i]); })); return out; },
  danger(c, p){ const idx=PC.pathIdx(c,p); if(idx<0||PC.SAFE.has(idx)) return 0; let n=0;
    this.others(c).forEach(o=>this.pos[o].forEach(q=>{ if(q<0){ if(PC.start(o)===idx) n++; return; } const qi=PC.pathIdx(o,q); if(qi<0) return; const dist=(idx-qi+52)%52; if(dist>=1&&dist<=6&&q+dist<=50) n++; })); return n; },
  move(c, i){ const d=this.die, p=this.pos[c][i], np=p<0?0:p+d; this.pos[c][i]=np; const nm=this.name(c);
    const idx=PC.pathIdx(c,np);
    if(idx>=0&&!PC.SAFE.has(idx)) this.onCell(idx,c).forEach(([o,j])=>{ this.pos[o][j]=-1; this.say(c===0?`💥 Tu renvoies un cheval ${PC.CN[o].toLowerCase()} à l'écurie !`:`💥 ${nm} renvoie un cheval ${o===0?"à toi":PC.CN[o].toLowerCase()} à l'écurie !`); c===0?SFX.good():o===0?SFX.bad():0; });
    if(p<0) this.say(c===0?"Tu sors un cheval.":`${nm} sort un cheval.`); else if(np===56) this.say(c===0?"🏁 Tu ramènes un cheval au centre !":`🏁 ${nm} ramène un cheval au centre !`);
    if(this.pos[c].filter(x=>x===56).length>=this.cfg.n){ this.over=c; this.phase="end"; c===0?SFX.win():SFX.end(); return this.draw(); }
    this.after(); },
  after(){ if(this.die===6&&this.sixes<3){ this.say(this.cur()===0?"Tu as fait 6 : tu rejoues.":`${this.name(this.cur())} a fait 6 : elle rejoue.`); } else { this.ti=(this.ti+1)%this.cols.length; this.sixes=0; }
    this.phase="roll"; this.draw(); },
  cur(){ return this.cols[this.ti]; },
  roll(){ const c=this.cur(); this.die=1+rnd(6); if(this.die===6) this.sixes++; SFX.tap();
    const mv=this.movable(c,this.die);
    if(!mv.length){ this.say(c===0?`Tu fais ${this.die} et tu ne peux pas bouger.`:`${this.name(c)} fait ${this.die} et ne peut pas bouger.`); this.phase="nomove"; this.draw(); const t=TB.tok; return TB.later(t,c===0?1100:700,()=>{ this.die===6?(this.phase="roll",this.draw()):this.after(); }); }
    if(c===0){ if(mv.length===1&&this.pos[0][mv[0]]>=0&&new Set(mv.map(i=>this.pos[0][i])).size===1){ this.phase="pick"; this.draw(); const t=TB.tok; return TB.later(t,500,()=>this.move(0,mv[0])); } this.phase="pick"; return this.draw(); }
    this.phase="ai"; this.draw(); const t=TB.tok; TB.later(t,650,()=>this.move(c,this.aiPick(c,mv))); },
  aiPick(c, mv){ const L=this.lvl, d=this.die; if(L==="facile") return mv[rnd(mv.length)];
    const score=i=>{ const p=this.pos[c][i], np=p<0?0:p+d, idx=PC.pathIdx(c,np); let v=0;
      const cap=idx>=0&&!PC.SAFE.has(idx)?this.onCell(idx,c):[];
      if(cap.length) v+=L==="moyen"?100:60+cap.reduce((a,[o,j])=>a+this.pos[o][j],0)*.5;
      if(p<0) v+=L==="moyen"?50:35; if(np===56) v+=40; if(p<=50&&np>50) v+=25;
      if(L==="moyen") return v+np*.1;
      const before=p<0?0:this.danger(c,p), after=np>50?0:this.danger(c,np);
      v+=(before-after)*(L==="extreme"?14:10); v+=np*.3; if(L==="extreme"&&PC.SAFE.has(idx)) v+=6;
      return v; };
    return mv.map(i=>[score(i)+Math.random()*.1,i]).sort((a,b)=>b[0]-a[0])[0][1]; },
  draw(){ const c=this.cur(), my=c===0&&!this.over, mv=this.phase==="pick"&&my?this.movable(0,this.die):[];
    const cells=Array.from({length:225},(_,k)=>({ cls:"", st:"", h:"" }));
    const at=(r,co)=>cells[r*15+co];
    PC.ZONE.forEach(([r0,c0],k)=>{ for(let r=r0;r<r0+6;r++) for(let cc=c0;cc<c0+6;cc++){ const x=at(r,cc); x.st=`background:${PC.COL[k]}33`; } });
    PC.PATH.forEach(([r,co],i)=>{ const x=at(r,co); x.cls="p"; if(PC.SAFE.has(i)){ const k=i/13; x.st=`background:${PC.COL[k]}`; x.cls+=" st"; } });
    PC.HOME.forEach((h,k)=>h.forEach(([r,co])=>{ const x=at(r,co); x.cls="p"; x.st=`background:${PC.COL[k]}aa`; }));
    PC.STABLE.forEach((s,k)=>s.forEach(([r,co])=>{ const x=at(r,co); x.cls="hz"; x.st=`background:${PC.COL[k]}55`; }));
    at(7,7).cls="cen";
    const horses={}; this.cols.forEach(col=>this.pos[col].forEach((p,i)=>{ const rc=p<0?PC.STABLE[col][i]:p>=56?[7,7]:PC.cell(col,p); const key=rc[0]*15+rc[1]; (horses[key]=horses[key]||[]).push([col,i,p]); }));
    const body=cells.map((x,k)=>{ const hs=horses[k]; let inner="";
      if(hs&&k!==112){ const [col,i]=hs[0], can=col===0&&mv.includes(i)||hs.some(([cc,ii])=>cc===0&&mv.includes(ii)), mi=hs.find(([cc,ii])=>cc===0&&mv.includes(ii));
        inner=`<span class="hx ${can?"mv":""}" style="background:${PC.COL[col]}" ${can?`data-h="${mi[1]}"`:""}>${hs.length>1?hs.length:"🐴"}</span>`; }
      if(k===112){ const fin=this.cols.map(col=>this.pos[col].filter(p=>p>=56).length).map((n,j)=>n?`<b style="color:#fff;text-shadow:0 0 3px #000">${n}</b>`:"").join(""); inner=fin; }
      return `<div class="${x.cls}" style="${x.st}">${inner}</div>`; }).join("");
    render(`${hdr("Petits chevaux")}
      <div class="scoreb">${this.cols.map(col=>`<span class="${col===c&&!this.over?"on":""}"><b style="color:${PC.COL[col]}">●</b> ${esc(this.name(col))} · 🏁 ${this.pos[col].filter(p=>p>=56).length}/${this.cfg.n}</span>`).join("")}</div>
      <div class="pc">${body}</div>
      <div class="die">${this.die?["⚀","⚁","⚂","⚃","⚄","⚅"][this.die-1]:"🎲"}</div>
      <p class="note" style="margin:0">${this.log.slice(-2).map(esc).join("<br>")}</p>
      ${this.over!=null?`<div class="secret ${this.over===0?"shown":"imp"} pop"><div class="big">${this.over===0?"Tu gagnes la course !":`${esc(this.name(this.over))} gagne`}</div></div><div class="row"><button class="btn alt" id="menu">Réglages</button><button class="btn" id="again">Rejouer</button></div>`
      :my&&this.phase==="roll"?`<button class="btn sun" id="roll">🎲 Lancer le dé</button>`:my&&this.phase==="pick"?`<p class="note">Touche le cheval qui clignote pour avancer de ${this.die}.</p>`:!my?`<p class="note">${esc(this.name(c))} joue…</p>`:""}`);
    onBack(()=>{ TB.tok++; this.setup(); });
    const on=(id,f)=>{ const b=$(id); if(b) b.onclick=f; };
    on("#roll",()=>this.roll()); on("#menu",()=>this.setup()); on("#again",()=>this.start());
    app.querySelectorAll("[data-h]").forEach(b=>b.onclick=()=>{ if(this.phase!=="pick") return; this.phase="moving"; this.move(0,+b.dataset.h); });
    if(!my&&this.over==null&&this.phase==="roll"){ const t=TB.tok; TB.later(t,700,()=>this.roll()); } }
};

/* =====================================================================
   Démineur
   ===================================================================== */
const Demineur = {
  L:{ facile:[9,9,10], moyen:[10,12,20], difficile:[12,16,38], extreme:[12,18,52] },
  setup(){ const best=store.get("demi-best",{});
    render(`${hdr("Démineur")}<section class="panel"><p style="margin:0">Touche une case pour la découvrir. Un chiffre indique combien de mines la touchent (même en diagonale). Passe en mode 🚩 (ou fais un appui long) pour poser un drapeau là où tu penses qu'il y a une mine. Découvre toutes les cases sans mine pour gagner. La première case touchée n'est jamais une mine.</p></section>
      ${lvlPanel("demi").replace("Niveau de l'IA","Difficulté")}
      <section class="panel small"><p style="margin:0">Records : ${LVLS.map(([k,l])=>`${l} ${best[k]?best[k]+" s":"—"}`).join(" · ")}</p></section>
      <button class="btn" id="go">Jouer</button>`);
    onBack(home); bindLvl("demi",()=>this.setup()); $("#go").onclick=()=>this.start(); },
  start(){ this.lvl=lvlOf("demi"); const [w,h,m]=this.L[this.lvl]; Object.assign(this,{ w, h, m, mines:null, open:new Set(), flags:new Set(), flagMode:false, over:null, t0:0 }); TB.tok++; this.draw(); },
  nb(i){ const r=i/this.w|0, c=i%this.w, out=[]; for(let dr=-1;dr<=1;dr++) for(let dc=-1;dc<=1;dc++){ if(!dr&&!dc) continue; const rr=r+dr, cc=c+dc; if(rr>=0&&rr<this.h&&cc>=0&&cc<this.w) out.push(rr*this.w+cc); } return out; },
  count(i){ return this.nb(i).filter(j=>this.mines.has(j)).length; },
  place(first){ const ban=new Set([first,...this.nb(first)]), cells=shuffle([...Array(this.w*this.h).keys()].filter(i=>!ban.has(i))); this.mines=new Set(cells.slice(0,this.m)); this.t0=Date.now(); },
  reveal(i){ if(this.over||this.flags.has(i)) return; if(!this.mines) this.place(i);
    if(this.open.has(i)){ /* touche un chiffre : ouvre les voisins si les drapeaux suffisent */
      const n=this.count(i); if(n&&this.nb(i).filter(j=>this.flags.has(j)).length===n) this.nb(i).forEach(j=>{ if(!this.open.has(j)&&!this.flags.has(j)) this.reveal1(j); }); }
    else this.reveal1(i);
    if(!this.over&&this.open.size===this.w*this.h-this.m){ const s=Math.round((Date.now()-this.t0)/1000); this.over={ win:true, s }; const best=store.get("demi-best",{}); if(!best[this.lvl]||s<best[this.lvl]){ best[this.lvl]=s; store.set("demi-best",best); this.over.rec=true; } SFX.win(); }
    this.draw(); },
  reveal1(i){ if(this.open.has(i)||this.flags.has(i)) return; if(this.mines.has(i)){ this.over={ win:false, at:i }; SFX.bad(); return; }
    const stack=[i]; while(stack.length){ const j=stack.pop(); if(this.open.has(j)) continue; this.open.add(j); this.flags.delete(j); if(!this.count(j)) this.nb(j).forEach(k=>{ if(!this.open.has(k)&&!this.mines.has(k)) stack.push(k); }); } SFX.tap(); },
  flag(i){ if(this.over||this.open.has(i)) return; this.flags.has(i)?this.flags.delete(i):this.flags.add(i); SFX.tap(); this.draw(); },
  draw(){ const N=this.w*this.h, o=this.over;
    const cells=Array.from({length:N},(_,i)=>{ const op=this.open.has(i), mine=this.mines&&this.mines.has(i), show=o&&mine;
      const n=op?this.count(i):0; return `<button data-i="${i}" class="${op||show?"o":""} ${show&&o.at===i?"bm":""} ${n?"n"+n:""}" aria-label="Case ${i+1}">${show?"💣":op?(n||""):this.flags.has(i)?"🚩":""}</button>`; }).join("");
    render(`${hdr("Démineur")}
      <div class="scoreb"><span>💣 ${this.m-this.flags.size}</span><span>${(LVLS.find(l=>l[0]===this.lvl)||[])[1]}</span><span id="dtime">⏱️ ${this.mines&&!o?Math.round((Date.now()-this.t0)/1000):o&&o.win?o.s:0} s</span></div>
      <div class="ms" style="grid-template-columns:repeat(${this.w},1fr)">${cells}</div>
      ${o?`<div class="secret ${o.win?"shown":"imp"} pop"><div class="big">${o.win?`Gagné en ${o.s} s !`:"Boum !"}</div>${o.rec?`<p style="margin:0">🏆 Nouveau record !</p>`:""}</div><div class="row"><button class="btn alt" id="menu">Difficulté</button><button class="btn" id="again">Rejouer</button></div>`
      :`<div class="row"><button class="btn ${this.flagMode?"sun":"alt"}" id="fm">${this.flagMode?"🚩 Mode drapeau":"⛏️ Mode découvrir"}</button><button class="btn alt" id="menu">Difficulté</button></div>`}`);
    onBack(()=>{ TB.tok++; this.setup(); });
    const on=(id,f)=>{ const b=$(id); if(b) b.onclick=f; };
    on("#fm",()=>{ this.flagMode=!this.flagMode; this.draw(); }); on("#menu",()=>{ TB.tok++; this.setup(); }); on("#again",()=>this.start());
    app.querySelectorAll("[data-i]").forEach(b=>{ const i=+b.dataset.i; let lt=null, long=false;
      b.onpointerdown=()=>{ long=false; lt=setTimeout(()=>{ long=true; this.flag(i); }, 420); };
      b.onpointerup=b.onpointerleave=()=>clearTimeout(lt);
      b.oncontextmenu=e=>{ e.preventDefault(); };
      b.onclick=()=>{ if(long) return; this.flagMode?this.flag(i):this.reveal(i); }; });
    if(this.mines&&!o){ const t=TB.tok; TB.later(t,1000,()=>{ const el=$("#dtime"); if(el&&!this.over){ el.textContent=`⏱️ ${Math.round((Date.now()-this.t0)/1000)} s`; const t2=TB.tok; const tick=()=>TB.later(t2,1000,()=>{ const e=$("#dtime"); if(e&&!this.over){ e.textContent=`⏱️ ${Math.round((Date.now()-this.t0)/1000)} s`; tick(); } }); tick(); } }); } }
};

/* =====================================================================
   Sudoku : grille générée à solution unique
   ===================================================================== */
const SDK = {
  /* Compte les solutions (s'arrête à limit). g : tableau de 81 (0 = vide) */
  solve(g, limit=2, out){ const rows=Array(9).fill(0), cols=Array(9).fill(0), box=Array(9).fill(0), b=i=>((i/27|0)*3+((i%9)/3|0));
    for(let i=0;i<81;i++) if(g[i]){ const m=1<<g[i]; rows[i/9|0]|=m; cols[i%9]|=m; box[b(i)]|=m; }
    let n=0; const a=g.slice();
    const rec=()=>{ let best=-1, bm=0, bc=10;
      for(let i=0;i<81;i++){ if(a[i]) continue; const m=~(rows[i/9|0]|cols[i%9]|box[b(i)])&0x3FE; let c=0; for(let x=m;x;x&=x-1) c++; if(c<bc){ bc=c; best=i; bm=m; if(!c) return; } }
      if(best<0){ n++; if(out&&n===1) out.push(...a); return; }
      for(let d=1;d<=9&&n<limit;d++){ if(!(bm&(1<<d))) continue; const m=1<<d, r=best/9|0, c=best%9, bx=b(best);
        a[best]=d; rows[r]|=m; cols[c]|=m; box[bx]|=m; rec(); a[best]=0; rows[r]&=~m; cols[c]&=~m; box[bx]&=~m; } };
    rec(); return n; },
  full(){ const g=Array(81).fill(0); /* remplissage aléatoire */
    const rec=i=>{ if(i===81) return true; if(g[i]) return rec(i+1); for(const d of shuffle([1,2,3,4,5,6,7,8,9])){ if(SDK.ok(g,i,d)){ g[i]=d; if(rec(i+1)) return true; g[i]=0; } } return false; };
    rec(0); return g; },
  ok(g, i, d){ const r=i/9|0, c=i%9, br=r-r%3, bc=c-c%3; for(let k=0;k<9;k++){ if(g[r*9+k]===d||g[k*9+c]===d||g[(br+(k/3|0))*9+bc+k%3]===d) return false; } return true; },
  make(clues){ const sol=SDK.full(), g=sol.slice(); let left=81;
    for(const i of shuffle([...Array(81).keys()])){ if(left<=clues) break; const v=g[i]; g[i]=0; if(SDK.solve(g,2)!==1) g[i]=v; else left--; }
    return { g, sol }; }
};
const Sudoku = {
  CLUES:{ facile:40, moyen:32, difficile:27, extreme:23 },
  setup(){ const best=store.get("sdk-best",{});
    render(`${hdr("Sudoku")}<section class="panel"><p style="margin:0">Remplis chaque case avec un chiffre de 1 à 9 : chaque <b>ligne</b>, chaque <b>colonne</b> et chaque <b>carré de 3×3</b> contient une seule fois chaque chiffre. Touche une case puis un chiffre. Le mode ✏️ note des petits chiffres. Les erreurs s'affichent en rouge.</p></section>
      ${lvlPanel("sdk").replace("Niveau de l'IA","Difficulté")}
      <section class="panel small"><p style="margin:0">Records : ${LVLS.map(([k,l])=>`${l} ${best[k]?Math.floor(best[k]/60)+" min "+best[k]%60+" s":"—"}`).join(" · ")}</p></section>
      <button class="btn" id="go">Nouvelle grille</button>`);
    onBack(home); bindLvl("sdk",()=>this.setup()); $("#go").onclick=()=>this.start(); },
  start(){ this.lvl=lvlOf("sdk"); render(`${hdr("Sudoku")}<div class="secret pop"><div class="big">Je prépare la grille…</div></div>`);
    setTimeout(()=>{ const { g, sol }=SDK.make(this.CLUES[this.lvl]); Object.assign(this,{ giv:g.map(v=>v>0), v:g.slice(), sol, notes:Array.from({length:81},()=>new Set()), sel:-1, nm:false, hints:0, errs:0, t0:Date.now(), over:null }); TB.tok++; this.draw(); }, 30); },
  put(d){ const i=this.sel; if(i<0||this.giv[i]||this.over) return;
    if(this.nm&&d){ const n=this.notes[i]; n.has(d)?n.delete(d):n.add(d); this.v[i]=0; }
    else { this.v[i]=this.v[i]===d?0:d; this.notes[i].clear(); if(d&&d!==this.sol[i]) this.errs++;
      if(d===this.sol[i]){ const r=i/9|0, c=i%9; for(let k=0;k<81;k++){ if((k/9|0)===r||k%9===c||((k/27|0)===(i/27|0)&&((k%9)/3|0)===(c/3|0))) this.notes[k].delete(d); } } }
    SFX.tap(); this.check(); this.draw(); },
  hint(){ if(this.over) return; let i=this.sel; if(i<0||this.giv[i]||this.v[i]===this.sol[i]){ const empty=[...Array(81).keys()].filter(k=>this.v[k]!==this.sol[k]); if(!empty.length) return; i=empty[rnd(empty.length)]; }
    this.v[i]=this.sol[i]; this.notes[i].clear(); this.sel=i; this.hints++; SFX.reveal(); this.check(); this.draw(); },
  check(){ if(this.v.every((x,k)=>x===this.sol[k])){ const s=Math.round((Date.now()-this.t0)/1000); this.over={ s }; const best=store.get("sdk-best",{}); if(!this.hints&&(!best[this.lvl]||s<best[this.lvl])){ best[this.lvl]=s; store.set("sdk-best",best); this.over.rec=true; } SFX.win(); } },
  draw(){ const sel=this.sel, sv=sel>=0?this.v[sel]:0, r0=sel/9|0, c0=sel%9;
    const same=(i)=>sel>=0&&((i/9|0)===r0||i%9===c0||((i/27|0)===(sel/27|0)&&((i%9)/3|0)===(c0/3|0)));
    const cells=this.v.map((x,i)=>{ const c=i%9, r=i/9|0, bad=x&&x!==this.sol[i];
      const cls=[this.giv[i]?"g":"u", bad?"bad":"", i===sel?"cur":sv&&x===sv?"same":same(i)?"hl":"", c===2||c===5?"bR":"", r===2||r===5?"bB":""].join(" ");
      return `<button data-i="${i}" class="${cls}">${x?x:this.notes[i].size?`<span class="nt">${[1,2,3,4,5,6,7,8,9].map(d=>`<i>${this.notes[i].has(d)?d:""}</i>`).join("")}</span>`:""}</button>`; }).join("");
    const left=d=>9-this.v.filter((x,k)=>x===d&&x===this.sol[k]).length;
    render(`${hdr("Sudoku")}
      <div class="scoreb"><span>${(LVLS.find(l=>l[0]===this.lvl)||[])[1]}</span><span>❌ ${this.errs}</span><span>💡 ${this.hints}</span></div>
      <div class="sd">${cells}</div>
      ${this.over?`<div class="secret shown pop"><div class="big">Grille terminée en ${Math.floor(this.over.s/60)} min ${this.over.s%60} s !</div>${this.over.rec?`<p style="margin:0">🏆 Nouveau record !</p>`:""}</div><div class="row"><button class="btn alt" id="menu">Difficulté</button><button class="btn" id="again">Nouvelle grille</button></div>`
      :`<div class="pad">${[1,2,3,4,5,6,7,8,9].map(d=>`<button class="btn ${left(d)?"alt":""}" data-d="${d}" ${left(d)?"":"style='opacity:.35'"}>${d}</button>`).join("")}<button class="btn alt" data-d="0">⌫</button></div>
        <div class="row"><button class="btn ${this.nm?"sun":"alt"}" id="nm">✏️ Notes ${this.nm?"activées":""}</button><button class="btn alt" id="hint">💡 Indice</button></div>`}`);
    onBack(()=>{ TB.tok++; this.setup(); });
    const on=(id,f)=>{ const b=$(id); if(b) b.onclick=f; };
    app.querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>{ this.sel=+b.dataset.i; this.draw(); });
    app.querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>this.put(+b.dataset.d));
    on("#nm",()=>{ this.nm=!this.nm; this.draw(); }); on("#hint",()=>this.hint());
    on("#menu",()=>this.setup()); on("#again",()=>this.start()); }
};
