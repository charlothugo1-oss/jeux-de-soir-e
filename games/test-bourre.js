/* Bourré ou pas ? : 5 mini-épreuves pour voir si réfléchir devient trop compliqué, puis un verdict sur 100.
   C'est un jeu, pas une mesure de l'alcool : la phrase WARN reste affichée sur tous les verdicts, même les bons. */
GAMES.push(
  { id:"testBourre", cat:"boire", also:["ambiance"], name:"Bourré ou pas ?", color:"#4dffcf", min:0, max:20, desc:"5 mini-épreuves pour savoir si réfléchir est devenu trop compliqué. Fais le test, puis passe le téléphone !", start:()=>TestBourre.setup() }
);
Object.assign(TITLES, { testBourre:["Bourré","ou pas ?"] });
Object.assign(ICONS, { testBourre:"🥴" });
Object.assign(NEON, { testBourre:"#4dffcf" });

(()=>{ const st=document.createElement("style"); st.textContent=`
.tb{flex:1;display:flex;flex-direction:column;justify-content:center;gap:16px;text-align:center;touch-action:manipulation;user-select:none;-webkit-user-select:none}
.tb p{margin:0}.tb .em{font-size:84px;line-height:1}
.tb .ask{font-family:Fredoka,sans-serif;font-weight:700;font-size:clamp(28px,8.5vw,40px);line-height:1.15;text-wrap:balance}
.tb .ink{font-family:Fredoka,sans-serif;font-weight:700;font-size:clamp(52px,17vw,80px);line-height:1.2}
.tb .ch{display:grid;gap:12px}.tb .ch.two{grid-template-columns:1fr 1fr}
.tb .ch button{min-height:76px;border-radius:20px;border:1px solid var(--edge);background:var(--glass2);color:var(--ink);font-family:Fredoka,sans-serif;font-weight:700;font-size:26px;cursor:pointer;touch-action:manipulation}
.tb .ch button.ok{background:#1f9d61}.tb .ch button.ko{background:#d8143a}
.tb .ch button:focus-visible,.tbzone:focus-visible,.tbpads button:focus-visible{outline:3px solid var(--gold);outline-offset:3px}
.tbzone{flex:1;min-height:56vh;width:100%;border:0;border-radius:28px;background:#b3123a;color:#fff;font-family:Fredoka,sans-serif;font-weight:700;font-size:clamp(32px,10vw,46px);cursor:pointer;touch-action:manipulation;user-select:none;-webkit-user-select:none}
.tbzone.go{background:#17a35b}.tbzone.msg{background:var(--bg2)}
.tbpads{display:grid;grid-template-columns:1fr 1fr;gap:12px;width:min(100%,360px);margin:0 auto}
.tbpads button{aspect-ratio:1.15;border:0;border-radius:24px;background:var(--c);opacity:.35;font-size:46px;cursor:pointer;touch-action:manipulation}
.tbpads.play button{opacity:.75}.tbpads button.lit{opacity:1;box-shadow:0 0 34px var(--c),inset 0 0 0 5px #fff}
.tbscore{font-family:Fredoka,sans-serif;font-weight:700;font-size:72px;line-height:1;color:var(--gold)}.tbscore small{font-size:28px;color:var(--mute)}
.tbbars{display:grid;gap:10px}.tbbars div{display:grid;grid-template-columns:8.5em 1fr 3em;gap:10px;align-items:center;font-weight:700;font-size:15px}.tbbars em{font-style:normal;text-align:right}
.tbwarn{margin:0;padding:12px 16px;border-radius:16px;border:1.5px solid var(--gold);text-align:center;font-weight:800}
.tbtop{display:flex;align-items:center;justify-content:center;gap:18px}.tb .tbtop .em{font-size:64px}.tb.vd{flex:none;gap:10px}.tb.vd .ask{font-size:clamp(25px,7.5vw,34px)}
/* le bouton 🏆 flottant recouvrirait les gros boutons du test */
body:has(.tb,.tbzone) .scfab{display:none}body.sc-fab-on:has(.tb,.tbzone) #app{padding-bottom:max(20px,env(safe-area-inset-bottom))}
`; document.head.appendChild(st); })();

const TestBourre = {
  WARN:"🚗 C'est un jeu, pas un éthylotest. Si t'as bu, tu conduis pas, même avec un bon score.",
  TESTS:[
    { k:"reflexe",  e:"⚡", n:"Réflexes", t:"Touche l'écran dès qu'il devient vert." },
    { k:"couleur",  e:"🎨", n:"Couleurs", t:"Touche la couleur de l'encre. Ne lis pas le mot !" },
    { k:"calcul",   e:"🧮", n:"Calcul",   t:"Trouve le bon résultat." },
    { k:"memoire",  e:"🧠", n:"Mémoire",  t:"Regarde les cases s'allumer, puis refais pareil." },
    { k:"piege",    e:"🪤", n:"Pièges",   t:"Fais exactement ce qui est écrit. Ça va vite." }
  ],
  /* Du meilleur au pire : score minimum, emoji, titre, phrases */
  VERDICTS:[
    { min:82, e:"🧐", t:"Ça réfléchit encore !", l:["Ton cerveau répond au premier appel. Ça ne dit pas ce qu'il y avait dans le verre.","Réfléchir n'est pas trop compliqué pour toi. Pour l'instant.","Cerveau au rendez-vous. Le reste du corps, on n'a pas vérifié."] },
    { min:60, e:"😏", t:"Ça commence à flotter", l:["Le cerveau marche, mais en mode économie d'énergie.","Tu réfléchis encore, avec un petit temps de chargement.","Les idées arrivent. Pas toutes, et pas dans l'ordre."] },
    { min:35, e:"🥴", t:"Réfléchir, c'est compliqué", l:["Ton cerveau a vu la question et il a fait semblant de dormir.","Deux neurones encore debout, et ils se disputent.","Évite les grandes décisions et les messages à ton ex."] },
    { min:0,  e:"🫠", t:"Cerveau officiellement bourré", l:["Ton cerveau est rentré se coucher sans toi.","Réfléchir est momentanément indisponible. Merci de réessayer demain.","Même le téléphone est inquiet."] }
  ],
  COL:[["Rouge","#ff4d5e"],["Bleu","#4da3ff"],["Vert","#3ddc84"],["Jaune","#ffd23d"]],
  /* [consigne, boutons, bonne réponse (null = ne rien toucher), garder l'ordre] */
  PIEGES:[
    ["Touche le plus petit nombre.",["21","7","12","9"],"7"],
    ["Touche le contraire de « haut ».",["Haut","Bas","Gauche","Droite"],"Bas"],
    ["Touche ce qui n'est pas un fruit.",["Pomme","Banane","Chaise","Fraise"],"Chaise"],
    ["Touche le deuxième bouton en partant du bas.",["Lui","Moi","Ici","Là"],"Ici",1],
    ["Quel jour vient juste après mardi ?",["Lundi","Mercredi","Jeudi","Dimanche"],"Mercredi"],
    ["Quel mois vient juste avant mars ?",["Avril","Février","Janvier","Mai"],"Février"],
    ["Le plus lourd : 1 kg de plumes ou 1 kg de plomb ?",["Les plumes","Le plomb","Pareil"],"Pareil"],
    ["Combien de doigts sur une seule main ?",["10","5","4","20"],"5"],
    ["Touche le mot écrit à l'envers.",["Pizza","Maison","ehcuoD","Canapé"],"ehcuoD"],
    ["Touche le bouton qui ne dit pas « non ».",["Non","Nom","Non","Non"],"Nom"],
    ["Touche l'animal qui vole.",["Vache","Pigeon","Cochon","Requin"],"Pigeon"],
    ["Touche le mot le plus court.",["Éléphant","Chat","Hippopotame","Girafe"],"Chat"]
  ],
  RIEN:[["Ne touche à rien.",["OK","D'accord","Compris"],null],["Attends, sans toucher l'écran.",["Suivant","Continuer","Passer"],null]],
  who:"", res:{}, // res : scores depuis l'ouverture de l'appli, par prénom

  /* setTimeout annulé tout seul dès qu'on change d'écran */
  later(fn,ms){ TIMERS.push(setTimeout(fn,ms)); },

  setup(){
    if(!S.players.includes(this.who)) this.who="";
    if(!this.who&&S.players.length) this.who=S.players.find(p=>!(p in this.res))||S.players[0];
    render(`${hdr("Bourré ou pas ?")}
      <div class="tb"><div class="em" aria-hidden="true">🥴</div><p class="ask">Réfléchir, c'est encore possible ?</p><p class="mute">5 mini-épreuves, environ une minute.</p></div>
      ${S.players.length?`<section class="panel"><p class="label">Qui passe le test ?</p><div class="chips">${S.players.map((p,i)=>`<button class="chip ${p===this.who?"on":""}" data-w="${i}">${esc(p)}${p in this.res?` · ${this.res[p]}`:""}</button>`).join("")}</div></section>`:""}
      <p class="note">${this.WARN}</p>
      <button class="btn sun" id="go">Commencer le test</button>`);
    onBack(home);
    app.querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>{ this.who=S.players[+b.dataset.w]; SFX.tap(); this.setup(); });
    $("#go").onclick=()=>{ SFX.tap(); this.pts=[]; this.intro(); };
  },
  head(){ return hdr(`Épreuve ${this.pts.length+1} sur ${this.TESTS.length}`); },
  intro(){
    const t=this.TESTS[this.pts.length]; if(!t) return this.verdict();
    render(`${this.head()}<div class="tb pop"><div class="em" aria-hidden="true">${t.e}</div><p class="ask">${t.t}</p></div><button class="btn sun" id="go">C'est parti</button>`);
    onBack(()=>this.setup());
    /* petit délai : un double appui ne doit pas sauter la consigne */
    this.later(()=>{ $("#go").onclick=()=>{ SFX.tap(); this[t.k](); }; },350);
  },
  done(p){ this.pts.push(Math.round(Math.max(0,Math.min(20,p)))); this.intro(); },

  /* 1. Réflexes : 3 essais, on garde celui du milieu ; partir trop tôt coûte des points */
  reflexe(){
    const T=[]; let early=0;
    const round=()=>{
      render(`${this.head()}<button class="tbzone" id="z" aria-live="assertive">Attends…</button>`); onBack(()=>this.setup());
      const z=$("#z"); let t0=0, over=false;
      const next=txt=>{ over=true; z.className="tbzone msg"; z.textContent=txt; this.later(()=>{
        if(T.length>=3||early>=4){ const s=[...T].sort((a,b)=>a-b), m=s.length?s[s.length>>1]:2000; this.done(20*(1-(m-420)/680)-4*early); } else round(); },1000); };
      this.later(()=>{ if(over) return; z.className="tbzone go"; z.textContent="TOUCHE !"; t0=performance.now(); },1300+rnd(2200));
      z.onpointerdown=()=>{ if(over) return;
        if(!t0){ early++; SFX.bad(); clearTimers(); return next("Trop tôt !"); }
        const ms=Math.round(performance.now()-t0); T.push(ms); SFX.good(); next((ms/1000).toFixed(2).replace(".",",")+" s"); };
    };
    round();
  },

  /* Question à choix : note la réponse et le temps, montre juste ou faux, puis continue */
  choice(top, btns, good, cb, limit){
    render(`${this.head()}<div class="tb">${top}${limit?`<div class="meter"><i id="tm" style="width:100%"></i></div>`:""}<div class="ch ${btns.length===4&&!limit?"two":""}">${btns.map((b,i)=>`<button data-i="${i}">${esc(b)}</button>`).join("")}</div></div>`);
    onBack(()=>this.setup());
    const t0=performance.now(); let over=false;
    const end=v=>{ if(over) return; over=true; clearTimers(); const ms=performance.now()-t0, ok=v===good; ok?SFX.good():SFX.bad();
      app.querySelectorAll("[data-i]").forEach((b,i)=>{ if(btns[i]===good) b.classList.add("ok"); else if(btns[i]===v) b.classList.add("ko"); });
      this.later(()=>cb(ok,ms),650); };
    /* ignore les appuis des 250 premières ms (double appui sur la question d'avant) */
    app.querySelectorAll("[data-i]").forEach((b,i)=>b.onclick=()=>{ if(performance.now()-t0>250) end(btns[i]); });
    if(limit) TIMERS.push(setInterval(()=>{ const r=1-(performance.now()-t0)/limit, m=$("#tm"); if(m) m.style.width=Math.max(0,r*100)+"%"; if(r<=0) end(null); },80));
  },
  /* Enchaîne des questions ; fast et slow = temps (ms) pour tous les points, puis pour la moitié */
  series(list, show, fast, slow){ let i=0, sum=0;
    const next=()=>{ if(i>=list.length) return this.done(20*sum/list.length);
      show(list[i++],(ok,ms)=>{ if(ok) sum+=1-.5*Math.max(0,Math.min(1,(ms-fast)/(slow-fast))); next(); }); };
    next(); },

  /* 2. Couleurs : le mot est toujours écrit dans une autre couleur */
  couleur(){ const C=this.COL, inks=[...shuffle([0,1,2,3]),rnd(4)]; if(inks[4]===inks[3]) inks[4]=(inks[4]+1)%4;
    this.series(inks,(k,cb)=>{ const w=(k+1+rnd(3))%4;
      this.choice(`<p class="mute">Couleur de l'encre ?</p><p class="ink" style="color:${C[k][1]}">${C[w][0].toUpperCase()}</p>`,C.map(c=>c[0]),C[k][0],cb); },2200,5000); },

  /* 3. Calcul : 4 opérations simples */
  calcul(){
    const a=12+rnd(8), b=5+rnd(4), c=23+rnd(9), d=6+rnd(3), e=6+rnd(3), f=3+rnd(3), g=10+rnd(10), L=[[`${a} + ${b}`,a+b],[`${c} − ${d}`,c-d],[`${e} × ${f}`,e*f],[`${g} + ${g}`,g*2]];
    this.series(L,([q,r],cb)=>{ const o=shuffle([r,r+1,r-2,r+10]).map(String); this.choice(`<p class="ink">${q}</p>`,o,String(r),cb); },5000,11000); },

  /* 4. Mémoire : suites de 3, 4 puis 5 cases */
  memoire(){ const P=[["#ff4d5e","🍕"],["#4da3ff","🎧"],["#3ddc84","🌵"],["#ffd23d","🎱"]]; let len=3, sum=0;
    const round=()=>{
      const seq=[]; while(seq.length<len){ const x=rnd(4); if(x!==seq[seq.length-1]) seq.push(x); }
      render(`${this.head()}<div class="tb"><p class="ask" id="say" aria-live="polite">Regarde bien</p><div class="tbpads" id="pads">${P.map(([c,e],i)=>`<button style="--c:${c}" data-p="${i}" aria-label="Case ${i+1}">${e}</button>`).join("")}</div></div>`);
      onBack(()=>this.setup());
      const pads=[...app.querySelectorAll("[data-p]")], F=[392,523,659,784]; let k=0, open=false;
      const lit=(x,ms)=>{ pads[x].classList.add("lit"); beep(F[x],.2); this.later(()=>pads[x].classList.remove("lit"),ms); };
      seq.forEach((x,i)=>this.later(()=>lit(x,430),800+i*680));
      this.later(()=>{ open=true; $("#say").textContent="À toi !"; $("#pads").classList.add("play"); },800+len*680);
      const end=ok=>{ open=false; ok?SFX.good():SFX.bad(); $("#say").textContent=ok?"Bien vu !":"Raté !"; if(ok) sum++; this.later(()=>{ if(len++<5) round(); else this.done(20*sum/3); },900); };
      pads.forEach((b,i)=>b.onclick=()=>{ if(!open) return; lit(i,180); if(i!==seq[k]) return end(false); if(++k===seq.length) end(true); });
    };
    round();
  },

  /* 5. Pièges : 4 consignes et toujours un « ne touche à rien », 7 secondes chacune */
  piege(){ const L=shuffle([...shuffle(this.PIEGES).slice(0,4),this.RIEN[rnd(this.RIEN.length)]]);
    this.series(L,([q,b,good,keep],cb)=>this.choice(`<p class="ask">${q}</p>`,keep?b:shuffle(b),good,ok=>cb(ok,0),good===null?4000:7000),1,2); },

  verdict(){
    const score=this.pts.reduce((a,b)=>a+b,0), v=this.VERDICTS.find(x=>score>=x.min), low=this.pts.indexOf(Math.min(...this.pts));
    if(this.who) this.res[this.who]=score;
    const rank=S.players.filter(p=>p in this.res).sort((a,b)=>this.res[b]-this.res[a]);
    SFX.reveal();
    render(`${hdr("Verdict")}
      <div class="tb vd pop">${this.who?`<p class="mute">${esc(this.who)}</p>`:""}<div class="tbtop"><div class="em" aria-hidden="true">${v.e}</div><div class="tbscore">${score}<small> / 100</small></div></div><p class="ask">${v.t}</p><p>${v.l[rnd(v.l.length)]}</p>${score<60?`<p><b>Prochain verre : de l'eau. 💧</b></p>`:""}</div>
      <p class="tbwarn">${this.WARN}</p>
      <section class="panel tbbars">${this.TESTS.map((t,i)=>`<div><span>${t.e} ${t.n}</span><span class="meter"><i style="width:${this.pts[i]*5}%"></i></span><em>${this.pts[i]}/20</em></div>`).join("")}${this.pts[low]<14?`<p class="mute small" style="margin:0">Point faible : ${this.TESTS[low].n.toLowerCase()}.</p>`:""}</section>
      ${rank.length>1?`<section class="panel"><p class="label">Les cerveaux de la soirée</p><ul class="list">${rank.map((p,i)=>`<li><span>${i+1}. ${esc(p)}</span><span>${this.res[p]}</span></li>`).join("")}</ul></section>`:""}
      <div class="row"><button class="btn alt" id="again">Refaire</button><button class="btn" id="next">Au suivant</button></div>`);
    onBack(home);
    this.later(()=>{ $("#again").onclick=()=>{ this.pts=[]; this.intro(); };
      $("#next").onclick=()=>{ this.who=""; this.setup(); }; },350);
  }
};
