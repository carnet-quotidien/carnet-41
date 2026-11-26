// Réglages par défaut (annexe G). Aucun nom, surnom ni projet personnel ici :
// tout ce qui est personnel est saisi à l'onboarding et reste sur le téléphone.
import type { Etat, Reglages } from '../store/schema';
import { BIBLIOTHEQUE_SI_ALORS } from '../content/siAlors';
import { PROGRAMME_CYCLE_1 } from './programme';

export const DEFAULTS = {
  nomAppli: 'RESET 41',
  sousTitre: '',
  reveil: '07:30',
  basculeJour: 4,
  moments: { journee: '12:00', soir: '18:00', bilanSoir: '20:00' },
  jeune: { actif: true, jourSemaine: null, type: 'eau', rupture: '18:00' },
  coffre: { lieu: '', bonusClean: 1000, bonusCleanMin: 200, pctVentes: 20, objectif: 50000, nomObjectif: 'Coussin 2027', prixLivre: 9000 },
  jokersParSemaine: 2,
  reparationsParSemaine: 1,
  plancherMinutes: { bouger: 10, creer: 10 },
  chantiers: [
    { id: 'livre', nom: 'Livre', livrable: '', couleur: '#F5B301', livre: false, note: '' },
    { id: 'son', nom: 'Son', livrable: '', couleur: '#FF4B1F', livre: false, note: '' },
    { id: 'projet', nom: 'Projet', livrable: '', couleur: '#FFFFFF', livre: false, note: '' },
  ],
  rotation: { 1: 'livre', 2: 'son', 3: 'projet', 4: 'livre', 5: 'son', 6: 'projet', 0: null },
  jeSuis: ['Je suis clean et lucide.', 'Je suis un artiste qui produit chaque jour.', 'Je tiens parole.'],
  sons: true,
  vibrations: true,
  codeAcces: null,
  suiviDepenses: false,
} as const;

export function reglagesParDefaut(): Reglages {
  return {
    schemaVersion: 1,
    nomAppli: DEFAULTS.nomAppli,
    sousTitre: DEFAULTS.sousTitre,
    prenom: '',
    reveil: DEFAULTS.reveil,
    basculeJour: DEFAULTS.basculeJour,
    moments: { ...DEFAULTS.moments },
    jeune: { ...DEFAULTS.jeune },
    coffre: { ...DEFAULTS.coffre },
    jokersParSemaine: DEFAULTS.jokersParSemaine,
    reparationsParSemaine: DEFAULTS.reparationsParSemaine,
    plancherMinutes: { ...DEFAULTS.plancherMinutes },
    chantiers: DEFAULTS.chantiers.map((c) => ({ ...c })),
    rotation: Object.fromEntries(Object.entries(DEFAULTS.rotation).map(([k, v]) => [k, v])),
    jeSuis: [...DEFAULTS.jeSuis],
    siAlors: BIBLIOTHEQUE_SI_ALORS.map((p) => ({ ...p })),
    sos: { contacts: [], pro: '' },
    recompenses: [],
    sons: DEFAULTS.sons,
    vibrations: DEFAULTS.vibrations,
    codeAcces: DEFAULTS.codeAcces,
    suiviDepenses: DEFAULTS.suiviDepenses,
    contratSigneLe: null,
  };
}

export function etatParDefaut(): Etat {
  return {
    reglages: reglagesParDefaut(),
    journees: {},
    envies: [],
    mouvements: [],
    ventes: [],
    promesses: [],
    achats: [],
    parking: [],
    bilans: [],
    plansFete: [],
    lettre2027: '',
    cycles: [{ id: PROGRAMME_CYCLE_1.id, debut: PROGRAMME_CYCLE_1.debut, fin: PROGRAMME_CYCLE_1.fin, nom: PROGRAMME_CYCLE_1.nom }],
    meta: {
      installeLe: null,
      onboardingEtape: 0,
      onboardingFini: false,
      retourTraite: null,
      nouveauDepartVu: null,
      priorites: {},
      meteoFinVue: null,
      cartesVues: [],
      cartesParJour: {},
      icsAJour: false,
      nouvelAn: { fait: false, jeSuisAvant: [] },
      bilan41: null,
      remisesFaites: [],
      plancherMonteVu: null,
    },
  };
}
