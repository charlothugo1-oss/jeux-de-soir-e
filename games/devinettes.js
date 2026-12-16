/* Jeux de devinettes : Mot interdit, Mimes, Qui suis-je, Dessine et devine, Le pendu, Le petit bac, La bombe, Devine-Neuf */
const MOT_INTERDIT = [
["Plage","sable","mer","soleil","serviette"],["Pizza","Italie","fromage","four","tomate"],["Noël","sapin","cadeau","Père Noël","décembre"],["Football","ballon","but","équipe","stade"],["Avion","voler","aéroport","pilote","ciel"],["Chat","miauler","animal","souris","poils"],["Téléphone","appeler","portable","écran","message"],["Cinéma","film","écran","pop-corn","salle"],["Mariage","robe","bague","époux","église"],["Hôpital","médecin","malade","infirmier","urgences"],["École","professeur","élève","classe","cours"],["Café","boire","tasse","noir","matin"],["Pluie","eau","parapluie","nuage","mouillé"],["Vampire","sang","dents","nuit","Dracula"],["Pirate","bateau","trésor","perroquet","jambe de bois"],["Anniversaire","gâteau","bougie","âge","cadeau"],["Dentiste","dents","carie","bouche","fraise"],["Guitare","cordes","musique","jouer","instrument"],["Banane","jaune","fruit","singe","éplucher"],["Piscine","nager","eau","maillot","plonger"],["Neige","blanc","froid","hiver","ski"],["Tour Eiffel","Paris","fer","monument","haut"],["Chocolat","cacao","marron","sucré","Pâques"],["Police","voleur","sirène","agent","arrêter"],["Pompier","feu","camion","rouge","sauver"],["Halloween","citrouille","bonbon","déguisement","peur"],["Lune","nuit","ciel","étoile","astronaute"],["Frites","pomme de terre","huile","McDo","ketchup"],["Voiture","rouler","volant","conduire","route"],["Instagram","photo","réseau","like","story"],["Karaoké","chanter","micro","paroles","chanson"],["Pyjama","dormir","lit","nuit","vêtement"],["Bébé","pleurer","couche","biberon","enfant"],["Dinosaure","préhistoire","T-Rex","disparu","Jurassic"],["Fantôme","drap","blanc","hanté","peur"],["Valise","voyage","bagage","vêtements","aéroport"],["Miroir","reflet","glace","se regarder","verre"],["Sushi","japonais","poisson","riz","baguettes"],["Clown","cirque","nez rouge","rire","maquillage"],["Abeille","miel","piquer","insecte","ruche"],["Réveil","matin","sonner","heure","dormir"],["Ascenseur","étage","monter","descendre","bouton"],["Barbe","poils","menton","homme","raser"],["Volcan","lave","éruption","montagne","feu"],["Magicien","tour","chapeau","lapin","baguette"],["Sorcière","balai","chapeau","potion","Halloween"],["Licorne","corne","cheval","magique","arc-en-ciel"],["Selfie","photo","téléphone","soi-même","sourire"],["Raclette","fromage","fondre","hiver","pommes de terre"],["Tatouage","encre","peau","aiguille","dessin"],["Fusée","espace","décoller","astronaute","lune"],["Kebab","viande","sauce","pain","nuit"],["Netflix","série","film","regarder","abonnement"],["Requin","mer","dents","poisson","attaque"],["Bowling","boule","quilles","strike","piste"]
];
const MIMES = ["Se brosser les dents","Faire du ski","Promener un chien","Conduire une moto","Pêcher un poisson","Faire un selfie","Jouer de la guitare","Changer une couche","Faire la vaisselle","Cuisiner des crêpes","Nager le crawl","Escalader une montagne","Danser le tango","Monter à cheval","Jouer au tennis","Se maquiller","Tondre la pelouse","Surfer","Jouer aux échecs","Faire du yoga","Être un pingouin","Être un singe","Être une poule","Être un serpent","Être un kangourou","Être un éléphant","Être un robot","Être un zombie","Être un vampire","Être une statue","Gonfler un ballon","Ouvrir un cadeau","Faire ses courses","Repasser une chemise","Mettre un collant","Peindre un mur","Prendre une douche","Planter un arbre","Couper du bois","Faire du vélo","Jouer au bowling","Faire un discours","Rater son bus","Marcher sur un Lego","Manger un spaghetti","Être coincé dans un ascenseur","Être un DJ","Être un mime","Être un serveur maladroit","Faire du karaoké","Prendre l'avion","Faire du patin à glace","Passer l'aspirateur","Traire une vache","Être un pirate","Être un super-héros ou une super-héroïne","Être un astronaute","Faire de la boxe","Lancer une fléchette","Être un chef d'orchestre","Faire un château de sable","Mâcher un chewing-gum collant","Être un photographe","Jouer à cache-cache","Faire un câlin à un ours","Être un bébé","Être une danseuse étoile","Être un chat qui se lave","Prendre un bain de soleil","Être une grand-mère qui tricote","Ouvrir un bocal impossible","Jongler","Être un pompier","Faire du parachute","Attraper une mouche","Être un mannequin sur un podium","Jouer au golf","Faire un gâteau","Être un gorille","Se perdre dans le noir"];
const QUI_SUIS_JE = ["Harry Potter","Batman","Spider-Man","Superman","Mario","Pikachu","Shrek","Dark Vador","Mickey Mouse","Bob l'éponge","Homer Simpson","Le Père Noël","Blanche-Neige","Cendrillon","Simba","Elsa","Astérix","Obélix","Tintin","Sherlock Holmes","James Bond","Indiana Jones","Wonder Woman","Hulk","Iron Man","Captain America","Thor","Le Joker","Dracula","Frankenstein","Pinocchio","Peter Pan","Le Petit Prince","Napoléon","Cléopâtre","Jules César","Albert Einstein","Léonard de Vinci","Mozart","Michael Jackson","Elvis Presley","Marilyn Monroe","Charlie Chaplin","Zinédine Zidane","Kylian Mbappé","Lionel Messi","Cristiano Ronaldo","Usain Bolt","Serena Williams","Barack Obama","Jeanne d'Arc","Louis XIV","Marie-Antoinette","Victor Hugo","Molière","Picasso","Gandhi","Nelson Mandela","Martin Luther King","Neil Armstrong","Christophe Colomb","Le Roi Arthur","Robin des Bois","Merlin l'enchanteur","Aladdin","Le Génie","Raiponce","La Belle au bois dormant","Le Grand Méchant Loup","Le Chat Botté","Dora l'exploratrice","Garfield","Scooby-Doo","Winnie l'ourson","Sonic","Lara Croft","Pac-Man","Yoda","Gandalf","Le Grinch","Mowgli","Tarzan","Popeye","Lucky Luke","Gaston Lagaffe","Les Schtroumpfs","Bart Simpson","Rick Sanchez","Wednesday Addams","Mr Bean","Jack Sparrow","Rocky Balboa","Forrest Gump","Rémy de Ratatouille","Woody","Buzz l'Éclair","Nemo","Dumbo","Bambi"];
const DESSINS = ["Maison","Soleil","Arbre","Chat","Voiture","Bateau","Avion","Pizza","Fleur","Montagne","Poisson","Escargot","Guitare","Lunettes","Parapluie","Fantôme","Robot","Fusée","Château","Licorne","Dragon","Pingouin","Banane","Glace","Gâteau d'anniversaire","Téléphone","Ordinateur","Clé","Ballon","Vélo","Train","Arc-en-ciel","Nuage","Éclair","Volcan","Île déserte","Tour Eiffel","Pyramide","Sirène","Pirate","Couronne","Épée","Cœur brisé","Bonhomme de neige","Sapin de Noël","Citrouille","Araignée","Papillon","Serpent","Girafe","Éléphant","Requin","Hamburger","Frites","Œuf au plat","Ananas","Champignon","Cactus","Lampe","Chaise","Lit","Toilettes","Brosse à dents","Ciseaux","Horloge","Bougie","Cadeau","Ancre","Phare","Pont","Tente","Feu de camp","Montgolfière","Hélicoptère","Sous-marin","Extraterrestre","Momie","Squelette","Chaussure","Chapeau"];
const BOMBE = ["Pays","Marques de voiture","Fruits","Légumes","Animaux de la ferme","Animaux sauvages","Prénoms de fille","Prénoms de garçon","Métiers","Sports","Couleurs","Instruments de musique","Films","Chanteurs","Super-héros","Villes de France","Capitales","Desserts","Boissons","Marques de vêtements","Objets de la cuisine","Choses qu'on trouve dans une salle de bain","Mots qui finissent par -tion","Personnages de dessin animé","Jeux vidéo","Fromages","Parties du corps","Vêtements","Moyens de transport","Choses rouges","Choses rondes","Applications de téléphone","Insectes","Poissons","Fleurs","Pokémon","Footballeurs","Séries","Mots en anglais","Choses qu'on emporte à la plage"];
const BAC_CATS = ["Prénom","Pays","Ville","Animal","Fruit ou légume","Métier","Objet","Marque","Célébrité","Sport","Film ou série","Couleur","Vêtement","Plat","Instrument","Partie du corps","Personnage de fiction","Chose qui pique","Excuse pour être en retard","Insulte gentille"];
const PENDU_WORDS = [...new Set(PAIRS.flat().filter(w=>/^[A-Za-zÀ-ÿ]{5,12}$/.test(w)).map(w=>w.normalize("NFD").replace(/[̀-ͯ]/g,"").toUpperCase()))];

GAMES.push(
 { id:"motInterdit", cat:"devinettes", name:"Le mot interdit", color:"#d8434b", min:2, max:20, desc:"Fais deviner un mot sans dire les quatre mots interdits. Une minute par joueur.", start:()=>MotInterdit.intro() },
 { id:"mimes", cat:"devinettes", name:"Mimes", color:"#1f8a5c", min:2, max:20, desc:"Mime ce que le téléphone t'indique, sans un mot. Une minute pour en faire deviner un maximum.", start:()=>Mimes.intro() },
 { id:"quiSuisJe", cat:"devinettes", name:"Qui suis-je ?", color:"#2c7fb8", min:2, max:20, desc:"Le téléphone sur le front, les autres t'aident à deviner le personnage.", start:()=>QuiSuisJe.intro() },
 { id:"dessine", cat:"devinettes", name:"Dessine et devine", color:"#b8892c", min:2, max:20, desc:"Dessine le mot secret sur l'écran, les autres doivent le trouver avant la fin du chrono.", start:()=>Dessine.intro() },
 { id:"bombe", cat:"devinettes", name:"La bombe", color:"#d8434b", min:2, max:20, desc:"Dis un mot de la catégorie et passe vite le téléphone. La personne qui l'a quand ça explose a perdu.", start:()=>Bombe.intro() },
 { id:"petitBac", cat:"devinettes", name:"Le petit bac", color:"#1f8a5c", min:0, max:20, desc:"Une lettre, des catégories, un chrono. Sur papier, ou en ligne chacun sur son téléphone.", start:()=>PetitBac.setup() },
 { id:"pendu", cat:"devinettes", name:"Le pendu", color:"#2c7fb8", min:1, max:20, desc:"Trouvez le mot lettre par lettre avant que le pendu soit complet.", start:()=>Pendu.setup() }
);

/* ---- Moteur commun aux jeux « fais deviner en une minute » ---- */
const Guess = (o) => ({
  ...o,
  /* Catégories (Mimes, Qui suis-je) : on choisit les listes à mélanger */
  catsOn(){ const all=Object.keys(this.cats||{}).filter(catOK); let c=store.get("cats-"+o.key,null); c=(c||all.filter(k=>!["Noël","Nouvel An","Fêtes","Hard"].includes(k))).filter(k=>all.includes(k)); return c.length?c:all; },
  intro(){ this.scores={}; this.i=rnd(Math.max(1,S.players.length));
    const C=this.cats, on=C?this.catsOn():null;
    this.deck=C?deckOf(o.key+":"+on.join(","),on.flatMap(k=>C[k])):deckOf(o.key,o.items);
    render(`${hdr(o.title)}<section class="panel"><p style="margin:0">${o.rules}</p></section>
      ${C?`<section class="panel"><p class="label">Catégories</p><div class="chips">${Object.keys(C).filter(catOK).map(k=>`<button class="chip ${on.includes(k)?"on":""}" data-k="${esc(k)}">${esc(k)} (${C[k].length})</button>`).join("")}</div></section>`:""}
      <section class="panel"><p class="label">Durée d'un tour</p><div class="chips">${[30,60,90].map(s=>`<button class="chip ${this.sec()===s?"on":""}" data-s="${s}">${s} s</button>`).join("")}</div></section>
      <button class="btn" id="go">Commencer</button>`);
    onBack(home); app.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>{ store.set("sec-"+o.key,+b.dataset.s); this.intro(); });
    app.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{ const k=b.dataset.k, cur=this.catsOn(), nx=cur.includes(k)?cur.filter(x=>x!==k):[...cur,k]; if(nx.length) store.set("cats-"+o.key,nx); this.intro(); });
    $("#go").onclick=()=>this.ready();
  },
  sec(){ return store.get("sec-"+o.key,60); },
  ready(){ const p=turnOf(this.i);
    render(`${hdr(o.title)}<div class="secret pop"><p class="mute" style="margin:0">${o.who||"C'est au tour de"}</p><div class="big who">${esc(p)}</div><p class="mute" style="margin:0">${o.readyHint}</p></div>
      <button class="btn sun" id="go">Je suis prêt·e, chrono !</button>`);
    onBack(home); $("#go").onclick=()=>this.play();
  },
  play(){ this.found=[]; this.passed=[]; this.cur=this.deck.draw();
    render(`${hdr(esc(turnOf(this.i)))}<div class="clock"><div class="timer" id="t"></div></div>
      <div id="card" class="secret shown">${o.show(this.cur)}</div>
      <div class="row"><button class="btn alt" id="pass">Passer</button><button class="btn" id="ok">Trouvé !</button></div>`);
    onBack(()=>this.ready());
    const nextCard=()=>{ this.cur=this.deck.draw(); const c=$("#card"); c.innerHTML=o.show(this.cur); c.classList.remove("pop"); void c.offsetWidth; c.classList.add("pop"); };
    $("#ok").onclick=()=>{ this.found.push(this.cur); SFX.good(); nextCard(); };
    $("#pass").onclick=()=>{ this.passed.push(this.cur); beep(300,.1,"square",.06); nextCard(); };
    countdown($("#t"),this.sec(),()=>{ SFX.end(); this.end(); },s=>{ if(s<=5&&s>0&&s!==this._last){ this._last=s; SFX.tick(); } });
  },
  end(){ const p=turnOf(this.i); this.scores[p]=(this.scores[p]||0)+this.found.length;
    const name=x=>esc(Array.isArray(x)?x[0]:x);
    render(`${hdr("Temps écoulé")}
      <div class="secret shown pop"><p style="margin:0;font-weight:700">${esc(p)} a fait deviner</p><div class="big">${this.found.length}</div><p style="margin:0">${this.found.length>1?"mots":"mot"}</p></div>
      ${this.found.length||this.passed.length?`<section class="panel small">${this.found.length?`<p style="margin:0">Trouvés : ${this.found.map(name).join(", ")}</p>`:""}${this.passed.length?`<p class="mute" style="margin:6px 0 0">Passés : ${this.passed.map(name).join(", ")}</p>`:""}</section>`:""}
      ${scoreList(this.scores)}
      <div class="row"><button class="btn alt" id="menu">Menu</button><button class="btn" id="nx">Joueur suivant</button></div>`);
    onBack(home); $("#menu").onclick=home; $("#nx").onclick=()=>{ this.i++; this.ready(); };
  }
});
const scoreList = sc => { const e=Object.entries(sc).sort((a,b)=>b[1]-a[1]); return e.length?`<ul class="list">${e.map(([n,v],k)=>`<li><span>${k===0?"♛ ":""}${esc(n)}</span><span>${v} pt${v>1?"s":""}</span></li>`).join("")}</ul>`:""; };

const MotInterdit = Guess({ key:"mi", title:"Le mot interdit", items:MOT_INTERDIT,
  rules:"La personne qui a le téléphone fait deviner le mot du haut aux autres, <b>sans dire les mots interdits</b> ni un mot de la même famille. Pas de mime ! Si elle dit un mot interdit, elle passe la carte.",
  readyHint:"Toi seul·e regardes l'écran. Les autres devinent.",
  show:c=>`<p class="mute small" style="margin:0">Fais deviner</p><div class="big q">${esc(c[0])}</div><div class="forbid">${c.slice(1).map(w=>`<span>${esc(w)}</span>`).join("")}</div>` });

const Mimes = Guess({ key:"mm", title:"Mimes", items:MIMES,
  rules:"La personne qui a le téléphone mime ce qui est écrit, <b>sans parler ni faire de bruit</b>. Dès que quelqu'un trouve, on touche « Trouvé ! » et on passe au mime suivant.",
  readyHint:"Toi seul·e regardes l'écran. Pose le téléphone là où tu peux le voir.",
  show:c=>`<p class="mute small" style="margin:0">Mime</p><div class="big q">${esc(c)}</div>` });

const QuiSuisJe = Guess({ key:"qsj", title:"Qui suis-je ?", items:QUI_SUIS_JE,
  rules:"La personne qui joue pose le téléphone <b>sur son front</b>, écran vers les autres, et pose des questions auxquelles on répond par oui ou non, ou les autres lui donnent des indices <b>sans dire le nom ni les mots interdits</b> affichés en dessous. Les autres touchent « Trouvé ! » ou « Passer ».",
  who:"Le téléphone sur le front de", readyHint:"Ne regarde pas l'écran ! Mets-le sur ton front quand le chrono démarre.",
  show:c=>`<div class="big" style="font-size:clamp(40px,13vw,72px)">${esc(c)}</div>` });

/* ---- Dessine et devine ---- */
const Dessine = {
  /* Niveaux : Facile = la liste de base, les autres sont ajoutés dans ameliorations.js */
  levels(){ return Object.assign({ "Facile":DESSINS }, typeof DESSINS_PLUS!=="undefined"?DESSINS_PLUS:{}); },
  intro(){ this.scores={}; this.i=rnd(Math.max(1,S.players.length)); const L=this.levels(); let lv=store.get("dd-lvl","Facile"); if(!L[lv]) lv="Facile";
    render(`${hdr("Dessine et devine")}<section class="panel"><p style="margin:0">Chacun son tour, une personne regarde un mot en secret et le dessine en 60 secondes. <b>Pas de lettres ni de chiffres !</b> La première personne qui trouve gagne un point, celle qui dessine aussi.</p></section>
      <section class="panel"><p class="label">Niveau</p><div class="chips">${Object.keys(L).map(k=>`<button class="chip ${lv===k?"on":""}" data-lv="${esc(k)}">${esc(k)} (${L[k].length})</button>`).join("")}</div></section>
      <button class="btn" id="go">Commencer</button>`);
    onBack(home); app.querySelectorAll("[data-lv]").forEach(b=>b.onclick=()=>{ store.set("dd-lvl",b.dataset.lv); this.intro(); });
    $("#go").onclick=()=>{ this.deck=lv==="Facile"?deckOf("dd",DESSINS):deckOf("dd:"+lv,L[lv]); this.ready(); }; },
  ready(){ const p=turnOf(this.i); this.word=this.deck.draw();
    render(`${hdr("Dessine et devine")}<section class="panel"><p style="margin:0">${esc(p)} regarde le mot en secret, puis le dessine. <b>Pas de lettres ni de chiffres !</b> La première personne qui trouve gagne un point, celle qui dessine aussi.</p></section>
      <div class="secret pop"><p class="mute" style="margin:0">Au tour de</p><div class="big who">${esc(p)}</div></div>
      <button class="btn sun" id="see">Je suis ${esc(p)}, voir le mot</button>`);
    onBack(()=>this.intro()); $("#see").onclick=()=>this.peek();
  },
  peek(){ render(`${hdr("Mot secret")}<div class="secret shown pop"><p class="mute" style="margin:0">Dessine</p><div class="big">${esc(this.word)}</div></div><button class="btn" id="go">Cacher et dessiner (60 s)</button>`);
    onBack(()=>this.ready()); $("#go").onclick=()=>this.draw(); },
  draw(){
    render(`${hdr(esc(turnOf(this.i)))}<div class="clock"><div class="timer" id="t"></div></div>
      <div class="board"><canvas id="cv"></canvas></div>
      <div class="tools">${["#18201c","#d8434b","#2c7fb8","#1f8a5c","#b8892c"].map((c,k)=>`<button class="dot ${k?"":"on"}" data-c="${c}" style="background:${c}" aria-label="Couleur"></button>`).join("")}<button class="chip" data-c="#f5f0e6">Gomme</button><button class="chip" id="clr">Effacer</button></div>
      <div class="row"><button class="btn alt" id="give">Abandonner</button><button class="btn" id="ok">Trouvé !</button></div>`);
    onBack(()=>this.ready());
    const cv=$("#cv"), ctx=cv.getContext("2d"), r=cv.getBoundingClientRect(), dpr=window.devicePixelRatio||1;
    cv.width=Math.max(1,r.width*dpr); cv.height=Math.max(1,r.height*dpr); ctx.scale(dpr,dpr); ctx.lineCap="round"; ctx.lineJoin="round";
    let col="#18201c", down=false, last=null;
    const pos=e=>{ const b=cv.getBoundingClientRect(); return [e.clientX-b.left,e.clientY-b.top]; };
    cv.onpointerdown=e=>{ down=true; last=pos(e); cv.setPointerCapture&&cv.setPointerCapture(e.pointerId); ctx.beginPath(); ctx.fillStyle=col; ctx.arc(last[0],last[1],(col==="#f5f0e6"?14:3),0,7); ctx.fill(); };
    cv.onpointermove=e=>{ if(!down) return; const p=pos(e); ctx.strokeStyle=col; ctx.lineWidth=col==="#f5f0e6"?28:6; ctx.beginPath(); ctx.moveTo(...last); ctx.lineTo(...p); ctx.stroke(); last=p; };
    cv.onpointerup=cv.onpointercancel=()=>down=false;
    app.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{ col=b.dataset.c; app.querySelectorAll(".dot,.tools .chip").forEach(x=>x.classList.remove("on")); b.classList.add("on"); });
    $("#clr").onclick=()=>ctx.clearRect(0,0,cv.width,cv.height);
    $("#ok").onclick=()=>this.found(true); $("#give").onclick=()=>this.found(false);
    countdown($("#t"),60,()=>{ SFX.end(); this.found(false); });
  },
  found(ok){ const p=turnOf(this.i);
    if(!ok){ this.result(false); return; }
    const others=S.players.filter(x=>x!==p);
    render(`${hdr("Bravo !")}<div class="secret shown pop"><p class="mute" style="margin:0">C'était</p><div class="big">${esc(this.word)}</div><p style="margin:0">Qui a trouvé ?</p></div>
      <div class="chips">${others.map(o=>`<button class="chip" data-w="${esc(o)}">${esc(o)}</button>`).join("")}</div>`);
    onBack(home); app.querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>{ const w=b.dataset.w; this.scores[w]=(this.scores[w]||0)+1; this.scores[p]=(this.scores[p]||0)+1; this.result(true); });
  },
  result(ok){
    render(`${hdr(ok?"Point marqué":"Personne n'a trouvé")}<div class="secret ${ok?"shown":"imp"} pop"><p style="margin:0">Le mot était</p><div class="big">${esc(this.word)}</div></div>
      ${scoreList(this.scores)}<div class="row"><button class="btn alt" id="menu">Menu</button><button class="btn" id="nx">Joueur suivant</button></div>`);
    onBack(home); $("#menu").onclick=home; $("#nx").onclick=()=>{ this.i++; this.ready(); };
  }
};

/* ---- La bombe ---- */
const Bombe = {
  SYL:["TRA","PO","CHA","MA","TI","ON","OU","AN","RI","CO","LA","PA","BA","TE","MI","IN","OR","AR","EN","CA","BOU","PRE","GRA","FA","LI","RE","SA","VA","DE","CHE","BLE","TION","ETTE","EAU","OIR","ILLE","PI","NE","LO","STA"],
  get mode(){ return store.get("bo-mode","cat"); },
  intro(){ const m=this.mode;
    render(`${hdr("La bombe")}<section class="panel"><p style="margin:0">${m==="syl"?"Des lettres s'affichent (exemple : TRA) et la mèche s'allume. La personne qui tient le téléphone dit <b>un mot qui contient ces lettres</b> (TRAin, aTTRAper…)":"Une catégorie s'affiche et la mèche s'allume. La personne qui tient le téléphone dit <b>un mot de la catégorie</b>"}, puis le passe à la personne d'à côté. Pas de répétition ! Personne ne sait quand la bombe explose : la personne qui l'a en main a perdu.</p></section>
    <section class="panel"><p class="label">Mode</p><div class="chips">${[["cat","📚 Catégories"],["syl","🔤 Syllabes"],["mix","🎲 Les deux"]].map(([k,l])=>`<button class="chip ${m===k?"on":""}" data-m="${k}">${l}</button>`).join("")}</div></section>
    <p class="note">Montez le son du téléphone pour entendre le tic-tac.</p><button class="btn" id="go">Allumer la mèche</button>`);
    onBack(home); this.deck=deckOf("bo",BOMBE); this.sdeck=deckOf("bo-syl",this.SYL); $("#go").onclick=()=>this.play();
    app.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{ store.set("bo-mode",b.dataset.m); this.intro(); }); },
  play(){ const m=this.mode, syl=m==="syl"||(m==="mix"&&Math.random()<.5), cat=syl?this.sdeck.draw():this.deck.draw(), dur=12+rnd(34), end=Date.now()+dur*1000;
    render(`${hdr("La bombe")}<div class="secret shown pop"><p class="mute" style="margin:0">${syl?"Un mot qui contient":"Catégorie"}</p><div class="big q">${esc(cat)}</div><div class="bomb" id="bomb"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="46" cy="58" r="32" fill="#18201c"/><circle cx="36" cy="48" r="7" fill="#fff" opacity=".25"/><rect x="58" y="20" width="14" height="14" rx="3" fill="#18201c" transform="rotate(35 65 27)"/><path d="M70 22q10-12 18-6" stroke="#b8892c" stroke-width="3" fill="none"/><circle cx="88" cy="15" r="5" fill="#d8434b" class="spark"/></svg></div></div>
      <button class="btn alt" id="stop">Arrêter la partie</button>`);
    onBack(home); $("#stop").onclick=()=>this.intro();
    let nextTick=0;
    const id=setInterval(()=>{ const left=end-Date.now();
      if(left<=0){ clearInterval(id); this.boom(cat); return; }
      if(Date.now()>=nextTick){ beep(left<5000?1400:900,.05,"square",.08); nextTick=Date.now()+Math.max(180,Math.min(900,left/12)); }
    },50); TIMERS.push(id);
  },
  boom(cat){ beep(80,.9,"sawtooth",.3); beep(60,1.2,"square",.2); buzz([400,100,400,100,600]);
    render(`${hdr("BOUM !")}<div class="secret imp pop"><div class="big" style="font-size:clamp(60px,20vw,110px)">BOUM</div><p style="margin:0;font-weight:700">La personne qui tient le téléphone a perdu : gage ou gorgée !</p><p class="small" style="margin:0">Catégorie : ${esc(cat)}</p></div>
      <div class="row"><button class="btn alt" id="menu">Menu</button><button class="btn" id="again">Nouvelle bombe</button></div>`);
    onBack(home); $("#menu").onclick=home; $("#again").onclick=()=>this.play(); }
};

/* ---- Le petit bac ---- */
const PetitBac = {
  cfg: store.get("bac-cfg",{ cats:["Prénom","Pays","Ville","Animal","Fruit ou légume","Métier","Objet","Célébrité"], sec:120 }),
  setup(){ const c=this.cfg;
    c.cats=c.cats.filter(catOK);
    render(`${hdr("Le petit bac")}<section class="panel"><p style="margin:0">Chacun prend une feuille et écrit les catégories. Une lettre est tirée : trouvez un mot qui commence par cette lettre pour chaque catégorie. <b>Mot unique : 2 points, mot en double : 1 point.</b></p></section>
      <section class="panel"><p class="label">Catégories (${c.cats.length})</p><div class="chips">${BAC_CATS.filter(catOK).map(k=>`<button class="chip ${c.cats.includes(k)?"on":""}" data-c="${esc(k)}">${esc(k)}</button>`).join("")}</div></section>
      <section class="panel"><p class="label">Temps</p><div class="chips">${[60,120,180].map(s=>`<button class="chip ${c.sec===s?"on":""}" data-s="${s}">${s/60} min</button>`).join("")}</div></section>
      <section class="panel"><p class="label">Lettres</p><div class="chips"><button class="chip ${c.hardL?"":"on"}" data-l="0">Faciles (sans K, Q, U, W, X, Y, Z)</button><button class="chip ${c.hardL?"on":""}" data-l="1">🔥 Expert : toutes les lettres</button></div></section>
      <section class="panel online"><p class="label">Entre potes, chacun sur son téléphone</p><p style="margin:0 0 12px">Créez une salle avec un code : même lettre et même chrono pour tous, puis on compare et on vote.</p><button class="btn sun" id="online" ${c.cats.length?"":"disabled"}>Petit bac en ligne</button></section>
      <button class="btn" id="go" ${c.cats.length?"":"disabled"}>Sur un seul téléphone : tirer une lettre</button>`);
    onBack(home); $("#online").onclick=()=>BacOnline.lobby();
    const save=()=>{ store.set("bac-cfg",c); this.setup(); };
    app.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{ const k=b.dataset.c; c.cats=c.cats.includes(k)?c.cats.filter(x=>x!==k):[...c.cats,k]; save(); });
    app.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>{ c.sec=+b.dataset.s; save(); });
    app.querySelectorAll("[data-l]").forEach(b=>b.onclick=()=>{ c.hardL=b.dataset.l==="1"; save(); });
    $("#go").onclick=()=>this.play();
  },
  play(){ const c=this.cfg, A=c.hardL?"ABCDEFGHIJKLMNOPQRSTUVWXYZ":"ABCDEFGHIJLMNOPRSTV", L=A[rnd(A.length)];
    render(`${hdr("Le petit bac")}<div class="table"><div class="pcard letter flip"><div class="mid">${L}</div></div><div class="timer" id="t"></div></div>
      <section class="panel"><ul class="cats">${c.cats.map(k=>`<li>${esc(k)}</li>`).join("")}</ul></section>
      <div class="row"><button class="btn alt" id="nl">Autre lettre</button><button class="btn" id="stop">Stop !</button></div>`);
    onBack(()=>this.setup()); $("#nl").onclick=()=>this.play();
    const fin=()=>{ SFX.end(); render(`${hdr("Stop !")}<div class="secret imp pop"><div class="big">Stylos levés</div><p style="margin:0;font-weight:700">Lettre ${L}. Lisez vos réponses catégorie par catégorie et comptez les points.</p></div>
      <div class="row"><button class="btn alt" id="menu">Menu</button><button class="btn" id="again">Nouvelle manche</button></div>`); onBack(home); $("#menu").onclick=home; $("#again").onclick=()=>this.play(); };
    $("#stop").onclick=fin; countdown($("#t"),c.sec,fin);
  }
};

/* ---- Le pendu ---- */
const Pendu = {
  setup(){ render(`${hdr("Le pendu")}<section class="panel"><p style="margin:0">Devinez le mot lettre par lettre. Au bout de <b>7 erreurs</b>, le pendu est complet. Vous pouvez jouer avec un mot tiré au hasard, ou quelqu'un choisit un mot en secret.</p></section>
      <button class="btn sun" id="r">Mot au hasard</button>
      <section class="panel"><p class="label">Ou choisir un mot en secret</p><form class="add" id="f"><input type="password" id="w" placeholder="Ton mot secret" maxlength="20" autocomplete="off" aria-label="Mot secret"><button class="btn">Jouer</button></form><p class="note" style="text-align:left;margin-top:8px">Lettres seulement, sans espace.</p></section>`);
    onBack(home); this.deck=this.deck||deckOf("pe",PENDU_WORDS);
    $("#r").onclick=()=>this.play(this.deck.draw());
    $("#f").onsubmit=e=>{ e.preventDefault(); const w=$("#w").value.normalize("NFD").replace(/[̀-ͯ]/g,"").toUpperCase().replace(/[^A-Z]/g,""); if(w.length>=2) this.play(w); };
  },
  play(word){ this.word=word; this.tried=new Set(); this.err=0; this.view(); },
  view(){ const w=this.word, won=[...w].every(l=>this.tried.has(l)), lost=this.err>=7;
    const parts=['<line x1="10" y1="115" x2="70" y2="115"/>','<line x1="25" y1="115" x2="25" y2="10"/>','<line x1="25" y1="10" x2="75" y2="10"/>','<line x1="75" y1="10" x2="75" y2="25"/><circle cx="75" cy="35" r="10"/>','<line x1="75" y1="45" x2="75" y2="75"/>','<line x1="75" y1="52" x2="60" y2="65"/><line x1="75" y1="52" x2="90" y2="65"/>','<line x1="75" y1="75" x2="62" y2="95"/>','<line x1="75" y1="75" x2="88" y2="95"/>'];
    render(`${hdr("Le pendu")}
      <div class="hang"><svg viewBox="0 0 100 120" aria-label="${this.err} erreurs sur 7">${parts.slice(0,this.err+1).join("")}</svg><p class="mute small" style="margin:0">${this.err} / 7 erreurs</p></div>
      <div class="word">${[...w].map(l=>`<span>${this.tried.has(l)||lost?l:""}</span>`).join("")}</div>
      ${won||lost?`<div class="secret ${won?"shown":"imp"} pop" style="min-height:0"><div class="big">${won?"Gagné !":"Perdu…"}</div><p style="margin:0">Le mot était ${esc(w)}</p></div>
        <div class="row"><button class="btn alt" id="menu">Menu</button><button class="btn" id="again">Rejouer</button></div>`
      :`<div class="keys">${[..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].map(l=>`<button data-l="${l}" ${this.tried.has(l)?"disabled":""} class="${this.tried.has(l)?(w.includes(l)?"good":"bad"):""}">${l}</button>`).join("")}</div>`}`);
    onBack(()=>this.setup());
    if(won||lost){ $("#menu").onclick=home; $("#again").onclick=()=>this.setup(); return; }
    app.querySelectorAll("[data-l]").forEach(b=>b.onclick=()=>{ const l=b.dataset.l; this.tried.add(l); if(!w.includes(l)){ this.err++; beep(260,.12,"square",.06); } else beep(880,.08); this.view(); });
  }
};
