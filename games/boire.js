/* Jeux à boire : Pyramide, Le 21 */
GAMES.push(
 { id:"pyramide", cat:"boire", name:"Pyramide", color:"#b8892c", min:2, max:20, desc:"Chacun mémorise 4 cartes, puis on retourne la pyramide. Bluff autorisé !", start:()=>Pyramide.setup() },
 { id:"vingtEtUn", cat:"boire", name:"Le 21", color:"#1f8a5c", min:2, max:20, desc:"On compte jusqu'à 21 chacun son tour. Celui qui dit 21 invente une nouvelle règle.", start:()=>VingtEtUn.setup() }
);
const MODERATION = `<p class="note">L'abus d'alcool est dangereux pour la santé. Buvez avec modération, gardez de l'eau à côté et ne prenez pas le volant. Ces jeux marchent aussi très bien sans alcool.</p>`;
const VNAME = {A:"As",V:"Valet",D:"Dame",R:"Roi"};
const newDeck = n => { let d=[]; for(let k=0;k<n;k++) d=d.concat(SUITS.flatMap(s=>VALUES.map(v=>({v,s:s[0],color:s[1]})))); return shuffle(d); };
const Pyramide = {
  setup(){ render(`${hdr("Pyramide")}<section class="panel"><p style="margin:0">Chaque joueur regarde <b>4 cartes en secret</b> et doit les mémoriser. Ensuite on retourne les 15 cartes de la pyramide, de la base au sommet. Si tu as la même valeur, tu <b>distribues</b> des gorgées : 1 au premier étage, jusqu'à 5 au sommet. Tu peux bluffer ! Si quelqu'un crie « Menteur ! », on vérifie : le menteur boit le double, sinon c'est l'accusateur.</p></section>
      ${MODERATION}<button class="btn" id="go">Distribuer les cartes</button>`);
    onBack(home); $("#go").onclick=()=>this.deal(); },
  deal(){ const n=S.players.length, deck=newDeck(Math.ceil((15+4*n)/52)); this.hands={}; S.players.forEach(p=>this.hands[p]=deck.splice(0,4)); this.pyr=deck.splice(0,15); this.k=0; this.flipped=0; this.pass(); },
  pass(){ const p=S.players[this.k];
    render(`${hdr(`Cartes · ${this.k+1}/${S.players.length}`)}<div class="secret pop"><p class="mute" style="margin:0">Passe le téléphone à</p><div class="big who">${esc(p)}</div></div><button class="btn sun" id="see">Je suis ${esc(p)}, voir mes cartes</button>`);
    onBack(()=>this.setup()); $("#see").onclick=()=>{ SFX.secret();
      render(`${hdr(esc(p))}<p class="mute" style="margin:0;text-align:center">Mémorise tes 4 cartes !</p><div class="hand">${this.hands[p].map(c=>Palmier.face(c,"mini flip")).join("")}</div>
        <button class="btn" id="ok">${this.k===S.players.length-1?"Cacher et construire la pyramide":"Cacher et passer"}</button>`);
      $("#ok").onclick=()=>{ if(this.k<S.players.length-1){ this.k++; this.pass(); } else this.board(); }; };
  },
  rowOf(i){ return i<5?1:i<9?2:i<12?3:i<14?4:5; },
  board(){
    const rowsIdx=[[14],[12,13],[9,10,11],[5,6,7,8],[0,1,2,3,4]];
    const last=this.flipped>0?this.pyr[this.flipped-1]:null, lvl=last?this.rowOf(this.flipped-1):0, done=this.flipped>=15;
    render(`${hdr("Pyramide")}
      <div class="pyr">${rowsIdx.map(r=>`<div>${r.map(i=>i<this.flipped?`<span class="${this.pyr[i].color==="rouge"?"r":""} ${i===this.flipped-1?"cur":""}">${this.pyr[i].v}${this.pyr[i].s}</span>`:`<span class="bk"></span>`).join("")}</div>`).join("")}</div>
      ${last?`<div class="rule pop" style="margin:0 auto"><h3>${VNAME[last.v]||last.v} ${last.s} · étage ${lvl}</h3><p>Ceux qui ont un ${VNAME[last.v]||last.v} distribuent <b>${lvl} gorgée${lvl>1?"s":""}</b> par carte. Menteur ? Vérifiez !</p></div>`:`<p class="note">Touchez « Retourner » pour la première carte.</p>`}
      ${last?`<details class="panel"><summary>Vérifier un joueur accusé</summary><div class="chips" style="margin-top:10px">${S.players.map(p=>`<button class="chip" data-c="${esc(p)}">${esc(p)}</button>`).join("")}</div><p id="chk" style="margin:10px 0 0;font-weight:700"></p></details>`:""}
      ${done?`<div class="row"><button class="btn alt" id="hands">Voir toutes les cartes</button><button class="btn" id="again">Rejouer</button></div>`:`<button class="btn sun" id="flip">Retourner la carte ${this.flipped+1} / 15</button>`}`);
    onBack(home);
    app.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{ const p=b.dataset.c, k=this.hands[p].filter(c=>c.v===last.v).length; $("#chk").textContent = k?`${p} a bien ${k} ${VNAME[last.v]||last.v} : l'accusateur boit le double !`:`${p} n'a pas de ${VNAME[last.v]||last.v} : c'était du bluff, double gorgées pour ${p} !`; });
    if(done){ $("#again").onclick=()=>this.deal(); $("#hands").onclick=()=>{ render(`${hdr("Les mains")}<ul class="list">${S.players.map(p=>`<li><span>${esc(p)}</span><span>${this.hands[p].map(c=>(VNAME[c.v]||c.v)+c.s).join(" ")}</span></li>`).join("")}</ul><div class="row"><button class="btn alt" id="menu">Menu</button><button class="btn" id="again">Rejouer</button></div>`); onBack(home); $("#menu").onclick=home; $("#again").onclick=()=>this.deal(); }; }
    else $("#flip").onclick=()=>{ this.flipped++; SFX.flip(); this.board(); };
  }
};
const VingtEtUn = {
  rules: store.get("21-rules",{}),
  setup(){ const R=this.rules, keys=Object.keys(R).map(Number).sort((a,b)=>a-b);
    render(`${hdr("Le 21")}<section class="panel"><p style="margin:0">On compte de 1 à 21, chacun son tour dans le cercle. À ton tour, tu peux dire <b>1, 2 ou 3 nombres</b> d'affilée. Celui qui dit <b>21</b> boit une gorgée et invente une règle : un nombre est remplacé par une action ou un mot (exemple : « 7 = on tape dans les mains »). Celui qui se trompe ou hésite boit une gorgée, et on recommence à 1.</p></section>
      <section class="panel"><p class="label">Règles en cours (${keys.length})</p>
        ${keys.length?`<ul class="rules">${keys.map(k=>`<li><b>${k}</b><span>${esc(R[k])} <button class="link" data-x="${k}">retirer</button></span></li>`).join("")}</ul>`:`<p class="mute" style="margin:0">Aucune règle pour l'instant. Comptez !</p>`}</section>
      <section class="panel"><p class="label">Quelqu'un a dit 21 ! Nouvelle règle</p>
        <form id="f" class="grid2"><select id="num" aria-label="Nombre">${Array.from({length:20},(_,i)=>i+1).filter(k=>!R[k]).map(k=>`<option>${k}</option>`).join("")}</select><input type="text" id="txt" maxlength="60" placeholder="Ex. : on dit « banane »" aria-label="Nouvelle règle"><button class="btn sun">Ajouter la règle</button></form></section>
      ${MODERATION}
      <div class="row"><button class="btn alt" id="menu">Menu</button><button class="btn alt" id="reset">Effacer les règles</button></div>`);
    onBack(home); $("#menu").onclick=home;
    const save=()=>{ store.set("21-rules",R); this.setup(); };
    $("#f").onsubmit=e=>{ e.preventDefault(); const t=$("#txt").value.trim(); if(!t) return; R[$("#num").value]=t; beep(880,.1); save(); };
    app.querySelectorAll("[data-x]").forEach(b=>b.onclick=()=>{ delete R[b.dataset.x]; save(); });
    $("#reset").onclick=()=>{ for(const k in R) delete R[k]; save(); };
  }
};
