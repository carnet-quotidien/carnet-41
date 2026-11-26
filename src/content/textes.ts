// Tous les textes de l'interface. Phrases courtes, tutoiement, aucun mot de honte.
// Modifie ici sans toucher à la logique.
import type { AutrePilier } from '../store/schema';

export const ONGLETS_TEXTE = { aujourdhui: 'Aujourd’hui', outils: 'Outils', coffre: 'Coffre', parcours: 'Parcours' };
export const BOUTON_ENVIE = 'Envie';

export const MOMENTS = { repos: 'Repos', matin: 'Matin', journee: 'Journée', soir: 'Soir' } as const;

export interface TextePilier {
  nom: string;
  moment: string;
}

export const PILIERS_TEXTE: Record<AutrePilier | 'clean', TextePilier> = {
  lancement: { nom: 'Lancement', moment: 'Matin' },
  bouger: { nom: 'Bouger', moment: 'Matin' },
  creer: { nom: 'Créer', moment: 'Matin · Journée' },
  propre: { nom: 'Propre', moment: 'Soir' },
  clean: { nom: 'Clean', moment: 'Soir' },
};

export const PLANCHER = {
  lancement: 'Debout à l’heure, un verre d’eau, écrire Ma 1 chose.',
  bouger: (min: number) => `${min} min : marche, 3 tours (squats, pompes inclinées, planche) ou danser 3 sons.`,
  bougerJeune: (min: number) => `Jour de jeûne : marche douce ${min} min.`,
  creer: (min: number, chantier: string, geste: string) => `${min} min sur ${chantier} : ${geste}.`,
  propre: 'Douche + dents (2 min) + 5 min de chambre (sol vide).',
  clean: 'Ce soir, dès 20 h : « Aujourd’hui : clean ».',
};

export const BONUS = {
  lancement: 'Lire tes 3 « Je suis… » · 30 min sans téléphone.',
  bouger: 'Séance A ou B (25 min) · marche 30 min · basket.',
  creer: 'Bloc de 50 min (jusqu’à 2 par jour).',
  propre: (jour: number) =>
    jour === 6 ? 'Ménage du samedi.' : jour === 0 ? 'Soins du dimanche.' : 'Écrans coupés 1 h avant le coucher.',
};

/** Geste minimum de Créer selon le chantier. */
export function gesteCreer(chantierId: string): string {
  if (chantierId === 'livre') return '100 mots ou 1 page de plan';
  if (chantierId === 'son') return '8 lignes ou 1 boucle';
  return '1 action visible';
}

export const AUJOURDHUI = {
  maintenant: 'Maintenant',
  cestFait: 'C’est fait',
  repos: (heure: string) => `Repos. Réveil à ${heure}.`,
  prochain: (nom: string, heure: string) => `Prochain : ${nom} à partir de ${heure}.`,
  toutFait: 'Tout est fait pour ce moment.',
  journeeFinie: 'Ta journée est posée.',
  avantDebut: (date: string) => `Le programme démarre ${date}.`,
  apresFin: 'Le cycle est terminé. Prépare la suite.',
  cleanQuestion: 'Aujourd’hui : clean ?',
  cleanBouton: 'Clean aujourd’hui',
  ecartLien: 'Écart',
  cleanAvant: (heure: string) => `Ce soir, dès ${heure}.`,
  uneChoseTitre: 'Ma 1 chose',
  uneChosePlaceholder: 'Aujourd’hui je…',
  uneChoseTenue: 'Tenue ?',
  uneChoseAide: 'Une seule promesse à toi-même. Petite et claire.',
  bilanSoir: 'Bilan du soir',
  bilanSoirSous: '4 écrans, moins de 90 secondes.',
  planchersSeuls: 'Aujourd’hui : planchers seulement. C’est la reprise.',
  semainePlancher: 'Semaine plancher : bonus masqués. On rend ça plus facile.',
  phase0: 'Atterrissage : planchers seulement.',
  versement: (montant: string) => `Verse ${montant} au coffre maintenant.`,
  dans1h: 'Dans 1 h',
  fait: 'Fait',
  hierClean: 'Hier soir : clean ?',
  hierCleanSous: 'Tu n’as pas fait le bilan hier. Une seule réponse suffit.',
  feteCarte: 'Mode fête : 2 planchers sur 4 + Clean suffisent.',
  configReprendre: (n: number, total: number) => `Configuration : étape ${n} sur ${total}.`,
  appuiLong: 'Appui long sur une ligne pour annuler.',
};

export const RETOUR = {
  titre: 'Bon retour. Pas de procès.',
  absent: (n: number) => `Tu as été absent ${n} jour${n > 1 ? 's' : ''}. Ce qui compte, c’est aujourd’hui.`,
  question: 'Qu’est-ce qui s’est passé ?',
  raisons: ['fatigue', 'envie', 'argent', 'amis/soirée', 'ennui', 'imprévu', 'je ne sais pas'],
  joker: 'Utiliser un joker pour hier ?',
  jokerAide: 'Écris pourquoi, en 3 mots ou plus. C’est le prix du joker.',
  reparer: 'Répare ta chaîne : fais un jour plein aujourd’hui.',
  pardon: 'Je me pardonne d’avoir lâché. Je reprends avec le plancher.',
  bouton: 'Je reprends',
};

export const DECLENCHEURS = ['ennui', 'stress', 'fatigue', 'soirée/amis', 'argent qui rentre', 'dispute', 'autre'];

export const ENVIE = {
  titre: 'Surfer l’envie',
  intro: 'Dix minutes. Tu n’as rien à décider maintenant.',
  niveau: 'Ton envie, de 0 à 10 ?',
  declencheur: 'Ce qui l’a déclenchée ?',
  demarrer: 'Lancer les 10 minutes',
  consignes: [
    'Respire lentement. Tu n’as rien à décider maintenant.',
    'Où tu la sens dans ton corps ? Poitrine, ventre, mains, bouche ?',
    'Regarde-la comme une vague. Elle monte. Tu restes sur ta planche.',
    'Une vague redescend toujours. Note si elle a déjà baissé un peu.',
    'Choisis ta prochaine action : marcher 10 min, douche, manger, appeler quelqu’un.',
  ],
  apres: 'Et maintenant, de 0 à 10 ?',
  enregistrer: 'Enregistrer',
  terminerTot: 'Terminer plus tôt',
  moyenne: (x: string, n: number) => `Tes envies baissent en moyenne de ${x} points en 10 minutes (${n} vagues surfées).`,
  encore: 'Elle est encore forte. Ne reste pas seul avec elle.',
  marcher: 'Sortir marcher 10 min',
  bravo: 'Vague passée. Tu viens de le prouver.',
};

export const ECART = {
  titre: 'Écart',
  info: 'Un écart, ce n’est pas tout recommencer. C’est une information.',
  avant: 'Qu’est-ce qui s’est passé juste avant ?',
  aide: 'Qu’est-ce qui aurait pu aider ?',
  aides: ['un plan Si-alors', 'quelqu’un', 'partir plus tôt', 'manger', 'dormir', 'ne pas avoir d’argent sur moi', 'autre'],
  plan: 'Ton plan Si-alors pour la prochaine fois',
  planAide: 'Un seul plan, simple. Tu peux le modifier.',
  heure: 'La prochaine heure : une seule action.',
  actions: ['douche', 'marche', 'dormir', 'appeler quelqu’un'],
  pardon: 'Je me pardonne. Je reprends maintenant.',
  fin: 'Ton total de jours clean ne baisse pas. Seule la série en cours repart.',
  bouton: 'Je reprends maintenant',
};

export const SOS_TEXTE = {
  titre: 'SOS',
  message: 'Salut, je traverse un moment difficile. Tu peux m’appeler 5 minutes ?',
  aucun: 'Ajoute 1 ou 2 personnes de confiance.',
  pro: 'Mon médecin / professionnel',
  noir: 'Si le moral tombe très bas ou si tu as des idées noires, ne reste pas seul : appelle quelqu’un maintenant.',
  whatsapp: (p: string) => `WhatsApp à ${p}`,
  appeler: (p: string) => `Appeler ${p}`,
};

export const COFFRE_TEXTE = {
  titre: 'Coffre',
  enAttente: 'Versements en attente',
  vendu: 'J’ai vendu',
  autre: 'Autre versement',
  verseMaintenant: (m: string) => `Verse ${m} au coffre maintenant.`,
  lieu: 'Ton coffre réel',
  lieuVide: 'Un compte que tu ne vois pas tous les jours : 2e portefeuille sans carte, compte épargne, ou boîte confiée à quelqu’un.',
  projection: (m: string, date: string) => `À ce rythme : ~${m} le ${date}.`,
  verrou: (date: string) => `Verrouillé jusqu’au ${date}.`,
  retraitTitre: 'Retrait d’urgence',
  retraitRaisons: ['santé', 'essentiel', 'autre'],
  retraitMerci: 'Ton toi du 5 janvier te dit merci d’attendre.',
  retraitDelai: 'Le retrait se valide 24 h après la demande.',
  economise: 'Économisé (règle des 72 h)',
  canaux: ['direct', 'Wave', 'Amazon', 'Chariow', 'autre'],
  part: (pct: number, m: string) => `${pct} % : ${m}`,
};

export const BILAN_SOIR = {
  titre: 'Bilan du soir',
  clean: 'Clean aujourd’hui ?',
  oui: 'Oui',
  ecart: 'Écart',
  bonus: (m: string) => `Verse ton bonus clean : ${m}.`,
  bonusAide: 'C’est l’argent qui allait ailleurs. Il va au coffre.',
  fait: 'Fait',
  demain: 'À verser demain',
  uneChose: 'Ma 1 chose tenue ?',
  reporter: 'Tu la reportes à demain ?',
  parking: 'Ton parking',
  parkingVide: 'Rien au parking. Tête claire.',
  demainChose: 'Demain, Ma 1 chose',
  demainAide: 'Facultatif. Elle sera prête au réveil.',
  terminer: 'Terminer',
  tenu: 'Jour tenu ✓',
  plein: 'Jour plein ★',
  posee: 'Journée posée.',
};

export const PROMESSES_TEXTE = {
  titre: 'Promesses',
  a: 'À qui ?',
  quoi: 'Quoi ?',
  quand: 'Pour quand ?',
  ajouter: 'Ajouter',
  tenue: 'Tenue',
  renegociee: 'Renégociée à temps',
  manquee: 'Pas tenue',
  stat: (p: string) => `Parole tenue : ${p}`,
  renegocieeAide: 'Prévenir avant l’échéance, c’est être crédible : ça compte comme tenue.',
  demain: (a: string, quoi: string) => `Demain : ta promesse à ${a} (${quoi}).`,
};

export const PARKING_TEXTE = {
  titre: 'Parking',
  aide: 'Une pensée, une idée, une tâche qui te distrait ? Pose-la ici. Tu la trieras ce soir.',
  regle: 'Aucune nouvelle idée de projet ne démarre avant le 4 janvier.',
  placeholder: 'Ce qui te passe par la tête…',
  types: [
    { v: 'pensee', l: 'pensée' },
    { v: 'tache', l: 'tâche' },
    { v: 'idee', l: 'idée' },
  ] as const,
  supprimer: 'Supprimer',
  demain: 'Pour demain',
  boite: 'Boîte 2027',
};

export const ACHAT_TEXTE = {
  titre: 'Envie d’acheter',
  aide: 'Règle des 72 h : tu notes, tu attends 3 jours, puis tu décides.',
  objet: 'Quoi ?',
  prix: 'Prix (F)',
  ajouter: 'Lancer les 72 h',
  achete: 'J’achète',
  abandonne: 'Je laisse tomber',
  verser: 'Verser au coffre',
  economise: 'Économisé',
};

export const DEMARRER_TEXTE = {
  titre: 'Démarrer (2 min)',
  quoi: 'Sur quoi ?',
  tache: 'Ou écris une tâche',
  geste: 'Quel est le tout premier geste ?',
  gesteEx: 'ex. ouvrir le fichier et écrire le titre',
  go: 'Lancer 2 minutes',
  continuer: 'Je continue 25 min',
  arreter: 'J’arrête là, c’est validé',
};

export const MINUTEUR_TEXTE = {
  titre: 'Minuteur',
  playlist: 'Ta playlist préférée est réservée à Bouger et au ménage.',
  fini: 'Temps écoulé.',
  lancer: 'Lancer',
  arreter: 'Arrêter',
};

export const RESPIRER_TEXTE = {
  titre: 'Respirer',
  soupir: 'Soupir',
  soupirAide: '2 inspirations par le nez, longue expiration par la bouche. 3 minutes.',
  coherence: 'Cohérence',
  coherenceAide: 'Inspire 5 s, expire 5 s. 5 minutes.',
  inspire: 'Inspire',
  inspire2: 'Encore un peu',
  expire: 'Expire longuement',
  expireSimple: 'Expire',
};

export const FETE_TEXTE = {
  titre: 'Plan de fête',
  ou: 'Où ?',
  avecQui: 'Avec qui ?',
  arrivee: 'Heure d’arrivée',
  depart: 'Heure de départ',
  retour: 'Comment je rentre ? (Yango prévu, budget mis de côté)',
  boisson: 'Ma boisson (eau, soda, malta, bissap…)',
  phrase: 'Ma phrase si on me propose',
  phraseDefaut: 'Non merci, je suis en programme jusqu’au 5 janvier.',
  allie: 'Mon allié (sur place ou au téléphone)',
  sortie: 'Ma sortie de secours : si l’envie dépasse 6/10, je pars.',
  recompense: 'Ma récompense demain matin',
  rappel: 'Relis ton plan avant de sortir.',
};

export const DIMANCHE = {
  titre: 'Bilan du dimanche',
  chiffres: 'Ta semaine en chiffres',
  marche: 'Ce qui a marché',
  bloque: 'Ce qui a bloqué',
  blocages: ['fatigue', 'envie', 'argent', 'soirées', 'téléphone', 'démarrage', 'imprévus', 'humeur'],
  plancher: 'On rend ça plus facile. C’est la bonne réponse, pas une punition.',
  plancherBouton: 'Oui, semaine plancher',
  monter: (nom: string, de: number, a: number) => `7 jours sur 7, deux semaines de suite. On monte ${nom} de ${de} à ${a} min ?`,
  prochaine: 'La semaine prochaine',
  chantier: 'Chantier prioritaire',
  risque: 'Jours à risque (sorties, fêtes, argent qui rentre) et ton plan',
  recompense: 'Ta récompense si 5 jours tenus (sans substance, budgétée)',
  recompenseEx: 'ex. garba entre potes, ciné',
  focus: 'Focus solo tenu cette semaine ?',
  sauvegarde: 'Sauvegarde',
  sauvegardeAide: 'Tes données sont seulement sur ce téléphone. Exporte chaque dimanche.',
};

export const NOUVEAU_DEPART = {
  titre: 'Nouveau départ',
  sous: 'Nouvelle semaine. Page blanche.',
  chantier: 'Ton chantier prioritaire cette semaine',
  bouton: 'C’est parti',
};

export const CONTRAT = {
  titre: 'Contrat 41',
  temoin: 'Je m’engage à tenir mon programme RESET 41 jusqu’au 5 janvier : clean, sport, création, épargne. Tu es mon témoin.',
  signer: 'Tape ton prénom pour signer',
};
