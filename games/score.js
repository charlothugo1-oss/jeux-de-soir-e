/* Classement de la soirée : un tableau des scores qui suit tous les jeux, puis un gagnant à la fin.
   - Bouton 🏆 sur chaque écran de jeu pour donner ou retirer des points.
   - Points automatiques à la fin de L'Imposteur et de la Mafia.
   - Les scores restent sur le téléphone jusqu'à « Nouvelle soirée ». */
const Score = {
  d: Object.assign({ pts:{}, log:[] }, store.get("soiree", {})),
  cur: "",
  save(){ store.set("soiree", this.d); },
  get(p){ return this.d.pts[p]||0; },
  add(p, n, game){ if(!p||!n) return; this.d.pts[p]=this.get(p)+n; this.d.log.push({ p, n, g: game||this.cur||"Bonus", t: Date.now() }); this.d.log=this.d.log.slice(-500); this.save(); },
  undo(){ const l=this.d.log.pop(); if(l){ this.d.pts[l.p]=this.get(l.p)-l.n; if(!this.d.pts[l.p]) delete this.d.pts[l.p]; this.save(); } return l; },
  reset(){ this.d={ pts:{}, log:[] }; this.save(); },
  people(){ const s=new Set(S.players); Object.keys(this.d.pts).forEach(p=>{ if(this.d.pts[p]) s.add(p); }); return [...s]; },
  ranking(){ return this.people().map(p=>({ p, n:this.get(p) })).sort((a,b)=>b.n-a.n || S.players.indexOf(a.p)-S.players.indexOf(b.p)); },
  total(){ return Object.values(this.d.pts).reduce((a,b)=>a+Math.abs(b),0); },
  /* Rang avec ex aequo : 1, 1, 3… */
  ranks(list){ let r=0; return list.map((x,i)=>({ ...x, r: i&&x.n===list[i-1].n ? r : (r=i+1) })); },
  medal(r){ return ["🥇","🥈","🥉"][r-1]||`${r}.`; },

  /* Encadré de l'accueil */
  homeBtn(){ const top=this.ranks(this.ranking()).filter(x=>x.n>0).slice(0,3);
    return `<button class="autobtn scorebtn" data-score-open><span aria-hidden="true">🏆</span><span><b>Classement de la soirée</b><small>${top.length?top.map(x=>`${this.medal(x.r)} ${esc(x.p)} ${x.n}`).join(" · "):"Les points suivent tous les jeux, un gagnant ou une gagnante à la fin"}</small></span><i aria-hidden="true">›</i></button>`; },

  /* Page du classement */
  open(from){ this.back=from||this.back||home; const list=this.ranks(this.ranking()), max=Math.max(1,...list.map(x=>x.n)), games=new Set(this.d.log.map(l=>l.g)).size;
    render(`${hdr("Classement de la soirée")}
      ${list.length?`<section class="panel"><p style="margin:0">${this.total()?`${this.d.log.length} point${this.d.log.length>1?"s":""} donné${this.d.log.length>1?"s":""} sur ${games} jeu${games>1?"x":""}. `:""}Pendant un jeu, touche le bouton <b>🏆</b> en bas de l'écran pour donner des points. L'Imposteur et la Mafia les donnent tout seul ou toute seules aux gagnants.</p></section>
      <ul class="sc-list">${list.map(x=>`<li class="${x.r===1&&x.n>0?"lead":""}"><span class="sc-r">${this.medal(x.r)}</span><span class="sc-n">${esc(x.p)}<i style="width:${Math.max(0,x.n)/max*100}%"></i></span><span class="sc-s">
        <button data-sc-m="${esc(x.p)}" aria-label="Retirer un point à ${esc(x.p)}">−</button><b>${x.n}</b><button data-sc-p="${esc(x.p)}" aria-label="Donner un point à ${esc(x.p)}">+</button></span></li>`).join("")}</ul>
      ${this.d.log.length?`<p class="note"><button class="link" id="scundo">Annuler le dernier point (${esc(this.d.log[this.d.log.length-1].p)} ${this.d.log[this.d.log.length-1].n>0?"+":""}${this.d.log[this.d.log.length-1].n})</button></p>`:""}
      <button class="btn sun" id="scend" ${this.total()?"":"disabled"}>🏁 Terminer la soirée et voir qui a gagné</button>
      <button class="btn alt" id="screset">Nouvelle soirée : remettre les scores à zéro</button>`
      :`<section class="panel"><p style="margin:0">Ajoute d'abord les prénoms avec le bouton 👥 en haut. Ensuite, les points de chaque jeu s'additionnent ici toute la soirée.</p></section><button class="btn" id="schome">Retour à l'accueil</button>`}`);
    onBack(()=>this.back());
    const h=$("#schome"); if(h) h.onclick=home;
    app.querySelectorAll("[data-sc-p]").forEach(b=>b.onclick=()=>{ SFX.tap(); this.add(b.dataset.scP,1,"Bonus"); this.open(); });
    app.querySelectorAll("[data-sc-m]").forEach(b=>b.onclick=()=>{ SFX.tap(); this.add(b.dataset.scM,-1,"Bonus"); this.open(); });
    const u=$("#scundo"); if(u) u.onclick=()=>{ this.undo(); this.open(); };
    const e=$("#scend"); if(e) e.onclick=()=>this.podium();
    const r=$("#screset"); if(r) r.onclick=()=>{ if(r.dataset.sure){ this.reset(); this.open(); } else { r.dataset.sure=1; r.textContent="Appuie encore pour tout remettre à zéro"; } };
  },

  /* Fin de soirée : podium et gagnant */
  podium(){ const list=this.ranks(this.ranking()), win=list.filter(x=>x.r===1), top=list.slice(0,3);
    SFX.win(); setTimeout(()=>SFX.reveal(),700);
    const conf=Array.from({length:28},(_,i)=>`<i style="--x:${rnd(100)}%;--d:${(rnd(20)/10).toFixed(1)}s;--c:${AVA[i%AVA.length]};--r:${rnd(360)}deg"></i>`).join("");
    const block=(x,h)=>x?`<div class="pd" style="--h:${h}px"><span class="pd-m">${this.medal(x.r)}</span><b>${esc(x.p)}</b><small>${x.n} pt${Math.abs(x.n)>1?"s":""}</small><div class="pd-b"></div></div>`:`<div class="pd" style="--h:${h}px"></div>`;
    render(`${hdr("Fin de soirée")}
      <div class="sc-conf" aria-hidden="true">${conf}</div>
      <div class="secret shown pop" style="min-height:0"><p style="margin:0;font-weight:800">${win.length>1?"Égalité ! Les gagnants de la soirée":"Le grand gagnant ou la grande gagnante de la soirée"}</p>
        <div class="big who">👑 ${win.map(x=>esc(x.p)).join(" & ")}</div><p style="margin:0;font-weight:700">avec ${win[0].n} point${Math.abs(win[0].n)>1?"s":""}</p></div>
      <div class="podium">${block(top[1],70)}${block(top[0],110)}${block(top[2],45)}</div>
      ${list.length>3?`<ul class="list">${list.slice(3).map(x=>`<li><span>${x.r}. ${esc(x.p)}</span><span>${x.n} pt${Math.abs(x.n)>1?"s":""}</span></li>`).join("")}</ul>`:""}
      <div class="row"><button class="btn alt" id="sccont">Continuer la soirée</button><button class="btn" id="scnew">Nouvelle soirée</button></div>`);
    onBack(()=>this.open());
    $("#sccont").onclick=()=>this.open(); $("#scnew").onclick=()=>{ this.reset(); home(); };
  },

  /* Petit panneau 🏆 par-dessus un jeu en cours */
  sheet(){ const ov=document.createElement("div"); ov.className="ov sc-ov";
    const draw=()=>{ const list=this.people();
      ov.innerHTML=`<div class="dlg sc-dlg" role="dialog" aria-modal="true" aria-labelledby="sct"><h3 id="sct">🏆 Donner des points</h3>
        <p class="mute small" style="margin:0">${esc(this.cur||"Jeu en cours")} · les points s'ajoutent au classement de la soirée</p>
        ${list.length?`<ul class="sc-list sm">${list.map(p=>`<li><span class="sc-n">${esc(p)}</span><span class="sc-s"><button data-m="${esc(p)}" aria-label="Retirer un point à ${esc(p)}">−</button><b>${this.get(p)}</b><button data-p="${esc(p)}" aria-label="Donner un point à ${esc(p)}">+</button></span></li>`).join("")}</ul>`
          :`<p style="margin:0">Ajoute les prénoms avec le bouton 👥 en haut pour compter les points.</p>`}
        <button class="btn" data-x>Retour au jeu</button><button class="btn alt" data-full>Voir le classement</button></div>`;
      ov.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>{ SFX.good(); this.add(b.dataset.p,1); draw(); });
      ov.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{ SFX.tap(); this.add(b.dataset.m,-1); draw(); });
      ov.querySelector("[data-x]").onclick=close;
      ov.querySelector("[data-full]").onclick=()=>{ close(); if(typeof Auto!=="undefined"&&Auto.on) Auto.stop(); this.open(home); };
    };
    const close=()=>{ ov.remove(); this.fab(); };
    ov.onclick=e=>{ if(e.target===ov) close(); };
    draw(); document.body.appendChild(ov); const f=ov.querySelector("[data-p],[data-x]"); if(f) f.focus();
  },
  fab(){ let b=document.getElementById("scfab"); const inGame=!app.querySelector(".hero") && !app.querySelector(".sc-list,.podium") && S.players.length>0;
    if(!b){ b=document.createElement("button"); b.id="scfab"; b.className="scfab"; b.setAttribute("aria-label","Donner des points"); b.onclick=()=>this.sheet(); document.body.appendChild(b); }
    const lead=this.ranks(this.ranking()).find(x=>x.r===1&&x.n>0);
    b.innerHTML=`<span aria-hidden="true">🏆</span>${lead?`<small>${esc([...lead.p].slice(0,8).join(""))} ${lead.n}</small>`:""}`;
    b.hidden=!inGame; document.body.classList.toggle("sc-fab-on",inGame);
  },

  /* Petit message « +1 point » avec annulation */
  toast(txt, count){ let t=document.getElementById("sctoast"); if(t) t.remove();
    t=document.createElement("div"); t.id="sctoast"; t.className="sctoast"; t.setAttribute("role","status");
    t.innerHTML=`<span>🏆 ${txt}</span><button>Annuler</button>`; document.body.appendChild(t);
    t.querySelector("button").onclick=()=>{ for(let i=0;i<count;i++) this.undo(); t.remove(); this.fab(); };
    clearTimeout(this.tt); this.tt=setTimeout(()=>t.remove(),6000);
  },
  award(names, n, game){ names=names.filter(Boolean); if(!names.length) return;
    names.forEach(p=>this.add(p,n,game)); this.toast(`+${n} point${n>1?"s":""} pour ${names.map(esc).join(", ")}`, names.length); this.fab(); },

  /* Retient le jeu en cours, et branche les points automatiques */
  hook(){
    GAMES.forEach(g=>{ if(g._sc) return; const s=g.start; g._sc=1; g.start=(...a)=>{ this.cur=g.name; return s.apply(g,a); }; });
    if(typeof Imposteur!=="undefined" && !Imposteur._sc){ Imposteur._sc=1; const rv=Imposteur.reveal;
      Imposteur.reveal=function(win){ const r=this.round; rv.call(this,win);
        if(win && r && !r.scored){ r.scored=1; const who=k=>r.order.filter(p=>r.roles[p]===k);
          if(win==="civils") Score.award(who("civil"),1,"L'Imposteur");
          else if(win==="imposteurs") Score.award(who("imp"),2,"L'Imposteur");
          else if(win==="white") Score.award(who("white"),3,"L'Imposteur"); } }; }
    if(typeof Mafia!=="undefined" && !Mafia._sc && Mafia.over && Mafia.winner){ Mafia._sc=1; const ov=Mafia.over;
      Mafia.over=function(...a){ let w=null, team=[]; try{ w=this.winner(); team=(this.order||[]).filter(p=>w==="mafia"?this.roles[p]==="mafia":this.roles[p]!=="mafia"); }catch(e){}
        const res=ov.apply(this,a); const key=(this.order||[]).join("|")+this.night;
        if(w && team.length && this._scored!==key){ this._scored=key; Score.award(team, w==="mafia"?2:1, "La Mafia"); } return res; }; }
  }
};

/* Styles */
document.head.insertAdjacentHTML("beforeend", `<style>
.scorebtn{border-color:rgba(255,197,61,.5);background:linear-gradient(120deg,rgba(255,197,61,.18),rgba(255,61,127,.16))}
.scorebtn i{color:var(--gold)}
.sc-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.sc-list li{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:16px;background:rgba(255,255,255,.05);border:1px solid var(--line)}
.sc-list li.lead{border-color:var(--gold);background:rgba(255,197,61,.12)}
.sc-r{width:34px;text-align:center;font-size:22px;font-weight:800}
.sc-n{flex:1;position:relative;font-weight:700;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding-bottom:6px}
.sc-n i{position:absolute;left:0;bottom:0;height:4px;border-radius:4px;background:linear-gradient(90deg,var(--gold),var(--red));transition:width .3s}
.sc-s{display:flex;align-items:center;gap:6px}
.sc-s b{min-width:34px;text-align:center;font-size:20px;color:var(--gold)}
.sc-s button{width:40px;height:40px;border-radius:12px;border:1px solid var(--line);background:var(--bg2);color:var(--ink);font-size:22px;font-weight:700;cursor:pointer}
.sc-s button[data-sc-p],.sc-s button[data-p]{background:var(--gold);color:var(--dark);border-color:transparent}
.sc-list.sm{max-height:46vh;overflow:auto;text-align:left}
.sc-dlg{gap:12px}
.scfab{position:fixed;right:max(14px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));z-index:21;min-width:58px;height:58px;padding:0 14px;border-radius:999px;border:2px solid var(--gold);background:rgba(20,19,60,.92);color:var(--ink);display:flex;align-items:center;justify-content:center;gap:6px;font-size:24px;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.45),0 0 18px rgba(255,197,61,.35);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
.scfab small{font-size:13px;font-weight:700;color:var(--gold)}
.scfab[hidden]{display:none}
body.sc-fab-on #app{padding-bottom:84px}
body.auto-on .scfab{bottom:calc(max(10px,env(safe-area-inset-bottom)) + 70px)}
.sctoast{position:fixed;left:50%;transform:translateX(-50%);top:max(12px,env(safe-area-inset-top));z-index:60;width:min(520px,calc(100% - 24px));display:flex;align-items:center;gap:10px;padding:10px 10px 10px 16px;border-radius:16px;background:var(--gold);color:var(--dark);font-weight:700;box-shadow:0 10px 30px rgba(0,0,0,.4);animation:sctin .3s ease-out}
.sctoast span{flex:1}.sctoast button{border:0;border-radius:10px;padding:8px 12px;background:var(--dark);color:#fff;font-weight:700;cursor:pointer}
@keyframes sctin{from{transform:translate(-50%,-20px);opacity:0}}
.podium{display:grid;grid-template-columns:1fr 1fr 1fr;align-items:end;gap:8px;margin:6px 0}
.pd{display:flex;flex-direction:column;align-items:center;gap:2px;text-align:center;min-width:0}
.pd b{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pd small{color:var(--mute)}
.pd-m{font-size:34px}
.pd-b{width:100%;height:var(--h);margin-top:6px;border-radius:12px 12px 4px 4px;background:linear-gradient(180deg,var(--gold),var(--goldd))}
.pd:nth-child(1) .pd-b{background:linear-gradient(180deg,#d9dcf5,#8c90b8)}.pd:nth-child(3) .pd-b{background:linear-gradient(180deg,#ff9f5c,#b0582a)}
.sc-conf{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:5}
.sc-conf i{position:absolute;top:-20px;left:var(--x);width:9px;height:14px;border-radius:2px;background:var(--c);transform:rotate(var(--r));animation:scfall 3.2s var(--d) ease-in forwards}
@keyframes scfall{to{top:110%;transform:rotate(calc(var(--r) + 540deg))}}
@media (prefers-reduced-motion: reduce){.sc-conf{display:none}}
</style>`);

/* Ouvre le classement depuis l'accueil, et montre le bouton 🏆 pendant les jeux */
document.addEventListener("click", e => { const b=e.target.closest&&e.target.closest("[data-score-open]"); if(b) Score.open(home); });
new MutationObserver(()=>Score.fab()).observe(app, { childList:true });
Score.hook(); addEventListener("load", ()=>Score.hook());
