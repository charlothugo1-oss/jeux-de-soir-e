/* Devine-Neuf : équipes, rounds, thèmes, jokers. Une question, 60 secondes, 9 réponses à points. */
GAMES.unshift({ id:"devineNeuf", cat:"devinettes", name:"Devine-Neuf", color:"#e8a33d", min:0, max:20, desc:"En équipes : une question, 60 secondes, 9 réponses à trouver. Plus elle est dure, plus elle rapporte.", start:()=>DevineNeuf.setup() });
const D9_COLORS = ["#f2a93b","#2ec4b6","#ff4d6d","#4ea8ff","#b388ff","#9ad94b"];
const D9 = Object.fromEntries(Object.entries(D9_THEMES).map(([k,qs])=>[k,qs.map(s=>{ const [q,a,t]=s.split("|"); const m=t&&t.match(/^(.*?)\s*(?:\[(.*)\])?$/);
  return { q, a:a.split(";").map(x=>{ const i=x.lastIndexOf(":"); return [x.slice(0,i),+x.slice(i+1)]; }), trap:m?{ name:m[1], why:m[2]||"" }:null }; })]));
const D9_TRAP = 5;
const JOKERS = { plus:["+2","Ajoute 2 points à chaque réponse trouvée."], fois:["×2","Double les points de chaque réponse trouvée."], swap:["?","Change de question, une seule fois."] };
const DevineNeuf = {
  cfg: Object.assign({ teams:2, rounds:5, themes:Object.keys(D9_THEMES).filter(k=>k!=="Football"&&k!=="Jeux vidéo"), same:false, jokers:true }, store.get("d9-cfg",{})),
  save(){ store.set("d9-cfg",this.cfg); },
  setup(){ const c=this.cfg;
    render(`${hdr("Devine-Neuf")}
      <section class="panel"><p style="margin:0">Chaque équipe a <b>60 secondes</b> pour citer les <b>9 réponses</b> d'une question. Une équipe adverse tient le téléphone et touche les bonnes réponses. Les réponses faciles valent 1 point, les plus dures jusqu'à 5.</p><p style="margin:8px 0 0">⚠ Certaines questions cachent une <b>réponse piège</b> qui a l'air juste mais qui est fausse : la citer coûte <b>−${D9_TRAP} points</b>.</p></section>
      <section class="panel set">
        <div><span>Nombre d'équipes</span><div class="stepper"><button id="tm" aria-label="Moins">−</button><b>${c.teams}</b><button id="tp" aria-label="Plus">+</button></div></div>
        <div><span>Nombre de rounds</span><div class="stepper"><button id="rm" aria-label="Moins">−</button><b>${c.rounds}</b><button id="rp" aria-label="Plus">+</button></div></div>
        <label><span>Même thème pour tout un round<small>Sinon, un thème différent à chaque question.</small></span><input type="checkbox" class="sw" id="same" ${c.same?"checked":""}></label>
        <label><span>Jokers<small>+2, ×2 et changer de question, une fois par équipe.</small></span><input type="checkbox" class="sw" id="jok" ${c.jokers?"checked":""}></label>
      </section>
      <section class="panel"><div class="phead"><p class="label">Thèmes (${c.themes.length}/${Object.keys(D9).length})</p><button class="link" id="all">${c.themes.length===Object.keys(D9).length?"Aucun":"Tous"}</button></div>
        <div class="chips">${Object.keys(D9).map(k=>`<button class="chip ${c.themes.includes(k)?"on":""}" data-t="${esc(k)}">${esc(k)}</button>`).join("")}</div></section>
      ${c.jokers?`<section class="panel"><p class="label">Les jokers</p><ul class="rules">${Object.values(JOKERS).map(j=>`<li><b>${j[0]}</b><span>${j[1]}</span></li>`).join("")}</ul></section>`:""}
      <button class="btn" id="go" ${c.themes.length?"":"disabled"}>Configurer les équipes</button>`);
    onBack(home);
    const re=()=>{ this.save(); this.setup(); };
    $("#tm").onclick=()=>{ c.teams=Math.max(1,c.teams-1); re(); }; $("#tp").onclick=()=>{ c.teams=Math.min(6,c.teams+1); re(); };
    $("#rm").onclick=()=>{ c.rounds=Math.max(1,c.rounds-1); re(); }; $("#rp").onclick=()=>{ c.rounds=Math.min(10,c.rounds+1); re(); };
    $("#same").onchange=e=>{ c.same=e.target.checked; this.save(); };
    $("#jok").onchange=e=>{ c.jokers=e.target.checked; re(); };
    $("#all").onclick=()=>{ c.themes=c.themes.length===Object.keys(D9).length?[]:Object.keys(D9); re(); };
    app.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{ const k=b.dataset.t; c.themes=c.themes.includes(k)?c.themes.filter(x=>x!==k):[...c.themes,k]; re(); });
    $("#go").onclick=()=>{ const saved=store.get("d9-teams",[]); this.teams=Array.from({length:c.teams},(_,i)=>({ name:(saved[i]&&saved[i].name)||`Équipe ${i+1}`, color:(saved[i]&&saved[i].color)||D9_COLORS[i] })); this.t=0; this.teamForm(); };
  },
  teamForm(){ const t=this.teams[this.t], used=this.teams.filter((x,i)=>i!==this.t).map(x=>x.color);
    render(`${hdr("Les équipes")}
      <section class="panel tf"><p class="mute" style="margin:0;text-align:right">${this.t+1} / ${this.teams.length}</p>
        <p class="label">Couleur de l'équipe</p><div class="swatches">${D9_COLORS.map(col=>`<button class="sw8 ${t.color===col?"on":""}" data-c="${col}" style="background:${col}" ${used.includes(col)?"disabled":""} aria-label="Couleur"></button>`).join("")}</div>
        <p class="label" style="margin-top:18px">Nom de l'équipe</p><input type="text" id="tn" maxlength="18" value="${esc(t.name)}" aria-label="Nom de l'équipe" style="border-color:${t.color}">
      </section>
      <button class="btn" id="nx">${this.t<this.teams.length-1?"Équipe suivante":"Lancer la partie"}</button>`);
    onBack(()=>this.t?(this.t--,this.teamForm()):this.setup());
    app.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{ t.name=$("#tn").value.trim()||t.name; t.color=b.dataset.c; this.teamForm(); });
    $("#nx").onclick=()=>{ t.name=$("#tn").value.trim()||`Équipe ${this.t+1}`; if(this.t<this.teams.length-1){ this.t++; this.teamForm(); } else this.start(); };
  },
  start(){ store.set("d9-teams",this.teams); this.teams.forEach(t=>{ t.score=0; t.jok={plus:true,fois:true,swap:true}; }); this.round=1; this.t=0; this.decks={}; this.newRound(); },
  newRound(){ const th=this.cfg.themes; this.roundTheme=th[rnd(th.length)]; this.t=0; this.ready(); },
  draw(theme){ theme=theme||(this.cfg.same?this.roundTheme:this.cfg.themes[rnd(this.cfg.themes.length)]);
    if(!this.decks[theme]) this.decks[theme]=deckOf("d9-"+theme,D9[theme]); return { theme, ...this.decks[theme].draw() }; },
  bar(t){ return `<div class="teambar" style="background:${t.color}">${esc(t.name)}</div>`; },
  ready(fresh=true){ const t=this.teams[this.t], n=this.teams.length, holder=n>1?this.teams[(this.t+1)%n]:null;
    if(fresh){ this.q=this.draw(); this.boost=null; }
    const J=this.cfg.jokers;
    render(`<div class="top"><button class="back" id="back" aria-label="Accueil">⌂</button>${this.bar(t)}</div>
      <div class="secret shown pop" style="min-height:0"><p class="label" style="margin:0;color:var(--red)">Round ${this.round} / ${this.cfg.rounds} · ${esc(this.q.theme)}</p>
        <div class="big q">Citez ${esc(this.q.q)}</div>
        ${this.q.trap?`<p class="trapwarn">⚠ Attention, un piège à −${D9_TRAP} se cache dans cette question</p>`:""}
        <button class="btn" id="go" style="max-width:300px">▶ Jouer</button></div>
      ${J?`<section class="panel"><p class="label">Jokers de ${esc(t.name)}</p><div class="jokers">${Object.entries(JOKERS).map(([k,j])=>`<button class="jk ${this.boost===k?"on":""}" data-j="${k}" ${t.jok[k]&&(!this.boost||this.boost===k)?"":"disabled"}><b>${j[0]}</b><span>${k==="swap"?"Changer":k==="plus"?"+2 / réponse":"Points ×2"}</span></button>`).join("")}</div>
        <p class="note" style="text-align:left;margin-top:8px">${this.boost?`Joker ${JOKERS[this.boost][0]} activé pour ce tour.`:"Un seul joker par tour, chacun utilisable une fois dans la partie."}</p></section>`:""}
      <section class="panel who2"><svg viewBox="0 0 40 40" aria-hidden="true"><rect x="12" y="4" width="16" height="30" rx="3" fill="none" stroke="currentColor" stroke-width="2.5"/><line x1="17" y1="29" x2="23" y2="29" stroke="currentColor" stroke-width="2.5"/></svg>
        <div><p style="margin:0"><b style="color:${(holder||t).color}">${esc((holder||t).name)}</b> tient le téléphone.</p><p style="margin:0"><b style="color:${t.color}">${esc(t.name)}</b> répond à la question.</p></div></section>`);
    $("#back").onclick=home; $("#go").onclick=()=>this.play();
    app.querySelectorAll("[data-j]").forEach(b=>b.onclick=()=>{ const k=b.dataset.j;
      if(k==="swap"){ t.jok.swap=false; this.q=this.draw(this.cfg.same?this.roundTheme:null); beep(700,.1); this.ready(false); return; }
      if(this.boost===k){ this.boost=null; } else { this.boost=k; beep(900,.1); } this.ready(false); });
  },
  pts(p){ return this.boost==="plus"?p+2:this.boost==="fois"?p*2:p; },
  play(){ const t=this.teams[this.t]; if(this.boost) t.jok[this.boost]=false; this.found=new Set(); this.trapped=false; let over=false; const tr=this.q.trap;
    render(`<div class="top"><button class="back" id="back" aria-label="Accueil">⌂</button>${this.bar(t)}</div>
      <section class="qcard"><p class="big q" style="margin:0">Citez ${esc(this.q.q)}</p>
        <div class="tbar"><b id="t">60</b><div class="track"><i id="tb" style="background:${t.color}"></i></div></div>
        <ul class="ans">${this.q.a.map(([a,p],i)=>`<li><button data-i="${i}"><span>${esc(a)}</span><em>${this.pts(p)}</em></button></li>`).join("")}
          ${tr?`<li class="trap"><button id="trap"><span>⚠ Piège : ${esc(tr.name)}</span><em>−${D9_TRAP}</em></button></li>`:""}</ul></section>
      <div class="row"><button class="btn alt" id="stop">Terminer</button><p class="live" id="live">0 pt</p></div>`);
    $("#back").onclick=home;
    const total=()=>[...this.found].reduce((s,i)=>s+this.pts(this.q.a[i][1]),0)-(this.trapped?D9_TRAP:0);
    const live=()=>{ const n=total(); $("#live").textContent=`${n} pt${Math.abs(n)>1?"s":""}`; };
    const finish=()=>{ if(over) return; over=true; this.result(total()); };
    app.querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>{ const i=+b.dataset.i; if(this.found.has(i)) this.found.delete(i); else { this.found.add(i); beep(700+this.found.size*50,.08); }
      b.classList.toggle("on",this.found.has(i)); b.style.setProperty("--tc",t.color); live(); if(this.found.size===9){ beep(1320,.3); finish(); } });
    if(tr) $("#trap").onclick=e=>{ this.trapped=!this.trapped; e.currentTarget.classList.toggle("on",this.trapped); if(this.trapped){ beep(220,.35); if(navigator.vibrate) navigator.vibrate(200); } live(); };
    $("#stop").onclick=finish;
    countdown(null,60,()=>{ SFX.end(); finish(); },s=>{ $("#t").textContent=s; $("#tb").style.width=(s/60*100)+"%"; if(s<=5&&s>0&&s!==this._last){ this._last=s; SFX.tick(); } });
  },
  result(gain){ const t=this.teams[this.t]; t.score+=gain;
    const lastTeam=this.t===this.teams.length-1, lastRound=this.round>=this.cfg.rounds;
    render(`<div class="top"><button class="back" id="back" aria-label="Accueil">⌂</button>${this.bar(t)}</div>
      <div class="secret shown pop" style="min-height:0"><p style="margin:0;font-weight:700">${esc(t.name)} marque</p><div class="big">${gain} point${Math.abs(gain)>1?"s":""}</div><p class="mute" style="margin:0">${this.found.size} réponse${this.found.size>1?"s":""} sur 9${this.boost?` · joker ${JOKERS[this.boost][0]}`:""}</p>
        ${this.trapped?`<p class="trapwarn">Tombé dans le piège : −${D9_TRAP} points</p>`:""}</div>
      <section class="panel"><p class="label">Toutes les réponses</p><ul class="ans small">${this.q.a.map(([a,p],i)=>`<li class="${this.found.has(i)?"got":""}"><span>${esc(a)}</span><em>${p}</em></li>`).join("")}
        ${this.q.trap?`<li class="trap ${this.trapped?"got":""}"><span>⚠ Piège : ${esc(this.q.trap.name)}${this.q.trap.why?`<small>${esc(this.q.trap.why)}</small>`:""}</span><em>−${D9_TRAP}</em></li>`:""}</ul></section>
      ${this.board()}
      <button class="btn" id="nx">${lastTeam&&lastRound?"Classement final":lastTeam?`Round ${this.round+1}`:`Au tour de ${esc(this.teams[this.t+1].name)}`}</button>`);
    $("#back").onclick=home;
    $("#nx").onclick=()=>{ if(!lastTeam){ this.t++; this.ready(); } else if(!lastRound){ this.round++; this.newRound(); } else this.final(); };
  },
  board(){ const s=[...this.teams].sort((a,b)=>b.score-a.score);
    return `<ul class="list">${s.map(t=>`<li style="border-left:6px solid ${t.color}"><span>${esc(t.name)}</span><span>${t.score} pts</span></li>`).join("")}</ul>`; },
  final(){ const s=[...this.teams].sort((a,b)=>b.score-a.score), top3=s.slice(0,3);
    render(`${hdr("Classement final")}
      <div class="podium pop">${[1,0,2].filter(i=>top3[i]).map(i=>`<div class="pd p${i+1}"><b>${esc(top3[i].name)}</b><span>${top3[i].score} pts</span><i style="background:${top3[i].color}">${i+1}</i></div>`).join("")}</div>
      ${this.board()}
      <div class="row"><button class="btn alt" id="menu">Menu</button><button class="btn" id="again">Rejouer</button></div>`);
    onBack(home); $("#menu").onclick=home; $("#again").onclick=()=>this.start();
  }
};
