/* Mafia : rôles secrets, le téléphone fait le meneur */
GAMES.push({ id:"mafia", cat:"bluff", name:"Mafia", color:"#18201c", min:5, max:20, desc:"Mafieux, docteur, détective et villageois. Le téléphone fait le meneur pour la nuit et le jour.", start:()=>Mafia.setup() });
const ROLE = { mafia:["Membre de la Mafia","Chaque nuit, choisis une victime avec les autres membres de la Mafia. Le jour, fais-toi passer pour un villageois ou une villageoise."],
  doc:["Docteur","Chaque nuit, choisis quelqu'un à protéger (toi aussi). Si cette personne est attaquée, elle survit."],
  det:["Détective","Chaque nuit, enquête sur quelqu'un : le téléphone te dit si cette personne fait partie de la Mafia."],
  vil:["Villageois·e","Tu n'as pas de pouvoir. Le jour, trouve les mafieux et vote pour les éliminer."] };
const Mafia = {
  cfg: Object.assign({ mafia:1, doc:true, det:true }, store.get("maf-cfg",{})),
  setup(){ const c=this.cfg, n=S.players.length, maxM=Math.max(1,Math.floor((n-1)/3));
    if(c.mafia>maxM) c.mafia=maxM;
    render(`${hdr("Mafia")}<section class="panel"><p style="margin:0">La nuit, le téléphone passe de main en main : chacun fait son action <b>en secret</b>, même les villageois (pour que personne ne devine les rôles). Le jour, tout le monde discute et vote pour éliminer quelqu'un. Les villageois gagnent quand la Mafia est éliminée, la Mafia gagne quand elle est aussi nombreuse que les autres.</p></section>
      <section class="panel"><p class="label">Mafieux</p><div class="stepper"><button id="m" aria-label="Moins">−</button><b>${c.mafia}</b><button id="p" aria-label="Plus">+</button></div>
        <p class="label" style="margin-top:16px">Rôles spéciaux</p><div class="chips"><button class="chip ${c.doc?"on":""}" id="doc">Docteur</button><button class="chip ${c.det?"on":""}" id="det">Détective</button></div></section>
      <button class="btn" id="go">Distribuer les rôles</button><button class="btn alt" id="online">Chacun sur son téléphone (en ligne)</button>`);
    onBack(home); const save=()=>{ store.set("maf-cfg",c); this.setup(); };
    $("#m").onclick=()=>{ c.mafia=Math.max(1,c.mafia-1); save(); }; $("#p").onclick=()=>{ c.mafia=Math.min(maxM,c.mafia+1); save(); };
    $("#doc").onclick=()=>{ c.doc=!c.doc; save(); }; $("#det").onclick=()=>{ c.det=!c.det; save(); };
    $("#go").onclick=()=>this.deal(); $("#online").onclick=()=>MafiaOnline.lobby();
  },
  deal(){ const c=this.cfg, pool=shuffle(S.players); this.roles={}; this.alive=new Set(S.players); this.night=0;
    pool.forEach((p,k)=>this.roles[p]= k<c.mafia?"mafia": (c.doc&&k===c.mafia)?"doc": (c.det&&k===c.mafia+(c.doc?1:0))?"det":"vil");
    this.order=[...S.players]; this.k=0; this.passRole(); },
  passRole(){ const p=this.order[this.k];
    render(`${hdr(`Rôles · ${this.k+1}/${this.order.length}`)}<div class="secret pop"><p class="mute" style="margin:0">Passe le téléphone à</p><div class="big who">${esc(p)}</div></div>
      <button class="btn sun" id="see">Je suis ${esc(p)}, voir mon rôle</button>`);
    onBack(()=>this.setup()); $("#see").onclick=()=>{ SFX.secret(); const r=this.roles[p], mates=this.order.filter(x=>x!==p&&this.roles[x]==="mafia");
      render(`${hdr(esc(p))}<div class="secret pop ${r==="mafia"?"imp":"shown"}"><p style="margin:0;font-weight:700">Tu es</p><div class="big">${ROLE[r][0]}</div><p style="margin:0">${ROLE[r][1]}</p>${r==="mafia"&&mates.length?`<p style="margin:0;font-weight:700">Tes complices : ${mates.map(esc).join(", ")}</p>`:""}</div>
        <button class="btn" id="ok">${this.k===this.order.length-1?"Cacher et commencer la nuit":"Cacher et passer"}</button>`);
      $("#ok").onclick=()=>{ if(this.k<this.order.length-1){ this.k++; this.passRole(); } else this.startNight(); }; };
  },
  startNight(){ this.night++; this.votes={}; this.save=null; this.k=0; this.nightOrder=this.order.filter(p=>this.alive.has(p));
    render(`${hdr(`Nuit ${this.night}`)}<div class="secret pop"><div class="big">La nuit tombe</div><p style="margin:0">Le téléphone va passer à chaque personne encore en vie. Chacun fait son action en secret, puis passe le téléphone.</p></div>
      <button class="btn" id="go">Commencer la nuit</button>`); onBack(home); $("#go").onclick=()=>this.nightPass(); },
  nightPass(){ const p=this.nightOrder[this.k];
    render(`${hdr(`Nuit ${this.night} · ${this.k+1}/${this.nightOrder.length}`)}<div class="secret pop"><p class="mute" style="margin:0">Passe le téléphone à</p><div class="big who">${esc(p)}</div></div>
      <button class="btn sun" id="go">Je suis ${esc(p)}</button>`); onBack(home); $("#go").onclick=()=>this.nightAct(p); },
  nightAct(p){ const r=this.roles[p], alive=this.order.filter(x=>this.alive.has(x));
    const opts = r==="mafia"? alive.filter(x=>this.roles[x]!=="mafia") : r==="doc"? alive : alive.filter(x=>x!==p);
    const q = { mafia:"Qui veux-tu éliminer cette nuit ?", doc:"Qui veux-tu protéger cette nuit ?", det:"Sur qui veux-tu enquêter ?", vil:"Tu dors. Touche un nom au hasard pour cacher ton rôle." }[r];
    render(`${hdr(esc(p))}<section class="panel"><p class="label">${ROLE[r][0]}</p><p style="margin:0">${q}</p></section>
      <div class="picks">${opts.map(o=>`<button class="btn alt" data-o="${esc(o)}">${esc(o)}</button>`).join("")}</div>`);
    onBack(()=>this.nightPass());
    app.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>{ const o=b.dataset.o;
      if(r==="mafia") this.votes[o]=(this.votes[o]||0)+1;
      if(r==="doc") this.save=o;
      if(r==="det"){ const bad=this.roles[o]==="mafia"; SFX.secret();
        render(`${hdr("Enquête")}<div class="secret pop ${bad?"imp":"shown"}"><div class="big who">${esc(o)}</div><p style="margin:0;font-weight:700">${bad?"fait partie de la Mafia !":"n'est pas dans la Mafia."}</p></div><button class="btn" id="ok">Cacher et passer</button>`);
        $("#ok").onclick=()=>this.nextNight(); return; }
      this.nextNight(); });
  },
  nextNight(){ this.k++; if(this.k<this.nightOrder.length) this.nightPass(); else this.dawn(); },
  dawn(){ const e=Object.entries(this.votes); let victim=null;
    if(e.length){ const max=Math.max(...e.map(x=>x[1])); const tops=e.filter(x=>x[1]===max).map(x=>x[0]); victim=tops[rnd(tops.length)]; }
    const saved = victim && victim===this.save; if(victim&&!saved) this.alive.delete(victim); SFX.reveal();
    render(`${hdr(`Jour ${this.night}`)}<div class="secret pop ${victim&&!saved?"imp":"shown"}"><p style="margin:0;font-weight:700">Le village se réveille…</p>
      ${!victim?`<div class="big">Personne n'a été attaqué</div>`:saved?`<div class="big">Le docteur a sauvé ${esc(victim)} !</div>`:`<div class="big who">${esc(victim)}</div><p style="margin:0;font-weight:700">a été éliminé·e par la Mafia. Son rôle : ${ROLE[this.roles[victim]][0].toLowerCase()}.</p>`}</div>
      <button class="btn" id="go">${this.winner()?"Voir le résultat":"Passer au vote"}</button>`);
    onBack(home); $("#go").onclick=()=>this.winner()?this.over():this.vote();
  },
  vote(){ const alive=this.order.filter(x=>this.alive.has(x));
    render(`${hdr("Le vote")}<section class="panel"><p style="margin:0">Discutez, accusez, défendez-vous. Puis votez à main levée et touchez la personne éliminée.</p></section>
      <div class="picks">${alive.map(o=>`<button class="btn alt" data-o="${esc(o)}">${esc(o)}</button>`).join("")}<button class="btn alt" data-o="">Personne (égalité)</button></div>`);
    onBack(home); app.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>{ const o=b.dataset.o; if(o) this.alive.delete(o); SFX.reveal();
      render(`${hdr("Verdict")}<div class="secret pop ${o&&this.roles[o]==="mafia"?"shown":"imp"}">${o?`<div class="big who">${esc(o)}</div><p style="margin:0;font-weight:700">est éliminé·e. Son rôle : ${ROLE[this.roles[o]][0].toLowerCase()}.</p>`:`<div class="big">Personne n'est éliminé</div>`}</div>
        <button class="btn" id="go">${this.winner()?"Voir le résultat":"La nuit tombe"}</button>`);
      $("#go").onclick=()=>this.winner()?this.over():this.startNight(); });
  },
  winner(){ const a=[...this.alive], m=a.filter(x=>this.roles[x]==="mafia").length; return m===0?"village": m>=a.length-m?"mafia":null; },
  over(){ const w=this.winner(); SFX.win();
    render(`${hdr("Fin de partie")}<div class="secret pop ${w==="mafia"?"imp":"shown"}"><div class="big">${w==="mafia"?"La Mafia gagne":"Le village gagne"}</div></div>
      <ul class="list">${this.order.map(p=>`<li class="${this.roles[p]==="mafia"?"imp":""}"><span>${this.alive.has(p)?"":"✝ "}${esc(p)}</span><span>${ROLE[this.roles[p]][0]}</span></li>`).join("")}</ul>
      <div class="row"><button class="btn alt" id="menu">Menu</button><button class="btn" id="again">Rejouer</button></div>`);
    onBack(home); $("#menu").onclick=home; $("#again").onclick=()=>this.setup(); }
};
