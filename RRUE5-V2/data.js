// ============================================================================
// Données du jeu partagées par index.html (simulateur) et abilities.html (encyclopédie).
// Modifier une valeur ici la met à jour sur les deux pages.
// ============================================================================

// ---- Attributs ----
// Les effets sur les caractéristiques sont définis dans STAT_FORMULAS (plus bas) et recopiés
// automatiquement dans attr.effects : effet: [min, max] gain par point investi dans l'attribut
const ATTRIBUTES = [
  { key: 'force', label: 'Force' },
  { key: 'analyse', label: 'Analyse' },
  { key: 'addresse', label: 'Adresse' },
  { key: 'endurance', label: 'Endurance' },
  { key: 'resilience', label: 'Résilience', desc: 'Diminue les dégâts pris en début de tour des statuts Saignement et Brûlure.' },
  { key: 'volonte', label: 'Volonté' },
  { key: 'perceptionMagique', label: 'Perception Magique' },
  { key: 'vitesse', label: 'Vitesse' },
  { key: 'perception', label: 'Perception' },
  // Sous-attributs sans effet sur les caractéristiques calculées : utiles uniquement pour les jets de rôle-play
  { key: 'metabolisme', label: 'Métabolisme', rp: true, desc: 'Diminue les dégâts pris en début de tour du statut Poison.' },
  { key: 'enseignement', label: 'Esoterisme' },
  { key: 'discretion', label: 'Discrétion', rp: true },
  { key: 'convaincre', label: 'Convaincre', rp: true },
  { key: 'commerce', label: 'Commerce', rp: true },
  { key: 'commandement', label: 'Commandement' },
  { key: 'deguisement', label: 'Déguisement', rp: true },
  { key: 'metier1', label: 'Metier 1', rp: true },
  { key: 'metier2', label: 'Metier 2', rp: true },
];

// ---- Formules des caractéristiques, telles que dans l'éditeur du jeu (onglet Stats) ----
// valeur = base + (Σ ROUNDDOWN(attribut × poids)) × finalMultiplier   (fonction « Sum »)
// 0.062 vérifié en jeu : Force 1 + Endurance 1 + Adresse 1 → Parade = 16 × 0.062 = 0.992 → 0 (0.0625 donnerait 1).
// Exception : Capacité de Combat à 0.0625 (l'éditeur affiche 0,062) car Force 3 + Adresse 3 → 3 en jeu (48 × 0.062 donnerait 2).
const STAT_FORMULAS = {
  pv:             { base: 150, finalMultiplier: 0.06, sources: { endurance: 50, volonte: 10, resilience: 40 } },
  mana:           { base: 50,  finalMultiplier: 0.5, sources: { perceptionMagique: 10, endurance: 15 } },
  corruption:     { base: 0, finalMultiplier: 5, sources: { volonte: 2, resilience: 1 } },
  initiative:     { base: 0, finalMultiplier: 0.062, sources: { vitesse: 14, volonte: 2 } },
  deplacement:    { base: 0, finalMultiplier: 0.036, sources: { vitesse: 7, endurance: 3 } },
  capCombat:      { base: 0, finalMultiplier: 0.0625, sources: { force: 8, addresse: 8 } },
  capTir:         { base: 0, finalMultiplier: 0.062, sources: { perception: 1, addresse: 14 } },
  forceMentale:   { base: 0, finalMultiplier: 0.062, sources: { analyse: 3, volonte: 14, commandement: 1 } },
  incantation:    { base: 0, finalMultiplier: 0.062, sources: { volonte: 3, enseignement: 13, perceptionMagique: 1 } },
  esquive:        { base: 0, finalMultiplier: 0.062, sources: { vitesse: 14, addresse: 2 } },
  parade:         { base: 0, finalMultiplier: 0.062, sources: { addresse: 3, endurance: 5, force: 8 } },
  defense:        { base: 0, finalMultiplier: 0.25, sources: { resilience: 3, endurance: 2, addresse: 1 } },
  degatsPhysique: { base: 0, finalMultiplier: 0.25, sources: { force: 8, analyse: 2, addresse: 1 } },
  defenseMagique: { base: 0, finalMultiplier: 0.25, sources: { perceptionMagique: 2, volonte: 3, endurance: 1 } },
  degatsMagique:  { base: 0, finalMultiplier: 0.25, sources: { perceptionMagique: 4, volonte: 5, analyse: 2 } },
  // Stat d'équipement (EXTRA_STATS), alimentée elle aussi par les attributs
  puissanceTroupe: { base: 0, finalMultiplier: 0.02, sources: { commandement: 60, analyse: 40 } },
};

// Recopie des formules dans attr.effects : gain par point = poids × finalMultiplier
ATTRIBUTES.forEach(a => { a.effects = {}; });
Object.entries(STAT_FORMULAS).forEach(([statKey, f]) => {
  Object.entries(f.sources).forEach(([attrKey, weight]) => {
    const coef = weight * f.finalMultiplier;
    ATTRIBUTES.find(a => a.key === attrKey).effects[statKey] = [coef, coef];
  });
});

const STATS = {
  pv: 'PV', mana: 'Mana', corruption: 'Corruption', initiative: 'Initiative', deplacement: 'Déplacement',
  capCombat: 'Capacité de Combat', capTir: 'Capacité de Tir', forceMentale: 'Force Mentale',
  incantation: 'Incantation',
  esquive: 'Esquive', parade: 'Parade', defense: 'Défense', degatsPhysique: 'Dégâts Physique',
  defenseMagique: 'Défense Magique', degatsMagique: 'Dégâts Magique'
};

// ---- Tempéraments : bonus/malus sur les stats parentes ----
// Une stat parente donne son plein montant à CHACUNE de ses sous-stats (pas de répartition)
const TEMPERAMENTS = {
  "Impetueux": { conditionPhysique: 1, presence: 2, savoirFaire: 1, reflexes: 1 },
  "Physique":  { conditionPhysique: 2, savoirFaire: 3 },
  "Ingenieux": { esprit: 1, savoirFaire: 4 },
  "Savant":    { conditionPhysique: -1, esprit: 2, savoirFaire: 4 },
};

// Sous-stats de chaque stat parente qui existent dans ce simulateur
// (Métabolisme, Discrétion, Convaincre, Commerce, Déguisement et Savoir Faire
// n'affectent aucune caractéristique dérivée du tableau et ne sont donc pas calculés ici)
const PARENT_TO_ATTR = {
  savoirFaire: ['metier1', 'metier2'],
  conditionPhysique: ['endurance', 'force', 'metabolisme', 'resilience'],
  esprit: ['analyse', 'enseignement', 'perceptionMagique', 'volonte'],
  reflexes: ['addresse', 'discretion', 'perception', 'vitesse'],
  presence: ['convaincre', 'commerce', 'commandement', 'deguisement'],
};

// Structure d'affichage : stat parente -> sous-attributs correspondants dans ce simulateur
const PARENT_GROUPS = [
  { key: 'savoirFaire', label: 'Savoir Faire', children: ['metier1', 'metier2'] },
  { key: 'conditionPhysique', label: 'Condition Physique', children: ['endurance', 'force', 'metabolisme', 'resilience'] },
  { key: 'esprit', label: 'Esprit', children: ['analyse', 'enseignement', 'perceptionMagique', 'volonte'] },
  { key: 'reflexes', label: 'Réflexes', children: ['addresse', 'discretion', 'perception', 'vitesse'] },
  { key: 'presence', label: 'Présence', children: ['convaincre', 'commerce', 'commandement', 'deguisement'] },
];

// ---- Morphologie : bonus fixes sur les stats parentes ----
const MORPHOLOGIES = {
  "Corps gracieux": { presence: 1 },
  "Corps nerveux": { reflexes: 1 },
  "Corps massif": { conditionPhysique: 1 },
};

// ---- Espèce : bonus sur les stats parentes + bonus fixes sur certaines caractéristiques ----
// flatStats utilise directement les clés de STATS (pv, defense, deplacement, ...)
// notes = éléments purement descriptifs (aptitudes, résistances) sans impact sur les calculs
const SPECIES = {
  "Humain": { parents: { savoirFaire: 1, conditionPhysique: 1, esprit: 1, reflexes: 1, presence: 1 }, flatStats: {}, elemental: {}, notes: [] },
  "Géant": { parents: { conditionPhysique: 3 }, flatStats: { defense: 2 }, elemental: {}, notes: ['Octroie : Frappe de Géant'] },
  "Drow": { parents: { conditionPhysique: 2, reflexes: 1, esprit: 1, presence: 1 }, flatStats: {}, elemental: {}, notes: [] },
  "Céleste": { parents: { esprit: 2, reflexes: 1, presence: 1, conditionPhysique: 1 }, flatStats: {}, elemental: { sang: -10 }, notes: [] },
  "Esprit": { parents: { esprit: 2, presence: 2, savoirFaire: 1 }, flatStats: {}, elemental: {}, notes: [] },
  "Sirène": { parents: { esprit: 1, reflexes: 1, presence: 2 }, flatStats: {}, elemental: {}, notes: ['Octroie : Charme-Personne', 'Octroie : Frappe Télékinétique'] },
  "Nain": { parents: { savoirFaire: 2, conditionPhysique: 3 }, flatStats: {}, elemental: {}, notes: [] },
  "Gobelin": { parents: { savoirFaire: 3, reflexes: 2 }, flatStats: { pv: -25 }, elemental: {}, notes: [] },
  "Orc": { parents: { conditionPhysique: 3 }, flatStats: { defense: 5 }, elemental: {}, notes: [] },
  "Drakheide": { parents: { conditionPhysique: 3 }, flatStats: { defense: 5 }, elemental: {}, notes: ['Octroie : Coup de griffes', 'Octroie : Coup de caudale'] },
  "Elfe": { parents: { esprit: 2, reflexes: 1, presence: 2 }, flatStats: {}, elemental: {}, notes: [] },
  "Semi-Hommes": { parents: { savoirFaire: 1, conditionPhysique: 1, esprit: 2, reflexes: 1, presence: 1 }, flatStats: {}, elemental: {}, notes: [] },
};

const STAT_LABELS_SHORT = { pv: 'PV', defense: 'Défense', deplacement: 'Déplacement' };
const PARENT_LABELS_SHORT = { conditionPhysique: 'Condition Physique', esprit: 'Esprit', reflexes: 'Réflexes', presence: 'Présence', savoirFaire: 'Savoir Faire' };

// ---- Malédiction : effets directs sur les attributs de base + bonus fixes sur certaines caractéristiques ----
// attrDelta agit DIRECTEMENT sur les attributs (pas via les stats parentes, contrairement à Tempérament/Morphologie/Espèce)
const CURSES = {
  "Démon": { attrDelta: {}, flatStats: { corruption: 10 }, elemental: { lumiere: -10 }, notes: ['Octroie : Charme-Personne', 'Octroie : Pacte Démoniaque', 'Octroie : Transformation Démoniaque'] },
  "Vampire": { attrDelta: {}, flatStats: { forceMentale: 1, capCombat: 1, corruption: 10 }, elemental: { sang: 10, lumiere: -10, feu: -20 }, notes: ['Octroie : Frappe Télékinétique', 'Octroie : Charme-Personne', 'Octroie : Sucer le Sang'] },
  "Lycan": { attrDelta: {}, flatStats: { corruption: 10 }, elemental: { lumiere: -20, sang: 10 }, notes: ['Octroie : Transformation Lycanthrope I'] },
  "Mort Vivant": { attrDelta: {}, flatStats: { corruption: 10 }, elemental: { lumiere: -30, feu: -30 }, notes: ['Immunisé au Saignement', 'Immunisé au Poison'] },
};

// ---- Corruption : un seul niveau actif à la fois (paliers non cumulables) ----
// attrDelta agit DIRECTEMENT sur les attributs, comme la Malédiction
const CORRUPTION = {
  "Niveau I – Souillure": {
    description: "Les premiers stigmates apparaissent. La peau se décolore, les yeux deviennent anormalement brillants et une sensation de froid accompagne désormais le personnage.",
    attrDelta: { endurance: -1 },
    flatStats: { degatsMagique: 3, corruption: 10 },
    elemental: { lumiere: -1 },
    notes: [],
  },
  "Niveau II – Altération": {
    description: "Les veines s'assombrissent et une aura malsaine devient perceptible. Le corps commence à peiner à suivre la puissance qu'il canalise.",
    attrDelta: { endurance: -2 },
    flatStats: { degatsMagique: 6, corruption: 20 },
    elemental: { lumiere: -2 },
    notes: [],
  },
  "Niveau III – Déchéance": {
    description: "Les traits se déforment, le sommeil devient agité et le personnage inspire instinctivement la méfiance. Son esprit s'élève tandis que son corps s'affaiblit.",
    attrDelta: { endurance: -3, resilience: -1, metabolisme: -1, vitesse: -2 },
    flatStats: { incantation: 1, degatsMagique: 9, corruption: 30 },
    elemental: { lumiere: -6 },
    notes: ['Octroie le statut : Corruption Visible'],
  },
  "Niveau IV – Dégradation": {
    description: "La corruption est visible au premier regard. La chair porte les marques de la magie noire et le corps commence à céder sous son propre pouvoir.",
    attrDelta: { endurance: -4, resilience: -2, metabolisme: -2, vitesse: -3 },
    flatStats: { incantation: 2, degatsMagique: 12, corruption: 40 },
    elemental: { lumiere: -8 },
    notes: ['Octroie le statut : Corruption Visible'],
  },
  "Niveau V – Transcendance profane": {
    description: "Le personnage n'est plus tout à fait mortel. Sa puissance magique atteint son apogée, mais son corps est devenu un simple réceptacle sur le point de céder sous les forces qui le traversent.",
    attrDelta: { endurance: -5, resilience: -3, metabolisme: -3, vitesse: -5 },
    flatStats: { incantation: 3, degatsMagique: 15, corruption: 50 },
    elemental: { lumiere: -10 },
    notes: ['Octroie le statut : Corruption Visible'],
  },
};

// ---- Statut Esclave : bascule Oui/Non, effets directs sur les attributs ----
// ---- Transformation : bascule unique parmi les formes disponibles (Démoniaque / Lycanthrope I) ----
const TRANSFORMATIONS = {
  "Démoniaque": { flatStats: { parade: 1, defenseMagique: 2, degatsMagique: 2, degatsPhysique: 2, defense: 2, forceMentale: 1 }, elemental: { lumiere: -20 }, notes: ['Octroie : Frappe Télékinétique', 'Octroie : Reprendre Forme Humaine'] },
  "Lycanthrope I": { flatStats: { defenseMagique: 15 }, extraStats: { degTranchant: 30, degPerforant: 30, degContondant: 30, defTranchante: 17, defPerforante: 17, defContondante: 17 }, elemental: { lumiere: -20 }, notes: ['Octroie : Coup de Griffes', 'Octroie : Bond Puissant', 'Octroie : Morsure', 'Octroie : Reprendre Forme Humaine', 'Octroie : Faire Saigner'] },
};

// ---- Transformation Changeforme : bascule unique parmi les formes disponibles, nécessite le talent "ChangeForme" ----
const TRANSFORMATIONS_CHANGEFORME = {
  "Aquatique": { flatStats: {}, elemental: { air: -5, eau: 5 }, notes: ['Octroie : Coup de Caudale', 'Octroie : Reprendre Forme Humaine', 'Octroie : Crachat Puissant'] },
  "Araignée": { flatStats: { deplacement: 1 }, elemental: {}, notes: ['Octroie : Reprendre Forme Humaine', 'Octroie : Produire Toxine', 'Octroie : Tisser Toile'] },
  "Aviaire": { flatStats: {}, elemental: {}, notes: ['Octroie : Coup de griffes', 'Octroie : Reprendre forme Humaine', 'Octroie : Bond Ailé'] },
  "Dragon": { flatStats: {}, elemental: {}, notes: ['Octroie : Bond Ailé', 'Octroie : Reprendre Forme Humaine', 'Octroie : Souffle Enflammé'] },
  "Canidé": { flatStats: { capCombat: 1 }, elemental: {}, notes: ['Octroie : Bond', 'Octroie : Morsure', 'Octroie : Reprendre Forme Humaine'] },
  "Cervidé": { flatStats: { esquive: 1 }, elemental: {}, notes: ['Octroie : Bond', 'Octroie : Reprendre Forme Humaine', 'Octroie : Empaler'] },
  "Félin": { flatStats: { esquive: 1 }, elemental: {}, notes: ['Octroie : Coup de Griffes', 'Octroie : Bond', 'Octroie : Reprendre Forme Humaine'] },
  "Vulpes": { flatStats: { esquive: 1 }, elemental: {}, notes: ['Octroie : Bond', 'Octroie : Morsure', 'Octroie : Reprendre Forme Humaine'] },
  "Lagomorphe": { flatStats: { initiative: 1 }, elemental: {}, notes: ['Octroie : Bond', 'Octroie : Reprendre Forme Humaine'] },
  "Urside": { flatStats: { defense: 2 }, elemental: {}, notes: ['Octroie : Reprendre Forme Humaine', 'Octroie : Empaler', 'Octroie : Renverser'] },
  "Reptile": { flatStats: {}, elemental: {}, notes: ['Octroie : Coup de Caudale', 'Octroie : Reprendre Forme Humaine', 'Octroie : Produire Toxine'] },
};

// ---- Posture : bascule unique parmi les postures de combat ----
const POSTURES = {
  "Posture Offensive": { flatStats: { degatsPhysique: 5, defense: -5, capCombat: 3, esquive: -3 } },
  "Posture Defensive": { flatStats: { defense: 5, degatsPhysique: -5, parade: 3, deplacement: -1 } },
  "Posture Technique": { flatStats: { capCombat: 3, esquive: -3, parade: 3, defense: -2 } },
  "Posture Mobile": { flatStats: { deplacement: 1, esquive: 3, capCombat: -3, parade: -3, degatsPhysique: -5 } },
};

const ESCLAVE = {
  attrDelta: { addresse: -3, vitesse: -3, force: -3, endurance: 1, resilience: 1, metabolisme: 1 },
  parentDelta: { savoirFaire: 3 },
  flatStats: {},
  elemental: {},
  notes: ['Octroie le statut : Esclave'],
};

// ---- Buff Ténériffe : bascule Oui/Non ----
const TENERIFFE = {
  attrDelta: { perception: 1 },
  flatStats: { defense: 2, defenseMagique: 2, pv: 50 },
  elemental: {},
  notes: ['Octroie : Sentir Proie', 'Octroie : Chœur de Ténériffe', 'Octroie : Coup de Griffes', 'Octroie : Coup de Caudale'],
};

// ---- Voie Jumelle : bascule Oui/Non ----
// ---- Buffs de consommation : cumulables, sans limite de sélection ----
// parentDelta -> cascade sur les sous-attributs via PARENT_TO_ATTR (comme le Tempérament/l'Espèce)
// attrDelta -> effet direct sur un attribut précis
// flatStats -> effet direct sur une caractéristique finale déjà calculée
const CONSUMABLES = {
  "Cosmétique (Maquillage)": { parentDelta: {}, attrDelta: { commerce: 2, convaincre: 2, deguisement: 2 }, flatStats: {}, otherStats: { representationArtistique: 2 }, notes: ['Octroie le statut : Maquillé(e)'] },
  "Parfum (Sent Bon)": { parentDelta: {}, attrDelta: { commerce: 1, convaincre: 1 }, flatStats: {}, notes: ['Octroie le statut : Parfum'] },
  "Savon (Propre)": { parentDelta: {}, attrDelta: { convaincre: 1, commerce: 1 }, flatStats: {}, otherStats: { representationArtistique: 1 }, notes: [] },
  "Bon repos": { parentDelta: {}, attrDelta: {}, flatStats: { pv: 5, mana: 5 }, notes: [], category: null },
  "Repas": { parentDelta: {}, attrDelta: {}, flatStats: { pv: 5, mana: 5, defense: 1, defenseMagique: 1 }, notes: [], category: 'nourriture' },
  "Casse-Croûte": { parentDelta: {}, attrDelta: {}, flatStats: { pv: 5, mana: 5 }, notes: [], category: 'nourriture' },
  "Jus": { parentDelta: {}, attrDelta: {}, flatStats: { pv: 5, mana: 5 }, notes: [], category: 'boisson' },
  "Alcool doux": { parentDelta: {}, attrDelta: {}, flatStats: { pv: 5, mana: 5, defense: 1, degatsPhysique: 1, initiative: -1, esquive: -1 }, notes: [], category: 'boisson' },
  "Spiritueux (Alcool Fort)": { parentDelta: {}, attrDelta: {}, flatStats: { pv: 10, mana: 10, defense: 2, degatsPhysique: 2, esquive: -3, initiative: -3 }, notes: [], category: 'boisson' },
  "Dopant Physique": { parentDelta: {}, attrDelta: {}, flatStats: { pv: 25, defense: 10, degatsPhysique: 10 }, notes: [], category: null },
  "Dopant Psychique": { parentDelta: {}, attrDelta: {}, flatStats: { mana: 25, degatsMagique: 10, defenseMagique: 10 }, notes: [], category: null },
  "Arme Entretenue": { parentDelta: {}, attrDelta: {}, flatStats: {}, extraStats: { degContondant: 10, degPerforant: 10, degTranchant: 10 }, notes: [], category: null },
  "Armure Entretenue": { parentDelta: {}, attrDelta: {}, flatStats: {}, extraStats: { defTranchante: 10, defPerforante: 10, defContondante: 10 }, notes: [], category: null },
  "Escouade": { parentDelta: {}, attrDelta: {}, flatStats: { pv: 350, deplacement: -1 }, extraStats: { puissanceTroupe: 30 }, notes: ['Octroie le statut : Troupe', 'Donne le statut visible Armée', 'Débloque : Puissance de Troupe', 'Débloque : Action de Troupe', 'Action de Troupe +3', 'Octroie : Salve de Flèches', 'Octroie : Levée de bouclier', 'Octroie : Assaut Mêlée', 'Octroie : Soin de troupe', 'Octroie : Sacrifice Escouade', 'Octroie : Cache de Bien'], footnote: "Interdit de déséquiper la rune de troupe pour en mettre une autre (ex. Garde), sinon l'escouade est supprimée.", category: null },
  "Escouade Elite": { parentDelta: {}, attrDelta: {}, flatStats: { pv: 550 }, extraStats: { puissanceTroupe: 40 }, notes: ['Octroie le statut : Troupe', 'Donne le statut visible Armée', 'Débloque : Puissance de Troupe', 'Débloque : Action de Troupe', 'Action de Troupe +3', 'Octroie : Salve de Flèches', 'Octroie : Cache de Bien', 'Octroie : Levée de bouclier', 'Octroie : Assaut Mêlée', 'Octroie : Sacrifice Escouade (Elite)', 'Octroie : Soin de troupe'], footnote: "Interdit de déséquiper la rune de troupe pour en mettre une autre (ex. Garde), sinon l'escouade est supprimée.", category: null },
};

const VOIE_JUMELLE = {
  flatStats: { capCombat: 1, parade: 1, degatsPhysique: 2, defense: 2 },
};

// ---- Statuts : effets cumulables (plusieurs actifs en même temps), sans limite de sélection ----
// (maladie: true -> affiché dans la section « Maladies » du simulateur)
const STATUSES = {
  "Ralenti": { flatStats: { deplacement: -2, esquive: -3 }, elemental: {}, notes: ['Octroie : Couper les Liens'] },
  "Immobile": { flatStats: { esquive: -10 }, elemental: {}, notes: ['-1 Point de Mouvement'] },
  "Brûlure": { flatStats: { esquive: -1, deplacement: -1, parade: -1, defense: -5 }, elemental: {}, notes: [] },
  "Poison": { flatStats: { capCombat: -1, forceMentale: -1, esquive: -1, parade: -1, capTir: -1 }, elemental: {}, notes: [] },
  "Poison de Mana": { flatStats: { defenseMagique: -3, degatsMagique: -3, forceMentale: -3 }, elemental: {}, notes: [] },
  "Saignement": { flatStats: { parade: -1, capCombat: -1, capTir: -1, esquive: -1 }, elemental: { sang: 10 }, notes: [] },
  "Bouclier Magique": { flatStats: { defenseMagique: 10, defense: 10 }, elemental: {}, notes: [] },
  "Bouclier Magique (M)": { flatStats: { defenseMagique: 10 }, elemental: {}, notes: [] },
  "Bouclier Magique (P)": { flatStats: { defense: 10 }, elemental: {}, notes: [] },
  "Vulnérable": { flatStats: { defenseMagique: -6, defense: -10 }, elemental: {}, notes: [] },
  "Visage Trouble": { attrDelta: { discretion: 3 }, flatStats: {}, elemental: {}, notes: [] },
  "Ému": { parentDelta: { presence: 1 }, flatStats: {}, elemental: {}, notes: [] },
  "Monture": { flatStats: { esquive: -10 }, elemental: {}, notes: ['Octroie : Deplacement Monture'] },
  "En mouvement": { flatStats: { capTir: -5 }, elemental: {}, notes: ['Octroie : Désarçonner'] },
  "Flamboiement": { flatStats: { deplacement: 2, esquive: 2, parade: 2 }, elemental: {}, notes: [] },
  "Bio-Electricite": { flatStats: { deplacement: 2, esquive: 2, parade: 2 }, elemental: {}, notes: [] },
  "Bourrasque": { flatStats: { esquive: -3 }, elemental: { air: -5 }, notes: [] },
  "Benediction": { flatStats: { defenseMagique: 2, forceMentale: 1 }, elemental: {}, notes: [] },
  "Humiliation publique": { flatStats: { forceMentale: -1 }, elemental: {}, notes: [] },
  "Fatigue": { maladie: true, parentDelta: { conditionPhysique: -1 }, flatStats: {}, elemental: {}, notes: [] },
  "Courbatures": { maladie: true, parentDelta: { reflexes: -1 }, flatStats: {}, elemental: {}, notes: [] },
  "Fièvre": { maladie: true, parentDelta: { esprit: -1 }, flatStats: {}, elemental: {}, notes: [] },
  "Teint livide": { maladie: true, parentDelta: { presence: -1 }, flatStats: {}, elemental: {}, notes: [] },
  "Respiration sifflante": { maladie: true, parentDelta: { conditionPhysique: -1 }, flatStats: {}, elemental: {}, notes: [] },
  "Ferveur guerrière": { flatStats: {}, extraStats: { puissanceTroupe: 10 }, elemental: {}, notes: [] },
  "Controle": { flatStats: { pointsAction: -2, pointsMouvement: -2, actionSpeciale: -2, esquive: -10, parade: -10 }, elemental: {}, notes: ['Octroie : Terminer tour (Controle)'] },
};

// ---- Blessure : une seule active à la fois (non localisée) ----
const INJURIES = {
  blessure: { label: 'Blessure', parentDelta: { conditionPhysique: -1, esprit: -1, reflexes: -1, presence: -1, savoirFaire: -1 }, flatStats: {}, notes: ['Octroie le statut : Blessure'] },
  majeure: { label: 'Majeure', parentDelta: { conditionPhysique: -2, esprit: -2, reflexes: -2, presence: -2, savoirFaire: -2 }, flatStats: {}, notes: ['Octroie le statut : Blessure majeure'] },
  grave: { label: 'Grave', parentDelta: { conditionPhysique: -4, esprit: -4, reflexes: -4, presence: -4, savoirFaire: -4 }, flatStats: {}, notes: ['Octroie le statut : Blessure grave'] },
  critique: { label: 'Critique', parentDelta: { conditionPhysique: -9, esprit: -9, reflexes: -9, presence: -9, savoirFaire: -9 }, flatStats: {}, notes: ['Octroie le statut : Blessure critique'] },
};

// ---- Environnement : effets cumulables selon le lieu/contexte, sans limite de sélection ----
const ENVIRONMENTS = {
  "Jour": { flatStats: {}, elemental: { lumiere: 5, sang: -5 }, notes: [] },
  "Nuit": { flatStats: {}, elemental: { sang: 5, lumiere: -5 }, notes: [] },
  "Chaud": { flatStats: {}, elemental: { feu: 5, eau: -5 }, notes: ['Octroie le Perk : Chaleur Insupportable'] },
  "Froid": { flatStats: {}, elemental: { eau: 5, feu: -5 }, notes: [] },
  "Eau": { flatStats: { capCombat: -3 }, elemental: { eau: 20, air: -20 }, notes: ['Octroie le Perk : Baignade'] },
  "Extérieur": { flatStats: {}, elemental: { terre: 5 }, notes: ['Octroie le Perk : Extérieur'] },
  "Vampire (Jour)": { parentDelta: { conditionPhysique: -2 }, flatStats: {}, elemental: {}, notes: [] },
};

// ---- Stats élémentaires : suivies séparément des caractéristiques de combat ----
const ELEMENTAL_STATS = { lumiere: 'Lumière', feu: 'Feu', sang: 'Sang', air: 'Air', eau: 'Eau', terre: 'Terre', arcane: 'Arcane' };

// ---- Stats supplémentaires apportées uniquement par l'équipement ----
const EXTRA_STATS = {
  puissanceTroupe: 'Puissance de Troupe',
  defTranchante: 'Défense Tranchante',
  defPerforante: 'Défense Perforante',
  defContondante: 'Défense Contondante',
  degTranchant: 'Dégâts Tranchants',
  degPerforant: 'Dégâts Perforants',
  degContondant: 'Dégâts Contondants',
  carquois: 'Carquois',
};

// ---- Stats indépendantes, sans lien avec un attribut ou une stat parente ----
const OTHER_STATS = {
  representationArtistique: 'Représentation Artistique',
};

// ---- Équipement : un seul objet équipable par emplacement ----
const SLOT_LABELS = {
  troupe: 'Troupe', amulette: 'Amulette', armure: 'Armure', cape: 'Cape',
  gants: 'Gants', ceinture: 'Ceinture', bottes: 'Bottes', arme: 'Arme', deuxH: '2H', autre: 'Autres',
};
const EQUIPMENT = {
  troupe: {
    "Bête": { flatStats: {}, extraStats: { puissanceTroupe: 25 }, notes: ['Octroie : Morsure de Bête', 'Débloque : Action de Troupe', 'Octroie le statut : Bête', 'Débloque : Puissance de Troupe'] },
    "Bête Elite": { flatStats: {}, extraStats: { puissanceTroupe: 30 }, notes: ['Octroie : Morsure de Bête', 'Débloque : Action de Troupe', 'Octroie le statut : Bête', 'Débloque : Puissance de Troupe'] },
    "Garde": { flatStats: {}, extraStats: { puissanceTroupe: 20 }, notes: ['Octroie : Salve de Flèches', 'Octroie : Cache de Bien', 'Octroie : Sacrifice de troupe', 'Débloque : Action de Troupe', 'Octroie le statut : Garde', 'Débloque : Puissance de Troupe'] },
    "Garde de qualité": { flatStats: {}, extraStats: { puissanceTroupe: 25 }, notes: ['Octroie le Perk : Garde Elite', 'Octroie le Perk : Suivant', 'Octroie : Salve de Flèches', 'Octroie : Cache de Bien', 'Octroie : Sacrifice de troupe (élite)', 'Débloque : Action de Troupe', 'Octroie le statut : Garde', 'Débloque : Puissance de Troupe'] },
    "Escouade": { flatStats: {}, extraStats: {}, notes: ['Octroie : Mettre en marche'], footnote: "Interdit de déséquiper la rune de troupe pour en mettre une autre (ex. Garde), sinon l'escouade est supprimée." },
    "Escouade surentraînée": { flatStats: {}, extraStats: {}, notes: ['Octroie : Mettre en marche (Elite)'], footnote: "Interdit de déséquiper la rune de troupe pour en mettre une autre (ex. Garde), sinon l'escouade est supprimée." },
    "Invocation Occulte": { flatStats: { pv: 100 }, extraStats: {}, notes: ['Octroie le Perk : Invocation Occulte', 'Octroie : Salve de Flèches', 'Débloque : Action de Troupe', 'Octroie le statut : Invocation Occulte', 'Octroie : Sacrifice Invocation Occulte'] },
    "Golem": { flatStats: {}, extraStats: { puissanceTroupe: 25 }, notes: ['Octroie le Perk : Golem', 'Octroie : Salve de Flèches', 'Octroie : Cache de Bien', 'Débloque : Action de Troupe', 'Débloque : Puissance de Troupe', 'Octroie le statut : Golem'] },
    "Golem d'élite": { flatStats: {}, extraStats: { puissanceTroupe: 30 }, notes: ['Octroie le Perk : Golem Elite', 'Octroie : Lance-Flamme', 'Octroie : Cache de Bien', 'Débloque : Action de Troupe', 'Débloque : Puissance de Troupe', 'Octroie le statut : Golem'] },
  },
  amulette: {
    "Amulette de Vigueur": { flatStats: { pv: 20 }, extraStats: {}, notes: [] },
    "Joyau de Réserve": { flatStats: { mana: 20 }, extraStats: {}, notes: [] },
    "Amulette de concentration": { flatStats: { forceMentale: 1 }, extraStats: {}, notes: [] },
  },
  armure: {
    "Armure Légère": { flatStats: { defenseMagique: 17 }, extraStats: { defTranchante: 12, defPerforante: 12, defContondante: 12 }, notes: ['Octroie le Perk : Armure', 'Octroie le statut : Armure Légère'] },
    "Armure Intermédiaire": { flatStats: { esquive: -1, initiative: -1, defenseMagique: 15 }, extraStats: { defTranchante: 12, defPerforante: 15, defContondante: 15 }, notes: ['Octroie le Perk : Armure', 'Octroie le statut : Armure Intermédiaire'] },
    "Armure Lourde": { flatStats: { esquive: -3, deplacement: -1, initiative: -3, defenseMagique: 12 }, extraStats: { defTranchante: 19, defPerforante: 19, defContondante: 15 }, notes: ['Octroie le Perk : Armure', 'Octroie le statut : Armure Lourde'] },
    "Vêtement Renforcé": { flatStats: { defenseMagique: 17 }, extraStats: { defTranchante: 12, defPerforante: 12, defContondante: 12 }, notes: ['Octroie le Perk : Armure'] },
  },
  cape: {
    "Manteau Lourd": { flatStats: { defense: 5 }, extraStats: {}, notes: [] },
    "Cape en soie": { flatStats: { defenseMagique: 5 }, extraStats: {}, notes: [] },
  },
  gants: {
    "Bracelets de Force": { flatStats: { capCombat: 1 }, extraStats: {}, notes: [] },
    "Gant de Lanceur de Sorts": { flatStats: { incantation: 1 }, extraStats: {}, notes: [] },
    "Gants de Visée": { flatStats: { capTir: 1 }, extraStats: {}, notes: [] },
  },
  ceinture: {
    "Ceinture de Potion Enchantée": { flatStats: {}, extraStats: {}, notes: ['Octroie le Perk : Sac de Potions Sans Fond', 'Octroie : Remplir Ceinture de Potion'] },
    "Ceinture de Potion": { flatStats: {}, extraStats: {}, notes: ['Octroie le Perk : Sac de Potions', 'Octroie : Remplir Ceinture de Potion'] },
  },
  bottes: {
    "Bottes de rapidité": { flatStats: { deplacement: 1 }, extraStats: {}, notes: [] },
    "Bottes de vivacité": { flatStats: { esquive: 1 }, extraStats: {}, notes: [] },
    "Talons-Dagues": { flatStats: { esquive: 1 }, extraStats: {}, notes: ['Octroie : Coup de Lame (Bottes Dagues)'] },
    "Bottes-Dagues": { flatStats: { deplacement: 1 }, extraStats: {}, notes: ['Octroie : Coup de Lame (Bottes Dagues)'] },
  },
  arme: {
    "Lame de Qualité": { flatStats: {}, extraStats: { degContondant: 10, degPerforant: 15, degTranchant: 20 }, notes: ['Octroie le Perk : Lames 1M de Bonne Facture', 'Octroie : Coup de Lame', 'Octroie : Faire Saigner', 'Octroie : Coup de Pommeau', 'Octroie le Perk : Arme'] },
    "Hache de Qualité": { flatStats: {}, extraStats: { degContondant: 10, degTranchant: 20 }, notes: ['Octroie le Perk : Haches 1M de Bonne Facture', 'Octroie : Coup de Lame', 'Octroie : Faire Saigner', 'Octroie : Lancer de Hache', 'Octroie le Perk : Arme'] },
    "Espadon de Qualité": { flatStats: {}, extraStats: { degContondant: 15, degPerforant: 20, degTranchant: 25 }, notes: ['Octroie le Perk : Lames 2M de Bonne Facture', 'Octroie le Perk : Deux Mains', 'Octroie : Balayage', 'Octroie : Empaler', 'Octroie : Faucher les Jambes', 'Octroie le Perk : Arme', "Octroie : Charge d'interception (Tranchante)", 'Octroie : Mordhau'] },
    "Hache à deux mains de Qualité": { flatStats: {}, extraStats: { degContondant: 15, degTranchant: 25 }, notes: ['Octroie le Perk : Haches 2M de Bonne Facture', 'Octroie le Perk : Deux Mains', 'Octroie : Balayage', 'Octroie : Fracassement (2M)', 'Octroie : Faucher les Jambes', 'Octroie le Perk : Arme', "Octroie : Charge d'interception (Tranchante)", 'Octroie : Mordhau'] },
    "Matraque de Qualité": { flatStats: {}, extraStats: { degContondant: 20 }, notes: ['Octroie le Perk : Masse 1M de Bonne Facture', 'Octroie : Coup de Masse', 'Octroie : Fracassement (1M)', 'Octroie : Coup Tourbillonnant', 'Octroie le Perk : Arme'] },
    "Lance de Qualité": { flatStats: {}, extraStats: { degContondant: 15, degPerforant: 20 }, notes: ['Octroie le Perk : Lance 1M de Bonne Facture', 'Octroie : Coup de Lance', 'Octroie : Empaler', 'Octroie : Coup de Hampe', 'Octroie le Perk : Arme', 'Octroie : Lancer de Javelot', 'Octroie : Désarçonner'] },
    "Pieu Argent": { flatStats: {}, extraStats: { degPerforant: 30 }, notes: ['Octroie le Perk : Pieu 1M', 'Octroie : Enfoncer un Pieu en Argent'] },
    "Dague de Qualité": { flatStats: {}, extraStats: { degPerforant: 20, degTranchant: 20 }, notes: ['Octroie le Perk : Dague de Bonne Facture', 'Octroie : Empaler', 'Octroie : Faire Saigner', 'Octroie : Coup de Lame', 'Octroie le Perk : Arme', 'Octroie : Coup Vicieux'] },
    "Masse de Qualité": { flatStats: {}, extraStats: { degContondant: 25 }, notes: ['Octroie le Perk : Masse 2M de Bonne Facture', 'Octroie le Perk : Deux Mains', 'Octroie : Coup Tourbillonnant', 'Octroie : Fracassement (2M)', 'Octroie : Faucher les Jambes', 'Octroie le Perk : Arme', "Octroie : Charge d'interception (Contondante)", 'Octroie : Coup de Hampe (2M)'] },
    "Katana de Qualité": { flatStats: {}, extraStats: { degPerforant: 25, degTranchant: 25 }, notes: ['Octroie le Perk : Katana de Bonne Facture', 'Octroie : Balayage', 'Octroie : Empaler', 'Octroie : Faire Saigner', 'Octroie le Perk : Arme', "Octroie : Charge d'interception (Tranchante)"] },
    "Arc de Qualité": { flatStats: {}, extraStats: { degTranchant: 25 }, notes: ['Octroie le Perk : Arc de Bonne Facture', 'Octroie le Perk : Deux Mains', 'Octroie : Tir (Court)', 'Octroie : Tir Handicapant', 'Octroie : Triple Flèche', 'Octroie le Perk : Arme', 'Débloque : Carquois', 'Octroie : Tir (Long)', 'Octroie : Tir Empoisonné (Toxique)', 'Octroie : Tir Empoisonné (Mana)', 'Octroie : Tir Pointe Barbelée', 'Octroie : Viser'] },
    "Arbalète de Qualité": { flatStats: {}, extraStats: { degPerforant: 30 }, notes: ['Octroie le Perk : Arbalète de Bonne Facture', 'Octroie le Perk : Deux Mains', 'Octroie : Tir Arbalète (Court)', 'Octroie : Tir Ciblé (Arbalète)', 'Octroie : Tir Handicapant', 'Octroie le Perk : Arme', 'Octroie : Tir Arbalète (Long)', 'Octroie : Tir Empoisonné Ar. (Toxique)', 'Octroie : Tir Empoisonné Ar. (Mana)', 'Octroie : Tir Pointe Barbelée (Ar)', 'Octroie : Viser'] },
    "Mousquet de Qualité": { flatStats: {}, extraStats: { degPerforant: 35 }, notes: ['Octroie le Perk : Fusil de Bonne Facture', 'Octroie le Perk : Deux Mains', 'Octroie : Tir de Fusil (Long)', 'Octroie : Tir Ciblé (Fusil)', 'Octroie : Tir de Semonce', 'Octroie le Perk : Arme', 'Octroie : Tir Fusil (Court)', 'Octroie : Tir Balle Explosive'] },
    "Lame": { flatStats: {}, extraStats: { degContondant: 5, degPerforant: 10, degTranchant: 15 }, notes: ['Octroie le Perk : Lames 1M', 'Octroie : Coup de Lame', 'Octroie : Faire Saigner', 'Octroie : Coup de Pommeau', 'Octroie le Perk : Arme'] },
    "Hache": { flatStats: {}, extraStats: { degContondant: 5, degTranchant: 15 }, notes: ['Octroie le Perk : Haches 1M', 'Octroie : Coup de Lame', 'Octroie : Faire Saigner', 'Octroie : Lancer de Hache', 'Octroie le Perk : Arme'] },
    "Lance": { flatStats: {}, extraStats: { degContondant: 10, degPerforant: 15 }, notes: ['Octroie le Perk : Lance 1M', 'Octroie : Coup de Lance', 'Octroie : Empaler', 'Octroie : Coup de Hampe', 'Octroie le Perk : Arme', 'Octroie : Lancer de Javelot', 'Octroie : Désarçonner'] },
    "Arbalète": { flatStats: {}, extraStats: { degPerforant: 25 }, notes: ['Octroie le Perk : Arbalète', 'Octroie le Perk : Deux Mains', 'Octroie : Tir Arbalète (Court)', 'Octroie : Tir Ciblé (Arbalète)', 'Octroie : Tir Handicapant', 'Octroie le Perk : Arme', 'Octroie : Tir Arbalète (Long)', 'Octroie : Tir Empoisonné Ar. (Toxique)', 'Octroie : Tir Empoisonné Ar. (Mana)', 'Octroie : Tir Pointe Barbelée (Ar)', 'Octroie : Viser'] },
    "Arc": { flatStats: {}, extraStats: { degTranchant: 20 }, notes: ['Octroie le Perk : Arc', 'Octroie le Perk : Deux Mains', 'Octroie : Tir (Court)', 'Octroie : Tir Handicapant', 'Octroie : Triple Flèche', 'Octroie le Perk : Arme', 'Débloque : Carquois', 'Octroie : Tir (Long)', 'Octroie : Tir Empoisonné (Toxique)', 'Octroie : Tir Empoisonné (Mana)', 'Octroie : Tir Pointe Barbelée', 'Octroie : Viser'] },
    "Tromblon": { flatStats: {}, extraStats: { degPerforant: 30 }, notes: ['Octroie le Perk : Fusil', 'Octroie le Perk : Deux Mains', 'Octroie : Tir de Fusil (Long)', 'Octroie : Tir Ciblé (Fusil)', 'Octroie : Tir de Semonce', 'Octroie le Perk : Arme', 'Octroie : Tir Fusil (Court)', 'Octroie : Tir Balle Explosive'] },
    "Espadon": { flatStats: {}, extraStats: { degContondant: 10, degPerforant: 15, degTranchant: 20 }, notes: ['Octroie le Perk : Lames 2M', 'Octroie le Perk : Deux Mains', 'Octroie : Balayage', 'Octroie : Empaler', 'Octroie : Faucher les Jambes', 'Octroie le Perk : Arme', "Octroie : Charge d'interception (Tranchante)", 'Octroie : Mordhau'] },
    "Matraque": { flatStats: {}, extraStats: { degContondant: 15 }, notes: ['Octroie le Perk : Masse 1M', 'Octroie : Coup de Masse', 'Octroie : Fracassement (1M)', 'Octroie : Coup Tourbillonnant', 'Octroie le Perk : Arme'] },
    "Masse": { flatStats: {}, extraStats: { degContondant: 20 }, notes: ['Octroie le Perk : Masse 2M', 'Octroie le Perk : Deux Mains', 'Octroie : Coup Tourbillonnant', 'Octroie : Fracassement (2M)', 'Octroie : Faucher les Jambes', 'Octroie le Perk : Arme', "Octroie : Charge d'interception (Contondante)", 'Octroie : Coup de Hampe (2M)'] },
    "Hache à deux mains": { flatStats: {}, extraStats: { degContondant: 10, degTranchant: 20 }, notes: ['Octroie le Perk : Haches 2M', 'Octroie le Perk : Deux Mains', 'Octroie : Balayage', 'Octroie : Fracassement (2M)', 'Octroie : Faucher les Jambes', 'Octroie le Perk : Arme', "Octroie : Charge d'interception (Tranchante)", 'Octroie : Mordhau'] },
    "Katana": { flatStats: {}, extraStats: { degPerforant: 25, degTranchant: 25 }, notes: ['Octroie le Perk : Katana', 'Octroie : Balayage', 'Octroie : Empaler', 'Octroie : Faire Saigner', 'Octroie le Perk : Arme', "Octroie : Charge d'interception (Tranchante)"] },
    "Dague": { flatStats: {}, extraStats: { degPerforant: 15, degTranchant: 15 }, notes: ['Octroie le Perk : Dague', 'Octroie : Empaler', 'Octroie : Faire Saigner', 'Octroie : Coup de Lame', 'Octroie le Perk : Arme', 'Octroie : Coup Vicieux'] },
    "Ceste": { flatStats: {}, extraStats: { degContondant: 25 }, notes: ['Octroie le Perk : Ceste', 'Octroie le Perk : Arme', "Débloque : Croc du Dragon de l'Ombre et Paume des trois souffles (avec la Maîtrise Voie du Poing et du Pied)"] },
    "Focus": { flatStats: { degatsMagique: 15, incantation: 2 }, extraStats: {}, notes: ['Octroie le Perk : Deux Mains'] },
  },
  deuxH: {
    "Bouclier de Qualité": {
      flatStats: { parade: 3, defense: 6 },
      extraStats: {},
      elemental: { air: -10 },
      requiresOneHanded: true,
      notes: ['Octroie le Perk : Bouclier de Qualité', 'Octroie : Coup de Bouclier'],
    },
    "Lame (Main Gauche)": {
      flatStats: {},
      extraStats: {},
      elemental: {},
      notes: ['Octroie : Balayage (Deux Armes)', 'Octroie : Coup Vicieux (Deux Armes)'],
    },
    "Hache (Main Gauche)": {
      flatStats: {},
      extraStats: {},
      elemental: {},
      notes: ['Octroie : Fracassement (Deux Armes)', 'Octroie : Faucher les Jambes (Deux Armes)', 'Octroie : Double Fente (Deux Armes)'],
    },
    "Dague de Parade": {
      flatStats: {},
      extraStats: {},
      elemental: {},
      notes: ['Octroie : Double Fente (Deux Armes)', 'Octroie : Renversement (Deux Armes)'],
    },
    "Pistolet à Silex": {
      flatStats: {},
      extraStats: {},
      elemental: {},
      notes: ['Octroie : Tir de Pistolet', 'Octroie : Rechargement Pistolet', 'Octroie le Perk : Main Gauche'],
    },
    "Prothèse": {
      flatStats: {},
      extraStats: {},
      elemental: {},
      notes: ['Octroie le Perk : Prothèse', 'Octroie : Coup de Lame (Prothese)', 'Octroie : Recharge Prothèse', 'Débloque : Recharge Prothèse (2 points)', 'Fabriquée par les Ingénieurs (75 points de projet)', 'Un gadget peut y être équipé : Bombe Incendiaire (Lance-Flamme), Flèche Barbelée (Tir) ou Filet (Lance-Filet), 2 utilisations par recharge'],
    },
    "Fouet": {
      flatStats: {},
      extraStats: {},
      elemental: {},
      notes: ['Octroie le Perk : Fouet', 'Octroie : Fouettement', 'Octroie : Emprise'],
    },
  },
  autre: {
    "Talisman de prière": { flatStats: { forceMentale: 1 }, extraStats: {}, notes: ['Octroie le Perk : Talisman de Foi', 'Octroie : Prier'] },
    "Lames de jet": { flatStats: {}, extraStats: {}, notes: ['Octroie : Lancer de couteau'] },
    "Lames de jet empoisonnés (Toxique)": { flatStats: {}, extraStats: {}, notes: ['Octroie : Lancer de couteau (Toxique)'] },
    "Lames de jet empoisonnés (Poison de Mana)": { flatStats: {}, extraStats: {}, notes: ['Octroie : Lancer de couteau (Poison de Mana)'] },
    "Pierre d'éclat": { flatStats: {}, extraStats: {}, notes: ["Octroie : Pierre d'éclat"] },
    "Bombe Incendiaire": { flatStats: {}, extraStats: {}, notes: ['Octroie : Bombe incendiaire'] },
    "Fumigène": { flatStats: {}, extraStats: {}, notes: ['Octroie : Lancer Fumigene'] },
    "Filet de capture": { flatStats: {}, extraStats: {}, notes: ['Octroie : Lancer filet'] },
    "Monture": { flatStats: {}, extraStats: {}, notes: ['Octroie le Perk : Monture', 'Octroie : Remonter à Cheval', 'Une fois réellement monté : statut Monture (Esquive -10, octroie Deplacement Monture), à cocher dans les Statuts'] },
    "Matériel de prélèvements": { flatStats: {}, extraStats: {}, notes: ['Octroie : Prélever du sang'] },
    "Extracteur d'essence de désir": { flatStats: {}, extraStats: {}, notes: ['Octroie : Recolter Essence'] },
    "Potion de mana": { flatStats: {}, extraStats: {}, notes: ['Octroie : Boire potion de Mana'] },
    "Potion de vie": { flatStats: {}, extraStats: {}, notes: ['Octroie : Boire Potion de vie'] },
    "Baume cicatrisant": { flatStats: {}, extraStats: {}, notes: ['Octroie : Utiliser baume cicatrisant'] },
    "Baume apaisant": { flatStats: {}, extraStats: {}, notes: ['Octroie : Utiliser Baume'] },
    "Antidote poison toxique": { flatStats: {}, extraStats: {}, notes: ['Octroie : Consommer Antidote'] },
    "Antidote poison de mana": { flatStats: {}, extraStats: {}, notes: ['Octroie : Consommer anti poison de mana'] },
    "Tome Feu": { flatStats: {}, extraStats: {}, notes: ['Octroie le Perk : Tome Feu'] },
    "Tome Eau": { flatStats: {}, extraStats: {}, notes: ['Octroie le Perk : Tome Eau'] },
    "Tome Air": { flatStats: {}, extraStats: {}, notes: ['Octroie le Perk : Tome Air'] },
    "Tome Terre": { flatStats: {}, extraStats: {}, notes: ['Octroie le Perk : Tome Terre'] },
    "Tome Sang": { flatStats: {}, extraStats: {}, notes: ['Octroie le Perk : Tome Sang'] },
    "Tome Lumière": { flatStats: {}, extraStats: {}, notes: ['Octroie le Perk : Tome Lumière'] },
    "Tome Arcane": { flatStats: {}, extraStats: {}, notes: ['Octroie le Perk : Tome Arcane'] },
  },
};

// ---- Talents : bonus fixes directs sur les caractéristiques, jusqu'à 3 choisis ----
const MAX_TALENT_POINTS = 3;
const TALENT_STAT_LABELS = {
  incantation: 'Incantation',
  degatsMagique: 'Dégâts Magiques', capCombat: 'Capacité de Combat', parade: 'Parade',
  capTir: 'Capacité de Tir', initiative: 'Initiative', esquive: 'Esquive',
  forceMentale: 'Force Mentale', degatsPhysique: 'Dégâts Physique', mana: 'Mana',
  defenseMagique: 'Défense Magique', deplacement: 'Déplacement', defense: 'Défense', pv: 'Points de Vie', corruption: 'Corruption',
  pointsAction: "Points d'Action", pointsMouvement: 'Points de Mouvement', actionSpeciale: 'Action Spéciale'
};
const TALENTS = [
  { name: 'ChangeForme', cost: 1, effects: {} },
  { name: 'Anomalie Magique', cost: 1, effects: { degatsMagique: 5 } },
  { name: 'Bagarreur', cost: 1, effects: { capCombat: 1, parade: 1 } },
  { name: "Œil d'aigle", cost: 1, effects: { capTir: 2 } },
  { name: 'Combattant Arcanique', cost: 1, effects: { capCombat: 1, incantation: 1 } },
  { name: 'Cascadeur', cost: 1, effects: { initiative: 1, esquive: 1 } },
  { name: 'Clairvoyant', cost: 1, effects: { incantation: 1, initiative: 1 } },
  { name: 'Destructeur', cost: 1, effects: { degatsPhysique: 5 } },
  { name: 'Éveil', cost: 1, effects: { mana: 25 } },
  { name: 'Sens aiguisés', cost: 1, effects: { capTir: 1, initiative: 1 } },
  { name: 'Pied agile', cost: 1, effects: { deplacement: 1 } },
  { name: 'Résistance à la magie', cost: 1, effects: { defenseMagique: 5 } },
  { name: 'Peau dure', cost: 1, effects: { defense: 5 } },
  { name: 'Réflexes de serpent', cost: 1, effects: { esquive: 2 } },
  { name: 'Robuste', cost: 1, effects: { pv: 25 } },
  { name: 'Vif', cost: 1, effects: { initiative: 2 } },
  { name: "Mental d'acier", cost: 1, effects: { forceMentale: 2 } },
  { name: 'Vol', cost: 1, effects: {}, notes: ['Octroie : Bond Ailé'] },
  // Élémentaires : un seul à la fois (group), effets sur les stats élémentaires
  { name: 'Elementaire de feu', cost: 1, effects: {}, elemental: { feu: 15, eau: -15 }, group: 'elementaire' },
  { name: "Elementaire d'eau", cost: 1, effects: {}, elemental: { eau: 15, air: -15 }, group: 'elementaire' },
  { name: 'Elementaire de terre', cost: 1, effects: {}, elemental: { terre: 15, feu: -15 }, group: 'elementaire' },
  { name: "Elementaire d'air", cost: 1, effects: {}, elemental: { air: 15, terre: -15 }, group: 'elementaire' },
];

// Arme « Main Gauche » (emplacement seconde main) : nécessaire pour activer Maîtrise : Voie Jumelle.
// Une arme Main Gauche = nom en « (Main Gauche) », Perk Main Gauche, ou aptitudes « (Deux Armes) ». Bouclier et Fouet n'en sont pas.
function isMainGaucheWeapon(name){
  const item = name && EQUIPMENT.deuxH && EQUIPMENT.deuxH[name];
  if (!item) return false;
  return /main gauche/i.test(name) || (item.notes || []).some(n => /Perk : Main Gauche|\(Deux Armes\)/.test(n));
}

// Maîtrises (3 maximum dans le Simulateur d'Attributs) et leur couleur.
// Maître d'arme débloque les Postures ; Voie Jumelle donne l'Ambidextrie (avec une arme Main Gauche) ;
// Voie du Poing et du Pied débloque les Arts martiaux (Artiste Martial).
const MAITRISES = {
  "Maître d'arme": '#d9a441',
  'Voie Jumelle':  '#5fc9a0',
  'Voie du Poing et du Pied': '#e0b98a',
  'Lumière': '#f3e08a',
  'Feu':     '#f2793f',
  'Sang':    '#d84a5a',
  'Air':     '#b7e0ee',
  'Eau':     '#5aaee8',
  'Terre':   '#c4955a',
  'Arcane':  '#b88cf0',
  'Prêtre':  '#ece4cf',
  'Sorcier': '#7cc47f',
};
