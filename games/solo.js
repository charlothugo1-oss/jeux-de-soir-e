/* Solo contre l'IA : Échecs, Dames, Reversi, Magnat (immobilier) et Le Manoir mystère (enquête).
   Chaque jeu a 4 niveaux : facile, moyen, difficile, extrême. Contre l'IA, tout se joue sur ce téléphone, sans internet.
   En ligne : Échecs, Dames et Reversi passent par l'arène (arene.js) ; Magnat et Le Manoir par HostNet (en bas de ce fichier).
   Magnat et Le Manoir mystère reprennent des mécaniques connues (acheter des terrains, mener une enquête),
   avec un plateau, des noms et des règles à nous. */
CATS.push(["solo","Solo contre l'IA","🤖"]);
GAMES.push(
  { id:"echecs", cat:"solo", name:"Échecs", color:"#e7d3a3", min:0, max:2, net:true, desc:"Les échecs contre l'IA (du débutant au niveau extrême), à deux ou en ligne.", start:()=>Echecs.setup() },
  { id:"dames", cat:"solo", name:"Dames", color:"#ff5c5c", min:0, max:2, net:true, desc:"Le jeu de dames sur 100 cases : prise obligatoire, rafles et dames volantes. Contre l'IA, à deux ou en ligne.", start:()=>Dames.setup() },
  { id:"reversi", cat:"solo", name:"Reversi", color:"#4dff9a", min:0, max:2, net:true, desc:"Encadre les pions adverses pour les retourner. À la fin, la couleur la plus présente gagne. Contre l'IA, à deux ou en ligne.", start:()=>Reversi.setup() },
  { id:"magnat", cat:"solo", name:"Magnat", color:"#ffc53d", min:0, max:2, net:true, desc:"Achète les quartiers de Villeneuve, construis des étages et ruine 1 à 3 IA. Un jeu d'immobilier avec nos propres règles. Aussi en ligne à deux.", start:()=>Magnat.setup() },
  { id:"manoir", cat:"solo", name:"Le Manoir mystère", color:"#b57bff", min:0, max:2, net:true, desc:"Qui a fait le coup, avec quoi, et dans quelle pièce ? Mène l'enquête plus vite que les IA. Aussi en ligne à deux.", start:()=>Manoir.setup() }
);
Object.assign(TITLES, { echecs:["Les","Échecs"], dames:["Les","Dames"], reversi:["","Reversi"], magnat:["","Magnat"], manoir:["Le Manoir","mystère"] });
Object.assign(ICONS, { echecs:"♟️", dames:"⚫", reversi:"⚪", magnat:"🏙️", manoir:"🔎" });
Object.assign(NEON, { echecs:"#e7d3a3", dames:"#ff5c5c", reversi:"#4dff9a", magnat:"#ffc53d", manoir:"#b57bff" });

/* ---------- Outils communs ---------- */
const LVLS = [["facile","😊 Facile"],["moyen","🙂 Moyen"],["difficile","😈 Difficile"],["extreme","🔥 Extrême"]];
const lvlOf = key => { const v=store.get("lvl-"+key,"moyen"); return LVLS.some(l=>l[0]===v)?v:"moyen"; };
const lvlPanel = key => `<section class="panel"><p class="label">Niveau de l'IA</p><div class="chips">${LVLS.map(([k,l])=>`<button class="chip ${lvlOf(key)===k?"on":""}" data-lvl="${k}">${l}</button>`).join("")}</div></section>`;
const bindLvl = (key, again) => app.querySelectorAll("[data-lvl]").forEach(b=>b.onclick=()=>{ store.set("lvl-"+key,b.dataset.lvl); SFX.tap(); again(); });
/* Lance le calcul de l'IA juste après l'affichage, et l'oublie si on a quitté l'écran entre-temps */
const later = (f, sel=".sb") => setTimeout(()=>{ if(app.querySelector(sel)) f(); }, 60);
(()=>{ const st=document.createElement("style"); st.textContent=`
.sb{display:grid;gap:0;border-radius:12px;overflow:hidden;border:2px solid var(--line);margin:0 auto;width:min(100%,440px);aspect-ratio:1;touch-action:manipulation}
.sb button{border:0;padding:0;display:flex;align-items:center;justify-content:center;font-size:clamp(22px,8.5vw,40px);line-height:1;cursor:pointer;position:relative;color:#111}
.sb .l{background:#efe2c4}.sb .d{background:#9c6b43}
.sb .sel{box-shadow:inset 0 0 0 4px var(--gold)}.sb .last{box-shadow:inset 0 0 0 3px rgba(255,197,61,.6)}
.sb .tgt::after{content:"";position:absolute;width:28%;height:28%;border-radius:50%;background:rgba(30,30,30,.35)}
.sb .chk{background:#ff5c5c!important}
.sb .w{color:#fff;text-shadow:0 0 2px #000,0 0 2px #000,0 0 3px #000}.sb .b{color:#111}
.dm{width:78%;height:78%;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:clamp(12px,4vw,20px)}
.dm.w{background:radial-gradient(circle at 35% 35%,#fff,#d8d2c2);box-shadow:0 2px 0 #8d8676}.dm.b{background:radial-gradient(circle at 35% 35%,#555,#111);box-shadow:0 2px 0 #000;color:var(--gold)}
.rv{background:#137a4b!important;border:1px solid #0b5232!important}
.rv .dm{width:82%;height:82%}
.sbar{display:flex;justify-content:space-between;gap:8px;align-items:center;font-weight:700;margin:0 auto;width:min(100%,440px)}
.sbar span{padding:6px 12px;border-radius:999px;background:rgba(255,255,255,.06);border:1px solid var(--line)}
.sbar .on{background:var(--gold);color:var(--dark);border-color:var(--gold)}
.mg{display:grid;grid-template-columns:repeat(7,1fr);grid-template-rows:repeat(7,1fr);gap:3px;width:min(100%,460px);aspect-ratio:1;margin:0 auto}
.mg .c{border-radius:7px;background:rgba(255,255,255,.06);border:1px solid var(--line);font-size:clamp(7px,2.2vw,10px);line-height:1.1;padding:2px;position:relative;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;text-align:center}
.mg .c i{display:block;height:5px;border-radius:3px;margin:-1px -1px 2px}.mg .c b{color:var(--ink);font-weight:700}
.mg .c .pw{display:flex;gap:1px;justify-content:center;flex-wrap:wrap;font-size:clamp(9px,2.8vw,13px)}
.mg .mid{grid-column:2/7;grid-row:2/7;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center;padding:8px}
.mg .own{outline:2px solid var(--o)}
.nb{width:100%;border-collapse:collapse;font-size:14px}.nb td{padding:5px 6px;border-bottom:1px solid var(--line)}.nb td.m{width:44px;text-align:center;font-size:16px;cursor:pointer}
.nb tr.h td{color:var(--gold);font-weight:700;padding-top:12px}
`; document.head.appendChild(st); })();

/* =====================================================================
   Échecs
   ===================================================================== */
const CH_GLYPH = { K:"♚", Q:"♛", R:"♜", B:"♝", N:"♞", P:"♟" };
const CH_VAL = { P:100, N:320, B:330, R:500, Q:900, K:0 };
/* Tables de position (côté blanc, case 0 = a8) : pousse les pièces vers le centre et les pions vers l'avant */
const CH_PST = {
  P:[0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0],
  N:[-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],
  B:[-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],
  R:[0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],
  Q:[-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],
  K:[-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20]
};
const Chess = {
  start(){ const r="rnbqkbnr"; const b=[...r.toUpperCase().split("").map(x=>x.toLowerCase()), ..."pppppppp", ..."".padEnd(32,"."), ..."PPPPPPPP", ...r.toUpperCase()];
    return { b, w:true, c:{K:1,Q:1,k:1,q:1}, ep:-1, h:0 }; },
  white: p => p!=="."&&p===p.toUpperCase(),
  /* Coups pseudo-légaux : [de, vers, promotion] */
  pseudo(s, capsOnly){ const b=s.b, w=s.w, out=[], mine=p=>p!=="."&&(this.white(p)===w), foe=p=>p!=="."&&(this.white(p)!==w);
    const add=(f,t)=>{ if(capsOnly&&b[t]==="."&&!(b[f].toUpperCase()==="P"&&t===s.ep)) return; const p=b[f].toUpperCase(); if(p==="P"&&(t<8||t>=56)) out.push([f,t,"Q"],...(capsOnly?[]:[[f,t,"N"]])); else out.push([f,t]); };
    for(let i=0;i<64;i++){ const p=b[i]; if(!mine(p)) continue; const P=p.toUpperCase(), r=i>>3, c=i&7;
      if(P==="P"){ const d=w?-8:8, sr=w?6:1, t=i+d;
        if(t>=0&&t<64&&b[t]==="."){ add(i,t); if(r===sr&&b[t+d]===".") add(i,t+d); }
        for(const dc of [-1,1]){ const cc=c+dc; if(cc<0||cc>7) continue; const tt=t+dc; if(tt<0||tt>=64) continue; if(foe(b[tt])||tt===s.ep) add(i,tt); }
        continue; }
      const dirs = P==="N"?[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]] : P==="B"?[[1,1],[1,-1],[-1,1],[-1,-1]] : P==="R"?[[1,0],[-1,0],[0,1],[0,-1]] : [[1,1],[1,-1],[-1,1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]];
      const slide = P==="B"||P==="R"||P==="Q";
      for(const [dr,dc] of dirs){ let rr=r+dr, cc=c+dc;
        while(rr>=0&&rr<8&&cc>=0&&cc<8){ const t=rr*8+cc; if(mine(b[t])) break; add(i,t); if(b[t]!=="."||!slide) break; rr+=dr; cc+=dc; } }
      if(P==="K"&&!capsOnly){ const home=w?60:4, K=w?"K":"k", Q=w?"Q":"q";
        if(i===home&&!this.attacked(s,home,!w)){
          if(s.c[K]&&b[home+1]==="."&&b[home+2]==="."&&b[home+3].toUpperCase()==="R"&&!this.attacked(s,home+1,!w)&&!this.attacked(s,home+2,!w)) out.push([i,home+2]);
          if(s.c[Q]&&b[home-1]==="."&&b[home-2]==="."&&b[home-3]==="."&&b[home-4].toUpperCase()==="R"&&!this.attacked(s,home-1,!w)&&!this.attacked(s,home-2,!w)) out.push([i,home-2]); } } }
    return out; },
  /* La case sq est-elle attaquée par le camp « byWhite » ? */
  attacked(s, sq, byWhite){ const b=s.b, r=sq>>3, c=sq&7, is=(t,P)=>{ const p=b[t]; return p!=="."&&this.white(p)===byWhite&&p.toUpperCase()===P; };
    const pr=byWhite?r+1:r-1; if(pr>=0&&pr<8) for(const dc of [-1,1]){ const cc=c+dc; if(cc>=0&&cc<8&&is(pr*8+cc,"P")) return true; }
    for(const [dr,dc] of [[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]]){ const rr=r+dr, cc=c+dc; if(rr>=0&&rr<8&&cc>=0&&cc<8&&is(rr*8+cc,"N")) return true; }
    for(const [dr,dc] of [[1,1],[1,-1],[-1,1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]]){ let rr=r+dr, cc=c+dc, k=1;
      while(rr>=0&&rr<8&&cc>=0&&cc<8){ const t=rr*8+cc, p=b[t]; if(p!=="."){ if(this.white(p)===byWhite){ const P=p.toUpperCase(), diag=dr&&dc; if(P==="Q"||(diag&&P==="B")||(!diag&&P==="R")||(k===1&&P==="K")) return true; } break; } rr+=dr; cc+=dc; k++; } }
    return false; },
  play(s, m){ const [f,t,pr]=m, b=s.b.slice(), p=b[f], P=p.toUpperCase(), c={...s.c}; let ep=-1;
    if(P==="P"&&t===s.ep) b[t+(s.w?8:-8)]=".";
    if(P==="P"&&Math.abs(t-f)===16) ep=(f+t)/2;
    if(P==="K"&&Math.abs(t-f)===2){ if(t>f){ b[f+1]=b[f+3]; b[f+3]="."; } else { b[f-1]=b[f-4]; b[f-4]="."; } }
    const cap=b[t]!=="."; b[t]=pr?(s.w?pr:pr.toLowerCase()):p; b[f]=".";
    if(P==="K"){ if(s.w){ c.K=0; c.Q=0; } else { c.k=0; c.q=0; } }
    for(const [sq,k] of [[63,"K"],[56,"Q"],[7,"k"],[0,"q"]]) if(f===sq||t===sq) c[k]=0;
    return { b, w:!s.w, c, ep, h:(P==="P"||cap)?0:s.h+1 }; },
  king(s, white){ return s.b.indexOf(white?"K":"k"); },
  inCheck(s, white){ return this.attacked(s, this.king(s,white), !white); },
  legal(s, capsOnly){ return this.pseudo(s,capsOnly).filter(m=>!this.inCheck(this.play(s,m), s.w)); },
  evalW(s){ let v=0; for(let i=0;i<64;i++){ const p=s.b[i]; if(p===".") continue; const P=p.toUpperCase(); if(this.white(p)) v+=CH_VAL[P]+CH_PST[P][i]; else v-=CH_VAL[P]+CH_PST[P][(7-(i>>3))*8+(i&7)]; } return v; },
  order(s, ms){ return ms.map(m=>{ const t=s.b[m[1]]; return [t==="."?(m[2]?800:0):10*CH_VAL[t.toUpperCase()]-CH_VAL[s.b[m[0]].toUpperCase()]/10, m]; }).sort((a,b)=>b[0]-a[0]).map(x=>x[1]); },
  quies(s, a, be, d){ const sign=s.w?1:-1, stand=sign*this.evalW(s); if(stand>=be) return be; if(stand>a) a=stand; if(d<=0) return a;
    for(const m of this.order(s,this.legal(s,true))){ const v=-this.quies(this.play(s,m),-be,-a,d-1); if(v>=be) return be; if(v>a) a=v; } return a; },
  search(s, d, a, be, q){ if(this.stop()) return 0;
    const ms=this.legal(s); if(!ms.length) return this.inCheck(s,s.w)?-100000-d:0; if(s.h>=100) return 0;
    if(d===0) return q?this.quies(s,a,be,4):(s.w?1:-1)*this.evalW(s);
    for(const m of this.order(s,ms)){ const v=-this.search(this.play(s,m),d-1,-be,-a,q); if(v>=be) return be; if(v>a) a=v; } return a; },
  stop(){ return this.deadline&&Date.now()>this.deadline; },
  /* Choix du coup de l'IA selon le niveau */
  best(s, lvl){ const ms=this.legal(s); if(!ms.length) return null;
    if(lvl==="facile"&&Math.random()<.45) return ms[rnd(ms.length)];
    const cfg={ facile:[1,false,0], moyen:[2,false,0], difficile:[3,true,0], extreme:[5,true,2500] }[lvl];
    this.deadline=cfg[2]?Date.now()+cfg[2]:0; let pick=ms[0], order=this.order(s,ms);
    for(let d=1; d<=cfg[0]; d++){ let bestV=-Infinity, bestM=null, a=-Infinity;
      for(const m of order){ const v=-this.search(this.play(s,m),d-1,-Infinity,-a,cfg[1]) + (lvl==="moyen"?rnd(30):0); if(this.stop()) break; if(v>bestV){ bestV=v; bestM=m; } if(v>a) a=v; }
      if(this.stop()&&d>1) break; if(bestM){ pick=bestM; order=[bestM,...order.filter(m=>m!==bestM)]; } }
    this.deadline=0; return pick; }
};
/* =====================================================================
   Dames (100 cases, règles internationales simplifiées : prise obligatoire et majoritaire, dames volantes)
   ===================================================================== */
const DM = {
  start(){ const b=Array(100).fill("."); for(let i=0;i<100;i++){ const r=i/10|0, c=i%10; if((r+c)%2===1){ if(r<4) b[i]="b"; else if(r>5) b[i]="w"; } } return { b, w:true, n:0 }; },
  mine:(p,w)=>p!=="."&&(p.toLowerCase()==="w")===w,
  DIRS:[[-1,-1],[-1,1],[1,-1],[1,1]],
  /* Prises depuis sq : renvoie toutes les rafles [{path, caps}] */
  caps(b, sq, w, king){ const out=[];
    const go=(pos, path, caps)=>{ let ext=false; const r=pos/10|0, c=pos%10;
      for(const [dr,dc] of this.DIRS){
        if(king){ let rr=r+dr, cc=c+dc; while(rr>=0&&rr<10&&cc>=0&&cc<10&&b[rr*10+cc]===".") { rr+=dr; cc+=dc; }
          if(!(rr>=0&&rr<10&&cc>=0&&cc<10)) continue; const e=rr*10+cc; if(caps.includes(e)||!(b[e]!=="."&&!this.mine(b[e],w))) continue;
          let lr=rr+dr, lc=cc+dc; while(lr>=0&&lr<10&&lc>=0&&lc<10&&b[lr*10+lc]==="."){ ext=true; go(lr*10+lc,[...path,lr*10+lc],[...caps,e]); lr+=dr; lc+=dc; } }
        else { const r1=r+dr, c1=c+dc, r2=r+2*dr, c2=c+2*dc; if(r2<0||r2>9||c2<0||c2>9) continue; const e=r1*10+c1, l=r2*10+c2;
          if(b[e]!=="."&&!this.mine(b[e],w)&&!caps.includes(e)&&b[l]==="."){ ext=true; go(l,[...path,l],[...caps,e]); } } }
      if(!ext&&caps.length) out.push({ path, caps }); };
    const save=b[sq]; b[sq]="."; go(sq,[sq],[]); b[sq]=save; return out; },
  moves(s){ const b=s.b, w=s.w; let all=[];
    for(let i=0;i<100;i++) if(this.mine(b[i],w)) all.push(...this.caps(b,i,w,b[i]===b[i].toUpperCase()));
    if(all.length){ const mx=Math.max(...all.map(m=>m.caps.length)); return all.filter(m=>m.caps.length===mx); }
    for(let i=0;i<100;i++){ if(!this.mine(b[i],w)) continue; const king=b[i]===b[i].toUpperCase(), r=i/10|0, c=i%10;
      for(const [dr,dc] of this.DIRS){ if(!king&&dr!==(w?-1:1)) continue; let rr=r+dr, cc=c+dc;
        while(rr>=0&&rr<10&&cc>=0&&cc<10&&b[rr*10+cc]==="."){ all.push({ path:[i,rr*10+cc], caps:[] }); if(!king) break; rr+=dr; cc+=dc; } } }
    return all; },
  play(s, m){ const b=s.b.slice(), f=m.path[0], t=m.path[m.path.length-1]; let p=b[f]; b[f]="."; m.caps.forEach(x=>b[x]=".");
    const r=t/10|0; if(p==="w"&&r===0) p="W"; if(p==="b"&&r===9) p="B"; b[t]=p; return { b, w:!s.w, n:(m.caps.length||p===p.toUpperCase())&&!m.caps.length?s.n+1:0 }; },
  evalW(s){ let v=0; for(let i=0;i<100;i++){ const p=s.b[i]; if(p===".") continue; const r=i/10|0, c=i%10, cen=(c>=3&&c<=6)?6:0;
      if(p==="w") v+=100+(9-r)*4+cen; else if(p==="b") v-=100+r*4+cen; else if(p==="W") v+=320; else v-=320; } return v; },
  search(s, d, a, be){ if(Chess.stop.call(this)) return 0; const ms=this.moves(s); if(!ms.length) return -100000-d; if(d===0) return (s.w?1:-1)*this.evalW(s);
    for(const m of ms){ const v=-this.search(this.play(s,m), m.caps.length&&d===1?1:d-1, -be, -a); if(v>=be) return be; if(v>a) a=v; } return a; },
  best(s, lvl){ const ms=this.moves(s); if(!ms.length) return null; if(ms.length===1) return ms[0];
    if(lvl==="facile"&&Math.random()<.4) return ms[rnd(ms.length)];
    const cfg={ facile:[1,0], moyen:[3,0], difficile:[5,2000], extreme:[8,3500] }[lvl];
    this.deadline=cfg[1]?Date.now()+cfg[1]:0; let pick=ms[rnd(ms.length)], order=ms;
    for(let d=1; d<=cfg[0]; d++){ let bestV=-Infinity, bestM=null, a=-Infinity;
      for(const m of order){ const v=-this.search(this.play(s,m),d-1,-Infinity,-a)+(lvl==="moyen"?rnd(20):0); if(Chess.stop.call(this)) break; if(v>bestV){ bestV=v; bestM=m; } if(v>a) a=v; }
      if(Chess.stop.call(this)&&d>1) break; if(bestM){ pick=bestM; order=[bestM,...order.filter(m=>m!==bestM)]; } }
    this.deadline=0; return pick; }
};
/* =====================================================================
   Reversi
   ===================================================================== */
const RV_W = [120,-20,20,5,5,20,-20,120,-20,-40,-5,-5,-5,-5,-40,-20,20,-5,15,3,3,15,-5,20,5,-5,3,3,3,3,-5,5,5,-5,3,3,3,3,-5,5,20,-5,15,3,3,15,-5,20,-20,-40,-5,-5,-5,-5,-40,-20,120,-20,20,5,5,20,-20,120];
const RV = {
  start(){ const b=Array(64).fill(0); b[27]=b[36]=2; b[28]=b[35]=1; return { b, p:1 }; },
  flips(b, i, p){ if(b[i]) return []; const r=i>>3, c=i&7, out=[];
    for(const [dr,dc] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){ const line=[]; let rr=r+dr, cc=c+dc;
      while(rr>=0&&rr<8&&cc>=0&&cc<8&&b[rr*8+cc]===3-p){ line.push(rr*8+cc); rr+=dr; cc+=dc; }
      if(line.length&&rr>=0&&rr<8&&cc>=0&&cc<8&&b[rr*8+cc]===p) out.push(...line); }
    return out; },
  moves(s, p=s.p){ const out=[]; for(let i=0;i<64;i++){ const f=this.flips(s.b,i,p); if(f.length) out.push([i,f]); } return out; },
  play(s, m){ const b=s.b.slice(); if(m){ b[m[0]]=s.p; m[1].forEach(x=>b[x]=s.p); } return { b, p:3-s.p }; },
  evalP(s, p){ let v=0, n=0; for(let i=0;i<64;i++){ if(s.b[i]===p) v+=RV_W[i]; else if(s.b[i]===3-p) v-=RV_W[i]; if(s.b[i]) n++; }
    const mob=this.moves(s,p).length-this.moves(s,3-p).length; if(n>54){ const d=s.b.filter(x=>x===p).length-s.b.filter(x=>x===3-p).length; return d*20+v/4; } return v+mob*8; },
  search(s, d, a, be){ if(Chess.stop.call(this)) return 0; const ms=this.moves(s);
    if(!ms.length){ if(!this.moves(s,3-s.p).length){ const d2=s.b.filter(x=>x===s.p).length-s.b.filter(x=>x===3-s.p).length; return d2*10000; } return -this.search(this.play(s,null),d,-be,-a); }
    if(d===0) return this.evalP(s,s.p);
    for(const m of ms.sort((x,y)=>RV_W[y[0]]-RV_W[x[0]])){ const v=-this.search(this.play(s,m),d-1,-be,-a); if(v>=be) return be; if(v>a) a=v; } return a; },
  best(s, lvl){ const ms=this.moves(s); if(!ms.length) return null;
    if(lvl==="facile") return Math.random()<.5?ms[rnd(ms.length)]:ms.sort((x,y)=>y[1].length-x[1].length)[0];
    if(lvl==="moyen") return ms.map(m=>[RV_W[m[0]]+m[1].length*3+rnd(15),m]).sort((x,y)=>y[0]-x[0])[0][1];
    const cfg={ difficile:[3,0], extreme:[8,3000] }[lvl]; this.deadline=cfg[1]?Date.now()+cfg[1]:0; let pick=ms[0], order=ms;
    for(let d=1; d<=cfg[0]; d++){ let bestV=-Infinity, bestM=null, a=-Infinity;
      for(const m of order){ const v=-this.search(this.play(s,m),d-1,-Infinity,-a); if(Chess.stop.call(this)) break; if(v>bestV){ bestV=v; bestM=m; } if(v>a) a=v; }
      if(Chess.stop.call(this)&&d>1) break; if(bestM){ pick=bestM; order=[bestM,...order.filter(m=>m!==bestM)]; } }
    this.deadline=0; return pick; }
};
/* =====================================================================
   Magnat : un jeu d'immobilier, avec notre propre plateau (Villeneuve) et nos propres règles
   ===================================================================== */
const MG_GROUPS = { A:"#a06a45", B:"#5cc8ff", C:"#ff7ae0", D:"#ff8a3d", E:"#ff3d5e", F:"#b57bff" };
const MG_BOARD = [
  { t:"start", n:"Départ", e:"🏁" },
  { t:"prop", g:"A", n:"Impasse des Lilas", p:60 }, { t:"prop", g:"A", n:"Rue des Crêpes", p:60 }, { t:"card", n:"Surprise", e:"🎁" }, { t:"prop", g:"A", n:"Allée des Chats", p:80 }, { t:"prop", g:"B", n:"Quai des Mouettes", p:100 },
  { t:"jam", n:"Embouteillage", e:"🚦" },
  { t:"prop", g:"B", n:"Rue du Vélo", p:100 }, { t:"prop", g:"B", n:"Place du Kiosque", p:120 }, { t:"prop", g:"C", n:"Avenue des Tilleuls", p:140 }, { t:"tax", n:"Impôts locaux", e:"💸" }, { t:"prop", g:"C", n:"Rue de la Fanfare", p:140 },
  { t:"pot", n:"Vacances", e:"🏖️" },
  { t:"prop", g:"C", n:"Square des Poètes", p:160 }, { t:"prop", g:"D", n:"Boulevard du Cirque", p:180 }, { t:"card", n:"Surprise", e:"🎁" }, { t:"prop", g:"D", n:"Rue des Lanternes", p:180 }, { t:"prop", g:"D", n:"Place de la Fontaine", p:200 },
  { t:"gojam", n:"Bouchon !", e:"🚧" },
  { t:"prop", g:"E", n:"Cours des Artistes", p:220 }, { t:"prop", g:"E", n:"Avenue du Phare", p:220 }, { t:"prop", g:"E", n:"Promenade des Étoiles", p:240 }, { t:"prop", g:"F", n:"Colline du Château", p:300 }, { t:"prop", g:"F", n:"Domaine des Sommets", p:350 }
];
/* Position de chaque case sur la grille 7×7 (case 0 en bas à droite, on tourne dans le sens des aiguilles d'une montre) */
const MG_POS = (()=>{ const out=[]; for(let k=0;k<7;k++) out.push([7,7-k]); for(let k=1;k<7;k++) out.push([7-k,1]); for(let k=1;k<7;k++) out.push([1,1+k]); for(let k=1;k<6;k++) out.push([1+k,7]); return out; })();
const MG_CARDS = [
  ["Tu gagnes un concours de pâtisserie : +60 €", p=>p.m+=60],
  ["Amende pour stationnement gênant : −40 €", p=>p.m-=40],
  ["Avance jusqu'au Départ et touche 200 €", (p,G)=>{ p.pos=0; p.m+=200; }],
  ["Recule de 3 cases", (p,G)=>{ p.pos=(p.pos+21)%24; G.land(p,true); }],
  ["C'est ton anniversaire : chaque joueur te donne 20 €", (p,G)=>G.alive().forEach(o=>{ if(o!==p){ o.m-=20; p.m+=20; } })],
  ["Rénovation des façades : 25 € par étage que tu possèdes", (p,G)=>{ p.m-=25*G.props(p).reduce((a,i)=>a+G.lv[i],0); }],
  ["Ta petite entreprise décolle : +100 €", p=>p.m+=100],
  ["Panne de voiture : direction l'Embouteillage !", (p,G)=>G.jam(p)],
  ["Dîner au restaurant pour tout le monde : −50 €", p=>p.m-=50],
  ["Tu revends ta vieille console : +30 €", p=>p.m+=30],
  ["Tu trouves un billet dans ta poche : +20 €", p=>p.m+=20],
  ["Le vent emporte ton chapeau, tu cours après : recule jusqu'aux Vacances", (p,G)=>{ p.pos=12; G.land(p,true); }]
];
const Magnat = {
  cfg: Object.assign({ ais:2, oais:1, short:true }, store.get("mg-cfg",{})),
  title:"Magnat", me:0, net:null,
  setup(){ const c=this.cfg;
    render(`${hdr("Magnat")}<section class="panel"><p style="margin:0">Lance les dés, fais le tour de Villeneuve et <b>achète</b> les rues où tu t'arrêtes. Quand quelqu'un s'arrête chez toi, il paie un loyer. Avec toutes les rues d'une couleur, le loyer double et tu peux <b>construire des étages</b> (jusqu'à 3). Chaque passage au Départ rapporte 200 €. Les impôts remplissent la cagnotte des Vacances. Si tu ne peux plus payer, tes biens sont revendus à moitié prix ; s'il ne reste rien, tu es ruiné·e.</p></section>
      ${lvlPanel("mg")}
      <section class="panel"><p class="label">Adversaires</p><div class="chips">${[1,2,3].map(n=>`<button class="chip ${c.ais===n?"on":""}" data-ai="${n}">${n} IA</button>`).join("")}</div>
        <p class="label" style="margin-top:14px">Durée</p><div class="chips"><button class="chip ${c.short?"on":""}" data-sh="1">⏱️ Partie courte : 25 tours, le plus riche gagne</button><button class="chip ${c.short?"":"on"}" data-sh="0">♾️ Jusqu'à la ruine</button></div></section>
      <div class="dz-mode"><button class="btn" id="go">🤖 Jouer contre l'IA</button><button class="btn sun" id="online">📱📱 En ligne à deux (avec ou sans IA)</button></div>`);
    onBack(home); bindLvl("mg",()=>this.setup()); const save=()=>{ store.set("mg-cfg",c); this.setup(); };
    app.querySelectorAll("[data-ai]").forEach(b=>b.onclick=()=>{ c.ais=+b.dataset.ai; save(); });
    app.querySelectorAll("[data-sh]").forEach(b=>b.onclick=()=>{ c.short=b.dataset.sh==="1"; save(); });
    $("#go").onclick=()=>this.start();
    $("#online").onclick=()=>HostNet.open(this,"magnat",
      ()=>`<section class="panel"><p class="label">IA en plus de vous deux (niveau choisi avant)</p><div class="chips">${[0,1,2].map(n=>`<button class="chip ${c.oais===n?"on":""}" data-oai="${n}">${n?n+" IA":"Aucune"}</button>`).join("")}</div>
        <p class="label" style="margin-top:14px">Durée</p><div class="chips"><button class="chip ${c.short?"on":""}" data-osh="1">⏱️ 25 tours</button><button class="chip ${c.short?"":"on"}" data-osh="0">♾️ Jusqu'à la ruine</button></div></section>`,
      again=>{ app.querySelectorAll("[data-oai]").forEach(b=>b.onclick=()=>{ c.oais=+b.dataset.oai; store.set("mg-cfg",c); again(); });
        app.querySelectorAll("[data-osh]").forEach(b=>b.onclick=()=>{ c.short=b.dataset.osh==="1"; store.set("mg-cfg",c); again(); }); }); },
  /* humans : les prénoms des joueurs humains (en ligne : l'hôte puis l'invité) */
  start(humans){ const toks=["🦊","🐼","🐸"], names=["Renard","Panda","Grenouille"], col=["#ff8a3d","#f6f3ff","#4dff9a"], hs=[["⭐","#ffc53d"],["💎","#5cc8ff"]];
    if(!humans){ this.net=null; this.me=0; }
    const H=humans||[S.players[0]||"Toi"], nai=humans?this.cfg.oais:this.cfg.ais;
    this.lvl=lvlOf("mg"); this.short=this.cfg.short; this.rank=null;
    this.P=H.map((n,k)=>({ n, e:hs[k][0], c:hs[k][1], ai:false, m:1500, pos:0, out:false, skip:0 }));
    for(let k=0;k<nai;k++) this.P.push({ n:"IA "+names[k], e:toks[k], c:col[k], ai:true, m:1500, pos:0, out:false, skip:0 });
    this.own=Array(24).fill(-1); this.lv=Array(24).fill(0); this.pot=0; this.turn=0; this.round=1; this.log=[]; this.cards=shuffle(MG_CARDS.map((_,i)=>i)); this.phase="roll"; this.dice=null; this.draw(); },
  alive(){ return this.P.filter(p=>!p.out); },
  idx(p){ return this.P.indexOf(p); },
  props(p){ const k=this.idx(p); return this.own.map((o,i)=>o===k?i:-1).filter(i=>i>=0); },
  group(g){ return MG_BOARD.map((c,i)=>c.g===g?i:-1).filter(i=>i>=0); },
  full(i){ const g=MG_BOARD[i].g, o=this.own[i]; return o>=0&&this.group(g).every(j=>this.own[j]===o); },
  rent(i){ const c=MG_BOARD[i], base=Math.max(6,Math.round(c.p/10)), l=this.lv[i]; return l?base*[1,5,12,25][l]:(this.full(i)?base*2:base); },
  bcost(i){ return Math.round(MG_BOARD[i].p/2); },
  worth(p){ return p.m+this.props(p).reduce((a,i)=>a+MG_BOARD[i].p+this.lv[i]*this.bcost(i),0); },
  say(t){ this.log.unshift(t); this.log=this.log.slice(0,7); },
  jam(p){ p.pos=6; p.skip=1; this.say(`${p.e} ${esc(p.n)} est coincé·e dans l'Embouteillage (passe son prochain tour).`); },
  pay(p, to, n){ p.m-=n; if(to) to.m+=n; },
  /* Arrivée sur une case. Renvoie "buy" si le joueur humain doit décider. */
  land(p, fromCard){ const c=MG_BOARD[p.pos], i=p.pos;
    if(c.t==="prop"){ const o=this.own[i];
      if(o<0){ if(p.m>=c.p){ if(p.ai){ if(this.aiBuy(p,i)){ this.buy(p,i); } else this.say(`${p.e} ${esc(p.n)} ne prend pas ${c.n}.`); } else return "buy"; } else this.say(`${p.e} ${esc(p.n)} n'a pas assez pour ${c.n}.`); }
      else if(this.P[o]!==p&&!this.P[o].out){ const r=this.rent(i); this.pay(p,this.P[o],r); this.say(`${p.e} ${esc(p.n)} paie ${r} € de loyer à ${this.P[o].e} ${esc(this.P[o].n)} (${c.n}).`); } }
    else if(c.t==="tax"){ const t=Math.min(150,Math.max(50,Math.round(p.m*.1))); p.m-=t; this.pot+=t; this.say(`${p.e} ${esc(p.n)} paie ${t} € d'impôts (cagnotte : ${this.pot} €).`); }
    else if(c.t==="pot"){ if(this.pot){ p.m+=this.pot; this.say(`${p.e} ${esc(p.n)} part en vacances et rafle la cagnotte : ${this.pot} € !`); this.pot=0; } }
    else if(c.t==="gojam"){ this.jam(p); }
    else if(c.t==="card"&&!fromCard){ const k=this.cards.shift(); this.cards.push(k); const [txt,f]=MG_CARDS[k]; this.say(`${p.e} ${esc(p.n)} pioche une Surprise : ${txt}.`); const r=f(p,this); if(r) return r; return this.pending||null; }
    return null; },
  buy(p, i){ p.m-=MG_BOARD[i].p; this.own[i]=this.idx(p); this.say(`${p.e} ${esc(p.n)} achète ${MG_BOARD[i].n} pour ${MG_BOARD[i].p} €.`); },
  /* Ventes forcées quand l'argent passe sous zéro */
  settle(p){ if(p.m>=0) return;
    for(const i of this.props(p).sort((a,b)=>this.lv[b]-this.lv[a])){ while(p.m<0&&this.lv[i]>0){ this.lv[i]--; p.m+=Math.round(this.bcost(i)/2); } }
    for(const i of this.props(p).sort((a,b)=>MG_BOARD[a].p-MG_BOARD[b].p)){ if(p.m>=0) break; p.m+=Math.round(MG_BOARD[i].p/2); this.own[i]=-1; this.say(`${p.e} ${esc(p.n)} revend ${MG_BOARD[i].n} à la banque.`); }
    if(p.m<0){ p.out=true; p.m=0; this.props(p).forEach(i=>{ this.own[i]=-1; this.lv[i]=0; }); this.say(`💥 ${p.e} ${esc(p.n)} est ruiné·e !`); } },
  /* --- Décisions de l'IA selon le niveau --- */
  aiReserve(){ return { facile:0, moyen:150, difficile:200, extreme:120 }[this.lvl]; },
  aiBuy(p, i){ const c=MG_BOARD[i], after=p.m-c.p, L=this.lvl;
    if(L==="facile") return Math.random()<.55;
    const grp=this.group(c.g), mineN=grp.filter(j=>this.own[j]===this.idx(p)).length, otherOwners=new Set(grp.map(j=>this.own[j]).filter(o=>o>=0&&o!==this.idx(p)));
    const completes=mineN===grp.length-1, blocks=otherOwners.size===1&&grp.filter(j=>this.own[j]>=0).length===grp.length-1;
    if(L==="moyen") return after>=this.aiReserve();
    if(L==="difficile") return after>=this.aiReserve()||(completes&&after>=0);
    return after>=this.aiReserve()||((completes||blocks)&&after>=0)||(otherOwners.size===0&&after>=60); },
  aiBuild(p){ const L=this.lvl, keep={ facile:600, moyen:350, difficile:220, extreme:140 }[L];
    if(L==="facile"&&Math.random()<.7) return;
    let built=true; while(built){ built=false;
      const cand=this.props(p).filter(i=>this.full(i)&&this.lv[i]<3&&p.m-this.bcost(i)>=keep).sort((a,b)=>L==="extreme"?(this.rent(b)*([5,12,25][this.lv[b]]||25)/this.bcost(b))-(this.rent(a)*([5,12,25][this.lv[a]]||25)/this.bcost(a)):this.lv[a]-this.lv[b]);
      if(cand.length){ const i=cand[0]; p.m-=this.bcost(i); this.lv[i]++; built=true; this.say(`${p.e} ${esc(p.n)} construit un étage sur ${MG_BOARD[i].n}.`); } } },
  /* --- Déroulement d'un tour --- */
  cur(){ return this.P[this.turn]; },
  roll(){ const p=this.cur(); if(p.skip){ p.skip=0; this.say(`${p.e} ${esc(p.n)} attend dans l'Embouteillage.`); return this.next(); }
    const d=[1+rnd(6),1+rnd(6)]; this.dice=d; const n=d[0]+d[1], np=p.pos+n; if(np>=24){ p.m+=200; this.say(`${p.e} ${esc(p.n)} passe par le Départ : +200 €.`); } p.pos=np%24;
    this.say(`${p.e} ${esc(p.n)} fait ${d[0]} + ${d[1]} et arrive sur ${MG_BOARD[p.pos].n}.`); SFX.tap();
    const r=this.land(p); if(r==="buy"){ this.phase="buy"; return this.draw(); }
    this.settle(p); this.next(); },
  next(){ const al=this.alive(); if(al.length<=1||this.P.every(p=>p.ai||p.out)) return this.end();
    do{ this.turn=(this.turn+1)%this.P.length; if(this.turn===0) this.round++; } while(this.P[this.turn].out);
    if(this.short&&this.round>25) return this.end();
    this.phase="roll"; const p=this.cur();
    if(p.ai){ this.draw(true); later(()=>{ this.aiBuild(p); this.roll(); }, ".mg"); }
    else this.draw(); },
  end(){ this.phase="end"; const rank=[...this.P].sort((a,b)=>(a.out-b.out)||this.worth(b)-this.worth(a)); this.rank=rank; this.draw(); rank[0]===this.P[this.me]?SFX.win():SFX.end(); },
  /* Actions d'un joueur humain : en ligne, l'invité les envoie à l'hôte, qui fait tourner la partie */
  act(t, i){ if(this.net&&!this.net.host) return HostNet.send(this,{ t, i }); this.doAct(this.me,t,i); },
  remote(who, a){ this.doAct(who,a.t,a.i); },
  doAct(who, t, i){ const p=this.cur(); if(this.phase==="end"||this.idx(p)!==who) return this.draw();
    if(t==="roll"&&this.phase==="roll") return this.roll();
    if(t==="yes"&&this.phase==="buy"&&p.m>=MG_BOARD[p.pos].p){ this.buy(p,p.pos); SFX.good(); this.phase="roll"; this.settle(p); return this.next(); }
    if(t==="no"&&this.phase==="buy"){ this.say(`${p.e} ${esc(p.n)} ne prend pas ${MG_BOARD[p.pos].n}.`); this.phase="roll"; return this.next(); }
    if(t==="b"&&this.phase==="roll"&&this.own[i]===who&&this.full(i)&&this.lv[i]<3&&p.m>=this.bcost(i)){ p.m-=this.bcost(i); this.lv[i]++; this.say(`${p.e} ${esc(p.n)} construit un étage sur ${MG_BOARD[i].n}.`); SFX.good(); }
    this.draw(); },
  snap(){ return { P:this.P, own:this.own, lv:this.lv, pot:this.pot, turn:this.turn, round:this.round, log:this.log, phase:this.phase, dice:this.dice, short:this.short, lvl:this.lvl, rank:this.rank?this.rank.map(q=>this.P.indexOf(q)):null }; },
  load(st){ if(this.log&&st.log[0]!==this.log[0]) SFX.tap(); Object.assign(this,{ P:st.P, own:st.own, lv:st.lv, pot:st.pot, turn:st.turn, round:st.round, log:st.log, phase:st.phase, dice:st.dice, short:st.short, lvl:st.lvl });
    if(st.phase==="end"&&!this.rank) this.P[st.rank[0]]===this.P[1]?SFX.win():SFX.end();
    this.rank=st.rank?st.rank.map(k=>this.P[k]):null; },
  cell(i){ const c=MG_BOARD[i], [r,col]=MG_POS[i], o=this.own[i], here=this.P.filter(p=>!p.out&&p.pos===i).map(p=>p.e).join("");
    return `<div class="c ${o>=0?"own":""}" style="grid-row:${r};grid-column:${col};${o>=0?`--o:${this.P[o].c}`:""}">${c.t==="prop"?`<i style="background:${MG_GROUPS[c.g]}"></i>`:""}<b>${c.e?c.e+" ":""}${c.n}</b>${c.t==="prop"?`<span>${o>=0?`${this.P[o].e}${"🏠".repeat(this.lv[i])}`:c.p+" €"}</span>`:""}<div class="pw">${here}</div></div>`; },
  draw(aiTurn){ const me=this.P[this.me], p=this.cur(), ph=this.phase, mine=p===me;
    const buildable=ph==="roll"&&mine?this.props(me).filter(i=>this.full(i)&&this.lv[i]<3):[];
    render(`${hdr("Magnat")}
      <div class="sbar" style="flex-wrap:wrap">${this.P.map((q,k)=>`<span class="${k===this.turn&&ph!=="end"?"on":""}" style="${q.out?"opacity:.4;text-decoration:line-through":""}">${q.e} ${esc(q.n)} · ${q.m} €</span>`).join("")}</div>
      <div class="mg">${MG_BOARD.map((_,i)=>this.cell(i)).join("")}
        <div class="mid">${this.short?`<p class="mute small" style="margin:0">Tour ${Math.min(this.round,25)} / 25 · Cagnotte ${this.pot} €</p>`:`<p class="mute small" style="margin:0">Tour ${this.round} · Cagnotte ${this.pot} €</p>`}
          ${this.dice?`<div style="font-size:30px">${["⚀","⚁","⚂","⚃","⚄","⚅"][this.dice[0]-1]} ${["⚀","⚁","⚂","⚃","⚄","⚅"][this.dice[1]-1]}</div>`:""}
          <p class="small" style="margin:0">${this.log.slice(0,3).map((l,k)=>`<span style="opacity:${1-k*.3}">${l}</span>`).join("<br>")}</p></div></div>
      ${ph==="end"?`<div class="secret ${this.rank[0]===me?"shown":"imp"} pop"><div class="big">${this.rank[0]===me?"Tu es le magnat de Villeneuve !":`${esc(this.rank[0].n)} gagne`}</div></div>
        <ul class="list">${this.rank.map((q,k)=>`<li><span>${k+1}. ${q.e} ${esc(q.n)}</span><span>${q.out?"ruiné·e":this.worth(q)+" € de fortune"}</span></li>`).join("")}</ul>`
      : ph==="buy"&&mine?`<section class="panel"><p style="margin:0">Tu es sur <b>${MG_BOARD[me.pos].n}</b>. L'acheter pour ${MG_BOARD[me.pos].p} € ? (loyer de base : ${this.rent(me.pos)} €)</p></section>
        <div class="row"><button class="btn alt" id="no">Ne pas acheter</button><button class="btn sun" id="yes">Acheter</button></div>`
      : aiTurn||!mine?`<p class="note">${p.e} ${esc(p.n)} ${ph==="buy"?"réfléchit à un achat…":"joue…"}</p>`
      : `${buildable.length?`<details class="panel"><summary>🏗️ Construire un étage (${buildable.length})</summary><div class="picks" style="margin-top:10px">${buildable.map(i=>`<button class="btn alt" data-b="${i}" ${me.m>=this.bcost(i)?"":"disabled"}>${MG_BOARD[i].n} · ${this.bcost(i)} € (${this.lv[i]}/3)</button>`).join("")}</div></details>`:""}
        <button class="btn sun" id="roll">${me.skip?"Passer mon tour (embouteillage)":"🎲 Lancer les dés"}</button>`}
      <details class="panel"><summary>Mes rues et le journal</summary><ul class="rules" style="margin-top:8px">${this.props(me).map(i=>`<li><b style="color:${MG_GROUPS[MG_BOARD[i].g]}">●</b><span>${MG_BOARD[i].n} · loyer ${this.rent(i)} €${this.lv[i]?` · ${this.lv[i]} étage${this.lv[i]>1?"s":""}`:""}</span></li>`).join("")||"<li><span>Aucune rue pour l'instant.</span></li>"}</ul>
        <p class="small" style="margin:8px 0 0">${this.log.join("<br>")}</p></details>
      ${ph==="end"?(this.net?`<div class="row"><button class="btn alt" id="q">Quitter</button><button class="btn sun" id="rv">Revanche !</button></div>`:`<div class="row"><button class="btn alt" id="menu">Menu</button><button class="btn" id="again">Rejouer</button></div>`):""}`);
    const net=this.net; onBack(net?net.quit:()=>this.setup());
    const g=id=>$(id);
    if(g("#roll")) g("#roll").onclick=()=>this.act("roll");
    if(g("#yes")) g("#yes").onclick=()=>this.act("yes");
    if(g("#no")) g("#no").onclick=()=>this.act("no");
    app.querySelectorAll("[data-b]").forEach(b=>b.onclick=()=>{ const i=+b.dataset.b; if(me.m<this.bcost(i)) return; this.act("b",i); });
    if(g("#menu")){ g("#menu").onclick=home; g("#again").onclick=()=>this.setup(); }
    if(g("#rv")){ g("#rv").onclick=()=>net.set({ g:net.me.g+1, st:null, a:null }); g("#q").onclick=net.quit; }
    HostNet.publish(this);
  }
};

/* =====================================================================
   Le Manoir mystère : un jeu d'enquête, avec nos propres suspects, objets et pièces
   ===================================================================== */
const MN = {
  sus:["Baronne Iris","Chef Gaspard","Docteure Pivoine","Capitaine Noé","Madame Lune","Jardinier Firmin"],
  obj:["Théière en argent","Parapluie","Statuette","Écharpe","Trophée de golf","Fiole bleue"],
  room:["Serre","Cave à vin","Grenier","Observatoire","Chapelle","Orangerie","Salle de musique","Cuisine","Galerie des portraits"],
  E:{ sus:"🕵️", obj:"🔪", room:"🚪" }
};
MN.all = [...MN.sus, ...MN.obj, ...MN.room];
MN.kind = c => MN.sus.includes(c)?"sus":MN.obj.includes(c)?"obj":"room";
const Manoir = {
  cfg: Object.assign({ ais:3, oais:2 }, store.get("mn-cfg",{})),
  title:"Le Manoir mystère", me:0, net:null,
  setup(){ const c=this.cfg;
    render(`${hdr("Le Manoir mystère")}<section class="panel"><p style="margin:0">Un crime a eu lieu au manoir. Trois cartes sont cachées : <b>le coupable, l'objet et la pièce</b>. Les autres cartes sont distribuées. À ton tour, fais une hypothèse : le premier joueur qui a une des trois cartes t'en montre une en secret. Coche ton carnet, et quand tu es sûr·e de toi, <b>accuse</b>. Attention : une seule accusation, et si elle est fausse, tu es éliminé·e (tu continues juste à montrer tes cartes) !</p></section>
      ${lvlPanel("mn")}
      <section class="panel"><p class="label">Enquêteurs IA</p><div class="chips">${[2,3,4].map(n=>`<button class="chip ${c.ais===n?"on":""}" data-ai="${n}">${n} IA</button>`).join("")}</div></section>
      <div class="dz-mode"><button class="btn" id="go">🤖 Enquêter contre les IA</button><button class="btn sun" id="online">📱📱 En ligne à deux (avec ou sans IA)</button></div>`);
    onBack(home); bindLvl("mn",()=>this.setup());
    app.querySelectorAll("[data-ai]").forEach(b=>b.onclick=()=>{ c.ais=+b.dataset.ai; store.set("mn-cfg",c); this.setup(); });
    $("#go").onclick=()=>this.start();
    $("#online").onclick=()=>HostNet.open(this,"manoir",
      ()=>`<section class="panel"><p class="label">Enquêteurs IA en plus de vous deux</p><div class="chips">${[0,1,2,3].map(n=>`<button class="chip ${c.oais===n?"on":""}" data-oai="${n}">${n?n+" IA":"Aucune"}</button>`).join("")}</div></section>`,
      again=>app.querySelectorAll("[data-oai]").forEach(b=>b.onclick=()=>{ c.oais=+b.dataset.oai; store.set("mn-cfg",c); again(); })); },
  /* humans : les prénoms des joueurs humains (en ligne : l'hôte puis l'invité) */
  start(humans){ if(!humans){ this.net=null; this.me=0; }
    this.lvl=lvlOf("mn"); const names=["Inspectrice Hulotte","Agent Castor","Détective Moka","Commissaire Pruneau"];
    const H=humans||[S.players[0]||"Toi"], nai=humans?this.cfg.oais:this.cfg.ais;
    this.sol=[MN.sus[rnd(6)], MN.obj[rnd(6)], MN.room[rnd(9)]];
    const deck=shuffle(MN.all.filter(c=>!this.sol.includes(c)));
    this.P=[...H.map(n=>({ n, ai:false })), ...names.slice(0,nai).map(n=>({ n, ai:true }))];
    this.P.forEach(p=>{ p.hand=[]; p.out=false; });
    deck.forEach((c,k)=>this.P[k%this.P.length].hand.push(c));
    /* Connaissances de chaque IA : has[j][carte] = 1 (a la carte), 0 (ne l'a pas), undefined (on ne sait pas) ; et les « il a l'une de ces cartes » */
    this.P.forEach((p,i)=>{ if(!p.ai) return; p.has=this.P.map(()=>({})); p.ors=[];
      MN.all.forEach(c=>{ p.has[i][c]=p.hand.includes(c)?1:0; }); p.hand.forEach(c=>this.P.forEach((_,j)=>{ if(j!==i) p.has[j][c]=0; })); });
    this.gid=rnd(1e9); this.log=[]; this.turn=0; this.phase="pick"; this.over=null; this.fresh(); this.draw(); },
  fresh(){ this.note={}; this.P[this.me].hand.forEach(c=>this.note[c]="✋"); this.pick={ sus:null, obj:null, room:null }; this.seen=0; },
  /* Une hypothèse : renvoie { j, card } (qui a montré quoi) ; met à jour les connaissances des IA */
  suggest(i, trio){ const n=this.P.length, passed=[];
    for(let k=1;k<n;k++){ const j=(i+k)%n, have=this.P[j].hand.filter(c=>trio.includes(c));
      if(have.length){ const card=this.P[j].ai?this.aiShow(j,i,have):have[rnd(have.length)];
        this.learn(i,j,trio,passed,card); return { j, card, passed }; }
      passed.push(j); }
    this.learn(i,-1,trio,passed,null); return { j:-1, passed }; },
  /* Ce que chaque IA retient d'une hypothèse, selon le niveau :
     facile et moyen : seulement la carte qu'on lui montre ; difficile : aussi qui n'avait rien à ses propres hypothèses ;
     extrême : tout ce qui se voit à la table, y compris les hypothèses des autres. */
  learn(i, j, trio, passed, card){ const L=this.lvl;
    this.P.forEach((p,k)=>{ if(!p.ai) return;
      if((k===i&&(L==="difficile"||L==="extreme"))||L==="extreme") passed.forEach(x=>trio.forEach(c=>this.set(p,x,c,0)));
      if(k===i&&j>=0) this.set(p,j,card,1);
      else if(j>=0&&k!==j&&L==="extreme") p.ors.push([j,trio]); });
    this.deduce(); },
  aiShow(j, to, have){ return have[rnd(have.length)]; },
  set(p, j, c, v){ if(p.has[j][c]===v) return; p.has[j][c]=v; if(v===1) this.P.forEach((_,x)=>{ if(x!==j) p.has[x][c]=0; }); },
  deduce(){ this.P.forEach(p=>{ if(!p.ai||!p.ors) return; let ch=true, guard=0;
      while(ch&&guard++<20){ ch=false;
        p.ors=p.ors.filter(([j,trio])=>{ if(trio.some(c=>p.has[j][c]===1)) return false; const left=trio.filter(c=>p.has[j][c]!==0); if(left.length===1){ this.set(p,j,left[0],1); ch=true; return false; } return true; });
      } }); },
  /* Candidats encore possibles pour la solution, du point de vue d'une IA */
  cands(p){ const free=c=>this.P.every((_,j)=>p.has[j][c]===0); const out={};
    for(const k of ["sus","obj","room"]){ const L=MN[k]; const sure=L.filter(free); const owned=c=>this.P.some((_,j)=>p.has[j][c]===1); out[k]=sure.length===1?sure:L.filter(c=>!owned(c)); }
    return out; },
  /* Journal : chaque ligne a un texte public, et parfois un texte privé pour un joueur (to) */
  say(t, to=-1, priv="", card=""){ this.log.push({ t, to, priv, card }); if(this.log.length>40) this.log.shift(); },
  said(i, trio, r){ const p=this.P[i], q=`${p.n} : « ${trio[0]}, avec ${trio[1]}, dans ${trio[2]} ».`;
    if(r.j<0) return this.say(`${q} Personne ne peut répondre !`);
    const shower=this.P[r.j];
    const pass=r.passed.length?` (Rien chez : ${r.passed.map(x=>this.P[x].n).join(", ")}.)`:"";
    if(!p.ai) this.say(`${q} ${shower.n} montre une carte.`, i, `${q} ${shower.n} te montre : « ${r.card} ».${pass}`, r.card);
    if(!shower.ai) this.say(`${q} ${shower.n} montre une carte.`, r.j, `${q} Tu montres « ${r.card} ».`);
    if(p.ai&&shower.ai) this.say(`${q} ${shower.n} montre une carte.`); },
  aiTurn(i){ const p=this.P[i], c=this.cands(p), L=this.lvl;
    if(["sus","obj","room"].every(k=>c[k].length===1)){ const trio=[c.sus[0],c.obj[0],c.room[0]]; const ok=trio.every((x,k)=>x===this.sol[k]);
      if(L==="facile"&&Math.random()<.5){ /* l'IA facile hésite */ } else {
        this.say(`⚖️ ${p.n} accuse : ${trio.join(", ")}… ${ok?"et c'est la bonne réponse !":"et se trompe ! Éliminé·e."}`);
        if(ok){ this.over={ w:i }; return; } p.out=true; return; } }
    const pickK=k=>{ const L2=c[k]; if(L==="facile") return MN[k][rnd(MN[k].length)];
      if(L==="extreme"&&L2.length===1&&Math.random()<.7){ const own=p.hand.filter(x=>MN.kind(x)===k); if(own.length) return own[rnd(own.length)]; }
      return L2[rnd(L2.length)]; };
    const trio=[pickK("sus"),pickK("obj"),pickK("room")]; this.said(i,trio,this.suggest(i,trio)); },
  /* Passe au prochain enquêteur humain encore en lice ; les IA jouent leur tour au passage */
  nextTurn(){ const n=this.P.length;
    for(let guard=0; guard<n*2&&!this.over; guard++){
      if(!this.P.some(p=>!p.ai&&!p.out)){ this.over={ w:-1 }; break; }
      const alive=this.P.filter(p=>!p.out); if(alive.length===1){ this.over={ w:this.P.indexOf(alive[0]), elim:true }; break; }
      this.turn=(this.turn+1)%n; const p=this.P[this.turn]; if(p.out) continue;
      if(p.ai){ this.aiTurn(this.turn); continue; }
      break; }
    this.phase="pick"; this.draw(); },
  act(t, trio){ if(this.net&&!this.net.host) return HostNet.send(this,{ t, trio }); this.doAct(this.me,t,trio); },
  remote(who, a){ this.doAct(who,a.t,a.trio); },
  doAct(who, t, trio){ if(this.over||who!==this.turn) return this.draw();
    const ok3=trio&&trio.length===3&&MN.sus.includes(trio[0])&&MN.obj.includes(trio[1])&&MN.room.includes(trio[2]);
    if(t==="ask"&&this.phase==="pick"&&ok3){ this.said(who,trio,this.suggest(who,trio)); this.phase="result"; SFX.reveal(); return this.draw(); }
    if(t==="cont"&&this.phase==="result") return this.nextTurn();
    if(t==="acc"&&this.phase==="pick"&&ok3){ const p=this.P[who], good=trio.every((x,k)=>x===this.sol[k]);
      this.say(`⚖️ ${p.n} accuse : ${trio.join(", ")}… ${good?"et c'est la bonne réponse !":"et se trompe ! Éliminé·e."}`);
      if(good){ this.over={ w:who }; return this.draw(); } p.out=true; return this.nextTurn(); }
    this.draw(); },
  snap(){ return { gid:this.gid, P:this.P.map(({ n, ai, out, hand })=>({ n, ai, out, hand })), turn:this.turn, phase:this.phase, log:this.log, over:this.over, sol:this.over?this.sol:null, lvl:this.lvl }; },
  load(st){ const fresh=st.gid!==this.gid; Object.assign(this,{ gid:st.gid, P:st.P, turn:st.turn, phase:st.phase, log:st.log, over:st.over, sol:st.sol, lvl:st.lvl });
    if(fresh) this.fresh(); },
  draw(){ const me=this.me, my=this.P[me], ph=this.phase, mine=this.turn===me&&!this.over&&!my.out, pk=this.pick, ready=pk.sus&&pk.obj&&pk.room;
    this.log.forEach(e=>{ if(e.to===me&&e.card&&!this.note[e.card]) this.note[e.card]="👁"; });
    const uniq=[]; this.log.forEach((e,k)=>{ const l=e.to===me?e.priv:e.t; if(e.to>=0&&e.to!==me&&this.log.some((f,x)=>x!==k&&f.t===e.t&&f.to===me)) return; if(uniq[uniq.length-1]!==l) uniq.push(l); });
    const recent=uniq.slice(-6);
    const chips=k=>`<div class="chips">${MN[k].map(c=>`<button class="chip ${pk[k]===c?"on":""}" data-k="${k}" data-c="${esc(c)}">${c}${this.note[c]?" "+this.note[c]:""}</button>`).join("")}</div>`;
    const nb=`<details class="panel" ${ph==="pick"&&mine?"":"open"}><summary>📒 Mon carnet</summary><table class="nb">${["sus","obj","room"].map(k=>`<tr class="h"><td colspan="2">${MN.E[k]} ${{sus:"Suspects",obj:"Objets",room:"Pièces"}[k]}</td></tr>${MN[k].map(c=>`<tr><td>${c}</td><td class="m" data-n="${esc(c)}">${this.note[c]||"·"}</td></tr>`).join("")}`).join("")}</table><p class="mute small" style="margin:8px 0 0">✋ dans ta main · 👁 vue · touche une case pour noter ❌ ou ❓</p></details>`;
    const journal=t=>recent.length?`<section class="panel"><p class="label">${t}</p>${recent.map(l=>`<p class="small" style="margin:0 0 6px">${esc(l)}</p>`).join("")}</section>`:"";
    let body;
    if(this.over){ const s=this.sol||[], w=this.over.w, win=w===me;
      body=`<div class="secret ${win?"shown":"imp"} pop"><div class="big">${win?"Affaire résolue, bravo !":w>=0?`${esc(this.P[w].n)} a résolu l'affaire`:my.out?"Mauvaise accusation…":"Personne n'a trouvé…"}</div>${s.length?`<p style="margin:0;font-weight:700">C'était ${s[0]}, avec ${s[1]}, dans ${s[2]}.</p>`:""}</div>
      ${journal("Derniers tours")}
      ${this.net?`<div class="row"><button class="btn alt" id="q">Quitter</button><button class="btn sun" id="rv">Revanche !</button></div>`:`<div class="row"><button class="btn alt" id="menu">Menu</button><button class="btn" id="again">Nouvelle enquête</button></div>`}`; }
    else if(!mine) body=`${my.out?`<section class="panel"><p style="margin:0">Tu es éliminé·e : tu continues seulement à montrer tes cartes.</p></section>`:""}<div class="dz-turn">${esc(this.P[this.turn].n)} enquête…</div>${journal("Pendant ce temps…")}`;
    else if(ph==="result") body=`<section class="panel"><p style="margin:0">${esc(recent[recent.length-1]||"")}</p></section><button class="btn" id="cont">Continuer</button>`;
    else body=`${journal("Pendant ce temps…")}<section class="panel"><p class="label">${MN.E.sus} Qui ?</p>${chips("sus")}<p class="label" style="margin-top:14px">${MN.E.obj} Avec quoi ?</p>${chips("obj")}<p class="label" style="margin-top:14px">${MN.E.room} Où ?</p>${chips("room")}</section>
      <div class="row"><button class="btn alt" id="acc" ${ready?"":"disabled"}>⚖️ Accuser</button><button class="btn sun" id="ask" ${ready?"":"disabled"}>🔎 Enquêter</button></div>`;
    render(`${hdr("Le Manoir mystère")}<div class="sbar" style="flex-wrap:wrap"><span>🤖 Niveau ${(LVLS.find(l=>l[0]===this.lvl)||[])[1]}</span>${this.P.map((p,k)=>k===me?"":`<span class="${k===this.turn&&!this.over?"on":""}" style="${p.out?"opacity:.4;text-decoration:line-through":""}">${p.ai?"":"👤 "}${esc(p.n)}</span>`).join("")}</div>
      <section class="panel small"><p style="margin:0">Tes cartes : <b>${my.hand.join(", ")}</b></p></section>${body}${nb}`);
    const net=this.net; onBack(net?net.quit:()=>this.setup());
    app.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{ pk[b.dataset.k]=b.dataset.c; SFX.tap(); this.draw(); });
    app.querySelectorAll("[data-n]").forEach(td=>td.onclick=()=>{ const c=td.dataset.n, v=this.note[c]; if(v==="✋") return; this.note[c]=v==="❌"?"❓":v==="❓"?"":"❌"; if(!this.note[c]) delete this.note[c]; this.draw(); });
    const on=(id,f)=>{ const b=$(id); if(b) b.onclick=f; }, trio=()=>[pk.sus,pk.obj,pk.room];
    on("#ask",()=>this.act("ask",trio())); on("#cont",()=>this.act("cont"));
    on("#acc",()=>{ const b=$("#acc"); if(b.dataset.sure) return this.act("acc",trio()); b.dataset.sure=1; b.textContent="Sûr·e ? Touche encore"; });
    on("#menu",home); on("#again",()=>this.setup());
    if(net) on("#rv",()=>net.set({ g:net.me.g+1, st:null, a:null })), on("#q",net.quit);
    if(this.over&&!this.overSnd){ this.overSnd=this.gid; this.over.w===me?SFX.win():SFX.end(); }
    if(!this.over) this.overSnd=0;
    HostNet.publish(this);
  }
};

/* =====================================================================
   En ligne pour Magnat et Le Manoir mystère : l'hôte fait tourner la partie (et les IA) et publie l'état ;
   l'invité affiche cet état et envoie ses actions.
   ===================================================================== */
const HostNet = {
  open(G, key, options, bindOptions){ G.ng=-1; Duel.lobby({ key, title:G.title, back:()=>G.setup(), options, bindOptions,
      init:()=>({ st:null, a:null }), fresh:(c,g)=>({ g, st:null, a:null }), view:c=>HostNet.view(G,c) }); },
  view(G, c){ G.net=c; const { me, opp }=c;
    const r=Duel.rematch(c,null); if(r){ render(`${hdr(G.title)}${r.html}`); onBack(c.quit); r.bind(); return; }
    if(c.host){ G.me=0;
      if(G.ng!==me.g||!G.P){ G.ng=me.g; G.lastK=0; G.start([me.n, opp.n]); return; }
      const a=opp.a; if(a&&a.g===me.g&&a.k>G.lastK){ G.lastK=a.k; return G.remote(1,a); }
      return G.draw(); }
    G.me=1; const st=opp.st;
    if(!st||st.g!==me.g){ render(`${hdr(G.title)}<div class="secret pop"><div class="big">Presque prêt…</div><p class="mute" style="margin:0">${esc(opp.n)} prépare la partie.</p></div><button class="btn alt" id="q">Quitter</button>`); onBack(c.quit); $("#q").onclick=c.quit; return; }
    G.load(st); G.draw(); },
  publish(G){ const c=G.net; if(!c||!c.host||!Duel.rm||Duel.o.key!==(G===Magnat?"magnat":"manoir")) return;
    Duel.me={ ...Duel.me, st:{ ...G.snap(), g:Duel.me.g } }; Duel.rm.presence(Duel.me).catch(()=>{}); },
  send(G, a){ const c=G.net, prev=c.me.a, k=(prev&&prev.g===c.me.g?prev.k:0)+1; c.set({ a:{ ...a, k, g:c.me.g } }); }
};
