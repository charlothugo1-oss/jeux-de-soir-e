/* Jeux d'ambiance : Tu préfères, Qui pourrait, Le menteur */
const TU_PREFERES = [
["Pouvoir voler","Être invisible"],["Ne plus jamais manger de fromage","Ne plus jamais manger de chocolat"],["Vivre sans musique","Vivre sans films ni séries"],["Être riche et seul·e","Être pauvre et entouré·e"],["Lire dans les pensées","Voir l'avenir"],["Avoir toujours trop chaud","Avoir toujours trop froid"],["Ne plus avoir de téléphone","Ne plus avoir d'ordinateur"],["Vivre à la montagne","Vivre à la mer"],["Parler toutes les langues","Parler aux animaux"],["Revivre ton passé","Voir ton futur"],["Être célèbre","Être très riche mais inconnu·e"],["Ne plus jamais dormir","Ne plus jamais manger"],["Avoir 10 enfants","Ne pas en avoir du tout"],["Manger une araignée","Embrasser une grenouille"],["Faire le tour du monde seul·e","Rester en France avec tes amis"],["Avoir un dragon","Être un dragon"],["Chanter tout ce que tu dis","Danser chaque fois que tu marches"],["Voyager dans le passé","Voyager dans le futur"],["Être le plus intelligent ou la plus intelligente","Être le ou la plus drôle"],["Perdre tes photos","Perdre tous tes messages"],["Ne boire que de l'eau","Ne manger que des pâtes"],["Vivre 200 ans","Vivre deux vies de 50 ans"],["Ta vie en série Netflix","Ta vie en livre"],["Avoir un bouton pause","Avoir un bouton retour"],["Savoir quand tu vas mourir","Savoir comment"],["Être toujours en retard","Toujours deux heures en avance"],["Sortir avec ton ex","Sortir avec l'ex de ton meilleur ami ou ta meilleure amie"],["Faire la vaisselle à vie","Faire le ménage à vie"],["Un été sans fin","Un Noël tous les mois"],["Ne plus jamais utiliser les réseaux sociaux","Ne plus jamais regarder la télé"],["Avoir des super-pouvoirs nuls","Un méchant génial"],["Gagner au loto","Trouver le grand amour"],["Dormir dans une maison hantée","Dormir dans une forêt seul·e"],["Que tes parents lisent tes messages","Que ton ex lise ton journal intime"],["Avoir des pieds de 50 cm","Des doigts de 30 cm"],["Ne parler qu'en rimes","Ne parler qu'en questions"],["Être chauve","Avoir les cheveux jusqu'aux pieds"],["Vivre sans internet","Vivre sans eau chaude"],["Avoir un chef insupportable","Des collègues insupportables"],["Manger épicé à chaque repas","Manger fade à chaque repas"],["Rester coincé·e dans un ascenseur avec ton ex","Avec ton patron ou ta patronne"],["Être un chat","Être un chien"],["Ne jamais avoir faim","Ne jamais être fatigué·e"],["Savoir jouer de tous les instruments","Savoir faire tous les sports"],["Dire toujours la vérité","Mentir à chaque fois"],["Avoir une maison immense","Une voiture de rêve"],["Être coincé·e sur une île avec ton pire ennemi","Seul·e pendant un an"],["Rire à chaque enterrement","Pleurer à chaque mariage"],["Revoir le même film toute ta vie","Écouter la même chanson toute ta vie"],["Être le plus beau ou la plus belle du groupe","Le ou la plus drôle du groupe"]
];
const QUI_POURRAIT = ["Qui pourrait finir en prison ?","Qui pourrait devenir président ou présidente ?","Qui pourrait se marier à Las Vegas sur un coup de tête ?","Qui pourrait devenir millionnaire ?","Qui pourrait survivre seul·e dans la jungle ?","Qui pourrait oublier son propre anniversaire ?","Qui pourrait se faire tatouer le prénom de son crush ?","Qui pourrait partir vivre à l'autre bout du monde demain ?","Qui pourrait gagner une émission de cuisine ?","Qui pourrait pleurer devant une pub ?","Qui pourrait devenir influenceur ou influenceuse ?","Qui pourrait se perdre dans sa propre ville ?","Qui pourrait avoir dix chats ?","Qui pourrait braquer une banque ?","Qui pourrait écrire un livre ?","Qui pourrait se faire virer le premier jour ?","Qui pourrait vivre sans téléphone pendant un mois ?","Qui pourrait finir dans une télé-réalité ?","Qui pourrait avoir un enfant en premier ?","Qui pourrait ouvrir un restaurant ?","Qui pourrait faire le tour du monde en stop ?","Qui pourrait se battre avec un pigeon ?","Qui pourrait rire à un moment complètement inapproprié ?","Qui pourrait sortir avec une célébrité ?","Qui pourrait rater son propre mariage ?","Qui pourrait devenir un génie de la tech ?","Qui pourrait croire à n'importe quelle rumeur ?","Qui pourrait manger un plat entier pour 10 euros ?","Qui pourrait vendre de la glace à un pingouin ?","Qui pourrait devenir moine ou nonne ?","Qui pourrait adopter un animal bizarre ?","Qui pourrait se faire arnaquer sur internet ?","Qui pourrait gagner aux Jeux olympiques ?","Qui pourrait se lier d'amitié avec un ours ?","Qui pourrait se faire expulser d'un avion ?","Qui pourrait finir en une des journaux ?","Qui pourrait écrire un message à son ex ce soir ?","Qui pourrait dépenser tout son salaire en une journée ?","Qui pourrait danser sur une table ce soir ?","Qui pourrait vivre le plus longtemps d'entre nous ?","Qui pourrait faire un discours de mariage gênant ?","Qui pourrait devenir espion ou espionne ?","Qui pourrait vivre dans un van ?","Qui pourrait oublier un enfant au supermarché ?","Qui pourrait se faire passer pour quelqu'un d'autre ?"];
const MENTEUR_Q = ["Quel est le pire cadeau que tu aies reçu ?","Quelle est ta plus grosse peur ?","Quel est le dernier mensonge que tu as dit ?","Quel est ton plus beau voyage ?","Quelle est la chose la plus bizarre que tu aies mangée ?","Quelle est ta pire honte à l'école ?","Raconte ton premier rendez-vous.","Quel est ton talent caché ?","Quelle est la dernière chose qui t'a fait pleurer ?","Quelle célébrité as-tu déjà croisée ?","Quel est ton pire job ?","Raconte ta pire blessure.","Quelle bêtise as-tu faite quand tu étais petit ou petite ?","Quel est ton rêve le plus étrange ?","Quel objet as-tu toujours gardé depuis l'enfance ?","Quelle est la chose la plus chère que tu aies achetée ?","Raconte une fois où tu t'es perdu·e.","Quel est ton plus gros fou rire ?","Quel est le pire plat que tu aies cuisiné ?","Quelle est la chose la plus illégale que tu aies faite ?","Quel est ton surnom secret ?","Raconte ta pire soirée.","Qu'as-tu fait de plus courageux ?","Quel animal as-tu déjà eu ?","Quel sport as-tu pratiqué le plus longtemps ?"];

GAMES.push(
 { id:"tuPreferes", cat:"ambiance", name:"Tu préfères", color:"#2c7fb8", min:1, max:20, desc:"Deux choix impossibles. Tout le monde vote, et chacun se justifie.", start:()=>TuPreferes.setup() },
 { id:"quiPourrait", cat:"ambiance", name:"Qui pourrait", color:"#b8892c", min:3, max:20, desc:"« Qui pourrait finir en prison ? » Au signal, tout le monde désigne quelqu'un.", start:()=>QuiPourrait.setup() },
 { id:"menteur", cat:"bluff", name:"Le menteur", color:"#d8434b", min:3, max:20, desc:"Le téléphone te dit en secret si tu dois dire la vérité ou mentir. Les autres votent.", start:()=>Menteur.start() }
);

const TP_CATS = { "Classique":TU_PREFERES }, QP_CATS = { "Classique":QUI_POURRAIT };
/* Écran de réglage commun : choix des catégories (les packs à thème en font partie) */
const catSetup = (o) => {
  const c=o.cfg; c.cats=c.cats.filter(k=>o.data[k]&&catOK(k)); if(!c.cats.length) c.cats=["Classique"];
  render(`${hdr(o.title)}
    <section class="panel"><p style="margin:0">${o.intro}</p></section>
    <section class="panel"><p class="label">Catégories</p>
      <div class="chips">${Object.keys(o.data).filter(catOK).map(k=>`<button class="chip ${c.cats.includes(k)?"on":""}" data-c="${esc(k)}">${esc(k)} (${o.data[k].length})</button>`).join("")}</div>
      ${S.hard?"":`<p class="mute small" style="margin:10px 0 0">Mode Soft : les questions osées sont cachées.</p>`}</section>
    <button class="btn" id="go">C'est parti</button>`);
  onBack(home);
  app.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{ const k=b.dataset.c; c.cats=c.cats.includes(k)?c.cats.filter(x=>x!==k):[...c.cats,k]; store.set(o.key,c); o.self.setup(); });
  $("#go").disabled=!c.cats.length;
  $("#go").onclick=()=>{ o.self.deck=shuffle(c.cats.flatMap(k=>o.data[k])); o.self.i=0; o.self.n=0; o.self.next(); };
};
const drawFrom = o => { if(!o.deck||!o.deck.length){ o.deck=shuffle(o.cfg.cats.flatMap(k=>o.data()[k]||[])); o.i=0; } if(o.i>=o.deck.length){ o.deck=shuffle(o.deck); o.i=0; } return o.deck[o.i++]; };

const TuPreferes = { cfg:store.get("tp-cfg",{ cats:["Classique"] }), n:0, data:()=>TP_CATS,
  setup(){ catSetup({ self:this, cfg:this.cfg, key:"tp-cfg", data:TP_CATS, title:"Tu préfères", intro:"Deux choix impossibles. Tout le monde vote en touchant une option, puis la minorité se justifie !" }); },
  next(){ const [a,b]=drawFrom(this); this.n++;
    render(`${hdr("Tu préfères")}
      <div class="duel pop"><button class="opt" id="oa"><span class="mute small">Option A</span><b>${esc(a)}</b><i id="ca">0</i></button><div class="ou">ou</div><button class="opt" id="ob"><span class="mute small">Option B</span><b>${esc(b)}</b><i id="cb">0</i></button></div>
      <p class="note">Touchez une option pour compter les votes. Les minorités se justifient !</p>
      <div class="row"><button class="btn alt" id="menu">Menu</button><button class="btn" id="nx">Dilemme suivant</button></div>`);
    onBack(()=>this.setup()); $("#menu").onclick=home; $("#nx").onclick=()=>this.next();
    ["a","b"].forEach(k=>{ let c=0; $("#o"+k).onclick=()=>{ c++; $("#c"+k).textContent=c; beep(660+(k==="b"?220:0),.06); }; });
  } };

const QuiPourrait = { cfg:store.get("qp-cfg",{ cats:["Classique"] }), n:0, data:()=>QP_CATS,
  setup(){ catSetup({ self:this, cfg:this.cfg, key:"qp-cfg", data:QP_CATS, title:"Qui pourrait", intro:"Une question, et au signal tout le monde pointe du doigt quelqu'un. La personne qui reçoit le plus de doigts boit une gorgée ou relève un gage." }); },
  next(){ const q=drawFrom(this); this.n++;
    render(`${hdr(`Question ${this.n}`)}
      <div class="secret shown pop"><div class="big q">${esc(q)}</div><p style="margin:0;font-weight:700">3… 2… 1… tout le monde pointe quelqu'un !</p></div>
      <p class="note">La personne qui reçoit le plus de doigts boit une gorgée ou relève un gage.</p>
      <div class="row"><button class="btn alt" id="menu">Menu</button><button class="btn" id="nx">Question suivante</button></div>`);
    onBack(()=>this.setup()); $("#menu").onclick=home; $("#nx").onclick=()=>this.next();
  } };

const Menteur = { deck:deckOf("mt",MENTEUR_Q),
  start(){ this.i=rnd(S.players.length); this.turn(); },
  turn(){ const p=turnOf(this.i);
    render(`${hdr("Le menteur")}
      <section class="panel"><p style="margin:0">Le téléphone dit en secret à <b>${esc(p)}</b> s'il ou elle doit dire <b>la vérité</b> ou <b>mentir</b>. Cette personne répond à la question, puis les autres votent. S'ils se trompent, ils boivent ou perdent un point.</p></section>
      <div class="secret pop"><p class="mute" style="margin:0">Donne le téléphone à</p><div class="big who">${esc(p)}</div></div>
      <button class="btn sun" id="see">Je suis ${esc(p)}, voir ma mission</button>`);
    onBack(home); $("#see").onclick=()=>this.secret();
  },
  secret(){ SFX.secret(); const lie=Math.random()<.5, q=this.deck.draw(), p=turnOf(this.i); this.cur={lie,q};
    render(`${hdr(esc(p))}
      <div class="secret pop ${lie?"imp":"shown"}"><p style="margin:0;font-weight:700">Ta mission</p><div class="big">${lie?"Mens !":"Dis la vérité"}</div><p style="margin:0">${lie?"Invente une histoire crédible.":"Raconte ce qui s'est vraiment passé."}</p></div>
      <button class="btn" id="ok">Cacher et lire la question</button>`);
    onBack(()=>this.turn()); $("#ok").onclick=()=>this.ask();
  },
  ask(){ const p=turnOf(this.i);
    render(`${hdr(esc(p))}
      <div class="secret shown pop"><p class="mute" style="margin:0">Question pour ${esc(p)}</p><div class="big q">${esc(this.cur.q)}</div><p style="margin:0;font-weight:700">Raconte, puis tout le monde vote : vérité ou mensonge ?</p></div>
      <button class="btn sun" id="rev">Révéler la réponse</button>`);
    onBack(home); $("#rev").onclick=()=>this.reveal();
  },
  reveal(){ SFX.reveal(); const p=turnOf(this.i);
    render(`${hdr("Verdict")}
      <div class="secret pop ${this.cur.lie?"imp":"shown"}"><p style="margin:0;font-weight:700">${esc(p)} a dit</p><div class="big">${this.cur.lie?"un mensonge":"la vérité"}</div><p style="margin:0">Ceux qui se sont trompés boivent une gorgée ou perdent un point.</p></div>
      <div class="row"><button class="btn alt" id="menu">Menu</button><button class="btn" id="nx">Joueur suivant</button></div>`);
    $("#menu").onclick=home; onBack(home); $("#nx").onclick=()=>{ this.i++; this.turn(); };
  } };
