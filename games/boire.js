/* Jeux à boire : Pyramide, Le 21, Purple, Cercle de feu, Roi des pouces */
GAMES.push(
 { id:"pyramide", cat:"boire", name:"Pyramide", color:"#b8892c", min:2, max:20, desc:"Chacun mémorise 4 cartes, puis on retourne la pyramide. Bluff autorisé !", start:()=>Pyramide.setup() },
 { id:"vingtEtUn", cat:"boire", name:"Le 21", color:"#1f8a5c", min:2, max:20, desc:"On compte jusqu'à 21 chacun son tour. La personne qui dit 21 invente une nouvelle règle.", start:()=>VingtEtUn.setup() },
 { id:"purple", cat:"boire", name:"Purple", color:"#8a4dff", min:1, max:20, desc:"Rouge, noir ou purple ? Devine la couleur des cartes. Si tu te trompes, tu bois toute la pile.", start:()=>Purple.setup() },
 { id:"cercleFeu", cat:"boire", name:"Cercle de feu", color:"#ff5c3d", min:2, max:20, desc:"Chaque carte a sa règle, et le quatrième roi boit le verre du milieu. Avec les règles du Palmier en option.", start:()=>CercleFeu.setup() },
 { id:"roiPouces", cat:"boire", name:"Le Roi des pouces", color:"#ffc53d", min:3, max:20, desc:"Le roi pose son pouce sur la table, tout le monde l'imite. La dernière personne boit. Le téléphone sonne aussi au hasard !", start:()=>RoiPouces.setup() }
);
const MODERATION = `<p class="note">L'abus d'alcool est dangereux pour la santé. Buvez avec modération, gardez de l'eau à côté et ne prenez pas le volant. Ces jeux marchent aussi très bien sans alcool.</p>`;
const VNAME = {A:"As",V:"Valet",D:"Dame",R:"Roi"};
/* Mode gages : à la place des gorgées, un petit gage physique ou rigolo, plus ou moins long selon le nombre de gorgées. */
const Gage = {
  get on(){ return store.get("gage-mode",false); },
  L:[n=>`${n*3} squats`, n=>`${n*3} sauts sur place`, n=>`${n*2} pompes (sur les genoux, ça compte)`, n=>`la chaise contre le mur pendant ${n*10} secondes`,
     n=>`parler avec un accent pendant ${n} minute${n>1?"s":""}`, n=>`${n} compliment${n>1?"s":""} sincère${n>1?"s":""} à la personne de ton choix`, n=>`imiter un animal pendant ${n*10} secondes`,
     n=>`tenir sur un pied pendant ${n*15} secondes`, n=>`chanter ${n>1?n+" refrains":"un refrain"} au choix du groupe`, n=>`${n*5} montées de genoux`],
  one(n){ n=Math.max(1,Math.min(10,n||1)); return this.L[rnd(this.L.length)](n); },
  /* « Léa boit 3 gorgées » ou « Léa relève un gage : 9 squats » */
  act(who, n){ n=n||1; return this.on?`${who} relève un gage : <b>${this.one(n)}</b>`:`${who} boit <b>${n} gorgée${n>1?"s":""}</b>`; },
  word(n){ return this.on?`${n} gage${n>1?"s":""}`:`${n} gorgée${n>1?"s":""}`; },
  panel(re){ setTimeout(()=>app.querySelectorAll("[data-gm]").forEach(b=>b.onclick=()=>{ store.set("gage-mode",b.dataset.gm==="1"); re(); }));
    return `<section class="panel"><p class="label">Gorgées ou gages ?</p><div class="chips"><button class="chip ${this.on?"":"on"}" data-gm="0">🍺 Gorgées</button><button class="chip ${this.on?"on":""}" data-gm="1">💪 Gages, sans alcool</button></div>
      ${this.on?`<p class="mute small" style="margin:10px 0 0">Chaque gorgée est remplacée par un petit gage : squats, accent, chanson… Plus il y a de gorgées, plus le gage est long.</p>`:""}</section>`; }
};
const newDeck = n => { let d=[]; for(let k=0;k<n;k++) d=d.concat(SUITS.flatMap(s=>VALUES.map(v=>({v,s:s[0],color:s[1]})))); return shuffle(d); };
const Pyramide = {
  setup(){ render(`${hdr("Pyramide")}<section class="panel"><p style="margin:0">Chaque joueur regarde <b>4 cartes en secret</b> et doit les mémoriser. Ensuite on retourne les 15 cartes de la pyramide, de la base au sommet. Si tu as la même valeur, tu <b>distribues</b> des gorgées : 1 au premier étage, jusqu'à 5 au sommet. Tu peux bluffer ! Si quelqu'un crie « Menteur ! », on vérifie : la personne qui a menti boit le double, sinon c'est celle qui a accusé.</p></section>
      ${Gage.panel(()=>this.setup())}${MODERATION}<button class="btn" id="go">Distribuer les cartes</button>`);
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
      ${last?`<div class="rule pop" style="margin:0 auto"><h3>${VNAME[last.v]||last.v} ${last.s} · étage ${lvl}</h3><p>Ceux qui ont un ${VNAME[last.v]||last.v} distribuent <b>${Gage.word(lvl)}</b> par carte${Gage.on?` (exemple de gage : ${Gage.one(lvl)})`:""}. Menteur ? Vérifiez !</p></div>`:`<p class="note">Touchez « Retourner » pour la première carte.</p>`}
      ${last?`<details class="panel"><summary>Vérifier un joueur accusé</summary><div class="chips" style="margin-top:10px">${S.players.map(p=>`<button class="chip" data-c="${esc(p)}">${esc(p)}</button>`).join("")}</div><p id="chk" style="margin:10px 0 0;font-weight:700"></p></details>`:""}
      ${done?`<div class="row"><button class="btn alt" id="hands">Voir toutes les cartes</button><button class="btn" id="again">Rejouer</button></div>`:`<button class="btn sun" id="flip">Retourner la carte ${this.flipped+1} / 15</button>`}`);
    onBack(home);
    app.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{ const p=b.dataset.c, k=this.hands[p].filter(c=>c.v===last.v).length; $("#chk").textContent = k?`${p} a bien ${k} ${VNAME[last.v]||last.v} : la personne qui a accusé ${Gage.on?"relève un gage double":"boit le double"} !`:`${p} n'a pas de ${VNAME[last.v]||last.v} : c'était du bluff, ${Gage.on?"gage double":"double gorgées"} pour ${p} !`; });
    if(done){ $("#again").onclick=()=>this.deal(); $("#hands").onclick=()=>{ render(`${hdr("Les mains")}<ul class="list">${S.players.map(p=>`<li><span>${esc(p)}</span><span>${this.hands[p].map(c=>(VNAME[c.v]||c.v)+c.s).join(" ")}</span></li>`).join("")}</ul><div class="row"><button class="btn alt" id="menu">Menu</button><button class="btn" id="again">Rejouer</button></div>`); onBack(home); $("#menu").onclick=home; $("#again").onclick=()=>this.deal(); }; }
    else $("#flip").onclick=()=>{ this.flipped++; SFX.flip(); this.board(); };
  }
};
const VingtEtUn = {
  rules: store.get("21-rules",{}),
  /* Idées de règles quand personne n'a d'inspiration */
  IDEAS:["on tape dans les mains","on dit « banane »","on se lève et on se rassoit","on change de sens","on fait « miaou »","on dit le nombre en anglais","on touche son nez","on dit le prénom de la personne à sa gauche","on fait un clin d'œil","on ne dit rien, on lève le doigt",
    "on chante le nombre","on dit le nombre avec une voix grave","on claque des doigts","on dit « jamais de la vie »","on pointe le plafond","on dit le nombre à l'envers (ex. : 12 → 21)","on imite un canard","on dit un pays","on fait un salut militaire","on tape sur la table",
    "on dit « hop hop hop »","on fait une grimace","on dit le nombre en chuchotant","on saute deux nombres","on dit « et toc ! »","on fait un check à son voisin ou sa voisine","on dit « Noël »","on dit le nombre en italien","on lève les deux bras","on dit le nombre suivant à la place"],
  setup(){ const R=this.rules, keys=Object.keys(R).map(Number).sort((a,b)=>a-b);
    render(`${hdr("Le 21")}<section class="panel"><p style="margin:0">On compte de 1 à 21, chacun son tour dans le cercle. À ton tour, tu peux dire <b>1, 2 ou 3 nombres</b> d'affilée. La personne qui dit <b>21</b> ${Gage.on?"relève un gage":"boit une gorgée"} et invente une règle : un nombre est remplacé par une action ou un mot (exemple : « 7 = on tape dans les mains »). La personne qui se trompe ou hésite ${Gage.on?"relève un gage":"boit une gorgée"}, et on recommence à 1.</p></section>
      <section class="panel"><p class="label">Règles en cours (${keys.length})</p>
        ${keys.length?`<ul class="rules">${keys.map(k=>`<li><b>${k}</b><span>${esc(R[k])} <button class="link" data-x="${k}">retirer</button></span></li>`).join("")}</ul>`:`<p class="mute" style="margin:0">Aucune règle pour l'instant. Comptez !</p>`}</section>
      <section class="panel"><p class="label">Quelqu'un a dit 21 ! Nouvelle règle</p>
        <form id="f" class="grid2"><select id="num" aria-label="Nombre">${Array.from({length:20},(_,i)=>i+1).filter(k=>!R[k]).map(k=>`<option>${k}</option>`).join("")}</select><input type="text" id="txt" maxlength="60" placeholder="Ex. : on dit « banane »" aria-label="Nouvelle règle"><button type="button" class="btn alt" id="idea">🎲 Une idée au hasard</button><button class="btn sun">Ajouter la règle</button></form></section>
      ${Gage.panel(()=>this.setup())}${MODERATION}
      <div class="row"><button class="btn alt" id="menu">Menu</button><button class="btn alt" id="reset">Effacer les règles</button></div>`);
    onBack(home); $("#menu").onclick=home;
    const save=()=>{ store.set("21-rules",R); this.setup(); };
    $("#f").onsubmit=e=>{ e.preventDefault(); const t=$("#txt").value.trim(); if(!t) return; R[$("#num").value]=t; beep(880,.1); save(); };
    app.querySelectorAll("[data-x]").forEach(b=>b.onclick=()=>{ delete R[b.dataset.x]; save(); });
    $("#idea").onclick=()=>{ const used=new Set(Object.values(R)), L=this.IDEAS.filter(x=>!used.has(x)&&x!==$("#txt").value); $("#txt").value=(L.length?L:this.IDEAS)[rnd((L.length?L:this.IDEAS).length)]; beep(660,.06); };
    $("#reset").onclick=()=>{ for(const k in R) delete R[k]; save(); };
  }
};

/* ---------- Purple : rouge, noir ou une de chaque (purple) ---------- */
const Purple = {
  setup(){ render(`${hdr("Purple")}<section class="panel"><p style="margin:0">À ton tour, devine la prochaine carte :</p>
      <ul class="rules"><li><b>Rouge</b><span>la prochaine carte est rouge (♥ ♦)</span></li><li><b>Noir</b><span>la prochaine carte est noire (♠ ♣)</span></li><li><b>Purple</b><span>les deux prochaines cartes sont une rouge et une noire, dans n'importe quel ordre</span></li></ul>
      <p style="margin:10px 0 0">Chaque bonne réponse ajoute les cartes à la pile. Si tu te trompes, tu bois <b>une gorgée par carte de la pile</b> (en mode gages : un gage d'autant plus long que la pile est grosse) et la pile repart à zéro. Après <b>3 bonnes réponses d'affilée</b>, tu peux passer le téléphone.</p></section>
      ${Gage.panel(()=>this.setup())}${MODERATION}<button class="btn" id="go">Battre le paquet</button>`);
    onBack(home); $("#go").onclick=()=>{ this.deck=newDeck(1); this.pile=0; this.streak=0; this.k=0; this.turn(); }; },
  player(){ return S.players.length?S.players[this.k%S.players.length]:""; },
  pick(){ if(!this.deck.length) this.deck=newDeck(1); return this.deck.pop(); },
  turn(msg){ const p=this.player(), can=this.streak>=3;
    render(`${hdr(p?esc(p):"Purple")}
      <div class="table pop">${p?`<p class="mute" style="margin:0">Au tour de</p><div class="big who">${esc(p)}</div>`:""}
        <div class="pcard back"><div class="mid">?</div></div>
        <p style="margin:0;font-weight:700">Pile : ${this.pile} carte${this.pile>1?"s":""} · Série : ${this.streak}</p>${msg||""}</div>
      <div class="picks3"><button class="btn" id="r" style="background:linear-gradient(135deg,#ff5c5c,#d8143a)">Rouge</button><button class="btn alt" id="n" style="background:#141325">Noir</button><button class="btn" id="pu" style="background:linear-gradient(135deg,#b57bff,#6a2bd9)">Purple</button></div>
      ${S.players.length>1?`<button class="btn alt" id="pass" ${can?"":"disabled"}>${can?"Passer le téléphone à la personne suivante":`Encore ${3-this.streak} bonne${3-this.streak>1?"s":""} réponse${3-this.streak>1?"s":""} pour passer`}</button>`:""}`);
    onBack(()=>this.setup());
    $("#r").onclick=()=>this.guess("rouge"); $("#n").onclick=()=>this.guess("noir"); $("#pu").onclick=()=>this.guess("purple");
    const ps=$("#pass"); if(ps) ps.onclick=()=>{ this.k++; this.streak=0; this.turn(); };
  },
  guess(g){ const cards = g==="purple"?[this.pick(),this.pick()]:[this.pick()];
    const ok = g==="purple" ? cards[0].color!==cards[1].color : cards[0].color===g;
    this.pile+=cards.length; const p=this.player();
    let msg;
    if(ok){ this.streak++; SFX.good(); msg=`<div class="rule pop"><h3>Bien joué !</h3><p>${this.streak>=3&&S.players.length>1?"Tu peux passer le téléphone, ou continuer pour faire grossir la pile.":"Continue !"}</p></div>`; }
    else { SFX.bad(); const n=this.pile; this.pile=0; this.streak=0; msg=`<div class="rule pop"><h3>Raté !</h3><p>${Gage.act(p?esc(p):"Tu",n)}. La pile repart à zéro.</p></div>`; }
    render(`${hdr(p?esc(p):"Purple")}<div class="table"><div class="hand">${cards.map(c=>Palmier.face(c,cards.length>1?"mini flip":"flip")).join("")}</div>${msg}</div>
      <button class="btn" id="nx">${ok?"Carte suivante":(S.players.length>1?"Joueur suivant":"Rejouer")}</button>`);
    onBack(()=>this.setup());
    $("#nx").onclick=()=>{ if(!ok&&S.players.length>1) this.k++; this.turn(); };
  }
};

/* ---------- Cercle de feu : une règle par carte, le 4e roi boit le verre du milieu ---------- */
const CercleFeu = {
  cfg: store.get("cf-cfg",{ soft:false }),
  RULES:{ A:["Cascade","Tout le monde commence à boire en même temps que toi. Personne ne peut s'arrêter avant que la personne à sa droite ne s'arrête."],
    "2":["Pour toi","Choisis quelqu'un : cette personne boit 2 gorgées."], "3":["Pour moi","Tu bois 3 gorgées."],
    "4":["Les filles","Toutes les filles boivent une gorgée."],
    "5":["Roi des pouces","Tu deviens le Roi des pouces jusqu'au prochain 5. Quand tu poses discrètement ton pouce sur le bord de la table, tout le monde doit t'imiter. La dernière personne boit."],
    "6":["Les garçons","Tous les garçons boivent une gorgée."], "7":["Au ciel","Tout le monde lève la main vers le ciel. La dernière personne boit."],
    "8":["Binôme","Choisis un binôme : jusqu'au prochain 8, chaque fois que tu bois, ton binôme boit aussi."],
    "9":["Rimes","Dis un mot. Chacun son tour trouve une rime. La première personne qui sèche ou répète boit."],
    "10":["Catégorie","Choisis une catégorie (fromages, chanteurs…). Chacun donne un exemple. La première personne qui sèche boit."],
    V:["Nouvelle règle","Invente une règle valable jusqu'à la fin de la partie (interdit de dire « boire », on parle avec un accent…)."],
    D:["Maître des questions","Jusqu'à la prochaine Dame, tous ceux qui répondent à une de tes questions boivent une gorgée."],
    R:["Verre du milieu","Verse un peu de ton verre dans le verre du milieu."] },
  setup(){ const c=this.cfg;
    render(`${hdr("Cercle de feu")}<section class="panel"><p style="margin:0">Posez un verre vide au milieu de la table. Chacun son tour pioche une carte et applique sa règle. La personne qui tire le <b>quatrième Roi</b> boit le verre du milieu.</p></section>
      <section class="panel"><p class="label">Le quatrième Roi</p><div class="chips"><button class="chip ${!c.soft?"on":""}" data-s="0">Boit le verre du milieu</button><button class="chip ${c.soft?"on":""}" data-s="1">Version douce : 3 gorgées</button></div></section>
      <section class="panel"><p class="label">Règles des cartes</p><div class="chips"><button class="chip ${c.set!=="palmier"?"on":""}" data-set="cf">🔥 Cercle de feu</button><button class="chip ${c.set==="palmier"?"on":""}" data-set="palmier">🌴 Le Palmier</button></div>
        <ul class="rules" style="margin-top:10px">${VALUES.map(v=>`<li><b>${VNAME[v]||v}</b><span>${this.rulesText(v)}</span></li>`).join("")}</ul></section>
      ${MODERATION}<button class="btn" id="go">Battre le paquet</button>`);
    onBack(home);
    app.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>{ c.soft=b.dataset.s==="1"; store.set("cf-cfg",c); this.setup(); });
    app.querySelectorAll("[data-set]").forEach(b=>b.onclick=()=>{ c.set=b.dataset.set; store.set("cf-cfg",c); this.setup(); });
    $("#go").onclick=()=>{ this.deck=newDeck(1); this.n=0; this.kings=0; this.roles={}; this.order=shuffle(S.players); this.waiting(); };
  },
  player(){ return this.order.length?this.order[this.n%this.order.length]:""; },
  /* Règles du Palmier (ancien jeu à part, maintenant une variante du Cercle de feu) : le Roi garde le verre du milieu */
  ruleOf(card){ if(this.cfg.set!=="palmier"||card.v==="R") return this.RULES[card.v]; const r=Palmier.rule(card.v,card.color); return [r[0],r[1]]; },
  rulesText(v){ if(this.cfg.set!=="palmier"||v==="R") return `${this.RULES[v][0]} : ${this.RULES[v][1]}`;
    return v==="A"||v==="2"||v==="3"?`Rouge : ${Palmier.rule(v,"rouge")[1]}<br>Noir : ${Palmier.rule(v,"noir")[1]}`:`${Palmier.rule(v,"noir")[0]} : ${Palmier.rule(v,"noir")[1]}`; },
  badges(){ const R=this.roles, b=[R.pouce&&`👍 Roi des pouces : ${esc(R.pouce)}`, R.dame&&`❓ Maître des questions : ${esc(R.dame)}`, `👑 Rois : ${this.kings}/4`].filter(Boolean);
    return `<div class="chips" style="justify-content:center">${b.map(x=>`<span class="chip" style="display:inline-flex;align-items:center;cursor:default">${x}</span>`).join("")}</div>`; },
  waiting(){ const p=this.player();
    render(`${hdr("Cercle de feu")}${this.badges()}
      <div class="table pop">${p?`<p class="mute" style="margin:0">Au tour de</p><div class="big who">${esc(p)}</div>`:""}<div class="pcard back"><div class="mid">🔥</div></div>
      <p class="note" style="margin:0">${52-this.n} cartes restantes</p></div>
      <button class="btn sun" id="draw">Piocher une carte</button>`);
    onBack(()=>this.setup()); $("#draw").onclick=()=>this.draw(); },
  draw(){ const card=this.deck[this.n], p=this.player(); this.n++; let [t,d]=this.ruleOf(card);
    if(this.cfg.set!=="palmier"){ if(card.v==="5") this.roles.pouce=p; if(card.v==="D") this.roles.dame=p; }
    if(card.v==="R"){ this.kings++; if(this.kings>=4){ t="Quatrième Roi !"; d=this.cfg.soft?`${p?esc(p):"Tu"} boit 3 gorgées. La partie est finie !`:`${p?esc(p):"Tu"} boit le verre du milieu. La partie est finie !`; SFX.end(); } else { d+=` Encore ${4-this.kings} Roi${4-this.kings>1?"s":""} avant le verre du milieu.`; SFX.flip(); } }
    else SFX.flip();
    const over=this.kings>=4||this.n>=52;
    render(`${hdr(p?esc(p):"Cercle de feu")}${this.badges()}
      <div class="table">${Palmier.face(card,"flip")}<div class="rule pop"><h3>${t}</h3><p>${d}</p></div></div>
      <div class="row"><button class="btn alt" id="menu">Menu</button><button class="btn" id="nx">${over?"Nouvelle partie":"Joueur suivant"}</button></div>`);
    onBack(()=>this.setup()); $("#menu").onclick=home; $("#nx").onclick=()=>over?this.setup():this.waiting();
  }
};

/* ---------- Le Roi des pouces : un roi, et des alertes surprises du téléphone ---------- */
const RoiPouces = {
  cfg: store.get("rp-cfg",{ alerts:true, min:1, max:4 }),
  setup(){ const c=this.cfg;
    render(`${hdr("Le Roi des pouces")}<section class="panel"><p style="margin:0">Le téléphone désigne un <b>Roi des pouces</b>. Quand bon lui semble, le roi pose discrètement son pouce sur le bord de la table. Dès qu'on le remarque, on fait pareil. <b>La dernière personne à poser son pouce boit</b> une gorgée… et devient le nouveau roi.</p>
      <p style="margin:10px 0 0">Avec les <b>alertes surprises</b>, le téléphone sonne et vibre à un moment au hasard : tout le monde pose son pouce, la dernière personne boit.</p></section>
      <section class="panel"><p class="label">Alertes surprises</p><div class="chips"><button class="chip ${c.alerts?"on":""}" data-a="1">Oui, entre ${c.min} et ${c.max} min</button><button class="chip ${!c.alerts?"on":""}" data-a="0">Non, juste le roi</button></div>
        ${c.alerts?`<div class="chips" style="margin-top:10px">${[[1,4],[3,8],[5,15]].map(([a,b])=>`<button class="chip ${c.min===a?"on":""}" data-r="${a}-${b}">${a} à ${b} min</button>`).join("")}</div>`:""}</section>
      ${Gage.panel(()=>this.setup())}${MODERATION}<button class="btn" id="go">Désigner le roi</button>`);
    onBack(home);
    app.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>{ c.alerts=b.dataset.a==="1"; store.set("rp-cfg",c); this.setup(); });
    app.querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>{ const [a,z]=b.dataset.r.split("-").map(Number); c.min=a; c.max=z; store.set("rp-cfg",c); this.setup(); });
    $("#go").onclick=()=>{ this.tally={}; this.king=S.players[rnd(S.players.length)]; SFX.reveal(); this.wait(); };
  },
  wait(){ const c=this.cfg;
    render(`${hdr("Le Roi des pouces")}
      <div class="secret shown pop"><p style="margin:0;font-weight:800">Roi des pouces</p><div class="big who">👍 ${esc(this.king)}</div><p style="margin:0;font-weight:700">${c.alerts?"Gardez un œil sur le roi… et une oreille sur le téléphone !":"Gardez un œil sur ses pouces !"}</p></div>
      <button class="btn sun" id="last">Quelqu'un a été la dernière personne</button>
      ${this.board()}
      <div class="row"><button class="btn alt" id="menu">Menu</button><button class="btn alt" id="re">Tirer un autre roi</button></div>`);
    onBack(()=>this.setup()); $("#menu").onclick=home;
    $("#last").onclick=()=>this.who(false); $("#re").onclick=()=>{ const o=S.players.filter(p=>p!==this.king); this.king=o[rnd(o.length)]||this.king; SFX.reveal(); this.wait(); };
    if(c.alerts){ const at=Date.now()+(c.min+Math.random()*(c.max-c.min))*60000;
      const id=setInterval(()=>{ if(!document.body.contains($("#last"))) return clearInterval(id); if(Date.now()>=at){ clearInterval(id); this.alert(); } },500); TIMERS.push(id); }
    try{ navigator.wakeLock&&navigator.wakeLock.request("screen").catch(()=>{}); }catch(e){}
  },
  alert(){ SFX.end(); buzz([500,150,500,150,800]);
    render(`${hdr("Alerte !")}<div class="secret imp pop"><div class="big">👍 POUCES !</div><p style="margin:0;font-weight:700">Tout le monde pose son pouce sur la table, vite ! La dernière personne ${Gage.on?"relève un gage":"boit"}.</p></div>
      <button class="btn sun" id="last">Désigner la dernière personne</button>`);
    onBack(()=>this.wait()); $("#last").onclick=()=>this.who(true); },
  who(fromAlert){
    render(`${hdr("Qui était la dernière personne ?")}<section class="panel"><p style="margin:0">Cette personne ${Gage.on?"relève un gage : <b>"+Gage.one(1)+"</b>":"boit une gorgée"}${fromAlert?"":" et devient le nouveau Roi des pouces"}.</p></section>
      <div class="picks">${S.players.map(p=>`<button class="btn alt" data-o="${esc(p)}">${esc(p)}</button>`).join("")}</div>`);
    onBack(()=>this.wait());
    app.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>{ const p=b.dataset.o; this.tally[p]=(this.tally[p]||0)+1; if(!fromAlert) this.king=p; SFX.bad(); this.wait(); });
  },
  board(){ const e=Object.entries(this.tally||{}).sort((a,b)=>b[1]-a[1]); return e.length?`<section class="panel"><p class="label">${Gage.on?"Gages relevés":"Gorgées bues"}</p><ul class="list">${e.map(([n,v])=>`<li><span>${esc(n)}</span><span>${v}</span></li>`).join("")}</ul></section>`:""; }
};
