/* Belote et Tarot contre l'IA (4 joueurs). Utilise les outils de cartes de cartes.js (TB). */
GAMES.push(
  { id:"belote", cat:"solo", name:"Belote", color:"#ff5c5c", min:0, max:1, desc:"Toi et une IA partenaire contre 2 IA : prise à l'atout, annonces, belote-rebelote et dix de der.", start:()=>Belote.setup() },
  { id:"tarot", cat:"solo", name:"Tarot", color:"#b57bff", min:0, max:1, desc:"Le tarot à 4 contre 3 IA : prise, garde, garde sans, garde contre, chien, bouts et petit au bout.", start:()=>Tarot.setup() }
);
Object.assign(TITLES, { belote:["La","Belote"], tarot:["Le","Tarot"] });
Object.assign(ICONS, { belote:"♥️", tarot:"🃏" });
Object.assign(NEON, { belote:"#ff5c5c", tarot:"#b57bff" });

const CARD_NAMES = ["IA Renard","IA Panda","IA Grenouille"];
const seatNames = () => [S.players[0]||"Toi", CARD_NAMES[0], CARD_NAMES[1], CARD_NAMES[2]];

/* =====================================================================
   Belote (32 cartes, 4 joueurs, équipes 0+2 contre 1+3)
   ===================================================================== */
const BL = {
  RK:["7","8","9","10","V","D","R","A"],
  NT:[0,1,2,6,3,4,5,7], TR:[0,1,6,4,7,2,3,5],
  PN:[0,0,0,10,2,3,4,11], PT:[0,0,14,10,20,3,4,11],
  su:c=>c>>3, r:c=>c&7,
  pts:(c,t)=>BL.su(c)===t?BL.PT[BL.r(c)]:BL.PN[BL.r(c)],
  str(c, t, lead){ const s=BL.su(c); return s===t?100+BL.TR[BL.r(c)]:s===lead?BL.NT[BL.r(c)]:-1; },
  winner(trick, t){ const lead=BL.su(trick[0].c); let w=trick[0]; for(const x of trick) if(BL.str(x.c,t,lead)>BL.str(w.c,t,lead)) w=x; return w; },
  legal(hand, trick, t, k){ if(!trick.length) return hand.slice();
    const lead=BL.su(trick[0].c), follow=hand.filter(c=>BL.su(c)===lead);
    const hi=Math.max(-1,...trick.filter(x=>BL.su(x.c)===t).map(x=>BL.TR[BL.r(x.c)]));
    if(lead===t){ if(!follow.length) return hand.slice(); const over=follow.filter(c=>BL.TR[BL.r(c)]>hi); return over.length?over:follow; }
    if(follow.length) return follow;
    if(BL.winner(trick,t).k===(k+2)%4) return hand.slice();
    const tr=hand.filter(c=>BL.su(c)===t); if(!tr.length) return hand.slice();
    const over=tr.filter(c=>BL.TR[BL.r(c)]>hi); return over.length?over:tr; },
  /* Annonces d'une main : [{ v, h, txt }] (valeur, hauteur pour comparer) */
  annonces(h){ const out=[];
    for(let s=0;s<4;s++){ const rs=h.filter(c=>BL.su(c)===s).map(BL.r).sort((a,b)=>a-b); let run=[rs[0]];
      for(let i=1;i<=rs.length;i++){ if(i<rs.length&&rs[i]===run[run.length-1]+1) run.push(rs[i]); else { if(run.length>=3){ const v=run.length===3?20:run.length===4?50:100; out.push({ v, h:v*10+run[run.length-1], txt:`${run.length===3?"Tierce":run.length===4?"Cinquante":"Cent"} à ${BL.RK[run[run.length-1]]}${TB.SU[s]}` }); } run=[rs[i]]; } } }
    for(let r=2;r<8;r++) if([0,1,2,3].every(s=>h.includes(s*8+r))){ const v=r===4?200:r===2?150:100; out.push({ v, h:v*10+r, txt:`Carré de ${BL.RK[r]}` }); }
    return out; },
  strength(h, t){ let s=0, n=0; for(const c of h){ const r=BL.r(c); if(BL.su(c)===t){ n++; s+=r===4?3.5:r===2?2.5:r===7?1.5:r===3?1.2:.8; } else s+=r===7?1.2:r===3?.4:0; } return s+(n>=4?1:0); }
};
const Belote = {
  cfg: Object.assign({ target:1000 }, store.get("bl-cfg",{})),
  setup(){ const c=this.cfg;
    render(`${hdr("Belote")}<section class="panel"><p style="margin:0">Tu joues avec l'IA d'en face contre les deux autres. Chacun reçoit 5 cartes et une carte est retournée : au 1<sup>er</sup> tour, on peut <b>prendre</b> à sa couleur ; au 2<sup>e</sup> tour, on peut choisir une autre couleur d'atout. Il faut fournir la couleur demandée, sinon couper (sauf si ton partenaire est maître), et monter à l'atout. À l'atout : Valet 20, 9 14, As 11, 10 10, Roi 4, Dame 3. L'équipe qui prend doit faire plus de la moitié des points, sinon elle est <b>dedans</b>. Annonces, belote-rebelote et dix de der comptent.</p></section>
      ${lvlPanel("bl")}
      <section class="panel"><p class="label">Partie en</p><div class="chips">${[500,1000].map(n=>`<button class="chip ${c.target===n?"on":""}" data-t="${n}">${n} points</button>`).join("")}</div></section>
      <button class="btn" id="go">Distribuer</button>`);
    onBack(home); bindLvl("bl",()=>this.setup());
    app.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{ c.target=+b.dataset.t; store.set("bl-cfg",c); this.setup(); });
    $("#go").onclick=()=>{ this.lvl=lvlOf("bl"); this.score=[0,0]; this.dealer=3; this.deal(); }; },
  deal(){ TB.tok++; this.dealer=(this.dealer+1)%4; const d=shuffle([...Array(32).keys()]);
    this.H=[0,1,2,3].map(k=>d.splice(0,5)); this.turned=d.pop(); this.rest=d; this.phase="bid1"; this.bidder=(this.dealer+1)%4; this.nbids=0;
    this.trump=-1; this.taker=-1; this.trick=[]; this.won=[[],[]]; this.tricks=[0,0]; this.played=new Set(); this.void=[0,1,2,3].map(()=>new Set()); this.log=[]; this.belote=-1; this.ann=null; this.lastTrick=null;
    this.sortHands(); this.draw(); },
  sortHands(){ const t=this.trump; this.H.forEach(h=>h.sort((a,b)=>(BL.su(a)===t)-(BL.su(b)===t)||BL.su(a)-BL.su(b)||(BL.su(a)===t?BL.TR[BL.r(a)]-BL.TR[BL.r(b)]:BL.NT[BL.r(a)]-BL.NT[BL.r(b)]))); },
  say(t){ this.log.push(t); if(this.log.length>5) this.log.shift(); },
  bid(k, suit){ const nm=seatNames()[k];
    if(suit==null){ this.say(`${nm} passe.`); this.nbids++; this.bidder=(this.bidder+1)%4;
      if(this.nbids===4&&this.phase==="bid1"){ this.phase="bid2"; this.nbids=0; }
      else if(this.nbids===4){ this.say("Personne ne prend : on redistribue."); this.H=null; const t=TB.tok; this.draw(); return TB.later(t,1300,()=>this.deal()); }
      return this.draw(); }
    this.trump=suit; this.taker=k; this.say(`${nm} prend à ${TB.SU[suit]} !`);
    this.H[k].push(this.turned); this.H.forEach((h,j)=>h.push(...this.rest.splice(0,j===k?2:3)));
    /* annonces et belote */
    const an=this.H.map(h=>BL.annonces(h)), best=an.map(a=>Math.max(0,...a.map(x=>x.h)));
    const top=Math.max(...best); if(top>0){ const kk=best.indexOf(top), team=kk%2; const list=[0,1,2,3].filter(j=>j%2===team).flatMap(j=>an[j].map(x=>({ ...x, j })));
      this.ann={ team, pts:list.reduce((a,x)=>a+x.v,0), txt:list.map(x=>`${seatNames()[x.j]} : ${x.txt}`).join(" · ") }; }
    this.H.forEach((h,j)=>{ if(h.includes(suit*8+5)&&h.includes(suit*8+6)) this.belote=j; });
    this.sortHands(); this.phase="play"; this.turn=(this.dealer+1)%4; SFX.reveal(); this.draw(); },
  aiBid(k){ const L=this.lvl, h=this.H[k], thr={ facile:5.2, moyen:5.5, difficile:5.8, extreme:5.6 }[L]+(L==="facile"?(Math.random()-.5)*2:0);
    if(this.phase==="bid1"){ const t=BL.su(this.turned); return BL.strength([...h,this.turned],t)>=thr?t:null; }
    let best=null, bv=0; for(let t=0;t<4;t++){ if(t===BL.su(this.turned)) continue; const v=BL.strength(h,t); if(v>bv){ bv=v; best=t; } }
    return bv>=thr+.4?best:null; },
  master(c, k){ const t=this.trump, s=BL.su(c), ord=s===t?BL.TR:BL.NT, mine=this.H[k];
    for(let r=0;r<8;r++){ const x=s*8+r; if(ord[r]>ord[BL.r(c)]&&!this.played.has(x)&&!mine.includes(x)) return false; } return true; },
  aiPlay(k){ const h=this.H[k], t=this.trump, L=this.lvl, leg=BL.legal(h,this.trick,t,k), tr=this.trick;
    if(L==="facile"||leg.length===1) return leg[rnd(leg.length)];
    const lead=tr.length?BL.su(tr[0].c):-1, w=tr.length?BL.winner(tr,t):null, partnerWins=w&&w.k===(k+2)%4, last=tr.length===3;
    const wins=leg.filter(c=>BL.winner([...tr,{ k, c }],t).k===k), cheap=a=>[...a].sort((x,y)=>BL.pts(x,t)-BL.pts(y,t)||BL.str(x,t,lead)-BL.str(y,t,lead))[0];
    const trickPts=tr.reduce((a,x)=>a+BL.pts(x.c,t),0);
    if(L==="moyen"){ if(partnerWins) return cheap(leg); return wins.length?cheap(wins):cheap(leg); }
    if(!tr.length){ /* j'ouvre */
      const myTeam=k%2, takers=this.taker%2===myTeam, trumpsOut=[...Array(8).keys()].map(r=>t*8+r).filter(x=>!this.played.has(x)&&!h.includes(x)).length;
      const myTr=h.filter(c=>BL.su(c)===t);
      if(takers&&myTr.length&&trumpsOut>0){ const m=myTr.filter(c=>this.master(c,k)); if(m.length) return m[0]; }
      let masters=h.filter(c=>BL.su(c)!==t&&this.master(c,k));
      if(L==="extreme") masters=masters.filter(c=>![1,3].map(o=>(k+o)%4).some(o=>this.void[o].has(BL.su(c))&&!this.void[o].has(t)));
      if(masters.length) return masters.sort((a,b)=>BL.pts(b,t)-BL.pts(a,t))[0];
      const side=h.filter(c=>BL.su(c)!==t); return cheap(side.length?side:h); }
    if(partnerWins&&(last||this.master(w.c,k))){ const give=leg.filter(c=>BL.su(c)!==t); return (give.length?give:leg).sort((a,b)=>BL.pts(b,t)-BL.pts(a,t))[0]; }
    if(wins.length){ if(last) return cheap(wins); const sure=wins.filter(c=>this.master(c,k)); if(sure.length) return cheap(sure); if(trickPts>=10) return cheap(wins); }
    return cheap(leg); },
  play(k, c){ const h=this.H[k]; h.splice(h.indexOf(c),1); this.played.add(c); const t=this.trump;
    if(this.trick.length&&BL.su(c)!==BL.su(this.trick[0].c)) this.void[k].add(BL.su(this.trick[0].c));
    if(this.trick.length&&BL.su(this.trick[0].c)!==t&&BL.su(c)!==BL.su(this.trick[0].c)&&BL.su(c)!==t) this.void[k].add(t);
    if(k===this.belote&&BL.su(c)===t&&(BL.r(c)===5||BL.r(c)===6)) this.say(`${seatNames()[k]} : ${h.some(x=>x===t*8+5||x===t*8+6)?"Belote !":"Rebelote !"}`);
    if(this.played.size===1&&this.ann) this.say(`Annonces : ${this.ann.txt}`);
    this.trick.push({ k, c });
    if(this.trick.length<4){ this.turn=(k+1)%4; return this.draw(); }
    const w=BL.winner(this.trick,t), team=w.k%2; this.won[team].push(...this.trick.map(x=>x.c)); this.tricks[team]++; this.lastTrick=this.trick; this.turn=w.k;
    this.say(`${seatNames()[w.k]} remporte le pli.`); this.phase="pause"; this.draw();
    const tk=TB.tok; TB.later(tk,1100,()=>{ this.trick=[]; if(!this.H[0].length) return this.endDeal(); this.phase="play"; this.draw(); }); },
  endDeal(){ const t=this.trump, p=this.won.map(w=>w.reduce((a,c)=>a+BL.pts(c,t),0)); p[this.lastTrick&&BL.winner(this.lastTrick,t).k%2]+=10;
    const tt=this.taker%2, capot=this.tricks[1-tt]===0?tt:this.tricks[tt]===0?1-tt:-1;
    const add=[0,0], bel=this.belote>=0?this.belote%2:-1, an=this.ann;
    if(capot>=0){ add[capot]=252; p[capot]=252; p[1-capot]=0; } else { add[0]=p[0]; add[1]=p[1]; }
    if(an) add[an.team]+=an.pts; if(bel>=0) add[bel]+=20;
    const takerTotal=add[tt], other=add[1-tt]; let txt;
    if(takerTotal<=other){ const tot=(capot===1-tt?252:162)+(an?an.pts:0); add[1-tt]=tot+(bel===1-tt?20:0); add[tt]=bel===tt?20:0; txt="L'équipe qui a pris est <b>dedans</b> !"; }
    else txt=capot>=0?"<b>Capot !</b> Tous les plis pour la même équipe.":"Contrat réussi !";
    this.score[0]+=add[0]; this.score[1]+=add[1]; this.res={ p, add, txt };
    const done=this.score.some(s=>s>=this.cfg.target)&&this.score[0]!==this.score[1];
    this.phase=done?"over":"end"; (add[0]>add[1])?SFX.win():SFX.end(); this.draw(); },
  draw(){ const nm=seatNames(), ph=this.phase, me=this.H?this.H[0]:[], t=this.trump;
    const leg=ph==="play"&&this.turn===0?BL.legal(me,this.trick,t,0):[];
    const who=[0,1,2,3].map(k=>`${k?"🤖 ":""}${esc(nm[k])}${k===2?" (partenaire)":""}${k===this.taker?` · prend ${TB.SU[t]}`:""}${k&&this.H?` · ${this.H[k].length} 🂠`:""}`);
    const mid={}; this.trick.forEach(x=>mid[x.k]=TB.card(BL.RK[BL.r(x.c)],BL.su(x.c),"sm","disabled"));
    if(ph==="bid1"||ph==="bid2") mid[0]=`<span class="mute small" style="align-self:center">Retournée</span>`+TB.card(BL.RK[BL.r(this.turned)],BL.su(this.turned),"sm","disabled");
    const end=ph==="end"||ph==="over";
    render(`${hdr("Belote")}
      <div class="scoreb"><span class="${this.score[0]>=this.score[1]?"on":""}">Nous · ${this.score[0]}</span><span>Eux · ${this.score[1]}</span><span>Atout ${t>=0?TB.SU[t]:"?"}</span><span>Objectif ${this.cfg.target}</span></div>
      ${TB.table(who, mid, ph==="play"?this.turn:(ph==="bid1"||ph==="bid2")?this.bidder:-1)}
      <p class="note" style="margin:0">${this.log.slice(-3).map(esc).join("<br>")}</p>
      ${end?`<section class="panel"><p style="margin:0 0 6px">${this.res.txt}</p><ul class="list"><li><span>Nous (plis)</span><span>${this.res.p[0]}</span></li><li><span>Eux (plis)</span><span>${this.res.p[1]}</span></li><li><span>Marqué cette donne</span><span>${this.res.add[0]} / ${this.res.add[1]}</span></li></ul></section>
        ${ph==="over"?`<div class="secret ${this.score[0]>this.score[1]?"shown":"imp"} pop"><div class="big">${this.score[0]>this.score[1]?"Victoire de votre équipe !":"L'équipe adverse gagne"}</div><p style="margin:0">${this.score[0]} à ${this.score[1]}</p></div><div class="row"><button class="btn alt" id="menu">Menu</button><button class="btn" id="again">Nouvelle partie</button></div>`:`<button class="btn" id="next">Donne suivante</button>`}`:""}
      ${(ph==="bid1"||ph==="bid2")&&this.bidder===0?`<section class="panel"><p class="label">${ph==="bid1"?`Prendre à ${TB.SU[BL.su(this.turned)]} ?`:"Choisir une autre couleur d'atout ?"}</p><div class="row">${ph==="bid1"?`<button class="btn sun" data-bid="${BL.su(this.turned)}">Je prends</button>`:[0,1,2,3].filter(s=>s!==BL.su(this.turned)).map(s=>`<button class="btn ${TB.red(s)?"sun":""}" data-bid="${s}" style="font-size:22px">${TB.SU[s]}</button>`).join("")}<button class="btn alt" data-bid="-1">Passer</button></div></section>`:""}
      ${this.H?`<div class="hand">${me.map(c=>TB.card(BL.RK[BL.r(c)],BL.su(c),`sm ${leg.includes(c)?"ok":ph==="play"&&this.turn===0?"off":""}`,leg.includes(c)?`data-c="${c}"`:"disabled")).join("")}</div>`:""}
      ${ph==="play"&&this.turn!==0?`<p class="note">${esc(nm[this.turn])} joue…</p>`:ph==="play"?`<p class="note">À toi : touche une carte en surbrillance.</p>`:""}`);
    onBack(()=>{ TB.tok++; this.setup(); });
    const on=(id,f)=>{ const b=$(id); if(b) b.onclick=f; };
    app.querySelectorAll("[data-bid]").forEach(b=>b.onclick=()=>{ const v=+b.dataset.bid; this.bid(0,v<0?null:v); });
    app.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{ SFX.flip(); this.play(0,+b.dataset.c); });
    on("#next",()=>this.deal()); on("#again",()=>this.setup()); on("#menu",home);
    const tk=TB.tok;
    if((ph==="bid1"||ph==="bid2")&&this.bidder!==0&&this.H) TB.later(tk,750,()=>this.bid(this.bidder,this.aiBid(this.bidder)));
    if(ph==="play"&&this.turn!==0) TB.later(tk,650,()=>{ SFX.flip(); this.play(this.turn,this.aiPlay(this.turn)); }); }
};

/* =====================================================================
   Tarot à 4 (78 cartes : 4 couleurs de 14, 21 atouts, l'Excuse)
   ===================================================================== */
const TA = {
  EX:77, isT:c=>c>=56&&c<=76, n:c=>c-55, su:c=>c<56?(c/14|0):-1, r:c=>c%14+1,
  RK:["1","2","3","4","5","6","7","8","9","10","V","C","D","R"],
  oud:c=>c===56||c===76||c===77,
  pts2(c){ if(TA.oud(c)) return 9; if(TA.isT(c)) return 1; const r=TA.r(c); return r===14?9:r===13?7:r===12?5:r===11?3:1; },
  BIDS:["Passe","Prise","Garde","Garde sans","Garde contre"], MULT:[0,1,2,4,6], NEED:[56,51,41,36],
  html(c, cls="", attr=""){ if(c===77) return `<button class="h8c ${cls}" ${attr} style="color:#6a2bd9">★<i style="font-size:11px">Excuse</i></button>`;
    if(TA.isT(c)) return `<button class="h8c ${cls}" ${attr} style="background:#fff3cf;color:#6a2bd9">${TA.n(c)}<i style="font-size:11px">atout</i></button>`;
    return TB.card(TA.RK[TA.r(c)-1], TA.su(c), cls, attr); },
  leadOf(trick){ const x=trick.find(x=>x.c!==77); return x?(TA.isT(x.c)?"T":TA.su(x.c)):null; },
  winner(trick){ const tr=trick.filter(x=>TA.isT(x.c)); if(tr.length) return tr.reduce((a,b)=>TA.n(b.c)>TA.n(a.c)?b:a);
    const L=TA.leadOf(trick); if(L==null) return trick[0]; return trick.filter(x=>x.c!==77&&TA.su(x.c)===L).reduce((a,b)=>TA.r(b.c)>TA.r(a.c)?b:a); },
  legal(hand, trick){ const L=TA.leadOf(trick); if(L==null) return hand.slice(); const ex=hand.includes(77)?[77]:[];
    const hi=Math.max(0,...trick.filter(x=>TA.isT(x.c)).map(x=>TA.n(x.c))), trumps=hand.filter(TA.isT), over=trumps.filter(c=>TA.n(c)>hi);
    if(L!=="T"){ const f=hand.filter(c=>c!==77&&TA.su(c)===L); if(f.length) return [...f,...ex]; }
    if(trumps.length) return [...(over.length?over:trumps),...ex];
    return hand.slice(); },
  value(h){ const tr=h.filter(TA.isT), nT=tr.length; let v=nT*2+tr.filter(c=>TA.n(c)>=16).length;
    if(h.includes(76)) v+=10; if(h.includes(77)) v+=8; if(h.includes(56)) v+=nT>=6?8:nT>=4?4:-2;
    for(let s=0;s<4;s++){ const cs=h.filter(c=>TA.su(c)===s), has=r=>cs.some(c=>TA.r(c)===r); if(has(14)) v+=6; if(has(14)&&has(13)) v+=3; else if(has(13)) v+=2; if(cs.length>=5) v+=5; if(!cs.length) v+=6; else if(cs.length===1) v+=3; }
    return v; }
};
const Tarot = {
  setup(){ render(`${hdr("Tarot")}<section class="panel"><p style="margin:0">Tu joues à 4 avec 3 IA : 18 cartes chacun et 6 au <b>chien</b>. On enchérit une fois chacun : <b>Prise</b>, <b>Garde</b>, <b>Garde sans</b> (le chien n'est pas regardé) ou <b>Garde contre</b> (le chien va à la défense). Celui qui prend joue seul contre les trois autres. Il faut fournir la couleur, sinon couper à l'atout, et toujours monter à l'atout si possible. L'<b>Excuse</b> se joue à tout moment et reste à son camp. Plus le preneur a de <b>bouts</b> (le 1, le 21, l'Excuse), moins il lui faut de points : 56, 51, 41 ou 36. Petit au bout : +10 pour qui gagne le dernier pli avec le 1 dedans.</p></section>
      ${lvlPanel("ta")}<button class="btn" id="go">Distribuer</button>`);
    onBack(home); bindLvl("ta",()=>this.setup()); $("#go").onclick=()=>{ this.lvl=lvlOf("ta"); this.score=[0,0,0,0]; this.dealer=3; this.donnes=0; this.deal(); }; },
  deal(){ TB.tok++; this.dealer=(this.dealer+1)%4; const d=shuffle([...Array(78).keys()]);
    this.H=[0,1,2,3].map(()=>d.splice(0,18)); this.chien=d; this.phase="bid"; this.bidder=(this.dealer+1)%4; this.nb=0; this.best=0; this.taker=-1;
    this.trick=[]; this.pile=[[],[]]; this.played=new Set(); this.log=[]; this.sel=[]; this.excuseBy=-1; this.petitBout=null; this.sortH(); this.draw(); },
  sortH(){ this.H.forEach(h=>h.sort((a,b)=>a-b)); },
  say(t){ this.log.push(t); if(this.log.length>5) this.log.shift(); },
  camp(k){ return k===this.taker?0:1; },
  bid(k, b){ const nm=seatNames()[k]; this.say(`${nm} : ${TA.BIDS[b]}.`); if(b>this.best){ this.best=b; this.taker=k; }
    this.nb++; this.bidder=(this.bidder+1)%4;
    if(this.nb<4) return this.draw();
    if(!this.best){ this.say("Tout le monde passe : on redistribue."); this.phase="wait"; this.draw(); const t=TB.tok; return TB.later(t,1400,()=>this.deal()); }
    this.donnes++; const k2=this.taker; this.say(`${seatNames()[k2]} fait une ${TA.BIDS[this.best]} !`);
    if(this.best<=2){ this.H[k2].push(...this.chien); this.chienShown=this.chien.slice(); this.sortH();
      if(k2===0){ this.phase="ecart"; this.sel=[]; return this.draw(); } this.aiEcart(k2); }
    else if(this.best===3) this.pile[0].push(...this.chien); else this.pile[1].push(...this.chien);
    this.startPlay(); },
  okEcart:c=>!TA.isT(c)&&c!==77&&TA.r(c)!==14,
  aiEcart(k){ const h=this.H[k], len=s=>h.filter(c=>TA.su(c)===s).length;
    const cand=h.filter(this.okEcart).sort((a,b)=>len(TA.su(a))-len(TA.su(b))||TA.pts2(a)-TA.pts2(b)), ec=cand.slice(0,6);
    ec.forEach(c=>h.splice(h.indexOf(c),1)); this.pile[0].push(...ec); },
  startPlay(){ this.phase="play"; this.turn=(this.dealer+1)%4; SFX.reveal(); this.draw(); },
  aiBid(k){ const L=this.lvl, v=TA.value(this.H[k])+(L==="facile"?rnd(21)-10:L==="extreme"?2:0);
    const want=v>=80?4:v>=70?3:v>=56?2:v>=41?1:0; return want>this.best?want:0; },
  aiPlay(k){ const h=this.H[k], L=this.lvl, leg=TA.legal(h,this.trick), tr=this.trick;
    if(L==="facile"||leg.length===1) return leg[rnd(leg.length)];
    const camp=this.camp(k), last=tr.length===3, w=tr.length?TA.winner(tr):null, mateWins=w&&this.camp(w.k)===camp&&(camp===1);
    const pts=tr.reduce((a,x)=>a+TA.pts2(x.c),0), wins=leg.filter(c=>c!==77&&TA.winner([...tr,{ k, c }]).k===k);
    const low=a=>[...a].filter(c=>c!==56||a.length===1).sort((x,y)=>TA.pts2(x)-TA.pts2(y)||(TA.isT(x)?TA.n(x):TA.r(x))-(TA.isT(y)?TA.n(y):TA.r(y)))[0]||a[0];
    const nonEx=leg.filter(c=>c!==77);
    if(L==="moyen"){ if(mateWins) return low(nonEx.length?nonEx:leg); return wins.length?low(wins):low(nonEx.length?nonEx:leg); }
    const left=h.length; if(leg.includes(77)&&left<=2) return 77;
    if(!tr.length){ const tr2=h.filter(TA.isT), kings=h.filter(c=>!TA.isT(c)&&TA.r(c)===14);
      if(camp===0&&tr2.length>=8) return tr2.filter(c=>c!==56&&c!==76).sort((a,b)=>TA.n(a)-TA.n(b))[0]||tr2[0];
      if(kings.length&&(camp===1||Math.random()<.5)) return kings[0];
      const by=[0,1,2,3].map(s=>h.filter(c=>TA.su(c)===s)).filter(a=>a.length).sort((a,b)=>b.length-a.length);
      return by.length?low(by[0]):low(nonEx.length?nonEx:leg); }
    if(mateWins&&(last||TA.isT(w.c)&&TA.n(w.c)>=18)){ if(leg.includes(56)) return 56; const give=nonEx.filter(c=>!TA.isT(c)); return (give.length?give:nonEx.length?nonEx:leg).sort((a,b)=>TA.pts2(b)-TA.pts2(a))[0]; }
    if(wins.length){ const cheap=low(wins.filter(c=>c!==76||pts>=9||tr.some(x=>x.c===56)));
      if(cheap&&(last||pts>=5||tr.some(x=>x.c===56)||L==="extreme"&&TA.isT(cheap)&&TA.n(cheap)>=17)) return cheap; }
    if(leg.includes(77)&&nonEx.every(c=>TA.pts2(c)>=5)) return 77;
    return low(nonEx.length?nonEx:leg); },
  play(k, c){ const h=this.H[k]; h.splice(h.indexOf(c),1); this.played.add(c); this.trick.push({ k, c });
    if(this.trick.length<4){ this.turn=(k+1)%4; return this.draw(); }
    const w=TA.winner(this.trick), wc=this.camp(w.k), lastTrick=!this.H[0].length;
    this.trick.forEach(x=>{ if(x.c===77&&!(lastTrick&&false)) this.pile[this.camp(x.k)].push(77); else this.pile[wc].push(x.c); });
    if(lastTrick&&this.trick.some(x=>x.c===56)) this.petitBout=wc;
    this.say(`${seatNames()[w.k]} remporte le pli.`); this.turn=w.k; this.phase="pause"; this.draw();
    const t=TB.tok; TB.later(t,1100,()=>{ this.trick=[]; if(lastTrick) return this.endDeal(); this.phase="play"; this.draw(); }); },
  endDeal(){ const p2=this.pile[0].reduce((a,c)=>a+TA.pts2(c),0), bouts=this.pile[0].filter(TA.oud).length, need=TA.NEED[bouts], pts=p2/2, m=TA.MULT[this.best];
    const ok=pts>=need; let sc=(25+Math.round(Math.abs(pts-need)))*m*(ok?1:-1); if(this.petitBout!=null) sc+=(this.petitBout===0?10:-10)*m;
    const add=[0,1,2,3].map(k=>k===this.taker?3*sc:-sc); add.forEach((v,k)=>this.score[k]+=v);
    this.res={ pts, need, bouts, ok, add }; this.phase="end"; (this.taker===0)===ok?SFX.win():SFX.end(); this.draw(); },
  draw(){ const nm=seatNames(), ph=this.phase, me=this.H[0];
    const leg=ph==="play"&&this.turn===0?TA.legal(me,this.trick):[];
    const who=[0,1,2,3].map(k=>`${k?"🤖 ":""}${esc(nm[k])}${k===this.taker?` · ${TA.BIDS[this.best]}`:""}${k?` · ${this.H[k].length} 🂠`:""}`);
    const mid={}; this.trick.forEach(x=>mid[x.k]=TA.html(x.c,"sm","disabled"));
    const canBid=ph==="bid"&&this.bidder===0;
    render(`${hdr("Tarot")}
      <div class="scoreb">${[0,1,2,3].map(k=>`<span class="${k===0?"on":""}">${esc(nm[k])} · ${this.score[k]}</span>`).join("")}</div>
      ${TB.table(who, mid, ph==="play"?this.turn:ph==="bid"?this.bidder:-1)}
      <p class="note" style="margin:0">${this.log.slice(-3).map(esc).join("<br>")}</p>
      ${canBid?`<section class="panel"><p class="label">Ton enchère</p><div class="picks">${[0,1,2,3,4].filter(b=>!b||b>this.best).map(b=>`<button class="btn ${b?"sun":"alt"}" data-bid="${b}">${TA.BIDS[b]}</button>`).join("")}</div><p class="mute small" style="margin:8px 0 0">Force de ta main (indicatif) : ${TA.value(me)} · prise vers 41, garde vers 56.</p></section>`:""}
      ${ph==="ecart"?`<section class="panel"><p class="label">Le chien : ${this.chienShown.map(c=>TA.html(c,"xs","disabled")).join(" ")}</p><p style="margin:0">Choisis <b>6 cartes</b> à écarter (ni roi, ni atout, ni Excuse) : ${this.sel.length}/6</p></section><button class="btn sun" id="ecart" ${this.sel.length===6?"":"disabled"}>Écarter ces 6 cartes</button>`:""}
      ${ph==="end"?`<section class="panel"><p style="margin:0 0 6px">${esc(nm[this.taker])} fait ${this.res.pts} points avec ${this.res.bouts} bout${this.res.bouts>1?"s":""} (il en fallait ${this.res.need}) : <b>${this.res.ok?"contrat réussi":"chute"}</b>${this.petitBout!=null?` · petit au bout pour ${this.petitBout===0?"le preneur":"la défense"}`:""}.</p>
        <ul class="list">${[0,1,2,3].map(k=>`<li><span>${esc(nm[k])}</span><span>${this.res.add[k]>0?"+":""}${this.res.add[k]}</span></li>`).join("")}</ul></section>
        <div class="row"><button class="btn alt" id="menu">Arrêter</button><button class="btn" id="next">Donne suivante</button></div>`:""}
      <div class="hand">${me.map(c=>{ const can=ph==="ecart"?this.okEcart(c):leg.includes(c); return TA.html(c,`xs ${this.sel.includes(c)?"sel":""} ${ph==="play"&&this.turn===0?(can?"ok":"off"):""}`,can?`data-c="${c}"`:"disabled"); }).join("")}</div>
      ${ph==="play"&&this.turn!==0?`<p class="note">${esc(nm[this.turn])} joue…</p>`:ph==="play"?`<p class="note">À toi : touche une carte en surbrillance.</p>`:""}`);
    onBack(()=>{ TB.tok++; this.setup(); });
    const on=(id,f)=>{ const b=$(id); if(b) b.onclick=f; };
    app.querySelectorAll("[data-bid]").forEach(b=>b.onclick=()=>this.bid(0,+b.dataset.bid));
    app.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{ const c=+b.dataset.c;
      if(ph==="ecart"){ if(this.sel.includes(c)) this.sel=this.sel.filter(x=>x!==c); else if(this.sel.length<6) this.sel.push(c); SFX.tap(); return this.draw(); }
      SFX.flip(); this.play(0,c); });
    on("#ecart",()=>{ this.sel.forEach(c=>me.splice(me.indexOf(c),1)); this.pile[0].push(...this.sel); this.sel=[]; this.startPlay(); });
    on("#next",()=>this.deal()); on("#menu",()=>this.setup());
    const tk=TB.tok;
    if(ph==="bid"&&this.bidder!==0) TB.later(tk,750,()=>this.bid(this.bidder,this.aiBid(this.bidder)));
    if(ph==="play"&&this.turn!==0) TB.later(tk,650,()=>{ SFX.flip(); this.play(this.turn,this.aiPlay(this.turn)); }); }
};
