// Annexe A — Sport (simplifié).
export const REGLE_DOULEUR = [
  'Jusqu’à 3/10 pendant l’effort et disparue le lendemain : on continue.',
  'Au-dessus : réduis l’amplitude ou la charge, ou change d’exercice.',
  'Douleur vive, gonflement ou nuit gâchée : stop, et médecin ou kiné.',
];

export const ECHAUFFEMENT = '2 min de marche sur place, cercles de bras et de hanches, 10 demi-squats, 10 ponts fessiers.';

export const PLANCHER_BOUGER_DETAIL = [
  'Marche 10 min.',
  'Ou 3 tours : 10 squats sur chaise + 8 pompes inclinées + 20 s de planche.',
  'Ou danser 3 sons.',
];

export const SEANCE_A = [
  'Squat sur chaise : 3 × 10',
  'Pompes inclinées (mains sur un muret ou une table solide) : 3 × 8 à 12',
  'Pont fessier : 3 × 15',
  'Rowing sac à dos : 3 × 10 par bras',
  'Planche sur les genoux : 3 × 20 à 30 s',
];

export const SEANCE_B = [
  'Montée sur marche : 3 × 8 par jambe',
  'Chaise contre le mur : 3 × 20 à 40 s',
  'Développé épaules avec bidons d’eau : 3 × 10',
  'Soulevé de terre jambes tendues avec sac : 3 × 10',
  'Dead bug : 3 × 8 par côté',
  'Mollets sur marche : 3 × 15',
];

export const AUTRES_BONUS = [
  'Marche rapide 30 min (stade ou quartier).',
  'Basket le dimanche : tirs et jeu au poste. Pas de sauts si un genou dépasse 3/10.',
];

export const PROGRESSION =
  'Quand toutes les séries sont faites en haut de la fourchette deux séances de suite, rends l’exercice plus dur : plus de sable dans le sac, bidon plus rempli.';

export const COUPLAGE = 'Ta playlist ou ton podcast préféré est réservé à Bouger et au ménage.';

export const TYPES_SEANCE = [
  { v: 'A', l: 'Séance A', minutes: 25 },
  { v: 'B', l: 'Séance B', minutes: 25 },
  { v: 'marche', l: 'Marche 30', minutes: 30 },
  { v: 'basket', l: 'Basket', minutes: 45 },
] as const;
