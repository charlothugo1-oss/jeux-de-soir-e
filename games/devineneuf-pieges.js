/* Devine-Neuf : réponses pièges à -5.
   Une réponse qui a l'air de coller à la question mais qui est fausse.
   Clé = texte exact de la question, valeur = le piège (et, entre crochets, pourquoi c'est faux). */
const D9_PIEGES = {
// Arts et littérature
"9 écrivains français":"Georges Simenon [belge]",
"9 personnages de Harry Potter":"Gandalf [Le Seigneur des anneaux]",
"9 super-héros Marvel":"Batman [DC Comics]",
"9 personnages d'Astérix":"Iznogoud [autre BD de Goscinny]",
"9 personnages de contes de Perrault ou Grimm":"La Petite Sirène [Andersen]",
"9 personnages de Tintin":"Spirou [autre BD belge]",
"9 personnages des Simpson":"Peter Griffin [Family Guy]",
"9 mangas célèbres":"Totally Spies [dessin animé français]",
"9 fables de La Fontaine":"Les Trois Petits Cochons [conte anglais]",
"9 personnages de Disney méchants":"Lord Farquaad [Shrek, DreamWorks]",
// Divertissement
"9 films Disney ou Pixar":"Shrek [DreamWorks]",
"9 séries Netflix":"Game of Thrones [HBO]",
"9 acteurs français":"Benoît Poelvoorde [belge]",
"9 actrices françaises":"Cécile de France [belge]",
"9 personnages de Star Wars":"Spock [Star Trek]",
"9 films d'animation des années 2000 et plus":"Aladdin [1992]",
"9 personnages de Toy Story":"Flash McQueen [Cars]",
// Sport
"9 sports olympiques d'été":"Pétanque [jamais aux JO]",
"9 pays organisateurs des Jeux olympiques":"Afrique du Sud [Coupe du monde 2010, jamais les JO]",
"9 pilotes de Formule 1":"Sébastien Loeb [rallye, jamais couru en F1]",
"9 écuries de Formule 1, actuelles ou passées":"Ducati [moto, jamais en F1]",
"9 sportifs français de légende":"Eddy Merckx [belge]",
"9 disciplines de l'athlétisme":"Biathlon [ski et tir]",
"9 positions ou postes au foot":"Talonneur [rugby]",
"9 rugbymen français":"Jonny Wilkinson [anglais, il a joué à Toulon]",
// Histoire
"9 rois ou empereurs de France":"Richard Cœur de Lion [roi d'Angleterre]",
"9 présidents de la Ve République":"Lionel Jospin [Premier ministre, jamais président]",
"9 présidents des États-Unis":"Benjamin Franklin [jamais président]",
"9 dieux grecs ou romains":"Thor [dieu nordique]",
"9 personnages de la Révolution française":"Jean Jaurès [né en 1859]",
"9 monuments construits avant l'an 1000":"Notre-Dame de Paris [commencée en 1163]",
"9 empereurs romains":"Jules César [dictateur, jamais empereur]",
"9 événements du XXe siècle":"Attentats du 11 septembre [2001, XXIe siècle]",
"9 rois ou reines d'Angleterre":"Marie Stuart [reine d'Écosse]",
// Géographie
"9 capitales européennes":"Genève [la capitale suisse est Berne]",
"9 pays d'Amérique du Sud":"Mexique [Amérique du Nord]",
"9 départements français":"Bretagne [une région, pas un département]",
"9 marques françaises connues dans le monde":"Nestlé [suisse]",
"9 pays d'Asie":"Australie [Océanie]",
"9 villes des États-Unis":"Toronto [Canada]",
"9 grandes villes de France":"Monaco [principauté indépendante]",
"9 régions françaises":"Wallonie [Belgique]",
"9 volcans":"Mont Ventoux [montagne calcaire]",
"9 drapeaux avec du rouge":"Irlande [vert, blanc, orange]",
"9 pays qui parlent espagnol":"Brésil [on y parle portugais]",
"9 îles françaises":"Jersey [britannique]",
// Gastronomie
"9 desserts français":"Forêt-noire [allemand]",
"9 épices":"Basilic [herbe aromatique]",
"9 viennoiseries":"Éclair [pâtisserie, pas viennoiserie]",
"9 légumes verts":"Kiwi [un fruit]",
"9 boissons sans alcool":"Cidre [contient de l'alcool]",
"9 plats asiatiques":"Poke bowl [hawaïen]",
// Sciences
"9 planètes ou planètes naines":"Lune [satellite de la Terre]",
"9 éléments chimiques":"Eau [une molécule, pas un élément]",
"9 os du corps humain":"Biceps [un muscle]",
"9 dinosaures":"Ptérodactyle [reptile volant, pas un dinosaure]",
"9 constellations ou étoiles":"Mars [une planète]",
"9 muscles du corps":"Fémur [un os]",
"9 insectes":"Araignée [8 pattes, c'est un arachnide]",
"9 animaux qui pondent des œufs":"Dauphin [mammifère]",
// Divers
"9 animaux de la savane":"Tigre [vit en Asie]",
"9 jours fériés en France":"Fête de la musique [pas fériée]",
"9 signes du zodiaque":"Dragon [zodiaque chinois]",
"9 marques de voiture|Renault:1;Peugeot:1;BMW:1":"Harley-Davidson [motos]",
// Football
"9 clubs de football français":"Anderlecht [belge]",
"9 joueurs de l'équipe de France championne du monde en 2018":"Karim Benzema [pas sélectionné en 2018]",
"9 clubs anglais":"Celtic [écossais]",
"9 Ballons d'or":"Thierry Henry [jamais Ballon d'or]",
"9 pays vainqueurs de la Coupe du monde ou de l'Euro":"Croatie [finaliste en 2018, jamais gagné]",
"9 clubs espagnols ou italiens":"FC Porto [portugais]",
"9 joueurs brésiliens":"Luis Suárez [uruguayen]",
"9 joueurs anglais":"Gareth Bale [gallois]",
"9 joueurs français des années 1998-2006":"Éric Cantona [plus en équipe de France après 1995]",
"9 joueurs argentins":"Edinson Cavani [uruguayen]",
"9 joueurs français titulaires en finale de la Coupe du monde 2022":"N'Golo Kanté [blessé, absent du Mondial]",
"9 clubs allemands ou portugais":"Ajax [néerlandais]",
// Jeux vidéo
"9 personnages de Mario":"Crash Bandicoot [PlayStation]",
"9 Pokémon de première génération":"Togepi [deuxième génération]",
"9 jeux Nintendo":"Halo [Xbox]",
// Musique
"9 rappeurs américains":"Drake [canadien]",
"9 chanteuses françaises":"Angèle [belge]",
"9 artistes de rap français":"Damso [belge]",
"9 chansons de Disney":"Hallelujah [Shrek, DreamWorks]",
// Séries
"9 séries américaines cultes":"Peaky Blinders [britannique]",
"9 séries animées japonaises (animés)":"Avatar, le dernier maître de l'air [américaine]",
"9 séries françaises":"Emily in Paris [américaine]",
"9 personnages de Game of Thrones":"Aragorn [Le Seigneur des anneaux]",
"9 personnages de La Casa de papel":"Madrid [aucun braqueur ne s'appelle ainsi]",
"9 séries coréennes ou japonaises":"Shōgun [américaine]",
"9 personnages de Friends et HIMYM":"Sheldon [The Big Bang Theory]",
"9 séries policières françaises":"Derrick [allemande]",
"9 séries des années 90":"Desperate Housewives [2004]",
// Marques
"9 marques de voiture|Renault:1;Peugeot:1;Citroën:1":"Yamaha [motos]",
"9 compagnies aériennes":"Eurostar [un train]",
"9 marques françaises de mode":"Gucci [italienne]",
// Fêtes de fin d'année
"9 fêtes de décembre ou janvier":"Thanksgiving [en novembre]",
"9 maisons de champagne":"Martini [italien, pas du champagne]"
};
/* Deux questions s'appellent « 9 marques de voiture » : la clé garde le début des réponses pour les distinguer. */
Object.values(D9_THEMES).forEach(qs=>qs.forEach((s,i)=>{
  const k=Object.keys(D9_PIEGES).find(k=>k.includes("|")?s.startsWith(k):s.split("|")[0]===k);
  if(k) qs[i]=s+"|"+D9_PIEGES[k];
}));
