/* Soirée auto : l'appli enchaîne des jeux au hasard, avec un chrono par jeu */
const Auto = {
  cfg: Object.assign({ cats:["ambiance","boire","devinettes","bluff"], min:10 }, store.get("auto-cfg",{})),
  on:false, recent:[],
  pool(){ const n=S.players.length; return GAMES.filter(g=>this.cfg.cats.includes(g.cat)&&n>=Math.max(1,g.min)&&!g.online); },
  homeBtn(){ return `<button class="autobtn" id="auto"><span aria-hidden="true">🎰</span><span><b>Soirée auto</b><small>L'appli enchaîne les jeux au hasard</small></span><i aria-hidden="true">›</i></button>`; },
  setup(){ const c=this.cfg, n=S.players.length, list=this.pool();
    render(`${hdr("Soirée auto")}
      <section class="panel"><p style="margin:0">Plus besoin de choisir : l'appli tire un jeu au hasard, lance un chrono, et quand le temps est écoulé elle propose le jeu suivant. Une barre en bas de l'écran permet de passer au jeu suivant ou d'arrêter.</p></section>
      <section class="panel"><p class="label">Types de jeux</p><div class="chips">${CATS.filter(([k])=>k!=="tous"&&k!=="petit").map(([k,l,e])=>`<button class="chip ${c.cats.includes(k)?"on":""}" data-c="${k}">${e} ${l}</button>`).join("")}</div></section>
      <section class="panel"><p class="label">Temps par jeu</p><div class="chips">${[5,10,15,20].map(m=>`<button class="chip ${c.min===m?"on":""}" data-m="${m}">${m} min</button>`).join("")}</div></section>
      <p class="note">${list.length?`${list.length} jeu${list.length>1?"x":""} possible${list.length>1?"s":""} avec ${n} joueur${n>1?"s":""}.`:"Aucun jeu possible : ajoute des joueurs ou choisis d'autres types."}</p>
      <button class="btn" id="go" ${list.length?"":"disabled"}>Lancer la soirée</button>`);
    onBack(home);
    app.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{ const k=b.dataset.c; c.cats=c.cats.includes(k)?c.cats.filter(x=>x!==k):[...c.cats,k]; store.set("auto-cfg",c); this.setup(); });
    app.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{ c.min=+b.dataset.m; store.set("auto-cfg",c); this.setup(); });
    $("#go").onclick=()=>{ this.on=true; this.count=0; this.recent=[]; this.next(); };
  },
  pick(){ const list=this.pool(); if(!list.length) return null;
    const fresh=list.filter(g=>!this.recent.includes(g.id)), from=fresh.length?fresh:list.filter(g=>g.id!==this.recent[this.recent.length-1]);
    const g=(from.length?from:list)[rnd((from.length?from:list).length)]; this.recent=[...this.recent,g.id].slice(-Math.min(5,Math.max(1,list.length-1))); return g; },
  next(){ const g=this.pick(); if(!g){ this.stop(); return this.setup(); }
    this.cur=g; this.count++; this.hideBar(); SFX.reveal();
    const [t1,t2]=TITLES[g.id]||["",g.name];
    render(`${hdr(`Soirée auto · jeu ${this.count}`)}
      <section class="feat" style="--c:${NEON[g.id]||g.color}"><div class="kick"><span>🎰 Prochain jeu</span></div>
        <div class="body"><h2>${t1?`<small>${t1}</small>`:""}<span>${t2}</span></h2><div class="ico" aria-hidden="true">${ICONS[g.id]||"🎲"}</div></div>
        <p>${esc(g.desc||"")}</p>
        <button class="btn" id="play">C'est parti (<span id="cd">10</span>)</button></section>
      <div class="row"><button class="btn alt" id="other">Un autre jeu</button><button class="btn alt" id="stop">Arrêter</button></div>`);
    onBack(()=>{ this.stop(); home(); });
    const start=()=>{ stopCd(); this.launch(); };
    const stopCd=countdown(null,10,start,s=>{ const e=$("#cd"); if(e) e.textContent=s; });
    $("#play").onclick=start; $("#other").onclick=()=>{ stopCd(); this.count--; this.next(); }; $("#stop").onclick=()=>{ stopCd(); this.stop(); home(); };
  },
  launch(){ this.end=Date.now()+this.cfg.min*60000; this.rang=false; this.cur.start(); this.showBar(); },
  showBar(){ let b=$("#autobar");
    if(!b){ b=document.createElement("div"); b.id="autobar"; b.className="autobar"; b.setAttribute("role","status");
      b.innerHTML=`<span class="ab-t" id="abt"></span><button class="ab-n" id="abn">Jeu suivant ⏭</button><button class="ab-x" id="abx" aria-label="Arrêter la soirée auto">✕</button>`;
      document.body.appendChild(b); $("#abn").onclick=()=>this.next(); $("#abx").onclick=()=>{ this.stop(); home(); }; }
    b.hidden=false; document.body.classList.add("auto-on");
    clearInterval(this.iv); const f=()=>{ const s=Math.max(0,Math.ceil((this.end-Date.now())/1000)), t=$("#abt"); if(!t) return;
      if(s>0){ t.textContent=`🎰 ${(TITLES[this.cur.id]||["",this.cur.name]).join(" ").trim()} · ${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`; b.classList.remove("done"); }
      else { t.textContent="⏰ Temps écoulé !"; b.classList.add("done"); if(!this.rang){ this.rang=true; SFX.end(); } } };
    f(); this.iv=setInterval(f,500); },
  hideBar(){ clearInterval(this.iv); const b=$("#autobar"); if(b) b.hidden=true; document.body.classList.remove("auto-on"); },
  stop(){ this.on=false; this.hideBar(); }
};
