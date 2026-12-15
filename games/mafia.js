/* Mafia : rôles secrets, le téléphone fait le meneur */
GAMES.push({ id:"mafia", cat:"bluff", name:"Mafia", color:"#18201c", min:5, max:20, desc:"Mafieux, docteur, détective, sorcière, chasseur, cupidon… Le téléphone fait le meneur pour la nuit et le jour.", start:()=>Mafia.setup() });
const ROLE = { mafia:["Membre de la Mafia","Chaque nuit, choisis une victime avec les autres membres de la Mafia. Le jour, fais-toi passer pour un villageois ou une villageoise."],
  doc:["Docteur","Chaque nuit, choisis quelqu'un à protéger (toi aussi). Si cette personne est attaquée, elle survit."],
  det:["Détective","Chaque nuit, enquête sur quelqu'un : le téléphone te dit si cette personne fait partie de la Mafia."],
  vil:["Villageois·e","Tu n'as pas de pouvoir. Le jour, trouve les mafieux et vote pour les éliminer."],
  sor:["Sorcière","Tu as deux potions pour toute la partie : une pour sauver la victime de la nuit, une pour éliminer quelqu'un. À la fin de chaque nuit, le téléphone te dit qui a été attaqué."],
  cha:["Chasseur","Tu es du côté du village. Si tu es éliminé·e, de nuit comme de jour, tu emportes quelqu'un avec toi."],
  cup:["Cupidon","La première nuit, tu choisis deux amoureux. Si l'un des deux meurt, l'autre meurt de chagrin. Ensuite, tu joues comme un villageois ou une villageoise."] };
const Mafia = {
  cfg: Object.assign({ mafia:1, doc:true, det:true, sor:false, cha:false, cup:false, timer:0 }, store.get("maf-cfg",{})),
  SPECIAL:[["doc","Docteur"],["det","Détective"],["sor","Sorcière"],["cha","Chasseur"],["cup","Cupidon"]],
  setup(){ const c=this.cfg, n=S.players.length, maxM=Math.max(1,Math.floor((n-1)/3));
    if(c.mafia>maxM) c.mafia=maxM;
    render(`${hdr("Mafia")}<section class="panel"><p style="margin:0">La nuit, le téléphone passe de main en main : chacun fait son action <b>en secret</b>, même les villageois (pour que personne ne devine les rôles). Le jour, tout le monde discute et vote pour éliminer quelqu'un. Les villageois gagnent quand la Mafia est éliminée, la Mafia gagne quand elle est aussi nombreuse que les autres.</p></section>
      <section class="panel"><p class="label">Mafieux</p><div class="stepper"><button id="m" aria-label="Moins">−</button><b>${c.mafia}</b><button id="p" aria-label="Plus">+</button></div>
        <p class="label" style="margin-top:16px">Rôles spéciaux</p><div class="chips">${this.SPECIAL.map(([k,l])=>`<button class="chip ${c[k]?"on":""}" data-r="${k}">${l}</button>`).join("")}</div>
        <ul class="rules" style="margin-top:10px">${this.SPECIAL.filter(([k])=>c[k]).map(([k])=>`<li><b>${ROLE[k][0]}</b><span>${ROLE[k][1]}</span></li>`).join("")}</ul>
        ${this.SPECIAL.filter(([k])=>c[k]).length+c.mafia>n?`<p class="mute small" style="margin:10px 0 0">Il n'y a pas assez de joueurs pour tous ces rôles : certains ne seront pas distribués.</p>`:""}</section>
      <section class="panel"><p class="label">Chrono du débat, le jour</p><div class="stepper"><button id="tm" aria-label="Moins">−</button><b>${c.timer?c.timer+" min":"aucun"}</b><button id="tp" aria-label="Plus">+</button></div></section>
      <button class="btn" id="go">Distribuer les rôles</button><button class="btn alt" id="online">Chacun sur son téléphone (en ligne)</button>`);
    onBack(home); const save=()=>{ store.set("maf-cfg",c); this.setup(); };
    $("#m").onclick=()=>{ c.mafia=Math.max(1,c.mafia-1); save(); }; $("#p").onclick=()=>{ c.mafia=Math.min(maxM,c.mafia+1); save(); };
    app.querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>{ c[b.dataset.r]=!c[b.dataset.r]; save(); });
    $("#tm").onclick=()=>{ c.timer=Math.max(0,(c.timer||0)-1); save(); }; $("#tp").onclick=()=>{ c.timer=Math.min(10,(c.timer||0)+1); save(); };
    $("#go").onclick=()=>this.deal(); $("#online").onclick=()=>MafiaOnline.lobby();
  },
  deal(){ const c=this.cfg, pool=shuffle(S.players); this.roles={}; this.alive=new Set(S.players); this.night=0;
    const list=[...Array(c.mafia).fill("mafia"), ...this.SPECIAL.filter(([k])=>c[k]).map(([k])=>k)];
    pool.forEach((p,k)=>this.roles[p]=list[k]||"vil");
    this.potions={ vie:true, mort:true }; this.lovers=[]; this.log=[]; this.shot=false; this.poison=null;
    this.order=[...S.players]; this.k=0; this.passRole(); },
  has(r){ return this.order.some(p=>this.roles[p]===r&&this.alive.has(p)); },
  passRole(){ const p=this.order[this.k];
    render(`${hdr(`Rôles · ${this.k+1}/${this.order.length}`)}<div class="secret pop"><p class="mute" style="margin:0">Passe le téléphone à</p><div class="big who">${esc(p)}</div></div>
      <button class="btn sun" id="see">Je suis ${esc(p)}, voir mon rôle</button>`);
    onBack(()=>this.setup()); $("#see").onclick=()=>{ SFX.secret(); const r=this.roles[p], mates=this.order.filter(x=>x!==p&&this.roles[x]==="mafia");
      render(`${hdr(esc(p))}<div class="secret pop ${r==="mafia"?"imp":"shown"}"><p style="margin:0;font-weight:700">Tu es</p><div class="big">${ROLE[r][0]}</div><p style="margin:0">${ROLE[r][1]}</p>${r==="mafia"&&mates.length?`<p style="margin:0;font-weight:700">Tes complices : ${mates.map(esc).join(", ")}</p>`:""}</div>
        <button class="btn" id="ok">${this.k===this.order.length-1?"Cacher et commencer la nuit":"Cacher et passer"}</button>`);
      $("#ok").onclick=()=>{ if(this.k<this.order.length-1){ this.k++; this.passRole(); } else this.startNight(); }; };
  },
  startNight(){ this.night++; this.votes={}; this.save=null; this.k=0; this.nightOrder=this.order.filter(p=>this.alive.has(p)); this.nlog={};
    render(`${hdr(`Nuit ${this.night}`)}<div class="secret pop"><div class="big">La nuit tombe</div><p style="margin:0">Le téléphone va passer à chaque personne encore en vie. Chacun fait son action en secret, puis passe le téléphone.</p></div>
      <button class="btn" id="go">Commencer la nuit</button>`); onBack(home); $("#go").onclick=()=>this.nightPass(); },
  nightPass(){ const p=this.nightOrder[this.k];
    render(`${hdr(`Nuit ${this.night} · ${this.k+1}/${this.nightOrder.length}`)}<div class="secret pop"><p class="mute" style="margin:0">Passe le téléphone à</p><div class="big who">${esc(p)}</div></div>
      <button class="btn sun" id="go">Je suis ${esc(p)}</button>`); onBack(home); $("#go").onclick=()=>this.nightAct(p); },
  loverNote(p){ const i=this.lovers.indexOf(p); return i<0?"":`<p style="margin:8px 0 0;font-weight:700">💘 Tu es amoureux ou amoureuse de ${esc(this.lovers[1-i])}. Si l'un de vous meurt, l'autre meurt de chagrin.</p>`; },
  nightAct(p){ let r=this.roles[p]; const alive=this.order.filter(x=>this.alive.has(x));
    if(r==="cup"&&this.night===1) return this.cupid(p);
    const act = ["mafia","doc","det"].includes(r)?r:"vil";
    const opts = act==="mafia"? alive.filter(x=>this.roles[x]!=="mafia") : act==="doc"? alive : alive.filter(x=>x!==p);
    const q = { mafia:"Qui veux-tu éliminer cette nuit ?", doc:"Qui veux-tu protéger cette nuit ?", det:"Sur qui veux-tu enquêter ?", vil:r==="sor"?"Pour l'instant, touche un nom au hasard. Tes potions, c'est à la fin de la nuit.":"Tu dors. Touche un nom au hasard pour cacher ton rôle." }[act];
    render(`${hdr(esc(p))}<section class="panel"><p class="label">${ROLE[r][0]}</p><p style="margin:0">${q}</p>${this.loverNote(p)}</section>
      <div class="picks">${opts.map(o=>`<button class="btn alt" data-o="${esc(o)}">${esc(o)}</button>`).join("")}</div>`);
    onBack(()=>this.nightPass());
    app.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>{ const o=b.dataset.o;
      if(act==="mafia") this.votes[o]=(this.votes[o]||0)+1;
      if(act==="doc"){ this.save=o; this.nlog.doc=o; }
      if(act==="det"){ const bad=this.roles[o]==="mafia"; SFX.secret(); this.nlog.det=`${o} (${bad?"mafia":"pas mafia"})`;
        render(`${hdr("Enquête")}<div class="secret pop ${bad?"imp":"shown"}"><div class="big who">${esc(o)}</div><p style="margin:0;font-weight:700">${bad?"fait partie de la Mafia !":"n'est pas dans la Mafia."}</p></div><button class="btn" id="ok">Cacher et passer</button>`);
        $("#ok").onclick=()=>this.nextNight(); return; }
      this.nextNight(); });
  },
  cupid(p){ const alive=this.order.filter(x=>this.alive.has(x)); let pick=[];
    const draw=()=>{ render(`${hdr(esc(p))}<section class="panel"><p class="label">Cupidon</p><p style="margin:0">Choisis <b>deux amoureux</b> (tu peux te choisir). Ils l'apprendront en secret à leur tour de nuit.</p></section>
      <div class="picks">${alive.map(o=>`<button class="btn ${pick.includes(o)?"sun":"alt"}" data-o="${esc(o)}">${pick.includes(o)?"💘 ":""}${esc(o)}</button>`).join("")}</div>
      <button class="btn" id="ok" ${pick.length===2?"":"disabled"}>Valider le couple</button>`);
      onBack(()=>this.nightPass());
      app.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>{ const o=b.dataset.o; pick=pick.includes(o)?pick.filter(x=>x!==o):[...pick,o].slice(-2); draw(); });
      $("#ok").onclick=()=>{ this.lovers=pick; this.log.push(`Nuit 1 : Cupidon (${p}) a uni ${pick[0]} et ${pick[1]}.`); SFX.good(); this.nextNight(); }; };
    draw();
  },
  nextNight(){ this.k++; if(this.k<this.nightOrder.length) this.nightPass(); else this.witch(); },
  victim(){ const e=Object.entries(this.votes); if(!e.length) return null; const max=Math.max(...e.map(x=>x[1])); const tops=e.filter(x=>x[1]===max).map(x=>x[0]); return tops[rnd(tops.length)]; },
  /* Fin de la nuit : la Sorcière prend le téléphone pendant que tout le monde ferme les yeux */
  witch(){ this.target=this.victim(); const w=this.order.find(p=>this.roles[p]==="sor"&&this.alive.has(p));
    if(!w) return this.dawn();
    render(`${hdr(`Nuit ${this.night}`)}<div class="secret pop"><div class="big">Tout le monde ferme les yeux</div><p style="margin:0;font-weight:700">La Sorcière, et seulement elle, ouvre les yeux et prend le téléphone.</p></div>
      <button class="btn sun" id="go">Je suis la Sorcière</button>`); onBack(home);
    $("#go").onclick=()=>{ SFX.secret(); const t=this.target, saved=t&&t===this.save, P=this.potions, alive=this.order.filter(x=>this.alive.has(x)&&x!==w);
      render(`${hdr("Sorcière")}<section class="panel"><p style="margin:0">${!t?"Cette nuit, la Mafia n'a attaqué personne.":saved?`La Mafia a attaqué <b>${esc(t)}</b>, mais le docteur l'a déjà protégé·e.`:`Cette nuit, la Mafia a attaqué <b>${esc(t)}</b>.`}</p>
        <p class="mute small" style="margin:8px 0 0">Potions restantes : ${P.vie?"🧪 vie":""} ${P.mort?"☠️ mort":""}${!P.vie&&!P.mort?"aucune":""}</p></section>
        ${P.vie&&t&&!saved?`<button class="btn" id="vie">🧪 Sauver ${esc(t)}</button>`:""}
        ${P.mort?`<details class="panel"><summary>☠️ Utiliser la potion de mort</summary><div class="picks" style="margin-top:10px">${alive.map(o=>`<button class="btn alt" data-k="${esc(o)}">${esc(o)}</button>`).join("")}</div></details>`:""}
        <button class="btn alt" id="rien">Ne rien faire cette nuit</button>`);
      const end=()=>{ render(`${hdr(`Nuit ${this.night}`)}<div class="secret pop"><div class="big">C'est noté</div><p style="margin:0;font-weight:700">Pose le téléphone, ferme les yeux, puis quelqu'un touche le bouton pour réveiller le village.</p></div><button class="btn" id="d">Le village se réveille</button>`); $("#d").onclick=()=>this.dawn(); };
      const v=$("#vie"); if(v) v.onclick=()=>{ P.vie=false; this.save=t; this.nlog.sor=`a sauvé ${t}`; end(); };
      app.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{ P.mort=false; this.poison=b.dataset.k; this.nlog.sor=`a empoisonné ${this.poison}`; end(); });
      $("#rien").onclick=end; };
  },
  /* Élimine quelqu'un, avec les amoureux qui suivent. Renvoie la liste des morts. */
  kill(p, why, out=[]){ if(!p||!this.alive.has(p)) return out; this.alive.delete(p); out.push([p,why]);
    const i=this.lovers.indexOf(p); if(i>=0) this.kill(this.lovers[1-i],"de chagrin",out);
    return out; },
  deadLine(list){ return list.map(([p,why])=>`<div class="big who">${esc(p)}</div><p style="margin:0;font-weight:700">${why}. Son rôle : ${ROLE[this.roles[p]][0].toLowerCase()}.</p>`).join(""); },
  dawn(){ const victim=this.target, saved=victim&&victim===this.save, dead=[];
    if(victim&&!saved) this.kill(victim,"a été éliminé·e par la Mafia",dead);
    if(this.poison){ this.kill(this.poison,"a été empoisonné·e pendant la nuit",dead); this.poison=null; }
    const L=this.nlog; this.log.push(`Nuit ${this.night} : la Mafia a visé ${victim||"personne"}${L.doc?` · le docteur a protégé ${L.doc}`:""}${L.det?` · le détective a enquêté sur ${L.det}`:""}${L.sor?` · la sorcière ${L.sor}`:""}${dead.length?` → ${dead.map(d=>d[0]).join(", ")} ${dead.length>1?"sont morts":"est mort·e"}`:" → personne n'est mort"}.`);
    SFX.reveal();
    render(`${hdr(`Jour ${this.night}`)}<div class="secret pop ${dead.length?"imp":"shown"}"><p style="margin:0;font-weight:700">Le village se réveille…</p>
      ${dead.length?this.deadLine(dead):!victim?`<div class="big">Personne n'a été attaqué</div>`:`<div class="big">${esc(victim)} a été sauvé·e cette nuit !</div>`}</div>
      <button class="btn" id="go">Continuer</button>`);
    onBack(home); $("#go").onclick=()=>this.hunter(dead,()=>this.winner()?this.over():this.vote());
  },
  /* Si le Chasseur vient de mourir, il emporte quelqu'un */
  hunter(dead, then){ const h=dead.map(d=>d[0]).find(p=>this.roles[p]==="cha"&&!this.shot); if(!h) return then();
    this.shot=true; const alive=this.order.filter(x=>this.alive.has(x));
    if(!alive.length) return then();
    render(`${hdr("Le Chasseur")}<section class="panel"><p style="margin:0"><b>${esc(h)}</b> était le Chasseur ! Avant de partir, il ou elle élimine quelqu'un.</p></section>
      <div class="picks">${alive.map(o=>`<button class="btn alt" data-o="${esc(o)}">${esc(o)}</button>`).join("")}</div>`);
    onBack(home); app.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>{ const more=this.kill(b.dataset.o,`a été emporté·e par le Chasseur`); SFX.reveal(); this.log.push(`Le Chasseur (${h}) a emporté ${more.map(d=>d[0]).join(" et ")}.`);
      render(`${hdr("Le Chasseur")}<div class="secret imp pop">${this.deadLine(more)}</div><button class="btn" id="go">Continuer</button>`); $("#go").onclick=()=>this.hunter(more,then); });
  },
  vote(){ const alive=this.order.filter(x=>this.alive.has(x)), t=this.cfg.timer;
    render(`${hdr("Le vote")}<section class="panel"><p style="margin:0">Discutez, accusez, défendez-vous. Puis votez à main levée et touchez la personne éliminée.</p>
      ${t?`<div class="clock" style="margin-top:10px"><div class="timer" id="t">${t}:00</div></div><button class="btn alt" id="tgo">Lancer le chrono du débat</button>`:""}</section>
      <div class="picks">${alive.map(o=>`<button class="btn alt" data-o="${esc(o)}">${esc(o)}</button>`).join("")}<button class="btn alt" data-o="">Personne (égalité)</button></div>`);
    onBack(home);
    const tg=$("#tgo"); if(tg) tg.onclick=()=>{ tg.disabled=true; countdown($("#t"),t*60,()=>{ SFX.end(); $("#t").textContent="Votez !"; }); };
    app.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>{ const o=b.dataset.o, dead=o?this.kill(o,"est éliminé·e par le village"):[]; SFX.reveal();
      this.log.push(`Jour ${this.night} : ${o?`le village a éliminé ${o} (${ROLE[this.roles[o]][0].toLowerCase()})`:"personne n'a été éliminé"}${dead.length>1?`, et ${dead.slice(1).map(d=>d[0]).join(", ")} de chagrin`:""}.`);
      render(`${hdr("Verdict")}<div class="secret pop ${o&&this.roles[o]==="mafia"?"shown":"imp"}">${o?this.deadLine(dead):`<div class="big">Personne n'est éliminé</div>`}</div>
        <button class="btn" id="go">Continuer</button>`);
      $("#go").onclick=()=>this.hunter(dead,()=>this.winner()?this.over():this.startNight()); });
  },
  winner(){ const a=[...this.alive], m=a.filter(x=>this.roles[x]==="mafia").length; return m===0?"village": m>=a.length-m?"mafia":null; },
  over(){ const w=this.winner(); SFX.win();
    render(`${hdr("Fin de partie")}<div class="secret pop ${w==="mafia"?"imp":"shown"}"><div class="big">${w==="mafia"?"La Mafia gagne":"Le village gagne"}</div></div>
      <ul class="list">${this.order.map(p=>`<li class="${this.roles[p]==="mafia"?"imp":""}"><span>${this.alive.has(p)?"":"✝ "}${esc(p)}${this.lovers.includes(p)?" 💘":""}</span><span>${ROLE[this.roles[p]][0]}</span></li>`).join("")}</ul>
      ${this.log.length?`<section class="panel"><p class="label">Le récap de la partie</p><ul class="rules">${this.log.map(l=>`<li><span>${esc(l)}</span></li>`).join("")}</ul></section>`:""}
      <div class="row"><button class="btn alt" id="menu">Menu</button><button class="btn" id="again">Rejouer</button></div>`);
    onBack(home); $("#menu").onclick=home; $("#again").onclick=()=>{ this.shot=false; this.setup(); }; }
};
