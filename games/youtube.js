/* Catégorie « Concepts YouTube » : des jeux inspirés des concepts de vidéos de jeux qu'on voit sur YouTube,
   adaptés pour un téléphone qu'on se passe (et en solo quand c'est possible). Noms, règles et contenus sont les nôtres.
   - Boîtes mystère : chacun regarde sa boîte en secret, le Décideur échange à l'aveugle.
   - L'Intrus : tout le monde a la même question, sauf un joueur qui ne le sait pas.
   - Trouve la règle : une règle secrète décide quels mots sont acceptés.
   - Cent pour cent : chacun répond en secret, puis on vote pour la meilleure réponse.
   - Vrai ou fake : des anecdotes incroyables, à chacun de deviner si c'est vrai. */
CATS.splice(CATS.findIndex(c=>c[0]==="petit"), 0, ["youtube","Concepts YouTube","▶️"]);
if(store.get("cat","")==="youtube") S.cat="youtube";
GAMES.push(
  { id:"ytBoites", cat:"youtube", name:"Boîtes mystère", color:"#ffc53d", min:0, max:20,
    desc:"Chacun découvre sa boîte en secret et bluffe. Le Décideur ne voit rien et échange à l'aveugle pour finir avec le meilleur lot. Aussi en solo et en ligne.", start:()=>YtBoites.setup() },
  { id:"ytIntrus", cat:"youtube", name:"L'Intrus", color:"#ff3d7f", min:3, max:20,
    desc:"Tout le monde reçoit la même question… sauf une personne, qui ne sait même pas qu'elle est l'intrus. Répondez en même temps et démasquez-la.", start:()=>YtIntrus.setup() },
  { id:"ytRegle", cat:"youtube", name:"Trouve la règle", color:"#3dd6ff", min:0, max:20,
    desc:"Une règle secrète décide quels mots sont acceptés. Proposez des mots, observez, et soyez le premier ou la première à trouver la règle. Aussi en solo.", start:()=>YtRegle.setup() },
  { id:"ytCent", cat:"youtube", name:"Cent pour cent", color:"#4dff9a", min:3, max:20,
    desc:"Chacun répond en secret à la même question, puis tout le monde vote pour sa réponse préférée. Le but : obtenir 100 % des votes.", start:()=>YtCent.setup() },
  { id:"ytVraiFake", cat:"youtube", name:"Vrai ou fake", color:"#b57bff", min:0, max:20,
    desc:"Des anecdotes incroyables : vraies ou inventées ? Tout le monde vote, puis on révèle avec l'explication. Aussi en solo.", start:()=>YtVraiFake.setup() }
);
Object.assign(TITLES, { ytBoites:["Boîtes","mystère"], ytIntrus:["L'","Intrus"], ytRegle:["Trouve la","Règle"], ytCent:["Cent pour","Cent"], ytVraiFake:["Vrai ou","Fake"] });
Object.assign(ICONS, { ytBoites:"📦", ytIntrus:"👽", ytRegle:"🔎", ytCent:"💯", ytVraiFake:"🧐" });
Object.assign(NEON, { ytBoites:"#ffc53d", ytIntrus:"#ff3d7f", ytRegle:"#3dd6ff", ytCent:"#4dff9a", ytVraiFake:"#b57bff" });

document.head.insertAdjacentHTML("beforeend", `<style>
.yt-boxes{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px}
.yt-box{color:var(--ink);font:inherit;cursor:pointer;display:grid;gap:4px;justify-items:center;text-align:center;padding:14px 10px;border-radius:18px;background:rgba(255,255,255,.05);border:1px solid var(--line);font-weight:700}
.yt-box .e{font-size:34px;line-height:1}
.yt-box small{color:var(--mute);font-weight:600}
.yt-box.me{border-color:var(--gold);box-shadow:0 0 0 2px var(--gold) inset}
.yt-box.best{background:var(--gold);color:var(--dark);border-color:var(--gold)}.yt-box.best small{color:#5b4a14}
.yt-prize{font:700 clamp(28px,9vw,44px)/1.1 Fredoka,sans-serif}
.yt-stars{letter-spacing:2px;font-size:20px}
.yt-acts{display:grid;gap:8px}
.yt-acts .btn{min-height:48px;font-size:15.5px}
.yt-log{margin:0;padding:0;list-style:none;display:flex;flex-wrap:wrap;gap:6px}
.yt-log li{padding:6px 12px;border-radius:999px;font-weight:700;font-size:15px;border:1px solid var(--line)}
.yt-log li.ok{background:rgba(77,255,154,.16);border-color:#4dff9a}
.yt-log li.ko{background:rgba(255,61,127,.14);border-color:#ff3d7f;text-decoration:line-through;text-decoration-thickness:2px}
.yt-ans{display:grid;gap:8px}
.yt-ans button{text-align:left;min-height:52px;padding:12px 16px;border-radius:16px;border:1px solid var(--line);background:var(--bg2);color:var(--ink);font-weight:700;font-size:16px;cursor:pointer}
.yt-ans button.on{background:var(--gold);color:var(--dark);border-color:var(--gold)}
.yt-ans button:disabled{opacity:.4;cursor:not-allowed}
.yt-res li b{font-family:Fredoka,sans-serif;font-size:18px}
.yt-res li.top{border-color:var(--gold);background:rgba(255,197,61,.12)}
.yt-vf{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.yt-vf .btn{min-height:64px;font-size:19px}
textarea.yt-in{width:100%;min-height:90px;resize:vertical;border-radius:16px;border:1px solid var(--line);background:var(--bg2);color:var(--ink);padding:14px;font-family:inherit;font-size:17px;font-weight:600}
</style>`);

/* Petit outil : demander à un joueur de prendre le téléphone */
const ytPass = (title, who, btn, onGo, back, extra) => {
  render(`${hdr(title)}${extra||""}<div class="secret pop"><p class="mute" style="margin:0">Donne le téléphone à</p><div class="big who">${esc(who)}</div><p class="mute" style="margin:0">Les autres ne regardent pas l'écran.</p></div>
    <button class="btn sun" id="go">${btn||`Je suis ${esc(who)}`}</button>`);
  onBack(back||home); $("#go").onclick=onGo;
};

/* =====================================================================
   Boîtes mystère
   ===================================================================== */
/* Lots du plus nul (début) au meilleur (fin) : l'ordre sert de valeur. */
const YT_LOTS = [
  ["🪳","Un cafard dans une boîte d'allumettes"],["🧦","Une chaussette orpheline"],["🪨","Un caillou « collector »"],["🎫","Un ticket de métro déjà utilisé"],
  ["🧹","Un balai sans manche"],["🥒","Un bocal de cornichons géant"],["🩴","Une paire de tongs fluo"],["🦆","Un canard en plastique qui couine"],
  ["🍬","Un an de bonbons à la réglisse"],["🧸","Un ours en peluche de 2 mètres"],["🛴","Une trottinette d'occasion"],["🔊","Une enceinte Bluetooth"],
  ["🍕","Un an de pizzas gratuites"],["📺","Un abonnement streaming d'un an"],["🎮","Une console de jeux dernière génération"],["🏖️","Un week-end à la mer"],
  ["📱","Un téléphone dernier cri"],["🖥️","Un setup gaming complet"],["🏍️","Une moto neuve"],["🗾","Un voyage de deux semaines au Japon"],
  ["🏎️","Une voiture de sport"],["🌍","Un tour du monde"],["🏡","Une maison avec piscine"]
];
const ytStars = v => { const s=Math.max(1,Math.min(5,Math.ceil((v+1)/YT_LOTS.length*5))); return "★".repeat(s)+"☆".repeat(5-s); };
const YT_BOTS = ["Léa","Tom","Inès","Max","Sacha"];

const YtBoites = {
  cfg: store.get("ytb-cfg", { jokers:2, swaps:2 }),
  setup(){
    const n=S.players.length, c=this.cfg, solo=n<3;
    render(`${hdr("Boîtes mystère")}
      <section class="panel"><p style="margin:0">Chaque joueur reçoit une <b>boîte</b> et découvre son lot <b>en secret</b> : un cafard, une console, une voiture… Le <b>Décideur</b>, lui, ne voit pas le sien. Chacun décrit sa boîte (on a le droit de bluffer !), puis le Décideur peut <b>échanger</b> sa boîte avec celle d'un joueur, ou prendre la <b>boîte d'urgence</b> que personne n'a vue.</p>
        <p class="mute small" style="margin:8px 0 0">À la fin, on ouvre tout. Celui qui a le meilleur lot gagne 2 points. Le Décideur change à chaque manche.</p></section>
      ${solo?`<section class="panel"><p style="margin:0">👤 <b>En solo</b> : tu es le Décideur face à 4 joueurs virtuels qui bluffent. Ajoute au moins 3 prénoms avec le bouton 👥 en haut pour jouer en groupe.</p></section>`:""}
      <section class="panel"><p class="label">Jokers « Comparer » du Décideur</p><div class="stepper"><button id="jm" aria-label="Moins">−</button><b>${c.jokers}</b><button id="jp" aria-label="Plus">+</button></div>
        <p class="mute small" style="margin:8px 0 0">Un joker dit si la boîte de quelqu'un est meilleure ou moins bonne que celle du Décideur.</p>
        <p class="label" style="margin-top:16px">Échanges possibles</p><div class="stepper"><button id="sm" aria-label="Moins">−</button><b>${c.swaps}</b><button id="sp" aria-label="Plus">+</button></div></section>
      <button class="btn" id="go">${solo?"Jouer en solo":`C'est parti sur ce téléphone (${n} joueurs)`}</button>
      <button class="btn sun" id="online">📱📱 En ligne, chacun son téléphone</button>`);
    onBack(home); $("#online").onclick=()=>YtBoitesOnline.lobby();
    const save=()=>{ store.set("ytb-cfg",c); SFX.tap(); this.setup(); };
    $("#jm").onclick=()=>{ c.jokers=Math.max(0,c.jokers-1); save(); }; $("#jp").onclick=()=>{ c.jokers=Math.min(5,c.jokers+1); save(); };
    $("#sm").onclick=()=>{ c.swaps=Math.max(1,c.swaps-1); save(); }; $("#sp").onclick=()=>{ c.swaps=Math.min(5,c.swaps+1); save(); };
    $("#go").onclick=()=>{ this.round=0; this.solo=solo; this.newRound(); };
  },
  newRound(){
    const names=this.solo?["Toi",...shuffle(YT_BOTS).slice(0,4)]:[...S.players];
    const dec=this.solo?0:this.round%names.length;
    const lots=shuffle(YT_LOTS.map((_,i)=>i)).slice(0,names.length+1);
    this.sel=null; this.r={ names, dec, hold:names.map((_,i)=>lots[i]), urgence:lots[names.length], urgUsed:false, jokers:this.cfg.jokers, swaps:this.cfg.swaps, log:[], seen:0 };
    this.round++;
    if(this.solo) return this.botTalk();
    this.peekNext();
  },
  /* Tour de découverte : chaque joueur sauf le Décideur regarde sa boîte */
  peekNext(){
    const r=this.r, order=r.names.map((_,i)=>i).filter(i=>i!==r.dec);
    if(r.seen>=order.length) return this.talk();
    const i=order[r.seen];
    ytPass(`Manche ${this.round} · boîte ${r.seen+1}/${order.length}`, r.names[i], `Je suis ${esc(r.names[i])}, ouvrir ma boîte`, ()=>this.peek(i), ()=>this.setup(),
      r.seen===0?`<section class="panel"><p style="margin:0">Le Décideur de cette manche est <b>${esc(r.names[r.dec])}</b>. Cette personne ne regarde pas sa boîte.</p></section>`:"");
  },
  peek(i){ SFX.secret(); const r=this.r, [e,t]=YT_LOTS[r.hold[i]];
    render(`${hdr(esc(r.names[i]))}<p class="note" style="color:var(--red)">Cache ton écran !</p>
      <div class="secret shown pop"><p class="mute" style="margin:0">Ta boîte contient</p><div style="font-size:64px;line-height:1">${e}</div><div class="yt-prize">${esc(t)}</div><div class="yt-stars" style="color:#b8892c">${ytStars(r.hold[i])}</div>
        <p style="margin:0">Le Décideur peut te la prendre. Si ton lot est bon, fais croire qu'il est nul… ou l'inverse !</p></div>
      <button class="btn" id="ok">Fermer ma boîte</button>`);
    onBack(()=>this.peekNext()); $("#ok").onclick=()=>{ r.seen++; this.peekNext(); };
  },
  talk(){ const r=this.r;
    render(`${hdr(`Manche ${this.round}`)}
      <div class="secret shown pop"><p class="mute" style="margin:0">À vous de parler</p><div class="big q" style="font-size:clamp(26px,7vw,36px)">Chacun décrit sa boîte</div>
        <p style="margin:0">Vrai ou bluff, c'est vous qui voyez. ${esc(r.names[r.dec])} pose ses questions, puis prend le téléphone.</p></div>
      <button class="btn sun" id="go">Je suis ${esc(r.names[r.dec])}, je décide</button>`);
    onBack(()=>this.setup()); $("#go").onclick=()=>this.decide();
  },
  /* Solo : les joueurs virtuels annoncent leur boîte (en bluffant parfois) */
  botTalk(){ const r=this.r, N=YT_LOTS.length;
    const say=v=>{ const good=v>=N*.6, mid=v>=N*.35, lie=Math.random()<.35, g=lie?!good:good;
      const G=["Franchement, je la garde !","C'est énorme, je ne lâche rien.","Je suis trop content·e de ma boîte.","Pas touche, elle est parfaite."],
            M=["Bof, c'est correct.","Ça ira, sans plus.","Moyen… mais je peux faire avec."],
            B=["Catastrophe, je veux l'échanger…","C'est nul, prends-la si tu veux.","Je n'en veux pas, sérieux.","Ça sent pas bon là-dedans…"];
      const pool=mid&&!lie&&!good?M:g?G:B; return pool[rnd(pool.length)]; };
    r.talk=r.names.map((_,i)=>i?say(r.hold[i]):"");
    this.decide();
  },
  decide(msg){ const r=this.r, d=r.dec; if(this.sel==="u"&&r.urgUsed) this.sel=null;
    const others=r.names.map((_,i)=>i).filter(i=>i!==d);
    render(`${hdr(this.solo?"Tu es le Décideur":`Décideur : ${esc(r.names[d])}`)}
      ${msg?`<div class="secret ${msg.bad?"imp":"shown"} pop" style="min-height:0;padding:18px"><p style="margin:0;font-weight:700">${msg.t}</p></div>`:""}
      <section class="panel"><p style="margin:0">Tu ne connais pas ta boîte. Il te reste <b>${r.swaps} échange${r.swaps>1?"s":""}</b> et <b>${r.jokers} joker${r.jokers>1?"s":""}</b>.${r.urgUsed?"":" La boîte d'urgence est encore fermée."}</p></section>
      <p class="label" style="text-align:center;margin:0">Touche une boîte, puis choisis</p>
      <div class="yt-boxes">${others.map(i=>`<button class="yt-box ${this.sel===i?"me":""}" data-sel="${i}"><span class="e">📦</span>${esc(r.names[i])}${this.solo&&r.talk?`<small>« ${esc(r.talk[i])} »</small>`:""}</button>`).join("")}${r.urgUsed?"":`<button class="yt-box ${this.sel==="u"?"me":""}" data-sel="u"><span class="e">🆘</span>Boîte d'urgence<small>Personne ne l'a vue</small></button>`}</div>
      ${this.sel!=null?`<div class="yt-acts">
        <button class="btn" id="sw" ${r.swaps?"":"disabled"}>🔄 ${this.sel==="u"?"Prendre la boîte d'urgence":`Échanger avec ${esc(r.names[this.sel])}`}${r.swaps?"":" (plus d'échange)"}</button>
        ${this.sel!=="u"?`<button class="btn alt" id="jk" ${r.jokers?"":"disabled"}>🃏 Joker : comparer avec ma boîte${r.jokers?"":" (plus de joker)"}</button>`:""}</div>`:""}
      <button class="btn sun" id="end">Ouvrir toutes les boîtes</button>`);
    onBack(()=>this.setup());
    app.querySelectorAll("[data-sel]").forEach(b=>b.onclick=()=>{ const k=b.dataset.sel; this.sel=k==="u"?"u":+k; SFX.tap(); this.decide(msg); });
    const jk=$("#jk"); if(jk) jk.onclick=()=>{ const i=this.sel; r.jokers--; SFX.secret(); this.sel=null;
      const better=r.hold[i]>r.hold[d]; this.decide({ t:`🃏 La boîte de ${esc(r.names[i])} est ${better?"<u>meilleure</u>":"<u>moins bonne</u>"} que la tienne.`, bad:!better }); };
    const sw=$("#sw"); if(sw) sw.onclick=()=>{ const k=this.sel; r.swaps--; SFX.flip(); this.sel=null;
      if(k==="u"){ [r.hold[d], r.urgence]=[r.urgence, r.hold[d]]; r.urgUsed=true; r.log.push("Boîte d'urgence");
        return this.decide({ t:"🆘 Tu as pris la boîte d'urgence. Ton ancienne boîte est mise de côté." }); }
      const i=k; [r.hold[d], r.hold[i]]=[r.hold[i], r.hold[d]]; r.log.push(r.names[i]);
      if(this.solo&&r.talk) r.talk[i]="Hé ! Rends-la-moi…";
      this.decide({ t:`🔄 Tu as échangé ta boîte avec ${esc(r.names[i])}.${this.solo?"":` ${esc(r.names[i])} ne sait pas ce qu'il y a dans sa nouvelle boîte.`}` }); };
    $("#end").onclick=()=>this.reveal();
  },
  reveal(){ SFX.reveal(); const r=this.r, d=r.dec, best=Math.max(...r.hold);
    const order=r.names.map((_,i)=>i).sort((a,b)=>r.hold[b]-r.hold[a]);
    const win=order.filter(i=>r.hold[i]===best), dRank=order.indexOf(d)+1;
    if(!this.solo&&!r.scored){ r.scored=1; Score.award(win.map(i=>r.names[i]),2,"Boîtes mystère"); }
    if(this.solo){ const bestS=store.get("ytb-solo",0), pts=r.names.length-dRank; if(pts>bestS) store.set("ytb-solo",pts); }
    const [ue,ut]=YT_LOTS[r.urgence];
    render(`${hdr("On ouvre tout !")}
      <div class="secret ${win.includes(d)?"shown":"imp"} pop" style="min-height:0"><p style="margin:0;font-weight:700">${this.solo?"Toi":esc(r.names[d])} (Décideur)</p><div style="font-size:54px;line-height:1">${YT_LOTS[r.hold[d]][0]}</div><div class="yt-prize">${esc(YT_LOTS[r.hold[d]][1])}</div>
        <p style="margin:0;font-weight:700">${win.includes(d)?"Le meilleur lot de la manche, bravo !":`${dRank}${dRank===1?"er":"e"} sur ${r.names.length}.`}</p></div>
      <div class="yt-boxes">${order.filter(i=>i!==d).map(i=>`<div class="yt-box ${r.hold[i]===best?"best":""}"><span class="e">${YT_LOTS[r.hold[i]][0]}</span>${esc(r.names[i])}<small>${esc(YT_LOTS[r.hold[i]][1])}</small></div>`).join("")}
        <div class="yt-box"><span class="e">${r.urgUsed?"📦":ue}</span>${r.urgUsed?"Ancienne boîte":"Boîte d'urgence"}<small>${esc(ut)}</small></div></div>
      ${this.solo?`<p class="note">Ton meilleur score en solo : ${store.get("ytb-solo",0)} joueur${store.get("ytb-solo",0)>1?"s":""} battu${store.get("ytb-solo",0)>1?"s":""} sur 4.</p>`:`<p class="note">+2 points pour ${win.map(i=>esc(r.names[i])).join(", ")}.</p>`}
      <div class="row"><button class="btn alt" id="menu">Menu</button><button class="btn" id="nx">${this.solo?"Rejouer":"Manche suivante"}</button></div>`);
    onBack(()=>this.setup()); $("#menu").onclick=home; $("#nx").onclick=()=>this.newRound();
  }
};

/* =====================================================================
   L'Intrus
   ===================================================================== */
/* [question de tout le monde, question de l'intrus] : les réponses doivent se ressembler. */
const YT_INTRUS = [
  ["Un pays où tu rêves d'aller ?","Un pays où tu n'irais pour rien au monde ?"],
  ["Un animal que tu aimerais avoir chez toi ?","Un animal qui te fait peur ?"],
  ["Un film que tu pourrais revoir dix fois ?","Un film qui t'a ennuyé·e ?"],
  ["Ce que tu emportes sur une île déserte ?","Ce que tu jetterais par la fenêtre ?"],
  ["Une couleur pour ta future voiture ?","Une couleur que tu détestes porter ?"],
  ["Un métier que tu aimerais faire ?","Un métier que tu ne ferais pour rien au monde ?"],
  ["Un super-pouvoir que tu aimerais avoir ?","Un super-pouvoir complètement inutile ?"],
  ["Le prénom que tu donnerais à un chien ?","Le prénom que tu donnerais à un bateau ?"],
  ["Une célébrité avec qui tu aimerais dîner ?","Une célébrité qui t'agace ?"],
  ["Un sport que tu aimes regarder ?","Un sport où tu serais nul ou nulle ?"],
  ["Une chanson pour mettre l'ambiance ?","Une chanson que tu ne supportes plus ?"],
  ["Un objet que tu as toujours sur toi ?","Un objet que tu perds tout le temps ?"],
  ["Ton émoji préféré ?","Un émoji que tu n'utilises jamais ?"],
  ["Un fruit que tu adores ?","Un fruit que tu n'as jamais goûté ?"],
  ["Ta saison préférée ?","La saison où tu es le plus fatigué·e ?"],
  ["Une ville où tu aimerais vivre ?","Une ville où tu as eu froid ?"],
  ["Un dessin animé de ton enfance ?","Un dessin animé qui te faisait peur ?"],
  ["Un plat que tu sais cuisiner ?","Un plat que tu rates à chaque fois ?"],
  ["Une appli que tu ouvres tous les jours ?","Une appli que tu devrais supprimer ?"],
  ["Un cadeau qui te ferait plaisir ?","Le pire cadeau qu'on puisse offrir ?"],
  ["Un jeu de société que tu adores ?","Un jeu où tu as déjà triché ?"],
  ["Ton plat préféré ?","Un plat que tu mangerais à 3 heures du matin ?"],
  ["Une boisson que tu commandes au bar ?","Une boisson que tu n'as jamais aimée ?"],
  ["Un vêtement que tu portes tout le temps ?","Un vêtement que tu n'oserais jamais porter ?"],
  ["Une destination pour des vacances parfaites ?","Un endroit où tu as passé de mauvaises vacances ?"],
  ["Note de 1 à 10 ton amour pour les pâtes","Note de 1 à 10 ta peur des araignées"],
  ["Note de 1 à 10 tes talents en cuisine","Note de 1 à 10 ton envie d'aller courir demain"],
  ["Note de 1 à 10 ton niveau en danse","Note de 1 à 10 ton niveau de mauvaise foi"],
  ["Sur 10, à quel point tu aimes les surprises ?","Sur 10, à quel point tu es rancunier ou rancunière ?"],
  ["Sur 10, à quel point tu es fêtard ou fêtarde ?","Sur 10, à quel point tu es maniaque ?"],
  ["Combien de verres d'eau tu bois par jour ?","Combien de fois tu te laves les mains par jour ?"],
  ["Combien de parts de pizza tu peux manger d'affilée ?","Combien de jours tu pourrais tenir sans internet ?"],
  ["Combien d'amis proches tu as ?","Combien de pays tu as visités ?"],
  ["Combien de minutes tu mets à te préparer le matin ?","Combien de minutes tu restes sous la douche ?"],
  ["À quelle heure tu te couches le week-end ?","À quelle heure tu dînes le soir ?"],
  ["Combien de fois tu as déménagé ?","Combien de téléphones tu as cassés ?"],
  ["Combien tu dépenserais pour une place de concert (en euros) ?","Combien tu dépenserais pour une paire de baskets (en euros) ?"],
  ["À quel âge tu as eu ton premier téléphone ?","À quel âge tu as arrêté de croire au Père Noël ?"],
  ["Montre la personne qui ferait le meilleur prof","Montre la personne qui serait le pire chauffeur"],
  ["Montre la personne la plus gourmande","Montre la personne la plus souvent en retard"],
  ["Montre la personne qui survivrait sur une île déserte","Montre la personne qui s'endort en premier en soirée"],
  ["Montre la personne la plus romantique","Montre la personne la plus têtue"],
  ["Montre la personne qui deviendra riche","Montre la personne qui dépense le plus"],
  ["Montre la personne la plus drôle","Montre la personne qui ferait le pire colocataire"],
  ["Montre la personne qui deviendra célèbre","Montre la personne qui se perdrait en forêt"]
];
const YtIntrus = { deck:deckOf("yti",YT_INTRUS),
  setup(){
    render(`${hdr("L'Intrus")}
      <section class="panel"><p style="margin:0">Chacun lit sa question <b>en secret</b>. Tout le monde a la même… sauf <b>l'intrus</b>, qui a une question proche et <b>ne sait pas</b> qu'elle est l'intrus.</p>
        <p style="margin:8px 0 0">Au signal, tout le monde répond <b>en même temps</b> (à voix haute, ou en montrant quelqu'un du doigt). Ensuite on découvre la vraie question, on débat et on vote.</p>
        <p class="mute small" style="margin:8px 0 0">Intrus démasqué : +1 point pour les autres. Intrus pas trouvé : +2 points pour l'intrus.</p></section>
      <button class="btn" id="go">C'est parti (${S.players.length} joueurs)</button>`);
    onBack(home); $("#go").onclick=()=>this.deal();
  },
  deal(){ this.q=this.deck.draw(); this.imp=rnd(S.players.length); this.k=0; this.next(); },
  next(){ const P=S.players;
    if(this.k>=P.length) return this.answer();
    ytPass(`Question ${this.k+1}/${P.length}`, P[this.k], `Je suis ${esc(P[this.k])}, voir ma question`, ()=>this.show(), ()=>this.setup());
  },
  show(){ SFX.secret(); const p=S.players[this.k], q=this.q[this.k===this.imp?1:0];
    render(`${hdr(esc(p))}<p class="note" style="color:var(--red)">Cache ton écran !</p>
      <div class="secret shown pop"><p class="mute" style="margin:0">Ta question</p><div class="big q" style="font-size:clamp(26px,7.5vw,38px)">${esc(q)}</div><p style="margin:0">Retiens-la et prépare ta réponse dans ta tête.</p></div>
      <button class="btn" id="ok">Cacher</button>`);
    onBack(()=>this.next()); $("#ok").onclick=()=>{ this.k++; this.next(); };
  },
  answer(){
    render(`${hdr("Tout le monde répond")}
      <div class="secret shown pop"><div class="big" id="cd">3</div><p style="margin:0;font-weight:700">Au top, tout le monde donne sa réponse en même temps !</p></div>
      <button class="btn sun" id="go">Voir la vraie question</button>`);
    onBack(()=>this.setup()); let n=3; const cd=$("#cd"); SFX.tick();
    const id=setInterval(()=>{ n--; if(n>0){ cd.textContent=n; SFX.tick(); } else { cd.textContent="Top !"; SFX.good(); clearInterval(id); } },900); TIMERS.push(id);
    $("#go").onclick=()=>this.debate();
  },
  debate(){ SFX.reveal();
    render(`${hdr("Qui est l'intrus ?")}
      <div class="secret shown pop"><p class="mute" style="margin:0">La question de tout le monde était</p><div class="big q" style="font-size:clamp(26px,7.5vw,38px)">${esc(this.q[0])}</div><p style="margin:0">Une réponse ne colle pas ? Débattez, puis votez en montrant l'intrus du doigt.</p></div>
      <button class="btn sun" id="go">Révéler l'intrus</button>`);
    onBack(()=>this.setup()); $("#go").onclick=()=>this.reveal();
  },
  reveal(){ SFX.reveal(); const imp=S.players[this.imp];
    render(`${hdr("Révélation")}
      <div class="secret imp pop"><p style="margin:0;font-weight:700">L'intrus était</p><div class="big who">${esc(imp)}</div><p style="margin:0">Sa question : « ${esc(this.q[1])} »</p></div>
      <p class="label" style="text-align:center">Le groupe l'a-t-il trouvé ?</p>
      <div class="row"><button class="btn" id="yes">Oui, démasqué</button><button class="btn alt" id="no">Non, raté</button></div>`);
    onBack(()=>this.setup());
    const done=()=>{ render(`${hdr("L'Intrus")}<div class="secret shown pop"><div class="big">Manche suivante ?</div><p class="mute" style="margin:0">Un nouvel intrus est tiré au sort à chaque manche.</p></div><div class="row"><button class="btn alt" id="menu">Menu</button><button class="btn" id="nx">Nouvelle manche</button></div>`);
      onBack(()=>this.setup()); $("#menu").onclick=home; $("#nx").onclick=()=>this.deal(); };
    $("#yes").onclick=()=>{ Score.award(S.players.filter(p=>p!==imp),1,"L'Intrus"); done(); };
    $("#no").onclick=()=>{ Score.award([imp],2,"L'Intrus"); done(); };
  }
};

/* =====================================================================
   Trouve la règle
   ===================================================================== */
const ytNorm = w => w.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/œ/g,"oe").replace(/æ/g,"ae").replace(/[^a-z]/g,"");
const YT_VOY = new Set("aeiouy");
const YT_RULES = [
  ["Le mot contient la lettre A", w=>w.includes("a")],
  ["Le mot contient la lettre O", w=>w.includes("o")],
  ["Le mot contient la lettre R", w=>w.includes("r")],
  ["Le mot ne contient pas la lettre E", w=>!w.includes("e")],
  ["Le mot commence par une voyelle", w=>YT_VOY.has(w[0])],
  ["Le mot finit par une voyelle", w=>YT_VOY.has(w[w.length-1])],
  ["Le mot a exactement 5 lettres", w=>w.length===5],
  ["Le mot a au moins 7 lettres", w=>w.length>=7],
  ["Le mot a moins de 5 lettres", w=>w.length<5],
  ["Le mot a un nombre pair de lettres", w=>w.length%2===0],
  ["Le mot a deux lettres identiques qui se suivent", w=>/(.)\1/.test(w)],
  ["Le mot commence par une lettre entre A et M", w=>w[0]<="m"],
  ["Le mot a exactement 2 voyelles", w=>[...w].filter(c=>YT_VOY.has(c)).length===2],
  ["Le mot finit par la lettre E", w=>w.endsWith("e")],
  ["Le mot contient « ou »", w=>w.includes("ou")]
];
const YT_MOTS = "chat chien maison soleil pomme banane voiture avion table chaise livre stylo fleur arbre mer plage montagne neige pluie lune étoile pizza fromage gâteau chocolat café thé lait pain beurre orange citron fraise cerise tomate carotte salade poisson oiseau cheval lapin souris tigre lion ours loup girafe zèbre éléphant tortue serpent requin baleine dauphin abeille papillon fourmi hibou canard poule vache cochon mouton guitare piano tambour violon trompette ballon vélo moto bateau train fusée camion taxi bus métro école livre cahier crayon gomme règle sac clé porte fenêtre lampe bougie miroir lit coussin tapis rideau jardin forêt rivière lac désert île volcan nuage orage vent arc ciel feu glace sable caillou plume rose tulipe sapin palmier herbe feuille robot fantôme pirate sorcière dragon licorne roi reine prince château épée bouclier trésor carte boussole montre téléphone ordinateur écran radio photo film musique danse fête cadeau bonbon sucre sel poivre soupe riz pâtes frites burger kebab sushi crêpe gaufre glace yaourt melon kiwi ananas mangue poire raisin noix olive oignon ail chapeau bonnet écharpe gant chaussure botte jupe robe pull veste manteau pyjama lunettes bague collier parfum savon brosse peigne serviette douche bain cuisine salon chambre grenier cave balcon toit mur pont tour route rue ville village pays".split(" ").filter((w,i,a)=>a.indexOf(w)===i);
const YtRegle = {
  setup(){
    const n=S.players.length;
    render(`${hdr("Trouve la règle")}
      <section class="panel"><p style="margin:0">Le téléphone choisit une <b>règle secrète</b> sur les mots (par exemple : « le mot contient un R »). Il vous montre quelques exemples, puis à tour de rôle chacun <b>propose un mot</b> : le téléphone dit s'il respecte la règle ✅ ou pas ❌.</p>
        <p style="margin:8px 0 0">Quand tu penses avoir compris, choisis « J'ai trouvé ! » et devine la règle parmi 6 propositions. Une erreur, et tu ne peux plus deviner pendant cette manche.</p>
        <p class="mute small" style="margin:8px 0 0">${n>1?"Le premier qui trouve gagne 2 points.":"En solo : trouve la règle en proposant le moins de mots possible."}</p></section>
      <button class="btn" id="go">${n>1?`C'est parti (${n} joueurs)`:"Jouer en solo"}</button>`);
    onBack(home); $("#go").onclick=()=>this.start();
  },
  start(){
    const k=rnd(YT_RULES.length), f=YT_RULES[k][1], ok=shuffle(YT_MOTS).filter(w=>f(ytNorm(w))), ko=shuffle(YT_MOTS).filter(w=>!f(ytNorm(w)));
    this.r={ k, f, log:[...ok.slice(0,2).map(w=>({w,ok:true})), {w:ko[0],ok:false}], turn:0, out:[], tries:0 };
    this.play();
  },
  who(){ const P=S.players; if(P.length<2) return ""; const r=this.r; for(let s=0;s<P.length;s++){ const i=(r.turn+s)%P.length; if(!r.out.includes(i)){ r.turn=i; return P[i]; } } return null; },
  play(msg){ const r=this.r, p=this.who();
    if(p===null) return this.end(null);
    render(`${hdr("Trouve la règle")}
      ${p?`<p class="dz-turn" style="text-align:center;font:600 20px Fredoka,sans-serif">À <b style="color:var(--gold)">${esc(p)}</b> de proposer un mot</p>`:""}
      ${msg?`<div class="secret ${msg.ok?"shown":"imp"} pop" style="min-height:0;padding:16px"><p style="margin:0;font-weight:700">${msg.t}</p></div>`:""}
      <section class="panel"><p class="label">Mots testés</p><ul class="yt-log">${r.log.map(x=>`<li class="${x.ok?"ok":"ko"}">${x.ok?"✅":"❌"} ${esc(x.w)}</li>`).join("")}</ul></section>
      <form class="add" id="f"><input type="text" id="w" maxlength="24" placeholder="Propose un mot" autocomplete="off" autocapitalize="none" enterkeyhint="go" aria-label="Mot à tester"><button class="btn">Tester</button></form>
      <button class="btn sun" id="guess">💡 J'ai trouvé la règle !</button>
      ${S.players.length<2?`<p class="note">${r.tries} mot${r.tries>1?"s":""} proposé${r.tries>1?"s":""}</p>`:""}
      <button class="btn alt" id="give">Abandonner et voir la règle</button>`);
    onBack(()=>this.setup());
    const inp=$("#w"); setTimeout(()=>{ try{ inp.focus(); }catch(e){} },50);
    $("#f").onsubmit=e=>{ e.preventDefault(); const raw=inp.value.trim(), w=ytNorm(raw); if(w.length<2){ inp.focus(); return; }
      if(r.log.some(x=>ytNorm(x.w)===w)) return this.play({ t:`« ${esc(raw)} » a déjà été testé.`, ok:false });
      const ok=r.f(w); r.log.push({ w:raw, ok }); r.tries++; ok?SFX.good():SFX.bad();
      if(S.players.length>1) r.turn=(r.turn+1)%S.players.length;
      this.play({ t:`${ok?"✅":"❌"} « ${esc(raw)} » ${ok?"respecte":"ne respecte pas"} la règle.`, ok }); };
    $("#guess").onclick=()=>this.guess(p);
    $("#give").onclick=()=>this.end(null);
  },
  guess(p){ const r=this.r;
    if(!r.opts){ const others=shuffle(YT_RULES.map((_,i)=>i).filter(i=>i!==r.k)); r.opts=shuffle([r.k,...others.slice(0,5)]); }
    render(`${hdr(p?`${esc(p)} devine`:"Quelle est la règle ?")}
      <section class="panel"><p style="margin:0">Choisis la règle secrète. ${p?"Si tu te trompes, tu ne peux plus deviner pendant cette manche.":""}</p></section>
      <div class="yt-ans">${r.opts.map(i=>`<button data-r="${i}">${esc(YT_RULES[i][0])}</button>`).join("")}</div>
      <button class="btn alt" id="cancel">Revenir aux mots</button>`);
    onBack(()=>this.play()); $("#cancel").onclick=()=>this.play();
    app.querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>{ const i=+b.dataset.r;
      /* Une autre règle qui colle avec tous les mots testés compte aussi : on ne peut pas exiger de deviner l'indevinable. */
      const fits=r.log.every(x=>YT_RULES[i][1](ytNorm(x.w))===x.ok);
      if(i===r.k||(fits&&r.log.length>=8)) return this.end(p||"solo", i);
      SFX.bad();
      if(p){ r.out.push(S.players.indexOf(p)); r.opts=r.opts.filter(x=>x!==i); r.turn=(r.turn+1)%S.players.length; return this.play({ t:`❌ Raté, ${esc(p)} ! Tu ne peux plus deviner pendant cette manche.`, ok:false }); }
      r.opts=r.opts.filter(x=>x!==i); r.tries+=3; this.play({ t:"❌ Ce n'est pas la règle. Pénalité : +3 mots.", ok:false }); });
  },
  end(winner, picked){ const r=this.r; winner?SFX.win():SFX.reveal();
    if(winner&&winner!=="solo") Score.award([winner],2,"Trouve la règle");
    let best=store.get("ytr-best",0); if(winner==="solo"&&(!best||r.tries<best)){ best=r.tries; store.set("ytr-best",best); }
    render(`${hdr("La règle")}
      <div class="secret ${winner?"shown":"imp"} pop"><p style="margin:0;font-weight:700">${winner==="solo"?`Trouvé en ${r.tries} mot${r.tries>1?"s":""} !`:winner?`${esc(winner)} a trouvé !`:"Personne n'a trouvé"}</p><div class="big q" style="font-size:clamp(24px,7vw,34px)">${esc(YT_RULES[r.k][0])}</div>
        ${picked!=null&&picked!==r.k?`<p style="margin:0">Ta réponse (« ${esc(YT_RULES[picked][0])} ») marchait aussi avec tous les mots testés : elle compte !</p>`:""}</div>
      ${winner==="solo"?`<p class="note">Ton record : ${best} mot${best>1?"s":""}.</p>`:""}
      <div class="row"><button class="btn alt" id="menu">Menu</button><button class="btn" id="nx">Nouvelle règle</button></div>`);
    onBack(()=>this.setup()); $("#menu").onclick=home; $("#nx").onclick=()=>this.start();
  }
};

/* =====================================================================
   Cent pour cent
   ===================================================================== */
const YT_CENT = [
  "Le meilleur parfum de glace","Le pire prénom pour un chien","Le meilleur film de tous les temps","Le plat parfait pour un dimanche soir",
  "La meilleure excuse pour arriver en retard","Le pire cadeau d'anniversaire","Le meilleur super-pouvoir","Le meilleur nom pour un groupe de musique",
  "La pire phrase pour draguer","Le meilleur endroit pour des vacances","La meilleure garniture de pizza","Le métier le plus cool du monde",
  "La chose la plus utile à emporter sur une île déserte","Le pire endroit pour avoir le hoquet","La meilleure chanson pour danser","Le meilleur dessert",
  "Le pire job d'été","La meilleure invention de l'histoire","Le pire légume","Le meilleur animal de compagnie",
  "Le pire moment pour éternuer","Ce qu'il faut absolument avoir à une soirée","La meilleure façon de dépenser 1 000 €","Le meilleur dessin animé",
  "La meilleure chose à faire un jour de pluie","Le pire endroit pour un premier rendez-vous","La boisson parfaite en été","Le nom parfait pour un poisson rouge",
  "Le pire message à envoyer à son patron","La meilleure blague en un mot","Le meilleur jeu vidéo","Le sport le plus fun à regarder",
  "Ce qu'on ne devrait jamais dire à un mariage","La meilleure raison de rester au lit","Le pire goût de chips imaginable","Le meilleur slogan pour cette soirée",
  "Le titre du film de ta vie","Le pire superpouvoir possible","Le meilleur repas au fast-food","Le cri de guerre de notre groupe"
];
const YtCent = { deck:deckOf("ytc",YT_CENT),
  setup(){
    render(`${hdr("Cent pour cent")}
      <section class="panel"><p style="margin:0">Une question pour tout le monde, par exemple « le meilleur parfum de glace ». Chacun écrit <b>sa réponse en secret</b> sur le téléphone.</p>
        <p style="margin:8px 0 0">Ensuite toutes les réponses s'affichent sans les prénoms, et chacun vote <b>en secret</b> pour sa préférée (pas la sienne). Le but : faire l'unanimité !</p>
        <p class="mute small" style="margin:8px 0 0">1 point par vote reçu. 100 % des votes : 3 points de bonus.</p></section>
      <button class="btn" id="go">C'est parti (${S.players.length} joueurs)</button>`);
    onBack(home); $("#go").onclick=()=>this.start();
  },
  start(){ this.q=this.deck.draw(); this.ans=[]; this.votes=[]; this.k=0; this.write(); },
  write(){ const P=S.players;
    if(this.k>=P.length){ this.k=0; this.order=shuffle(P.map((_,i)=>i)); return this.vote(); }
    ytPass(`Réponses ${this.k+1}/${P.length}`, P[this.k], `Je suis ${esc(P[this.k])}, écrire ma réponse`, ()=>this.form(), ()=>this.setup(),
      this.k===0?`<div class="secret shown pop" style="min-height:0;padding:18px"><p class="mute" style="margin:0">La question</p><div class="big q" style="font-size:clamp(24px,7vw,34px)">${esc(this.q)}</div></div>`:"");
  },
  form(){ const p=S.players[this.k];
    render(`${hdr(esc(p))}<p class="note" style="color:var(--red)">Cache ton écran !</p>
      <div class="secret shown pop" style="min-height:0;padding:18px"><div class="big q" style="font-size:clamp(24px,7vw,34px)">${esc(this.q)}</div></div>
      <textarea class="yt-in" id="a" maxlength="80" placeholder="Ta réponse"></textarea>
      <button class="btn" id="ok">Valider ma réponse</button>`);
    onBack(()=>this.write()); const a=$("#a"); setTimeout(()=>{ try{ a.focus(); }catch(e){} },50);
    $("#ok").onclick=()=>{ const v=a.value.trim(); if(!v){ a.focus(); return; } this.ans[this.k]=v; SFX.tap(); this.k++; this.write(); };
  },
  vote(){ const P=S.players;
    if(this.k>=P.length) return this.results();
    ytPass(`Votes ${this.k+1}/${P.length}`, P[this.k], `Je suis ${esc(P[this.k])}, voter`, ()=>this.ballot(), ()=>this.setup());
  },
  ballot(){ const me=this.k, p=S.players[me];
    render(`${hdr(`${esc(p)} vote`)}<p class="note" style="color:var(--red)">Vote en secret !</p>
      <section class="panel"><p class="label">${esc(this.q)}</p><p class="mute small" style="margin:0">Touche ta réponse préférée. Ta propre réponse est grisée.</p></section>
      <div class="yt-ans">${this.order.map(i=>`<button data-v="${i}" ${i===me?"disabled":""}>${esc(this.ans[i])}${i===me?" (toi)":""}</button>`).join("")}</div>`);
    onBack(()=>this.vote());
    app.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>{ this.votes[me]=+b.dataset.v; SFX.tap(); this.k++; this.vote(); });
  },
  results(){ SFX.reveal(); const P=S.players, cnt=P.map(()=>0);
    this.votes.forEach(v=>{ if(v!=null) cnt[v]++; });
    const order=P.map((_,i)=>i).sort((a,b)=>cnt[b]-cnt[a]), full=order.filter(i=>cnt[i]===P.length-1);
    if(!this.scored||this.scored!==this.q){ this.scored=this.q;
      order.forEach(i=>{ if(cnt[i]) Score.add(P[i],cnt[i],"Cent pour cent"); }); full.forEach(i=>Score.add(P[i],3,"Cent pour cent")); if(typeof Score.fab==="function") Score.fab(); }
    const top=cnt[order[0]];
    render(`${hdr("Résultats")}
      ${full.length?`<div class="secret shown pop" style="min-height:0"><div class="big">💯 100 % !</div><p style="margin:0;font-weight:700">${full.map(i=>esc(P[i])).join(", ")} fait l'unanimité : +3 points de bonus.</p></div>`:""}
      <section class="panel"><p class="label">${esc(this.q)}</p>
        <ul class="list yt-res">${order.map(i=>`<li class="${cnt[i]===top&&top>0?"top":""}"><span>« ${esc(this.ans[i])} »<br><small class="mute">${esc(P[i])}</small></span><b>${Math.round(cnt[i]/(P.length-1)*100)} %</b></li>`).join("")}</ul></section>
      <p class="note">Chaque vote reçu rapporte 1 point au classement de la soirée.</p>
      <div class="row"><button class="btn alt" id="menu">Menu</button><button class="btn" id="nx">Question suivante</button></div>`);
    onBack(()=>this.setup()); $("#menu").onclick=home; $("#nx").onclick=()=>this.start();
  }
};

/* =====================================================================
   Vrai ou fake
   ===================================================================== */
/* [anecdote, vraie ?, explication] */
const YT_VF = [
  ["Les pieuvres ont trois cœurs.",true,"Deux cœurs envoient le sang vers les branchies, le troisième vers le reste du corps."],
  ["La tour Eiffel est un peu plus haute en été qu'en hiver.",true,"Le métal se dilate avec la chaleur : elle peut gagner une quinzaine de centimètres."],
  ["Les flamants roses sont roses à cause de ce qu'ils mangent.",true,"Les petites crevettes et les algues qu'ils mangent contiennent des pigments roses."],
  ["Sur Vénus, un jour dure plus longtemps qu'une année.",true,"Vénus tourne très lentement sur elle-même : un tour complet prend plus de temps qu'un tour du Soleil."],
  ["Les bananes sont très légèrement radioactives.",true,"Elles contiennent du potassium, dont une petite partie est naturellement radioactive. C'est sans danger."],
  ["Les koalas peuvent dormir jusqu'à 20 heures par jour.",true,"Les feuilles d'eucalyptus apportent très peu d'énergie, alors ils dorment énormément."],
  ["Il y a plus d'arbres sur Terre que d'étoiles dans notre galaxie.",true,"On estime environ 3 000 milliards d'arbres, contre quelques centaines de milliards d'étoiles dans la Voie lactée."],
  ["Les loutres de mer se tiennent par la patte pour dormir.",true,"Elles évitent ainsi d'être séparées par le courant pendant leur sommeil."],
  ["Botaniquement, la banane est une baie, mais pas la fraise.",true,"La fraise est un « faux fruit » : ses vrais fruits sont les petits grains à sa surface."],
  ["Un éclair est plus chaud que la surface du Soleil.",true,"Un éclair peut atteindre environ 30 000 °C, contre environ 5 500 °C à la surface du Soleil."],
  ["Les dauphins dorment avec une moitié du cerveau éveillée.",true,"Ils doivent continuer à remonter respirer, alors une moitié du cerveau reste en alerte."],
  ["Les requins existaient avant les arbres.",true,"Les premiers requins sont apparus il y a environ 400 millions d'années, avant les premiers arbres."],
  ["Cléopâtre a vécu plus près de notre époque que de la construction de la grande pyramide.",true,"La grande pyramide a environ 2 500 ans de plus qu'elle. Entre Cléopâtre et nous, il y a environ 2 000 ans."],
  ["L'animal national de l'Écosse est la licorne.",true,"La licorne figure sur les armoiries de l'Écosse depuis le Moyen Âge."],
  ["Le mot « robot » vient du tchèque.",true,"Il a été popularisé par une pièce de théâtre tchèque de 1920. « Robota » y désigne le travail forcé."],
  ["Le miel peut se conserver pendant des milliers d'années.",true,"Des archéologues ont trouvé du miel encore comestible dans des tombes égyptiennes."],
  ["La tour Eiffel devait être démontée après une vingtaine d'années.",true,"Elle a été sauvée notamment parce qu'elle servait d'antenne pour la radio."],
  ["Le cœur d'une crevette se trouve dans sa tête.",true,"Ses organes vitaux sont regroupés dans la partie avant de son corps, sous la carapace de la tête."],
  ["Napoléon était beaucoup plus petit que les hommes de son époque.",false,"Il mesurait environ 1,68 m, dans la moyenne de l'époque. Sa réputation vient surtout de la propagande anglaise."],
  ["Les poissons rouges n'ont que 3 secondes de mémoire.",false,"Des expériences montrent qu'ils retiennent des choses pendant des semaines, voire des mois."],
  ["La Grande Muraille de Chine se voit à l'œil nu depuis la Lune.",false,"Elle est bien trop étroite : même depuis l'orbite de la Terre, on la distingue très difficilement."],
  ["On n'utilise que 10 % de notre cerveau.",false,"Les examens du cerveau montrent que toutes ses zones servent, à des moments différents."],
  ["Les chauves-souris sont aveugles.",false,"Elles voient très bien. Beaucoup utilisent en plus l'écholocation pour chasser la nuit."],
  ["La foudre ne tombe jamais deux fois au même endroit.",false,"Elle frappe souvent les mêmes points hauts : l'Empire State Building est touché des dizaines de fois par an."],
  ["Les autruches cachent leur tête dans le sable quand elles ont peur.",false,"Elles s'aplatissent au sol ou s'enfuient en courant très vite. Elles ne s'enterrent pas la tête."],
  ["Les taureaux deviennent furieux à cause de la couleur rouge.",false,"Ils voient mal le rouge : c'est le mouvement de la cape qui les excite."],
  ["Le sang est bleu dans nos veines.",false,"Il est toujours rouge, plus foncé dans les veines. Les veines paraissent bleues à cause de la peau."],
  ["Les ongles et les cheveux continuent de pousser après la mort.",false,"La peau se rétracte en séchant, ce qui donne l'impression qu'ils ont poussé."],
  ["On avale en moyenne 8 araignées par an en dormant.",false,"C'est une légende : une araignée évite un humain qui respire et bouge."],
  ["Einstein était nul en maths à l'école.",false,"Il excellait en mathématiques dès l'adolescence. La rumeur vient d'un malentendu sur un système de notes."],
  ["Les Vikings portaient des casques à cornes.",false,"Aucun casque à cornes viking n'a été retrouvé. L'image vient des costumes d'opéra du XIXe siècle."],
  ["Un chewing-gum avalé reste 7 ans dans l'estomac.",false,"Le corps ne le digère pas, mais il est évacué en quelques jours comme le reste."],
  ["Le Sahara est le plus grand désert du monde.",false,"Le plus grand désert est l'Antarctique : un désert, c'est un endroit où il ne tombe presque pas de précipitations."],
  ["La Joconde a des sourcils bien dessinés.",false,"Elle n'a pas de sourcils visibles. Ils ont peut-être disparu lors d'anciens nettoyages du tableau."],
  ["Les manchots n'ont pas de genoux.",false,"Ils en ont ! Leurs genoux sont simplement cachés sous leurs plumes et leur peau."],
  ["Le croissant a été inventé en France.",false,"Il descend d'une viennoiserie autrichienne, le kipferl, arrivée en France au XIXe siècle."]
];
const YtVraiFake = { deck:deckOf("ytvf",YT_VF),
  setup(){
    const n=S.players.length;
    render(`${hdr("Vrai ou fake")}
      <section class="panel"><p style="margin:0">Une anecdote incroyable s'affiche. ${n>1?"Tout le monde vote en même temps : pouce en l'air pour <b>vrai</b>, pouce en bas pour <b>fake</b>. Puis on révèle, et on touche les prénoms de ceux qui avaient raison pour leur donner 1 point.":"Vrai ou fake ? Réponds, puis découvre l'explication. 10 anecdotes par partie."}</p></section>
      <button class="btn" id="go">${n>1?"C'est parti":"Jouer en solo"}</button>`);
    onBack(home); $("#go").onclick=()=>{ this.n=0; this.ok=0; this.next(); };
  },
  next(){ const solo=S.players.length<2;
    if(solo&&this.n>=10) return this.soloEnd();
    this.cur=this.deck.draw(); this.n++;
    render(`${hdr(solo?`Anecdote ${this.n}/10`:`Anecdote ${this.n}`)}
      <div class="secret shown pop"><p class="mute" style="margin:0">Vrai ou fake ?</p><div class="big q" style="font-size:clamp(24px,7vw,34px)">${esc(this.cur[0])}</div></div>
      ${solo?`<div class="yt-vf"><button class="btn" id="v" style="background:#1f8a5c;box-shadow:0 4px 0 #136140">👍 Vrai</button><button class="btn" id="f">👎 Fake</button></div>`
        :`<p class="note">3… 2… 1… votez avec le pouce !</p><button class="btn sun" id="rev">Révéler</button>`}`);
    onBack(()=>this.setup());
    if(solo){ $("#v").onclick=()=>this.reveal(true); $("#f").onclick=()=>this.reveal(false); } else $("#rev").onclick=()=>this.reveal(null);
  },
  reveal(ans){ const [t,v,why]=this.cur, solo=ans!==null, right=solo&&ans===v; if(right) this.ok++;
    solo?(right?SFX.good():SFX.bad()):SFX.reveal(); this.picked=new Set();
    render(`${hdr(v?"C'est vrai !":"C'est fake !")}
      <div class="secret ${v?"shown":"imp"} pop" style="min-height:0"><div class="big">${v?"✅ Vrai":"❌ Fake"}</div><p style="margin:0;font-weight:700">${esc(t)}</p><p style="margin:0">${esc(why)}</p></div>
      ${solo?`<p class="note">${right?"Bien joué !":"Raté !"} Score : ${this.ok}/${this.n}</p>`
        :`<section class="panel"><p class="label">Qui avait raison ? (+1 point)</p><div class="chips">${S.players.map((p,i)=>`<button class="chip" data-p="${i}">${esc(p)}</button>`).join("")}</div></section>`}
      <div class="row"><button class="btn alt" id="menu">Menu</button><button class="btn" id="nx">${solo&&this.n>=10?"Voir mon score":"Anecdote suivante"}</button></div>`);
    onBack(()=>this.setup()); $("#menu").onclick=()=>{ this.give(); home(); };
    app.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>{ const i=+b.dataset.p; this.picked.has(i)?this.picked.delete(i):this.picked.add(i); b.classList.toggle("on"); SFX.tap(); });
    $("#nx").onclick=()=>{ this.give(); this.next(); };
  },
  give(){ if(this.picked&&this.picked.size){ Score.award([...this.picked].map(i=>S.players[i]),1,"Vrai ou fake"); this.picked=new Set(); } },
  soloEnd(){ SFX.win(); const best=Math.max(store.get("ytvf-best",0),this.ok); store.set("ytvf-best",best);
    render(`${hdr("Score final")}
      <div class="secret shown pop"><div class="big">${this.ok}/10</div><p style="margin:0;font-weight:700">${this.ok>=8?"Incollable !":this.ok>=5?"Pas mal du tout.":"Les fake news t'ont eu…"}</p><p class="mute" style="margin:0">Ton record : ${best}/10</p></div>
      <div class="row"><button class="btn alt" id="menu">Menu</button><button class="btn" id="nx">Rejouer</button></div>`);
    onBack(()=>this.setup()); $("#menu").onclick=home; $("#nx").onclick=()=>{ this.n=0; this.ok=0; this.next(); };
  }
};

/* =====================================================================
   Boîtes mystère en ligne : chacun voit sa boîte sur son propre téléphone.
   Même salon que la Mafia en ligne (présence MQTT, games/room.js). Le téléphone qui crée la partie fait l'hôte :
   il tire les lots et applique les choix du Décideur. Chaque lot est chiffré pour un seul téléphone (PKC, poker-online.js).
   ===================================================================== */
const YtBoitesOnline = {
  MIN: 3,
  lobby(msg){
    const nm=store.get("bac-name","");
    render(`${hdr("Boîtes mystère en ligne")}
      <section class="panel"><p style="margin:0">Chacun joue sur <b>son propre téléphone</b> : ta boîte s'ouvre en secret sur ton écran, et le Décideur échange depuis le sien. Quelqu'un crée la partie et donne le code aux autres.</p>
        <p class="mute small" style="margin:8px 0 0">3 à 12 joueurs. Le téléphone qui crée la partie doit rester ouvert (la personne qui l'utilise joue aussi).</p></section>
      ${msg?`<section class="panel" style="border-color:var(--red)"><p style="margin:0">${msg}</p></section>`:""}
      <section class="panel"><p class="label">Ton prénom</p><input type="text" id="me" maxlength="16" value="${esc(nm)}" placeholder="Ton prénom" autocomplete="off"></section>
      <button class="btn sun" id="create">Créer une partie</button>
      <section class="panel"><p class="label">Rejoindre une partie</p><form class="add" id="jf"><input type="text" id="code" maxlength="6" placeholder="Code" autocomplete="off" autocapitalize="characters" style="text-transform:uppercase;letter-spacing:4px;font-weight:800"><button class="btn">Rejoindre</button></form></section>
      <p class="note">Il faut une connexion internet. Envoie le lien de l'appli à tes amis pour qu'ils rejoignent.</p>`);
    onBack(()=>YtBoites.setup());
    const getName=()=>{ const v=$("#me").value.trim(); if(!v){ $("#me").focus(); $("#me").placeholder="Écris ton prénom d'abord"; return null; } store.set("bac-name",v); return v; };
    $("#create").onclick=()=>{ const n=getName(); if(!n) return; this.connect(Array.from({length:4},()=>"ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[rnd(32)]).join(""), n, true); };
    $("#jf").onsubmit=e=>{ e.preventDefault(); const n=getName(); if(!n) return; const c=$("#code").value.toUpperCase().replace(/[^A-Z0-9]/g,""); if(c.length<4){ $("#code").focus(); return; } this.connect(c,n,false); };
  },
  async connect(code, name, host){
    render(`${hdr("Connexion…")}<div class="secret pop"><div class="big">Partie ${esc(code)}</div><p class="mute" style="margin:0">Connexion en cours…</p></div>`);
    onBack(()=>this.quit());
    if(!(window.crypto&&crypto.subtle)) return this.lobby("Ton navigateur ne permet pas de cacher les boîtes. Ouvre l'appli depuis son adresse https, ou joue sur un seul téléphone.");
    let pub; try{ pub=await PKC.init(); }catch(e){ return this.lobby("Ton navigateur ne permet pas de cacher les boîtes. Mets-le à jour ou joue sur un seul téléphone."); }
    const R=await BacOnline.getRoom();
    if(!R) return this.lobby("Le mode en ligne n'est pas disponible ici. Vérifie ta connexion internet et réessaie.");
    try{ this.rm=await R.join("boites-"+code.toLowerCase()); }catch(e){ return this.lobby("Impossible de rejoindre la partie. Vérifie ta connexion internet, puis réessaie."); }
    Object.assign(this, { code, name, host, key:"", P:null, pGen:-1, decrypting:null, q:Promise.resolve(), sel:null, sentAct:-1 });
    this.me=this.rm.peers().find(p=>p.isMe).peer;
    if(host){ this.st={ phase:"lobby", seats:[], round:0, dec:0, gen:0, seq:0, enc:{}, actN:0, swaps:0, jokers:0, urgUsed:false, log:[], reveal:null, cfg:{ ...YtBoites.cfg } }; this.priv=null; }
    this.pres({ n:name, h:host, pk:pub, st:host?this.st:null, act:null });
    this.unsub=this.rm.onPeers(()=>this.update());
    this.update();
  },
  pres(p){ if(this.rm) this.rm.presence(p).catch(()=>{}); },
  quit(){ try{ this.unsub&&this.unsub(); this.rm&&this.rm.leave(); }catch(e){} this.rm=null; this.unsub=null; this.st=null; this.priv=null; YtBoites.setup(); },
  players(){ return (this.rm?this.rm.peers():[]).filter(p=>p.presence&&typeof p.presence.n==="string"&&p.presence.pk).slice(0,12); },
  hostPeer(){ const hs=this.players().filter(p=>p.presence.h&&p.presence.st); hs.sort((a,b)=>a.peer<b.peer?-1:1); return hs[0]; },
  state(){ if(this.host) return this.st; const h=this.hostPeer(); return h?h.presence.st:null; },
  publish(){ this.st.seq=(this.st.seq||0)+1; this.pres({ st:this.st }); this.update(); },
  myIdx(st){ return st&&st.seats?st.seats.findIndex(s=>s.id===this.me):-1; },

  /* ----- Côté hôte ----- */
  payload(i){ const pv=this.priv, st=this.st;
    return i===st.dec ? { dec:true, jk:pv.jk } : { lot:pv.known[i]?pv.hold[i]:null, swapped:!pv.known[i] }; },
  seal(){
    this.q=this.q.then(async()=>{ const st=this.st; if(!st||!this.priv) return;
      const g=st.gen+1, enc={}, byId=new Map(this.players().map(p=>[p.peer,p]));
      for(let i=0;i<st.seats.length;i++){ const s=st.seats[i]; if(s.id===this.me) continue; const p=byId.get(s.id); if(!p) continue;
        try{ enc[s.id]=await PKC.enc(p.presence.pk, this.payload(i), `${this.code}|${g}|${s.id}`); }catch(e){} }
      if(this.st!==st) return;
      st.gen=g; st.enc=enc; const mi=this.myIdx(st); this.P=mi>=0?this.payload(mi):null; this.pGen=g; this.publish();
    }).catch(()=>{});
    return this.q; },
  deal(){
    const st=this.st, ps=this.players(), seen={};
    if(ps.length<this.MIN) return;
    if(!st.seats.length||st.phase==="lobby"){ st.seats=ps.map(p=>{ let n=p.presence.n.trim()||"Joueur"; if(seen[n]){ seen[n]++; n=n+" "+seen[n]; } else seen[n]=1; return { id:p.peer, n }; }); }
    const n=st.seats.length, lots=shuffle(YT_LOTS.map((_,i)=>i)).slice(0,n+1);
    st.dec=st.round%n; st.round++;
    this.priv={ hold:lots.slice(0,n), urgence:lots[n], known:st.seats.map((_,i)=>i!==st.dec), jk:[] };
    Object.assign(st, { phase:"play", actN:0, swaps:st.cfg.swaps, jokers:st.cfg.jokers, urgUsed:false, log:[], reveal:null });
    this.seal();
  },
  act(a){ const st=this.st, pv=this.priv; if(!st||st.phase!=="play"||!a||a.n!==st.actN||a.r!==st.round) return; st.actN++;
    const d=st.dec, i=a.i;
    if(a.t==="end") return this.open();
    if(a.t==="jk"&&st.jokers>0&&Number.isInteger(i)&&i!==d&&st.seats[i]){ st.jokers--; pv.jk.push({ n:st.seats[i].n, better:pv.hold[i]>pv.hold[d] }); st.log.push(`🃏 Joker sur la boîte de ${st.seats[i].n}`); return this.seal(); }
    if(a.t==="sw"&&st.swaps>0){
      if(i==="u"&&!st.urgUsed){ st.swaps--; st.urgUsed=true; [pv.hold[d],pv.urgence]=[pv.urgence,pv.hold[d]]; st.log.push("🆘 Boîte d'urgence prise"); return this.seal(); }
      if(Number.isInteger(i)&&i!==d&&st.seats[i]){ st.swaps--; [pv.hold[d],pv.hold[i]]=[pv.hold[i],pv.hold[d]]; pv.known[i]=false; st.log.push(`🔄 Échange avec ${st.seats[i].n}`); return this.seal(); } }
    this.publish();
  },
  open(){ const st=this.st, pv=this.priv; st.phase="reveal"; st.reveal={ hold:pv.hold, urgence:pv.urgence }; st.enc={}; this.publish(); },
  hostTick(){ const st=this.st; if(!st||st.phase==="lobby") return;
    const byId=new Map(this.players().map(p=>[p.peer,p]));
    let moved=false;
    st.seats.forEach(s=>{ if(byId.has(s.id)) return; const p=this.players().find(x=>x.presence.n===s.n&&!st.seats.some(y=>y.id===x.peer)); if(p){ s.id=p.peer; moved=true; } });
    if(moved) return this.seal();
    if(st.phase==="play"){ const ds=st.seats[st.dec], p=ds&&byId.get(ds.id); if(p&&ds.id!==this.me) this.act(p.presence.act); }
  },

  /* ----- Côté joueur ----- */
  async decrypt(st){
    if(this.host||!st.enc||!st.enc[this.me]||this.pGen===st.gen||this.decrypting===st.gen) return;
    const h=this.hostPeer(); if(!h) return; const g=st.gen; this.decrypting=g;
    try{ this.P=await PKC.dec(h.presence.pk, st.enc[this.me], `${this.code}|${g}|${this.me}`); this.pGen=g; }
    catch(e){ this.P=null; this.pGen=g; this.pErr=true; }
    this.decrypting=null; this.key=""; this.update();
  },
  send(a){ const st=this.state(); if(!st) return; a.n=st.actN; a.r=st.round; if(this.sentAct===a.n) return; this.sentAct=a.n; this.sel=null; SFX.flip();
    if(this.host) this.act(a); else { this.pres({ act:a }); this.key=""; this.update(); } },
  update(){
    if(!this.rm) return;
    if(this.host) this.hostTick();
    const st=this.state();
    if(!st){ if(this.key!=="wait"){ this.key="wait"; render(`${hdr("Partie "+esc(this.code))}<div class="secret pop"><div class="big">En attente…</div><p class="mute" style="margin:0">Personne n'a encore créé la partie ${esc(this.code)}, ou l'hôte a quitté. Vérifie le code avec tes amis.</p></div><button class="btn alt" id="q">Quitter</button>`); onBack(()=>this.quit()); $("#q").onclick=()=>this.quit(); } return; }
    if(st.phase==="play") this.decrypt(st);
    if(this.lastRound!==st.round){ this.lastRound=st.round; this.sel=null; this.sentAct=-1; if(!this.host){ this.P=null; this.pGen=-1; } }
    const key=[st.phase, st.seq, this.pGen, this.sel, st.phase==="lobby"?this.players().map(p=>p.presence.n).join("|"):""].join("~");
    if(key===this.key) return; const prev=this.lastPhase; this.key=key; this.lastPhase=st.phase+st.round;
    if(prev&&prev!==this.lastPhase) st.phase==="reveal"?SFX.reveal():SFX.secret();
    this["show_"+st.phase](st);
  },
  show_lobby(st){
    const n=this.players().length;
    render(`${hdr("Partie "+esc(this.code))}
      <div class="secret shown pop" style="min-height:0"><p class="mute" style="margin:0">Code de la partie</p><div class="big code">${esc(this.code)}</div><p style="margin:0">Les autres ouvrent « Boîtes mystère » dans Concepts YouTube, puis « En ligne » et « Rejoindre » avec ce code.</p></div>
      <section class="panel"><p class="label">Joueurs (${n}/12)</p><div class="players">${this.players().map(p=>`<span class="pl" style="padding-right:14px">${p.presence.h?"♛ ":""}${esc(p.presence.n)}${p.isMe?" (toi)":""}</span>`).join("")}</div></section>
      ${this.host?`<button class="btn" id="go" ${n<this.MIN?"disabled":""}>${n<this.MIN?`En attente de ${this.MIN-n} joueur${this.MIN-n>1?"s":""} de plus…`:`Distribuer les boîtes (${n} joueurs)`}</button>`:`<p class="note">En attente du lancement par l'hôte…</p>`}
      <button class="btn alt" id="q">Quitter la partie</button>`);
    onBack(()=>this.quit()); $("#q").onclick=()=>this.quit();
    const g=$("#go"); if(g) g.onclick=()=>{ g.disabled=true; this.deal(); };
  },
  show_play(st){
    const i=this.myIdx(st), d=st.dec, dn=st.seats[d].n, P=this.P;
    const log=st.log.length?`<section class="panel"><p class="label">Ce qu'a fait ${esc(dn)}</p><ul class="yt-log">${st.log.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></section>`:"";
    if(i<0){ render(`${hdr(`Manche ${st.round}`)}<div class="secret pop"><div class="big">Manche en cours</div><p class="mute" style="margin:0">Tu es arrivé·e pendant la manche. Tu joueras à la suivante.</p></div>${log}<button class="btn alt" id="q">Quitter</button>`); onBack(()=>this.quit()); $("#q").onclick=()=>this.quit(); return; }
    if(!P){ render(`${hdr(`Manche ${st.round}`)}<div class="secret pop"><p class="mute" style="margin:0">${this.pErr?"Impossible de lire ta boîte. Quitte et rejoins la partie.":"Réception de ta boîte…"}</p></div>`); onBack(()=>this.quit()); return; }
    if(i!==d){
      const lot=P.lot!=null?YT_LOTS[P.lot]:null;
      render(`${hdr(`Manche ${st.round}`)}
        ${lot?`<div class="secret shown pop" style="min-height:0"><p class="mute" style="margin:0">Ta boîte contient</p><div style="font-size:56px;line-height:1">${lot[0]}</div><div class="yt-prize">${esc(lot[1])}</div><div class="yt-stars" style="color:#b8892c">${ytStars(P.lot)}</div></div>`
          :`<div class="secret imp pop" style="min-height:0"><div style="font-size:56px;line-height:1">📦</div><div class="yt-prize">Boîte inconnue</div><p style="margin:0">${esc(dn)} t'a pris ta boîte ! Tu as maintenant la sienne, que personne n'a vue.</p></div>`}
        <section class="panel"><p style="margin:0">Le Décideur est <b>${esc(dn)}</b>. Décris ta boîte à voix haute : vrai ou bluff, c'est toi qui vois. Il lui reste ${st.swaps} échange${st.swaps>1?"s":""} et ${st.jokers} joker${st.jokers>1?"s":""}.</p></section>${log}`);
      onBack(()=>this.confirmQuit()); return;
    }
    const others=st.seats.map((_,k)=>k).filter(k=>k!==d), sel=this.sel, wait=this.sentAct===st.actN;
    const jk=(P.jk||[]).slice(-1)[0];
    render(`${hdr("Tu es le Décideur")}
      ${jk&&st.log.length&&st.log[st.log.length-1].startsWith("🃏")?`<div class="secret ${jk.better?"shown":"imp"} pop" style="min-height:0;padding:16px"><p style="margin:0;font-weight:700">🃏 La boîte de ${esc(jk.n)} est ${jk.better?"meilleure":"moins bonne"} que la tienne.</p></div>`:""}
      <section class="panel"><p style="margin:0">Tu ne connais pas ta boîte. Écoute les autres décrire la leur. Il te reste <b>${st.swaps} échange${st.swaps>1?"s":""}</b> et <b>${st.jokers} joker${st.jokers>1?"s":""}</b>.</p></section>
      <p class="label" style="text-align:center;margin:0">Touche une boîte, puis choisis</p>
      <div class="yt-boxes">${others.map(k=>`<button class="yt-box ${sel===k?"me":""}" data-sel="${k}"><span class="e">📦</span>${esc(st.seats[k].n)}</button>`).join("")}${st.urgUsed?"":`<button class="yt-box ${sel==="u"?"me":""}" data-sel="u"><span class="e">🆘</span>Boîte d'urgence</button>`}</div>
      ${sel!=null?`<div class="yt-acts"><button class="btn" id="sw" ${st.swaps&&!wait?"":"disabled"}>🔄 ${sel==="u"?"Prendre la boîte d'urgence":`Échanger avec ${esc(st.seats[sel].n)}`}</button>
        ${sel!=="u"?`<button class="btn alt" id="jk" ${st.jokers&&!wait?"":"disabled"}>🃏 Joker : comparer avec ma boîte</button>`:""}</div>`:""}
      ${log}<button class="btn sun" id="end" ${wait?"disabled":""}>Ouvrir toutes les boîtes</button>`);
    onBack(()=>this.confirmQuit());
    app.querySelectorAll("[data-sel]").forEach(b=>b.onclick=()=>{ const k=b.dataset.sel; this.sel=k==="u"?"u":+k; SFX.tap(); this.key=""; this.update(); });
    const s=$("#sw"); if(s) s.onclick=()=>this.send({ t:"sw", i:this.sel });
    const j=$("#jk"); if(j) j.onclick=()=>this.send({ t:"jk", i:this.sel });
    $("#end").onclick=()=>this.send({ t:"end" });
  },
  confirmQuit(){ const b=$("#back"); if(!b||b.dataset.sure) return this.quit(); b.dataset.sure=1; const n=document.createElement("p"); n.className="note"; n.style.color="var(--red)"; n.textContent=this.host?"Tu es l'hôte : si tu quittes, la partie s'arrête pour tout le monde. Touche encore ‹ pour quitter.":"Touche encore ‹ pour quitter la partie."; app.prepend(n); },
  show_reveal(st){
    const R=st.reveal, d=st.dec, i=this.myIdx(st), best=Math.max(...R.hold), order=st.seats.map((_,k)=>k).sort((a,b)=>R.hold[b]-R.hold[a]);
    const win=order.filter(k=>R.hold[k]===best);
    render(`${hdr("On ouvre tout !")}
      <div class="secret ${i>=0&&win.includes(i)?"shown":"imp"} pop" style="min-height:0"><p style="margin:0;font-weight:700">Meilleur lot</p><div class="big who">${win.map(k=>esc(st.seats[k].n)).join(", ")}</div><p style="margin:0">${YT_LOTS[best][0]} ${esc(YT_LOTS[best][1])}</p></div>
      <div class="yt-boxes">${order.map(k=>`<div class="yt-box ${R.hold[k]===best?"best":""} ${k===i?"me":""}"><span class="e">${YT_LOTS[R.hold[k]][0]}</span>${esc(st.seats[k].n)}${k===d?" (Décideur)":""}<small>${esc(YT_LOTS[R.hold[k]][1])}</small></div>`).join("")}
        <div class="yt-box"><span class="e">${YT_LOTS[R.urgence][0]}</span>${st.urgUsed?"Ancienne boîte":"Boîte d'urgence"}<small>${esc(YT_LOTS[R.urgence][1])}</small></div></div>
      ${this.host?`<div class="row"><button class="btn alt" id="q">Quitter</button><button class="btn" id="nx">Manche suivante</button></div>`:`<p class="note">L'hôte lance la manche suivante.</p><button class="btn alt" id="q">Quitter</button>`}`);
    onBack(()=>this.quit()); $("#q").onclick=()=>this.quit();
    const nx=$("#nx"); if(nx) nx.onclick=()=>{ nx.disabled=true; this.deal(); };
  }
};
