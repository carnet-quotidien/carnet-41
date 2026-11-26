// Le programme : dates, phases, fêtes, rituels, objectifs hebdo.
// Pour créer un nouveau cycle, il suffit de modifier ou d'ajouter un programme ici :
// le moteur et les écrans ne contiennent aucune date en dur.
import type { ISODate } from '../store/schema';

export interface Phase {
  n: number;
  nom: string;
  debut: ISODate;
  fin: ISODate;
  but: string;
  /** false = planchers seulement (les bonus sont masqués). */
  bonus: boolean;
}

export interface ObjectifsHebdo {
  tenus: number;
  sport: number;
  blocs: number;
  jeune: number;
  jokers: number;
}

export interface Rituels {
  plansFete: ISODate | null;
  nouvelleAnnee: ISODate | null;
  bilan41: ISODate | null;
  remiseCles: ISODate | null;
}

export interface Programme {
  id: string;
  nom: string;
  debut: ISODate;
  fin: ISODate;
  phases: Phase[];
  joursFete: ISODate[];
  rituels: Rituels;
  objectifsHebdo: Record<number, ObjectifsHebdo>;
  /** Jour clean minimum avant le premier jeûne (6.6). */
  jeuneApresJourClean: number;
}

export const PROGRAMME_CYCLE_1: Programme = {
  id: 'cycle-1',
  nom: 'RESET 41',
  debut: '2026-11-26',
  fin: '2027-01-05',
  phases: [
    { n: 0, nom: 'Atterrissage', debut: '2026-11-26', fin: '2026-11-29', but: 'Installer, régler, signer le Contrat 41. Planchers seulement.', bonus: false },
    { n: 1, nom: 'Stabiliser', debut: '2026-11-30', fin: '2026-12-13', but: 'Rendre les 5 planchers automatiques. Premiers bonus.', bonus: true },
    { n: 2, nom: 'Construire', debut: '2026-12-14', fin: '2026-12-27', but: 'Monter le volume : sport, blocs de création. Traverser Noël.', bonus: true },
    { n: 3, nom: 'Passage', debut: '2026-12-28', fin: '2027-01-05', but: 'Traverser le Nouvel An. Rituel du 1er janvier. Bilan et remise des clés.', bonus: true },
  ],
  joursFete: ['2026-12-24', '2026-12-25', '2026-12-31'],
  rituels: { plansFete: '2026-12-20', nouvelleAnnee: '2027-01-01', bilan41: '2027-01-04', remiseCles: '2027-01-05' },
  objectifsHebdo: {
    0: { tenus: 3, sport: 0, blocs: 0, jeune: 0, jokers: 1 },
    1: { tenus: 5, sport: 2, blocs: 4, jeune: 1, jokers: 2 },
    2: { tenus: 5, sport: 3, blocs: 8, jeune: 1, jokers: 2 },
    3: { tenus: 5, sport: 2, blocs: 4, jeune: 1, jokers: 2 },
  },
  jeuneApresJourClean: 8,
};

export const MODELE_CYCLE_2 = { id: 'cycle-2', nom: 'Cycle 2', debut: '2027-01-06', fin: '2027-04-05' } as const;

/** Objectifs hebdo par défaut d'un cycle sans phases détaillées. */
export const OBJECTIFS_CYCLE_LIBRE: ObjectifsHebdo = { tenus: 5, sport: 3, blocs: 6, jeune: 1, jokers: 2 };

/** Tous les programmes connus. Ajoute ici un programme complet pour un futur cycle. */
export const PROGRAMMES: Programme[] = [PROGRAMME_CYCLE_1];

/** Construit un programme pour un cycle saisi par l'utilisateur (ex. Cycle 2) : une seule phase. */
export function programmeLibre(c: { id: string; nom: string; debut: ISODate; fin: ISODate }): Programme {
  return {
    id: c.id,
    nom: c.nom,
    debut: c.debut,
    fin: c.fin,
    phases: [{ n: 1, nom: c.nom, debut: c.debut, fin: c.fin, but: 'Même moteur, nouveaux objectifs.', bonus: true }],
    joursFete: [],
    rituels: { plansFete: null, nouvelleAnnee: null, bilan41: null, remiseCles: c.fin },
    objectifsHebdo: { 1: OBJECTIFS_CYCLE_LIBRE },
    jeuneApresJourClean: 8,
  };
}

/** Programme d'un cycle enregistré : celui de la config si l'id et les dates correspondent, sinon un cycle libre. */
export function programmePourCycle(c: { id: string; nom: string; debut: ISODate; fin: ISODate }): Programme {
  const connu = PROGRAMMES.find((p) => p.id === c.id);
  if (connu && connu.debut === c.debut && connu.fin === c.fin) return { ...connu, nom: c.nom || connu.nom };
  return programmeLibre(c);
}
