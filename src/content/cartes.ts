// Annexe E — Cartes du jour. Une par soir, tirée sans répétition.
// 1 à 16 : base de connaissances (telles quelles). 17 à 41 : conseils pratiques, sans chiffre ni affirmation scientifique.
import type { Etat, ISODate } from '../store/schema';

export interface CarteDuJour {
  n: number;
  texte: string;
  science: boolean;
}

const SCIENCE = [
  'Un plan "Si… alors…" aide vraiment. Dans 94 tests scientifiques, ceux qui en faisaient atteignaient plus souvent leurs objectifs. Ton cerveau n’a plus à décider : la situation déclenche l’action.',
  'Chez des enfants TDAH, un simple plan "si… alors…" a amélioré le contrôle des réflexes jusqu’au niveau des enfants sans TDAH. Le plan freine à ta place.',
  'Bouger avant de créer, c’est stratégique : chez les adultes TDAH, une séance de sport améliore le contrôle de soi. Tes 10 minutes de Bouger préparent ton bloc Créer.',
  'Une habitude met en moyenne 66 jours à devenir automatique, de 18 à 254 selon les gens. Sauter un jour ne casse pas le processus. Le 5 janvier, tes fondations seront posées.',
  'Des chercheurs ont donné à des marcheurs des jours "joker". Résultat : plus de pas et plus de jours réussis. Avoir une marge aide à ne pas tout lâcher.',
  'Quand une série casse, on a envie d’abandonner, même si ce n’est pas notre faute. C’est pour ça qu’ici une série se répare et que ton total ne baisse jamais.',
  'Après un écart, la honte pousse à continuer : "de toute façon c’est fichu". C’est un piège connu des chercheurs. La parade : voir l’écart comme une info, pas comme un verdict.',
  'Des étudiants qui se pardonnaient d’avoir procrastiné avant un examen procrastinaient moins avant le suivant. Se pardonner, ce n’est pas être mou : c’est enlever le poids qui fait fuir.',
  'Une envie monte, atteint un sommet, puis redescend. Observer la vague sans agir, ça s’apprend. Dans une étude sur un an, ceux qui ont appris cette méthode consommaient moins de jours.',
  'Après l’arrêt du cannabis, l’irritation et le sommeil agité arrivent souvent en 1 à 3 jours, culminent vers les jours 2 à 6, et la plupart des effets passent en 1 à 2 semaines.',
  'Être récompensé pour des jours sans consommation, c’est une des méthodes les plus solides pour tenir. Ton bonus clean au coffre, c’est exactement ce principe.',
  'Mettre son épargne dans un endroit séparé, avec une étiquette, aide à ne pas y toucher. Et un seul objectif clair marche mieux que plusieurs.',
  'Lundi, le 1er du mois, le Nouvel An : ces dates donnent envie de recommencer. Les chercheurs appellent ça l’effet "nouveau départ". Ton programme les utilise exprès.',
  'Garde ta meilleure playlist UNIQUEMENT pour Bouger ou ranger. Des chercheurs ont vu des gens aller plus souvent à la salle avec cette astuce.',
  'Le TDAH adulte se travaille. Chez des adultes déjà soignés, une thérapie qui apprend à planifier et à gérer les distractions a amélioré les symptômes, encore 12 mois après.',
  'Dire "je suis quelqu’un qui…" peut motiver. Les preuves sont partagées : prends-le comme un rituel, pas comme une formule magique.',
];

const PRATIQUE = [
  // corps
  'Prépare tes affaires de Bouger la veille, bien en vue. Moins il y a d’étapes entre toi et le geste, plus le geste arrive.',
  'Garde une bouteille d’eau là où tu travailles. Quand tu la vois, tu bois. Le décor peut décider à ta place.',
  'Mange à heure fixe, même sans grande faim. Un ventre vide le soir rend tout plus dur, y compris dire non.',
  'Une douche tiède le soir, c’est un signal clair pour ton corps : la journée est finie. Fais-en un rituel.',
  'Quand la tête tourne en rond, bouge le corps. Une petite marche change souvent l’humeur plus vite qu’une longue réflexion.',
  // sommeil
  'Le téléphone charge loin du lit. Le matin, tu dois te lever pour le prendre : ton Lancement commence tout seul.',
  'Couche-toi à heure fixe, même le week-end, autant que possible. Un réveil régulier rend le matin plus facile.',
  'Si le sommeil ne vient pas, ne te bats pas avec. Lève-toi, lumière faible, lis quelques pages, puis retourne au lit.',
  'Couper les écrans avant le coucher, ce n’est pas une punition. C’est un sas entre ta journée et ta nuit.',
  // création
  'Le plus dur, c’est d’ouvrir le fichier. Après, ça roule. Ton seul objectif : ouvrir et écrire une ligne.',
  'Crée d’abord, consomme ensuite. Avant les réseaux, fais ton plancher Créer. Les autres peuvent attendre.',
  'Un premier jet a le droit d’être mauvais. On ne corrige pas une page vide. Écris moche aujourd’hui, corrige demain.',
  'Arrête ton bloc au milieu d’une phrase ou d’une idée. Demain, tu sauras exactement par où reprendre.',
  'Une nouvelle idée de projet ? Elle va au Parking. Elle n’est pas perdue, elle attend son tour. Ton chantier passe d’abord.',
  'Montre ton travail en cours à une personne de confiance. Un regard extérieur donne souvent l’élan qui manquait.',
  // argent
  'Quand l’argent rentre, le coffre passe en premier. Ce qui reste sur toi se dépense vite ; ce qui est rangé reste.',
  'Sors avec juste ce qu’il te faut. Moins d’argent sur toi, c’est moins de décisions difficiles le soir.',
  'Un achat qui te démange ? Note-le et attends. Si l’envie tient après l’attente, tu décides à tête reposée.',
  'Donne un nom à ton coffre. Un objectif avec un nom, c’est plus facile à protéger qu’un simple montant.',
  'Chaque bonus clean versé, c’est une preuve concrète : tu choisis ton futur plutôt que l’instant.',
  // crédibilité
  'Promets moins, tiens tout. Une petite promesse tenue vaut plus qu’une grande promesse oubliée.',
  'Tu ne pourras pas tenir ? Préviens avant l’échéance. Renégocier à temps, c’est déjà tenir parole.',
  'Réponds aux messages importants le jour même, même juste pour dire : je reviens vers toi demain.',
  'Ta réputation se construit dans les petites choses : être à l’heure, rendre ce qu’on emprunte, faire ce que tu as dit.',
  'Rester focus solo, c’est garder ton énergie pour toi et ton œuvre. Sois respectueux avec tout le monde, et engage-toi d’abord avec toi.',
];

export const CARTES: CarteDuJour[] = [
  ...SCIENCE.map((texte, i) => ({ n: i + 1, texte, science: true })),
  ...PRATIQUE.map((texte, i) => ({ n: SCIENCE.length + i + 1, texte, science: false })),
];

/** Mots qui ne doivent jamais apparaître sur l'écran Aujourd'hui (quelqu'un peut voir le téléphone). */
export const MOTS_SENSIBLES = /joint|cannabis|drogue/i;

/** Ordre de tirage fixe et mélangé (sans hasard, pour que l'aperçu et le bilan montrent la même carte). */
const ORDRE: number[] = (() => {
  const a = CARTES.map((c) => c.n);
  let s = 41;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) % 2147483648;
    const k = s % (i + 1);
    [a[i], a[k]] = [a[k], a[i]];
  }
  return a;
})();

/** Carte du soir : celle déjà tirée ce jour-là, sinon la prochaine jamais vue. */
export function tirerCarte(e: Pick<Etat, 'meta'>, jour: ISODate, pourAujourdhui = false): CarteDuJour | null {
  const deja = e.meta.cartesParJour[jour];
  let n = deja;
  if (n === undefined) {
    const vues = new Set(e.meta.cartesVues);
    const restantes = ORDRE.filter((x) => !vues.has(x));
    n = (restantes.length ? restantes : ORDRE)[0];
  }
  const c = CARTES.find((x) => x.n === n) ?? null;
  if (c && pourAujourdhui && MOTS_SENSIBLES.test(c.texte)) return null;
  return c;
}

/** Retient la carte du soir (appelé à la fin du bilan du soir). */
export function retenirCarte(e: Etat, jour: ISODate): CarteDuJour | null {
  const c = tirerCarte(e, jour);
  if (!c) return null;
  e.meta.cartesParJour[jour] = c.n;
  if (!e.meta.cartesVues.includes(c.n)) e.meta.cartesVues.push(c.n);
  if (e.meta.cartesVues.length >= CARTES.length) e.meta.cartesVues = [c.n];
  return c;
}
