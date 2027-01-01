/* Étincelle : toutes les données de jeu (armes, mécanismes, trempes, objets, héros, régions, ennemis).
   Aucun accès à la page ici : ce fichier tourne aussi dans les tests.
   Règle de lecture du jeu : une arme tire seule, une amélioration (mécanisme) se pose sur UNE arme, un objet aide TOUT le monde.
   Partout, la couleur dit la qualité : commun, rare, épique, légendaire. */
const RES = {
  scrap: ['ferraille', '#c9d3de', 'de la ferraille'], sap: ['sève', '#86d63a', 'de la sève'], ice: ['givre', '#7fdcff', 'du givre'],
  amber: ['ambre', '#ffb52e', 'de l’ambre'], ember: ['braise', '#ff5a2e', 'de la braise'], star: ['étoiles', '#ffe98a', 'des étoiles'],
  heart: ['cœur', '#ff5a7a', 'un cœur']
};
const RARES = ['sap', 'ice', 'amber', 'ember', 'star'];
// À quoi sert chaque ressource, en une phrase
const USE = { heart: 'Rend des vies tout de suite. Il en tombe plus souvent quand tu es blessé.', scrap: 'La monnaie de la forge : armes, améliorations, niveaux, places en plus.', sap: 'Sert à donner le Venin à une arme : les dégâts continuent après le coup.', ice: 'Sert à donner le Givre à une arme : elle ralentit, puis gèle.', amber: 'Sert à donner la Foudre à une arme : chaque coup saute sur un voisin.', ember: 'Sert à donner le Feu à une arme : elle brûle longtemps.', star: 'Sert à donner l’Astral à une arme, l’élément qui frappe le plus fort. Il en faut aussi pour passer une arme aux niveaux 4, 7 et 10.' };
const TIER = [{ n: 'commun', c: '#9db4be' }, { n: 'rare', c: '#3fa9ff' }, { n: 'épique', c: '#b86bff' }, { n: 'légendaire', c: '#ff9a2e' }, { n: 'mythique', c: '#ff4f7b' }, { n: 'divin', c: '#ffe27a' }];
// Qualité d'une arme selon son niveau, de 1 à 10
const QLV = lv => lv < 5 ? lv - 1 : lv < 8 ? 4 : 5;

/* Éléments : deux par arme. Seuls ils ont leur effet, à deux ils se mélangent. Une seule puissance par arme, de 1 à 10 : chaque don la monte d'un cran.
   cost : multiplie la quantité demandée, sc : étoiles demandées, dmg : dégâts en plus, star : dégâts de l'Astral, pow : force de l'effet */
const TREMPE = { max: 10, cost: [1, 1.5, 2.1, 2.8, 3.6, 4.6, 6, 8, 10.5, 14], sc: [2, 2, 3, 4, 5, 6, 7, 8, 10, 12], dmg: [0, 20, 45, 80, 100, 120, 145, 170, 195, 225, 270], star: [0, 50, 100, 160, 190, 225, 260, 300, 340, 385, 450], pow: [1, 1, 1.4, 1.8, 2, 2.2, 2.4, 2.6, 2.8, 3, 3.4] };
const PAL = [3, 6, 10]; // les trois étapes, les mêmes pour tous : attaque spéciale, transformation, puissance maximale
const SPE = 5; // secondes entre deux attaques spéciales d'un mélange
const ELEM = {
  sap:   { n: 'Venin', le: 'le Venin', q: 10, c: '#86d63a', d: 'Les dégâts continuent après le coup',
    p: { 3: ['Flaque', 'un ennemi empoisonné qui tombe laisse une flaque de venin'], 6: ['Épidémie', 'à sa mort, son venin passe à deux voisins'], 10: ['Peste', 'le venin agit deux fois plus vite, sans s’épuiser'] } },
  ice:   { n: 'Givre', le: 'le Givre', q: 9, c: '#7fdcff', d: 'Ralentit, puis gèle',
    p: { 3: ['Morsure', 'elle gèle deux fois plus vite'], 6: ['Éclats', 'un ennemi gelé qui tombe vole en éclats et blesse ses voisins'], 10: ['Ère glaciaire', 'toutes les 5 secondes, une vague de froid gèle toute l’arène'] } },
  amber: { n: 'Foudre', le: 'la Foudre', q: 8, c: '#ffc93a', d: 'Chaque coup saute sur un voisin',
    p: { 3: ['Fourche', 'l’éclair saute sur deux ennemis'], 6: ['Surcharge', 'quatre sauts, et l’éclair étourdit'], 10: ['Déluge', 'six sauts, et six éclairs tombent du ciel'] } },
  ember: { n: 'Feu', le: 'le Feu', q: 5, c: '#ff5a2e', d: 'Brûle longtemps',
    p: { 3: ['Brasier', 'un ennemi en feu qui tombe enflamme ses voisins'], 6: ['Déflagrant', 'chaque seconde, un coup explose dans la foule'], 10: ['Éruption', 'toutes les 3 secondes, une colonne de feu jaillit sous la foule'] } },
  star:  { n: 'Astral', le: 'l’Astral', q: 3, c: '#fff0a8', d: 'Frappe plus fort que tous les autres',
    p: { 3: ['Œil céleste', 'critique +15 % pour cette arme'], 6: ['Constellation', 'chaque critique touche aussi un autre ennemi'], 10: ['Nova', 'toutes les 4 secondes, une nova balaie toute l’arène'] } }
};
const REACT = [
  ['sap', 'ember', 'Déflagration', 'le venin explose autour de la cible'],
  ['ice', 'amber', 'Bris', 'dégâts triplés sur une cible gelée ou ralentie'],
  ['ice', 'ember', 'Vapeur', 'la cible prend 40 % de dégâts en plus pendant 3 s'],
  ['sap', 'amber', 'Contagion', 'le venin passe à tous les voisins']
];
/* Mélanges : deux éléments sur la même arme n'en font plus qu'un, tout neuf.
   h : ce que fait chaque coup, e : son poids dans l'estimation. L'attaque spéciale : s son nom, d ce qu'elle fait, x sa force, tg cibles touchées.
   ko : le genre d'armes qui ne l'aime pas */
const FUSE = {
  'sap+ice':    { n: 'Gel toxique', c: '#8fe8b4', h: 'Ralentit et empoisonne. Le poison mord bien plus fort sur un ennemi ralenti', s: 'Brume glacée', d: 'une brume empoisonnée gèle la foule', e: .95, x: 2.6, tg: 4, ko: 'lourd' },
  'sap+amber':  { n: 'Courant acide', c: '#d4f04a', h: 'Chaque coup saute sur deux voisins et les empoisonne', s: 'Long éclair', d: 'un éclair empoisonne sept ennemis à la suite', e: .95, x: 1.7, tg: 6, ko: 'lourd' },
  'sap+ember':  { n: 'Grisou', c: '#ffa53a', h: 'Chaque coup remplit l’ennemi de gaz. Au quatrième, il explose', s: 'Explosions en chaîne', d: 'le gaz prend feu : cinq explosions à la suite', e: 1, x: 1.5, tg: 9, ko: 'lourd' },
  'sap+star':   { n: 'Spores d’étoile', c: '#d9f58a', h: 'Chaque ennemi vaincu libère deux spores qui chassent les autres', s: 'Nuée de spores', d: 'six grosses spores partent en chasse', e: .8, x: 1.5, tg: 7, ko: 'zone' },
  'ice+amber':  { n: 'Tempête', c: '#8fb8ff', h: 'Ralentit, puis foudroie tout ce qui est ralenti', s: 'Six éclairs', d: 'six éclairs glacés partent de toi et traversent l’arène', e: 1, x: 2, tg: 6, ko: 'lourd' },
  'ice+ember':  { n: 'Vapeur', c: '#cfe0ec', h: 'Chaque coup lâche un nuage brûlant. Dedans, les ennemis prennent 40 % de dégâts en plus', s: 'Cocotte-minute', d: 'la foule gèle, puis tout explose', e: .95, x: 3, tg: 5, ko: 'ligne' },
  'ice+star':   { n: 'Aurore', c: '#8ff0dc', h: 'Ralentit. Les ennemis ralentis prennent bien plus de coups critiques', s: 'Anneau de glace', d: 'un anneau gèle et repousse tout autour de toi, et te rend des vies', e: .8, x: 2.6, tg: 5, ko: 'zone' },
  'amber+ember':{ n: 'Étincelle', c: '#ff8fc8', h: 'Met le feu. Un ennemi en feu lance des éclairs sur ses voisins', s: 'Boule de foudre', d: 'une boule de foudre roule à travers la horde', e: 1, x: .95, tg: 11, ko: 'zone' },
  'amber+star': { n: 'Jugement', c: '#ffe88a', h: 'Critique +12 %. Chaque coup critique fait tomber la foudre', s: 'Colère du ciel', d: 'le ciel frappe les cinq ennemis les plus forts', e: .8, x: 3.6, tg: 5, ko: 'rafale' },
  'ember+star': { n: 'Soleil noir', c: '#ff8a4a', h: 'Un ennemi vaincu implose : il aspire ses voisins et les brûle', s: 'Astre sombre', d: 'un astre sombre aspire la foule, puis explose', e: .95, x: 3.4, tg: 5, ko: 'rafale' }
};
// Chaque arme adore un seul mélange, celui qui la transforme. Elle n'aime pas ceux qui vont mal avec sa façon de frapper. x : force de l'effet, dmg : dégâts
const TRAIT = { rafale: 'frappe vite et léger', lourd: 'frappe rarement', zone: 'couvre une zone', ligne: 'traverse la foule' };
const ACC = [{ n: 'n’aime pas', x: .5, dmg: .9, c: '#ff8f7a', i: 'bof' }, { n: 'aime bien', x: 1.1, dmg: 1.04, c: '#93ea6c', i: 'oui' }, { n: 'adore', x: 1.7, dmg: 1.2, c: '#ffe27a', i: 'fan' }];
/* Transformations : le mélange préféré de chaque arme. Elle se transforme quand ce mélange atteint la puissance 6.
   m : ce qu'elle gagne, comme une spécialité de plus ; also : [l'attaque en plus, tous les combien de tirs, sa force, combien] */
const FORM = {
  cannon: { f: 'ember+star', n: 'Canon solaire', d: 'Un tir sur trois lâche un petit soleil qui broie la foule', m: { dmg: 1.2, big: 1.4 }, also: ['plasma', 3, .3, 1] },
  sling:  { f: 'sap+amber', n: 'Grêle acide', d: 'Trois plombs de plus, et chacun traverse une cible', m: { count: 3, pierce: 1, dmg: 1.05 } },
  mortar: { f: 'ice+ember', n: 'Bombe à vapeur', d: 'Un souffle bien plus large, et un sol brûlant derrière lui', m: { area: 1.25, dmg: 1.2, pool: 1 } },
  mine:   { f: 'sap+ember', n: 'Champ de gaz', d: 'Deux mines de plus, au souffle plus large', m: { count: 2, area: 1.2, dmg: 1.1 } },
  rocket: { f: 'amber+star', n: 'Frappe orbitale', d: 'Toutes les trois salves, un astre tombe avec elles', m: { dmg: 1.15 }, also: ['comet', 3, 2.4, 1] },
  sword:  { f: 'ember+star', n: 'Lame du soleil', d: 'Un coup sur deux lance un rayon qui traverse l’arène', m: { area: 1.15, dmg: 1.15 }, also: ['laser', 2, 1.3, 1] },
  boomer: { f: 'ice+star', n: 'Croissant de lune', d: 'Un boomerang de plus, et une onde de givre tous les trois lancers', m: { count: 1, big: 1.2, dmg: 1.1 }, also: ['frost', 3, 1.3, 1] },
  spear:  { f: 'sap+ice', n: 'Croc de vipère', d: 'Plus longue, et elle crache une flaque toxique un coup sur trois', m: { area: 1.25, dmg: 1.2 }, also: ['acid', 3, 1, 1] },
  hammer: { f: 'amber+star', n: 'Mjöllnir', d: 'Chaque coup appelle un éclair qui saute sur quatre ennemis', m: { dmg: 1.15 }, also: ['tesla', 1, .55, 4] },
  saw:    { f: 'sap+ember', n: 'Tronçonneuse', d: 'Une lame de plus, et toutes bien plus larges', m: { count: 1, area: 1.25, dmg: 1.15 } },
  flame:  { f: 'amber+ember', n: 'Lance-étincelles', d: 'Un souffle sur trois lâche une orbe qui roule dans la foule', m: { area: 1.15, dmg: 1.15 }, also: ['plasma', 3, .6, 1] },
  acid:   { f: 'sap+amber', n: 'Bain galvanique', d: 'Flaques plus larges, et un éclair part à chaque jet', m: { area: 1.25, dmg: 1.1 }, also: ['tesla', 1, .5, 5] },
  hive:   { f: 'sap+star', n: 'Ruche céleste', d: 'Trois abeilles de lumière en plus', m: { count: 3, dmg: 1.15 } },
  frost:  { f: 'ice+star', n: 'Souffle boréal', d: 'Une deuxième onde, plus large, qui fige sur place', m: { count: 1, area: 1.15, freeze: 1 } },
  volcano:{ f: 'ice+ember', n: 'Geyser', d: 'Deux éruptions de plus, bien plus larges', m: { count: 2, area: 1.2, dmg: 1.05 } },
  tesla:  { f: 'ice+amber', n: 'Œil du cyclone', d: 'Saute sur trois ennemis de plus. Tous les cinq tirs, un cyclone aspire la foule', m: { count: 3, dmg: 1.1 }, also: ['hole', 5, 3, 1] },
  laser:  { f: 'amber+ember', n: 'Découpeur', d: 'Un rayon de plus, et tous bien plus épais', m: { count: 1, big: 1.5, dmg: 1.05 } },
  plasma: { f: 'sap+star', n: 'Orbe vivante', d: 'Elle éclate en six morceaux et sème des abeilles', m: { split: 6, dmg: 1.15 }, also: ['hive', 1, .6, 2] },
  rail:   { f: 'ice+amber', n: 'Supraconducteur', d: 'Un trait de plus, suivi d’un éclair qui saute sur cinq ennemis', m: { count: 1, dmg: .95 }, also: ['tesla', 1, .3, 5] },
  hole:   { f: 'ember+star', n: 'Hypernova', d: 'En s’ouvrant, il crache trois gerbes de lave', m: { area: 1.2, dmg: 1.2 }, also: ['volcano', 1, .35, 3] },
  comet:  { f: 'ice+star', n: 'Grande Comète', d: 'Une comète de plus, et un impact plus large', m: { count: 1, area: 1.2 } }
};
const FORMRK = 6; // puissance à atteindre
/* Deux armes en une : l'arme qui reste garde ses deux attaques, et tout ce qu'on pose dessus sert aux deux.
   host, other : niveaux demandés ; f : force de la seconde attaque ; cost : ferraille */
const MELD = { host: 5, other: 3, f: .6, cost: 90 };
const fuseOf = (a, b) => a && b && a !== b ? FUSE[a + '+' + b] ? a + '+' + b : b + '+' + a : null;

/* Caractéristiques : les seuls chiffres du jeu. Objets, bonus de niveau et familles parlent tous cette langue.
   u : unité, up : valeurs d'un bonus de niveau selon sa qualité */
const STAT = {
  dmg:   { n: 'Dégâts', u: ' %', up: [8, 13, 20, 32], c: '#ff7a4a' },
  rate:  { n: 'Cadence', u: ' %', up: [6, 10, 16, 25], c: '#ffd24a' },
  crit:  { n: 'Critique', u: ' %', up: [5, 8, 12, 18], c: '#ff5f8a' },
  area:  { n: 'Zone', u: ' %', up: [8, 13, 20, 32], c: '#8f7bff' },
  hp:    { n: 'Vies', u: '', up: [12, 20, 30, 48], c: '#ff4f5a' },
  reg:   { n: 'Soin par seconde', u: '', up: [.3, .5, .8, 1.3], c: '#7fe07a' },
  armor: { n: 'Armure', u: '', up: [1, 2, 3, 5], c: '#b9c9d6' },
  spd:   { n: 'Vitesse', u: ' %', up: [4, 6, 9, 14], c: '#5fd8ff' },
  gain:  { n: 'Récolte', u: ' %', up: [10, 17, 26, 42], c: '#c9d36a' },
  luck:  { n: 'Chance', u: ' %', up: [10, 17, 26, 42], c: '#7fe8b0' }
};

/* Familles : plusieurs armes d'une même famille se renforcent. v[n] = bonus avec n armes, pour toutes les armes. */
const FAM = {
  poudre:   { n: 'Poudre', c: '#ff8a3c', s: 'dmg', v: [0, 0, 12, 22, 34, 50] },
  acier:    { n: 'Acier', c: '#bcd0e0', s: 'crit', v: [0, 0, 8, 15, 23, 32] },
  alchimie: { n: 'Alchimie', c: '#93dd4e', s: 'area', v: [0, 0, 12, 22, 34, 50] },
  energie:  { n: 'Énergie', c: '#a08cff', s: 'rate', v: [0, 0, 8, 15, 23, 32, 42] }
};

/* Armes. tr : son genre, w : son nom quand une autre arme l'absorbe, el : élément de naissance, cd : secondes entre deux tirs, hits : cibles touchées en moyenne (pour l'estimation),
   lock : prix en lueurs à l'atelier (0 = connue dès le départ), min : qualité la plus basse où elle existe. */
const ARM = {
  cannon: { n: 'Canon', f: 'poudre', tr: 'lourd', w: 'à boulets', cost: 24, lock: 0, cd: .95, dmg: 30, count: 1, hits: 1.3, d: 'Un boulet qui traverse les ennemis.',
    spec: [{ n: 'Gatling', d: 'Trois boulets légers à la file', count: 2, dmg: .7 }, { n: 'Obusier', d: 'Énorme boulet qui traverse tout', dmg: 1.45, pierce: 8, big: 1.7 }] },
  sling:  { n: 'Tromblon', f: 'poudre', tr: 'rafale', w: 'à plombs', cost: 22, lock: 0, cd: .9, dmg: 12, count: 4, hits: 2.8, d: 'Une gerbe de plombs, à courte portée.',
    spec: [{ n: 'Mitraille', d: '4 plombs de plus', count: 4, dmg: 1 }, { n: 'Fracas', d: 'Plombs lourds qui repoussent fort', dmg: 1.7, knock: 3, big: 1.6 }] },
  mortar: { n: 'Mortier', f: 'poudre', tr: 'zone', w: 'à obus', cost: 32, lock: 0, cd: 1.5, dmg: 28, count: 1, hits: 2.2, d: 'Un obus dans le tas.',
    spec: [{ n: 'Tapis de bombes', d: '2 obus de plus', count: 2, dmg: .7 }, { n: 'Séisme', d: 'Zone immense, dégâts énormes', area: 1.55, dmg: 1.4 }] },
  mine:   { n: 'Mines', f: 'poudre', tr: 'zone', w: 'à mines', cost: 28, lock: 25, cd: 1.5, dmg: 42, count: 1, hits: 1.8, d: 'Tu sèmes des mines sous tes pas.',
    spec: [{ n: 'Champ de mines', d: '2 mines de plus', count: 2, dmg: .7 }, { n: 'Charge creuse', d: 'Explosions bien plus fortes', dmg: 1.6, area: 1.2 }] },
  rocket: { n: 'Fusées', f: 'poudre', tr: 'lourd', w: 'à fusées', cost: 40, lock: 60, cd: 1.7, dmg: 17, count: 3, hits: 4.2, d: 'Une salve à tête chercheuse.',
    spec: [{ n: 'Feu d’artifice', d: '4 fusées de plus', count: 4, dmg: .88 }, { n: 'Ogive', d: 'Une seule fusée, explosion géante', count: -2, dmg: 3, area: 1.9 }] },

  sword:  { n: 'Épée', f: 'acier', tr: 'ligne', w: 'à lames', cost: 22, lock: 0, cd: .8, dmg: 17, count: 1, hits: 2.2, d: 'Tranche en arc, tout près de toi.',
    spec: [{ n: 'Tourbillon', d: 'Un coup de plus dans ton dos', count: 1, dmg: .9 }, { n: 'Espadon', d: 'Lame bien plus longue et plus lourde', area: 1.4, dmg: 1.35 }] },
  boomer: { n: 'Boomerang', f: 'acier', tr: 'ligne', w: 'à boomerangs', cost: 26, lock: 0, cd: 1.35, dmg: 16, count: 1, hits: 3.2, d: 'Part, revient, touche deux fois.',
    spec: [{ n: 'Volée', d: '2 boomerangs de plus', count: 2, dmg: .65 }, { n: 'Rapace', d: 'Boomerang géant', dmg: 1.6, big: 1.7 }] },
  spear:  { n: 'Lance', f: 'acier', tr: 'ligne', w: 'à piques', cost: 26, lock: 25, cd: .95, dmg: 25, count: 1, hits: 1.8, d: 'Transperce toute une file.',
    spec: [{ n: 'Trident', d: '2 pointes de plus', count: 2, dmg: .65 }, { n: 'Pique royale', d: 'Dégâts doublés sur chefs et gardiens', dmg: 1.35, elite: 2 }] },
  hammer: { n: 'Marteau', f: 'acier', tr: 'lourd', w: 'à enclumes', cost: 32, lock: 35, cd: 1.55, dmg: 27, count: 1, hits: 2.6, d: 'Écrase et étourdit un groupe.',
    spec: [{ n: 'Forgeron', d: 'Frappe un 2e endroit', count: 1, dmg: 1 }, { n: 'Séisme d’acier', d: 'Onde de choc très large', area: 1.5, dmg: 1.4 }] },
  saw:    { n: 'Scies', f: 'acier', tr: 'rafale', w: 'à scies', cost: 34, lock: 40, cd: 3, dmg: 13, count: 1, hits: 11, d: 'Une lame tourne sans arrêt autour de toi.',
    spec: [{ n: 'Couronne', d: '2 lames de plus', count: 2, dmg: .7 }, { n: 'Disque géant', d: 'Lames énormes', area: 1.7, dmg: 1.3 }] },

  flame:  { n: 'Flammes', f: 'alchimie', tr: 'rafale', w: 'à flammes', cost: 26, lock: 0, cd: 1, dmg: 20, el: 'ember', count: 1, hits: 1.7, d: 'Un souffle court qui brûle.',
    spec: [{ n: 'Dragon', d: 'Portée et cône bien plus grands', area: 1.45, dmg: 1.4 }, { n: 'Napalm', d: 'Laisse le sol en feu', pool: 1, dmg: 1.3 }] },
  acid:   { n: 'Acide', f: 'alchimie', tr: 'zone', w: 'à acide', cost: 26, lock: 0, cd: 1.6, dmg: 25, el: 'sap', count: 1, hits: 1.8, d: 'Une flaque qui empoisonne.',
    spec: [{ n: 'Marécage', d: 'Flaques géantes', area: 1.6, dmg: 1.3 }, { n: 'Corrosif', d: 'Deux fois plus de dégâts', dmg: 2 }] },
  hive:   { n: 'Ruche', f: 'alchimie', tr: 'rafale', w: 'à abeilles', cost: 32, lock: 30, cd: 1.8, dmg: 17, count: 2, hits: 4, d: 'Des abeilles qui chassent seules.',
    spec: [{ n: 'Essaim', d: '3 abeilles de plus', count: 3, dmg: .8 }, { n: 'Reines', d: 'Abeilles énormes et féroces', dmg: 1.8, big: 1.8 }] },
  frost:  { n: 'Souffle blanc', f: 'alchimie', tr: 'zone', w: 'à blizzard', cost: 32, lock: 40, cd: 1.7, dmg: 21, el: 'ice', count: 1, hits: 2.8, d: 'Une onde glacée tout autour de toi.',
    spec: [{ n: 'Blizzard', d: 'Onde bien plus large', area: 1.5, dmg: 1.35 }, { n: 'Zéro absolu', d: 'Fige les ennemis sur place', dmg: 1.5, freeze: 1 }] },
  volcano:{ n: 'Volcan', f: 'alchimie', tr: 'zone', w: 'à lave', cost: 42, lock: 70, min: 2, cd: 2.5, dmg: 20, el: 'ember', count: 3, hits: 5, d: 'Trois éruptions qui laissent de la lave.',
    spec: [{ n: 'Éruption', d: '3 bombes de plus', count: 3, dmg: 1 }, { n: 'Magma', d: 'Lave plus large et plus brûlante', area: 1.4, dmg: 1.4 }] },

  tesla:  { n: 'Tesla', f: 'energie', tr: 'ligne', w: 'à éclairs', cost: 28, lock: 0, cd: 1.15, dmg: 12, el: 'amber', count: 4, hits: 3, d: 'Un éclair saute d’ennemi en ennemi.',
    spec: [{ n: 'Orage', d: 'Saute sur 5 ennemis de plus', count: 5 }, { n: 'Foudre', d: 'Décharge dévastatrice', dmg: 2 }] },
  laser:  { n: 'Laser', f: 'energie', tr: 'ligne', w: 'à rayons', cost: 38, lock: 50, cd: 1.6, dmg: 40, count: 1, hits: 1.9, d: 'Un rayon qui perce toute la ligne.',
    spec: [{ n: 'Prisme', d: '2 rayons de plus', count: 2, dmg: .7 }, { n: 'Soleil', d: 'Rayon épais, bien plus puissant', dmg: 1.7, big: 2 }] },
  plasma: { n: 'Plasma', f: 'energie', tr: 'rafale', w: 'à plasma', cost: 42, lock: 80, min: 2, cd: 2.6, dmg: 20, count: 1, hits: 6.5, d: 'Une orbe lente qui broie tout.',
    spec: [{ n: 'Fission', d: 'L’orbe éclate en 6 morceaux', split: 6, dmg: 1.2 }, { n: 'Supernova', d: 'Orbe gigantesque', area: 1.55, dmg: 1.4 }] },
  rail:   { n: 'Électro\u00ADcanon', f: 'energie', tr: 'lourd', w: 'à aimants', cost: 46, lock: 110, min: 3, cd: 2.4, dmg: 62, count: 1, hits: 2.3, d: 'Un trait qui traverse tout l’écran.',
    spec: [{ n: 'Triple rail', d: '2 traits de plus', count: 2, dmg: .65 }, { n: 'Tueur de gardiens', d: 'Dégâts triplés sur chefs et gardiens', elite: 3, dmg: 1.3 }] },
  hole:   { n: 'Trou noir', f: 'energie', tr: 'zone', w: 'à gravité', cost: 48, lock: 130, min: 3, cd: 3.4, dmg: 46, count: 1, hits: 4.2, d: 'Aspire la horde et l’écrase.',
    spec: [{ n: 'Singularité', d: 'Aspire de bien plus loin', area: 1.6, dmg: 1.3 }, { n: 'Effondrement', d: 'Écrase deux fois plus fort', dmg: 2 }] },
  comet:  { n: 'Comète', f: 'energie', tr: 'lourd', w: 'à comètes', cost: 48, lock: 130, min: 3, cd: 3.2, dmg: 36, el: 'star', count: 1, hits: 3.6, d: 'Un astre s’abat sur la horde.',
    spec: [{ n: 'Pluie d’étoiles', d: '3 comètes de plus', count: 3, dmg: .55 }, { n: 'Extinction', d: 'Un impact colossal', area: 1.5, dmg: 1.4 }] }
};
// Niveau 3 : une spécialité. 4 : un coup de maître tous les quatre tirs. 7 : la seconde spécialité en plus. 10 : un coup de maître un tir sur deux
const MASTER = { n: 4, x: 2.5, n10: 2, x10: 3 }, LVD = [0, 1, 1.65, 2.7, 4.6, 5.6, 6.8, 8.2, 9.8, 11.6, 14], MAXLV = 10, SPECLV = 3, BOTHLV = 7, SLOTS0 = 4, SLOTMAX = 6;
const STARS = { 3: 1, 6: 2, 9: 3 }; // étoiles demandées pour quitter ce niveau
// Concentration : moins tu portes d'armes, plus chacune frappe fort
const CONC = [0, 90, 55, 35, 20, 8, 0];

/* Mécanismes : se montent sur une arme et ne changent qu'elle. v : valeur selon la qualité.
   Une arme en porte un par niveau jusqu'à quatre, un cinquième au niveau 6, un sixième au niveau 9.
   Affiner un mécanisme le fait passer à la qualité suivante, jusqu'à mythique.
   Deux mécanismes du même type sur une arme fondent en un seul : rien n'est perdu, et la qualité divine ne s'obtient que comme ça. */
// Grands nombres : 1234, puis 12,3 k
const nb = n => { n = Math.round(n); return n < 1e4 ? String(n) : n < 1e6 ? (n < 1e5 ? (n / 1e3).toFixed(1).replace('.0', '').replace('.', ',') : Math.round(n / 1e3)) + ' k' : (n < 1e8 ? (n / 1e6).toFixed(1).replace('.0', '').replace('.', ',') : Math.round(n / 1e6)) + ' M' };
const pc = v => String(v).replace('.', ',');
const MEC = {
  amp:    { n: 'Ampli', lock: 0, v: [25, 40, 60, 90, 140, 215], d: v => `Dégâts +${v} %` },
  gear:   { n: 'Engrenage', lock: 0, v: [20, 32, 48, 70, 105, 160], d: v => `Cadence +${v} %` },
  lens:   { n: 'Loupe', lock: 0, v: [22, 35, 52, 75, 110, 160], d: v => `Zone et portée +${v} %` },
  pin:    { n: 'Poinçon', lock: 0, v: [14, 22, 33, 48, 70, 100], d: v => `Critique +${v} %` },
  dup:    { n: 'Doubleur', lock: 0, v: [20, 32, 48, 70, 100, 145], d: v => `${v} % de chances de tirer deux fois` },
  fan:    { n: 'Éventail', lock: 25, min: 2, v: [1, 1, 2, 3, 4, 6], d: v => `Plus de projectiles, dégâts −20 %` },
  ram:    { n: 'Percuteur', lock: 25, v: [12, 20, 30, 45, 65, 90], d: v => `${v} % de chances d’étourdir` },
  bounce: { n: 'Ricochet', lock: 30, v: [28, 42, 62, 90, 135, 200], d: v => `Rebondit sur un voisin à ${v} % des dégâts` },
  cap:    { n: 'Conden\u00ADsateur', lock: 40, v: [1.8, 2.3, 3, 4, 5.5, 7.5], d: v => `Un tir sur trois frappe ×${pc(v)}` },
  fang:   { n: 'Sangsue', lock: 40, v: [2, 3, 5, 8, 12, 18], d: v => `${v} % des coups te rendent 1 vie` }
};
const MCOST = [18, 32, 56, 98, 170];
const LEARN = [...Object.keys(ARM).filter(t => ARM[t].lock).map(t => [t, ARM[t].lock]), ...Object.keys(MEC).filter(t => MEC[t].lock).map(t => [t, MEC[t].lock])].sort((a, b) => a[1] - b[1]).map(a => a[0]);
const any = t => ARM[t] || MEC[t];

/* Améliorations permanentes, achetées en lueurs */
const MUT = {
  slot:  { n: 'Ceinture', max: 2, cost: 60, d: '+1 emplacement d’arme dès le départ' },
  mech:  { n: 'Établi fin', max: 1, cost: 140, d: '+1 trou d’amélioration sur chaque arme' },
  coat:  { n: 'Tablier épais', max: 5, cost: 20, d: '+12 vies' },
  purse: { n: 'Sacoche', max: 3, cost: 30, d: '+14 de ferraille au départ' },
  boots: { n: 'Bonnes bottes', max: 3, cost: 25, d: '+5 % de vitesse' },
  roll:  { n: 'Jambes souples', max: 3, cost: 30, d: 'Esquive prête 12 % plus tôt' },
  luck:  { n: 'Flair', max: 3, cost: 40, d: '+12 % de chance' }
};

/* Héros */
const HERO = {
  suie:   { n: 'Suie', cost: 0, hp: 110, sp: 122, d: 'Solide sur ses appuis : immobile, ses armes tirent bien plus vite.', start: ['cannon', 'sword'], plant: 25 },
  mousse: { n: 'Mousse', cost: 90, hp: 115, sp: 112, d: 'Ses éléments coûtent un tiers de moins et durent plus longtemps.', start: ['acid', 'tesla'], temper: .67, bag: { sap: 4 } },
  zephyr: { n: 'Zéphyr', cost: 120, hp: 95, sp: 144, d: 'Son esquive revient plus vite, et recharge aussitôt toutes ses armes.', start: ['boomer', 'sling'], burst: 1 },
  // feat : l'exploit qui l'offre. Sans l'exploit, il s'achète en lueurs.
  rouille:{ n: 'Rouille', cost: 160, hp: 130, sp: 108, d: 'Son esquive est une charge : elle écrase et assomme tout sur son passage.', start: ['hammer', 'cannon'], ram: 1, feat: { t: 'Bats l’Ermite', ok: s => s.far >= 1 } },
  flocon: { n: 'Flocon', cost: 200, hp: 95, sp: 114, d: 'Un froid le suit partout : les ennemis proches ralentissent, puis gèlent.', start: ['frost', 'sling'], cold: 1, feat: { t: 'Bats la Reine des spores', ok: s => s.far >= 2 } },
  croc:   { n: 'Croc', cost: 220, hp: 110, sp: 130, d: 'Vole la vie de ses victimes, mais ne se soigne pas entre les vagues.', start: ['sword', 'boomer'], thirst: 1, feat: { t: 'Vaincs 800 ennemis en un voyage', ok: s => (s.top || 0) >= 800 } },
  luciole:{ n: 'Luciole', cost: 240, hp: 85, sp: 132, d: 'Critique +12 %. Ses critiques frappent ×3, et leurs victimes explosent.', start: ['spear', 'tesla'], keen: 1, feat: { t: 'Fais une série de 150', ok: s => (s.streak || 0) >= 150 } },
  echo:   { n: 'Écho', cost: 300, hp: 100, sp: 122, d: 'Toutes ses armes tirent deux fois, mais elle n’en porte que quatre.', start: ['laser'], twin: 1, cap: 4, feat: { t: 'Rallume les quatre forges', ok: s => s.wins >= 1 } }
};

/* Objets, trouvés dans les coffres. q : qualité, s : caractéristiques, f : effet spécial décrit par d */
const RELIC = {
  sharp: { q: 0, n: 'Pierre à aiguiser', s: { dmg: 10 } },
  oilcan:{ q: 0, n: 'Burette', s: { rate: 9 } },
  eye:   { q: 0, n: 'Œil vif', s: { crit: 8 } },
  wide:  { q: 0, n: 'Grand souffle', s: { area: 12 } },
  skin:  { q: 0, n: 'Cotte de mailles', s: { hp: 14, armor: 1 } },
  reg:   { q: 0, n: 'Bouillotte', s: { reg: .5 } },
  boots: { q: 0, n: 'Semelles neuves', s: { spd: 7 } },
  belly: { q: 0, n: 'Grandes poches', s: { gain: 20 } },
  clover:{ q: 0, n: 'Trèfle', s: { luck: 18 } },
  mag:   { q: 0, n: 'Aimant', d: 'Tu ramasses de deux fois plus loin', f: m => m.mag += 1 },
  coin:  { q: 0, n: 'Tirelire', d: '+8 de ferraille après chaque vague', f: m => m.pay += 8 },
  hop:   { q: 0, n: 'Cabriole', d: 'Esquive prête 20 % plus tôt', f: m => m.dash *= .8 },
  glass: { q: 1, n: 'Canon de verre', s: { dmg: 32, hp: -20 } },
  lead:  { q: 1, n: 'Ceinture de plomb', s: { armor: 4, hp: 15, spd: -6 } },
  spring:{ q: 1, n: 'Ressort', s: { rate: 18, area: -6 } },
  feet:  { q: 1, n: 'Pieds plantés', d: 'Immobile : cadence +30 % de plus', f: m => m.plant += 30 },
  boom:  { q: 1, n: 'Poudre noire', d: '14 % des ennemis vaincus explosent', f: m => m.boom += .14 },
  trail: { q: 1, n: 'Semelles de braise', d: 'Tu laisses une traînée brûlante', f: m => m.trail += 1 },
  leech: { q: 1, n: 'Gourde', d: '4 % des ennemis vaincus te rendent 2 vies', f: m => m.leech += .04 },
  rage:  { q: 1, n: 'Rage', d: 'Sous la moitié de tes vies : cadence +40 %', f: m => m.rage += .4 },
  weak:  { q: 1, n: 'Point faible', s: { crit: 8 }, d: 'Tes critiques frappent ×3 au lieu de ×2', f: m => m.critx = Math.max(3, m.critx) },
  alch:  { q: 1, n: 'Alchimie', d: 'Les réactions font 70 % de dégâts en plus', f: m => m.react += .7 },
  wall:  { q: 1, n: 'Bouclier de poche', d: 'Un bouclier de 20 revient après 4 s sans être touché', f: m => m.wall += 20 },
  empty: { q: 2, n: 'Mains libres', d: 'Dégâts +22 % par emplacement d’arme vide', f: m => m.empty += 22 },
  kinds: { q: 2, n: 'Arsenal', d: 'Dégâts +7 % par arme portée', f: m => m.kinds += 7 },
  greed: { q: 2, n: 'Avarice', d: 'Dégâts +1 % pour 3 de ferraille gardés (45 % au plus)', f: m => m.greed += 45 },
  storm: { q: 2, n: 'Orage en poche', d: 'La foudre frappe 3 ennemis toutes les 2 secondes', f: m => m.storm += 1 },
  prism: { q: 2, n: 'Prisme', d: 'Un coup sur deux prend un élément au hasard', f: m => m.prism = 1 },
  titan: { q: 3, n: 'Titan', s: { hp: 70, dmg: 25, spd: -8 } },
  core:  { q: 3, n: 'Cœur en fusion', s: { rate: 35, reg: -.5 } },
  ashes: { q: 3, n: 'Phénix', d: 'Une fois par voyage, tu te relèves', f: m => m.ashes = 1 },
  twin:  { q: 3, n: 'Deux étincelles', d: 'Toutes tes armes ont 35 % de chances de tirer deux fois', f: m => m.twin += .35 },
  bench: { q: 3, n: 'Établi de poche', d: '+1 trou d’amélioration sur chaque arme', f: m => m.sock += 1 },
  belt:  { q: 3, n: 'Grande ceinture', d: '+1 emplacement d’arme', slot: 1 }
};
const ONCE = ['prism', 'ashes', 'bench', 'weak', 'belt'];

/* Ennemis. drop : ressource, q : quantité, ai : comportement */
const FOE = {
  puce:   { n: 'Puce', r: 10, hp: 11, sp: 50, dmg: 8, drop: 'scrap', q: 1 },
  mouche: { n: 'Mouche', r: 9, hp: 9, sp: 66, dmg: 7, drop: 'sap', q: .3, fly: 14 },
  scara:  { n: 'Scarabée', r: 16, hp: 48, sp: 36, dmg: 14, drop: 'scrap', q: 3, plus: ['ice', .8] },
  crach:  { n: 'Cracheur', r: 13, hp: 18, sp: 38, dmg: 9, drop: 'sap', q: 1, ai: 'shoot' },
  spore:  { n: 'Spore', r: 13, hp: 30, sp: 42, dmg: 9, drop: 'sap', q: .45, split: 1 },
  mini:   { n: 'Sporule', r: 7, hp: 8, sp: 64, dmg: 5, drop: 'scrap', q: .5 },
  frelon: { n: 'Frelon', r: 11, hp: 19, sp: 56, dmg: 11, drop: 'amber', q: .7, fly: 18, ai: 'dash' },
  golem:  { n: 'Golem', r: 21, hp: 105, sp: 27, dmg: 19, drop: 'ice', q: 2, plus: ['ember', .35] },
  oursin: { n: 'Oursin', r: 12, hp: 24, sp: 54, dmg: 9, drop: 'amber', q: .6, ai: 'bomb' },
  tresor: { n: 'Scarabée d’or', r: 14, hp: 70, sp: 96, dmg: 0, drop: 'scrap', q: 0, ai: 'flee' }
};

/* Régions du voyage */
const REGION = [
  { id: 'desert', n: 'Désert de sel', boss: 'L’Ermite', pool: [['puce', 6], ['mouche', 3], ['scara', 1.2]], bhp: 11000, atk: ['charge', 'ring', 'summon'], minion: 'puce', sp: 46, vein: ['sap', 'ice'] },
  { id: 'forest', n: 'Bois des spores', boss: 'La Reine des spores', pool: [['spore', 4], ['mouche', 3], ['crach', 1.4], ['puce', 3]], bhp: 90000, atk: ['bombs', 'summon', 'spiral'], minion: 'spore', sp: 30, vein: ['sap', 'amber'] },
  { id: 'canyon', n: 'Canyon de cristal', boss: 'Le Colosse', pool: [['frelon', 2.6], ['puce', 4], ['golem', .8], ['crach', 1.3], ['scara', 1.5]], bhp: 270000, atk: ['bombs', 'charge', 'ring'], minion: 'frelon', sp: 36, vein: ['ice', 'amber', 'ember'] },
  { id: 'reef', n: 'Récif de l’océan', boss: 'Le Kraken', pool: [['oursin', 3], ['mouche', 3], ['spore', 2], ['frelon', 2], ['golem', 1]], bhp: 720000, atk: ['tentacles', 'spiral', 'charge', 'summon'], minion: 'oursin', sp: 34, vein: ['amber', 'ember'] }
];
const WAVES = [26, 30, 32, 34, 36, 38], NW = WAVES.length + 1, MIDW = 3; // la dernière vague est le gardien, la quatrième un champion
// Champion de chaque région : un ennemi géant, au milieu du chemin
const CHAMP = [['scara', 'Gros-Dos'], ['crach', 'La Vieille Crache'], ['golem', 'Bloc'], ['frelon', 'Dard-Royal']];
// Après la quatrième forge, le voyage peut continuer dans les Profondeurs : les régions reviennent, plus rudes, sans fin
const depth = u => (u.loop || 0) * REGION.length + u.reg;

/* Portes : ce que l'on choisit d'affronter ensuite */
const DOOR = {
  vein:  { n: 'Filons', d: '' },
  chef:  { n: 'Chef de horde', d: 'dur, mais un coffre : un objet au choix' },
  star:  { n: 'Météorites', d: '' },
  rich:  { n: 'Épaves', d: 'de la ferraille pour la boutique' },
  calm:  { n: 'Source chaude', d: 'vague courte, et un tiers de tes vies' },
  swarm: { n: 'Nuée', d: 'deux fois plus d’ennemis, mais fragiles' },
  gold:  { n: 'Scarabées d’or', d: 'attrape-les, ils débordent de ferraille' },
  duel:  { n: 'Trois chefs', d: 'très dur, mais un objet épique ou mieux' }
};

/* Lois du Voyage du jour : deux règles spéciales, tirées de la date, les mêmes pour tout le monde.
   f : change les caractéristiques, le reste est lu pendant le voyage */
const LAW = {
  verre: { n: 'Verre', d: 'Tes armes font 60 % de dégâts en plus, tu as moitié moins de vies', f: m => { m.dmg += 60; m.hp *= .5 } },
  presse:{ n: 'Horde pressée', d: 'Les ennemis vont 25 % plus vite et laissent plus de ferraille', sp: 1.25, scrap: 1.35 },
  filon: { n: 'Filons partout', d: 'Deux fois plus de sève, givre, ambre et braise. Pas de soin entre les vagues', ore: 2, dry: 1 },
  geant: { n: 'Géants', d: 'Moitié moins d’ennemis, deux fois plus gros et résistants', num: .5, hp: 2.1, big: 1.35 },
  pluie: { n: 'Pluie d’étoiles', d: 'Des météorites tombent à chaque vague', star: 1 },
  rafale:{ n: 'Rafale', d: 'Cadence +40 %, mais ton esquive revient deux fois moins vite', f: m => { m.rate += 40; m.dash *= 2 } },
  duo:   { n: 'Duo', d: 'Deux armes au plus, qui frappent 80 % plus fort', cap: 2, f: m => { m.dmg += 80 } },
  soldes:{ n: 'Soldes', d: 'Tout coûte un tiers de moins à la forge, mais tu ramasses 25 % de ferraille en moins', price: .67, scrap: .75 }
};
const LAWS = Object.keys(LAW), law = (u, k, d = 1) => (u.laws || []).reduce((a, l) => LAW[l][k] != null ? a * LAW[l][k] : a, d), lawOn = (u, k) => (u.laws || []).some(l => LAW[l][k]);

/* Carnet : des buts à remplir de voyage en voyage. v : où tu en es, n : le but, g : lueurs offertes */
/* Compagnons : des créatures apprivoisées, achetées en lueurs. Une seule suit le voyage. m : le modèle, c : facteur de prix */
const PET = {
  bee:    { n: 'Abeille', m: 'frelon', v: [5, 8, 12], c: 1, s: .66, y: 24, d: v => `Pique l’ennemi le plus proche : ${v} % de tes dégâts` },
  beetle: { n: 'Scarabée', m: 'scara', v: [8, 16, 26], c: 1, s: .5, d: v => `Ramasse le butin dans toute l’arène. Récolte +${v} %` },
  shroom: { n: 'Mousseron', m: 'mini', v: [2, 4, 6], c: 1.2, s: .95, d: v => `Te rend ${v} vies toutes les 10 secondes` },
  urchin: { n: 'Oursin', m: 'oursin', v: [8, 6, 4], c: 1.2, s: .68, d: v => `Repousse ce qui te serre de près, toutes les ${v} secondes` },
  golem:  { n: 'Petit golem', m: 'golem', v: [30, 21, 14], c: 1.5, s: .46, d: v => `Encaisse un coup à ta place, toutes les ${v} secondes` },
  flea:   { n: 'Puce savante', m: 'puce', v: [1, 2, 3], c: 1.5, s: .76, d: v => `Trouve ${v} élément${v > 1 ? 's' : ''} à la fin de chaque vague` }
}, PETC = [300, 800, 1600], petCost = (k, l) => Math.round(PETC[l] * PET[k].c);
/* Tenues : elles se gagnent avec les succès. n : combien il en faut. r : du plus sombre au plus clair */
const SKIN = {
  bonbon: { n: 10, t: 'Bonbon', r: ['#6a2a6e', '#ff6fb0', '#ffc6e4', '#ffffff'] },
  givre:  { n: 18, t: 'Cristal', r: ['#123a78', '#2f8fe0', '#8fe4ff', '#f4fdff'] },
  nuit:   { n: 27, t: 'Nuit', r: ['#120c28', '#40307a', '#9a78ff', '#efe6ff'] },
  lave:   { n: 37, t: 'Lave', r: ['#2a0808', '#b82a14', '#ff8a2a', '#ffeaa0'] },
  or:     { n: 48, t: 'Or', r: ['#5a3208', '#cf8812', '#ffc62e', '#fff6cc'] }
};
/* Succès. v : où on en est, n : le but, g : les lueurs. Annoncés dès qu'ils sont réussis, en plein combat aussi. */
const GOAL = {
  run1:   { t: 'Finir un premier voyage, gagné ou perdu', n: 1, v: s => s.runs, g: 20 },
  forge1: { t: 'Rallumer une première forge', n: 1, v: s => s.far, g: 20 },
  forge4: { t: 'Rallumer les quatre forges', n: 1, v: s => s.wins, g: 60 },
  win5:   { t: 'Finir cinq voyages', n: 5, v: s => s.wins, g: 100 },
  win20:  { t: 'Finir vingt voyages', n: 20, v: s => s.wins, g: 300 },
  heat2:  { t: 'Finir un voyage en chaleur 2', n: 2, v: s => s.tide - 1, g: 60 },
  heat4:  { t: 'Finir un voyage en chaleur 4', n: 4, v: s => s.tide - 1, g: 150 },
  heat7:  { t: 'Finir un voyage en chaleur 7', n: 7, v: s => s.tide - 1, g: 300 },
  heat10: { t: 'Finir un voyage en chaleur 10', n: 10, v: s => s.tide - 1, g: 600 },
  few:    { t: 'Finir le voyage avec trois armes ou moins', n: 1, v: s => s.st.few, g: 80 },
  noel:   { t: 'Finir le voyage sans aucun élément', n: 1, v: s => s.st.noel, g: 200 },
  heros:  { t: 'Finir le voyage avec chacun des huit personnages', n: 8, v: s => s.st.with.length, g: 300 },
  cast:   { t: 'Réunir les huit personnages', n: 8, v: s => s.heroes.length, g: 100 },
  learn:  { t: 'Découvrir toutes les armes et améliorations', n: LEARN.length, v: s => s.known.length, g: 100 },
  labo:   { t: 'Acheter tous les bonus permanents', n: Object.values(MUT).reduce((a, m) => a + m.max, 0), v: s => Object.values(s.mut).reduce((a, b) => a + b, 0), g: 100 },
  pet1:   { t: 'Apprivoiser un compagnon', n: 1, v: s => Object.keys(s.pets).length, g: 40 },
  pet3:   { t: 'Faire grandir un compagnon au niveau 3', n: 3, v: s => Math.max(0, ...Object.values(s.pets)), g: 100 },
  pet6:   { t: 'Apprivoiser les six compagnons', n: 6, v: s => Object.keys(s.pets).length, g: 200 },
  rank6:  { t: 'Porter une arme à la puissance 6', n: 6, v: s => s.st.rank, g: 30 },
  rank10: { t: 'Porter une arme à la puissance 10', n: 10, v: s => s.st.rank, g: 80 },
  p10:    { t: 'Avoir trois armes à la puissance 10', n: 3, v: s => s.st.p10, g: 200 },
  love:   { t: 'Donner à une arme le mélange qu’elle adore', n: 1, v: s => s.st.love, g: 30 },
  lv7:    { t: 'Monter une arme au niveau 7', n: 7, v: s => s.st.lv, g: 40 },
  lv10:   { t: 'Monter une arme au niveau 10', n: 10, v: s => s.st.lv, g: 100 },
  fus3:   { t: 'Découvrir trois mélanges', n: 3, v: s => s.st.fus.length, g: 40 },
  fus10:  { t: 'Découvrir les dix mélanges', n: 10, v: s => s.st.fus.length, g: 200 },
  form1:  { t: 'Transformer une arme', n: 1, v: s => s.st.forms.length, g: 50 },
  f4:     { t: 'Porter quatre armes transformées', n: 4, v: s => s.st.f4, g: 150 },
  form7:  { t: 'Découvrir sept transformations', n: 7, v: s => s.st.forms.length, g: 150 },
  form21: { t: 'Découvrir les vingt et une transformations', n: 21, v: s => s.st.forms.length, g: 500 },
  spe1:   { t: 'Lancer 200 attaques spéciales', n: 200, v: s => s.st.spe, g: 50 },
  spe2:   { t: 'Lancer 3 000 attaques spéciales', n: 3000, v: s => s.st.spe, g: 200 },
  meld:   { t: 'Fusionner deux armes', n: 1, v: s => s.st.meld, g: 50 },
  divin:  { t: 'Obtenir une amélioration divine', n: 1, v: s => s.st.div, g: 100 },
  rel12:  { t: 'Porter douze objets', n: 12, v: s => s.st.rel, g: 80 },
  rich:   { t: 'Avoir 1 500 de ferraille en poche', n: 1500, v: s => s.st.rich, g: 60 },
  hit4:   { t: 'Frapper à 10 000 d’un seul coup', n: 1e4, v: s => s.st.hit, g: 40 },
  hit5:   { t: 'Frapper à 100 000 d’un seul coup', n: 1e5, v: s => s.st.hit, g: 100 },
  hit6:   { t: 'Frapper à un million d’un seul coup', n: 1e6, v: s => s.st.hit, g: 250 },
  top2:   { t: 'Vaincre 2 000 ennemis en un voyage', n: 2000, v: s => s.top || 0, g: 80 },
  kill5:  { t: 'Vaincre 5 000 ennemis en tout', n: 5000, v: s => s.st.kills, g: 50 },
  kill50: { t: 'Vaincre 50 000 ennemis en tout', n: 50000, v: s => s.st.kills, g: 200 },
  combo1: { t: 'Faire une série de 100', n: 100, v: s => s.streak, g: 20 },
  combo:  { t: 'Faire une série de 400', n: 400, v: s => s.streak, g: 50 },
  combo3: { t: 'Faire une série de 1 000', n: 1000, v: s => s.streak, g: 200 },
  pure:   { t: 'Finir vingt vagues sans être touché', n: 20, v: s => s.st.pure, g: 60 },
  bossn:  { t: 'Vaincre un gardien sans être touché', n: 1, v: s => s.st.bossn, g: 100 },
  ric:    { t: 'Finir une vague avec cinq vies ou moins', n: 1, v: s => s.st.ric, g: 50 },
  rips:   { t: 'Esquiver cinquante coups au dernier moment', n: 50, v: s => s.st.rips, g: 80 },
  solo:   { t: 'Vaincre un gardien avec une seule arme', n: 1, v: s => s.st.solo, g: 120 },
  gold10: { t: 'Attraper dix scarabées d’or', n: 10, v: s => s.st.gold, g: 60 },
  fast:   { t: 'Vaincre un gardien en moins de 15 secondes', n: 1, v: s => s.st.fast, g: 50 },
  deep40: { t: 'Atteindre la vague 40 dans les Profondeurs', n: 40, v: s => s.st.deep, g: 100 },
  deep60: { t: 'Atteindre la vague 60 dans les Profondeurs', n: 60, v: s => s.st.deep, g: 250 },
  day1:   { t: 'Jouer un Voyage du jour', n: 1, v: s => s.st.days, g: 30 },
  day7:   { t: 'Jouer sept Voyages du jour', n: 7, v: s => s.st.days, g: 120 },
  dayp:   { t: 'Faire 3 000 points dans un Voyage du jour', n: 3000, v: s => s.st.dbest, g: 100 }
};
const ST0 = () => ({ few: 0, with: [], rank: 0, lv: 0, fus: [], forms: [], meld: 0, div: 0, hit: 0, kills: 0, pure: 0, gold: 0, fast: 0, deep: 0, days: 0, noel: 0, p10: 0, love: 0, f4: 0, spe: 0, rel: 0, rich: 0, bossn: 0, ric: 0, rips: 0, solo: 0, dbest: 0 });
