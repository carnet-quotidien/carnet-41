// Modèle de données (section 7.3) + validation zod.
// Les champs marqués « ajout » complètent le modèle de base sans le contredire (voir DECISIONS.md).
import { z } from 'zod';

// Pas d'eval : compatible avec la Content-Security-Policy stricte.
z.config({ jitless: true });

export type ISODate = string; // 'YYYY-MM-DD', journée logique (UTC+0)

export const PILIERS = ['lancement', 'bouger', 'creer', 'propre', 'clean'] as const;
export type Pilier = (typeof PILIERS)[number];
export const AUTRES_PILIERS = ['lancement', 'bouger', 'creer', 'propre'] as const;
export type AutrePilier = (typeof AUTRES_PILIERS)[number];
export type Niveau = 'rien' | 'plancher' | 'bonus';

const niveau = z.enum(['rien', 'plancher', 'bonus']);
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const hhmm = z.string().regex(/^\d{2}:\d{2}$/);

export const chantierSchema = z.object({
  id: z.string(),
  nom: z.string(),
  livrable: z.string(),
  couleur: z.string(),
  livre: z.boolean(),
  note: z.string(),
});
export type Chantier = z.infer<typeof chantierSchema>;

export const planSiAlorsSchema = z.object({
  id: z.string(),
  si: z.string(),
  alors: z.string(),
  pilier: z.enum(['lancement', 'bouger', 'creer', 'propre', 'clean', 'envie', 'argent', 'social']).optional(),
  actif: z.boolean(),
});
export type PlanSiAlors = z.infer<typeof planSiAlorsSchema>;

export const reglagesSchema = z.object({
  schemaVersion: z.literal(1),
  nomAppli: z.string(),
  sousTitre: z.string(),
  prenom: z.string(), // ajout : prénom utilisé dans l'appli (saisi à l'onboarding, reste sur le téléphone)
  reveil: hhmm,
  basculeJour: z.number().int().min(0).max(8),
  moments: z.object({ journee: hhmm, soir: hhmm, bilanSoir: hhmm }),
  jeune: z.object({
    actif: z.boolean(),
    jourSemaine: z.number().int().min(0).max(6).nullable(),
    type: z.enum(['eau', 'sec']),
    rupture: hhmm,
  }),
  coffre: z.object({
    lieu: z.string(),
    bonusClean: z.number().min(0),
    bonusCleanMin: z.number().min(0),
    pctVentes: z.number().min(0).max(100),
    objectif: z.number().min(0),
    nomObjectif: z.string(),
    prixLivre: z.number().min(0),
  }),
  jokersParSemaine: z.number().int().min(0).max(7),
  reparationsParSemaine: z.number().int().min(0).max(7),
  plancherMinutes: z.object({ bouger: z.number().int().min(2).max(60), creer: z.number().int().min(2).max(60) }), // ajout : montée de plancher (6.12)
  chantiers: z.array(chantierSchema),
  rotation: z.record(z.string(), z.string().nullable()),
  jeSuis: z.tuple([z.string(), z.string(), z.string()]),
  siAlors: z.array(planSiAlorsSchema),
  sos: z.object({ contacts: z.array(z.object({ prenom: z.string(), tel: z.string() })), pro: z.string() }),
  recompenses: z.array(z.string()),
  sons: z.boolean(),
  vibrations: z.boolean(),
  codeAcces: z.string().regex(/^\d{4}$/).nullable(),
  suiviDepenses: z.boolean(),
  contratSigneLe: z.string().nullable(),
});
export type Reglages = z.infer<typeof reglagesSchema>;

export const journeeSchema = z.object({
  date: isoDate,
  piliers: z.object({ lancement: niveau, bouger: niveau, creer: niveau, propre: niveau, clean: niveau }),
  ecart: z.boolean(),
  uneChose: z.object({ texte: z.string(), tenue: z.boolean().nullable() }),
  joker: z.object({ utilise: z.boolean(), raison: z.string() }).nullable(),
  reparee: z.boolean(),
  modeFete: z.boolean(),
  jeune: z.enum(['complet', 'partiel']).nullable(),
  creer: z.array(z.object({ chantierId: z.string(), minutes: z.number().min(0) })),
  sport: z
    .object({
      type: z.enum(['A', 'B', 'marche', 'basket', 'autre']),
      minutes: z.number().min(0),
      douleurGenoux: z.number().min(0).max(10).optional(),
      douleurDos: z.number().min(0).max(10).optional(),
    })
    .nullable(),
  energie: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]).optional(),
  premiereOuverture: z.string().nullable(),
  // ajouts
  protocoleEcart: z
    .object({ avant: z.array(z.string()), aide: z.array(z.string()), action: z.string(), planId: z.string().nullable(), fait: z.boolean() })
    .nullable()
    .optional(),
  planchersSeuls: z.boolean().optional(),
});
export type Journee = z.infer<typeof journeeSchema>;

export const envieSchema = z.object({
  id: z.string(),
  debut: z.string(),
  avant: z.number().min(0).max(10),
  apres: z.number().min(0).max(10).nullable(),
  declencheur: z.string(),
  issue: z.enum(['passee', 'ecart', 'abandon']),
});
export type Envie = z.infer<typeof envieSchema>;

export const mouvementSchema = z.object({
  id: z.string(),
  date: isoDate,
  montant: z.number().min(0),
  type: z.enum(['bonusClean', 'vente', 'autre', 'retrait']),
  statut: z.enum(['fait', 'enAttente', 'retraitDemande']),
  note: z.string(),
  demandeLe: z.string().optional(),
  reporteA: z.string().optional(), // ajout : « Dans 1 h »
});
export type Mouvement = z.infer<typeof mouvementSchema>;

export const venteSchema = z.object({
  id: z.string(),
  date: isoDate,
  montant: z.number().min(0),
  livres: z.number().min(0),
  canal: z.string(),
  mouvementId: z.string(),
});
export type Vente = z.infer<typeof venteSchema>;

export const promesseSchema = z.object({
  id: z.string(),
  a: z.string(),
  quoi: z.string(),
  echeance: isoDate,
  statut: z.enum(['ouverte', 'tenue', 'renegociee', 'manquee']),
});
export type Promesse = z.infer<typeof promesseSchema>;

export const envieAchatSchema = z.object({
  id: z.string(),
  objet: z.string(),
  prix: z.number().min(0),
  creeLe: z.string(),
  statut: z.enum(['attente', 'achete', 'abandonne']),
  verse: z.boolean().optional(), // ajout : montant économisé versé au coffre
});
export type EnvieAchat = z.infer<typeof envieAchatSchema>;

export const parkingSchema = z.object({
  id: z.string(),
  texte: z.string(),
  type: z.enum(['pensee', 'tache', 'idee']),
  creeLe: z.string(),
  statut: z.enum(['ouvert', 'supprime', 'demain', 'boite2027']),
});
export type Parking = z.infer<typeof parkingSchema>;

export const bilanSemaineSchema = z.object({
  lundi: isoDate,
  marche: z.string(),
  bloque: z.array(z.string()),
  blocageTexte: z.string(),
  chantierPrioritaire: z.string(),
  recompense: z.string(),
  focusSolo: z.boolean().nullable(),
  semainePlancher: z.boolean(),
  joursRisque: z.string().optional(), // ajout
});
export type BilanSemaine = z.infer<typeof bilanSemaineSchema>;

export const planFeteSchema = z.object({
  date: isoDate,
  ou: z.string(),
  avecQui: z.string(),
  arrivee: z.string(),
  depart: z.string(),
  retour: z.string(),
  boisson: z.string(),
  phrase: z.string(),
  allie: z.string(),
  recompense: z.string(),
});
export type PlanFete = z.infer<typeof planFeteSchema>;

export const cycleSchema = z.object({ id: z.string(), debut: isoDate, fin: isoDate, nom: z.string() });
export type Cycle = z.infer<typeof cycleSchema>;

// ajout : état de l'interface et des rituels (rien de personnel au-delà de ce que l'utilisateur saisit)
export const metaSchema = z.object({
  installeLe: isoDate.nullable(),
  onboardingEtape: z.number().int().min(0),
  onboardingFini: z.boolean(),
  retourTraite: isoDate.nullable(),
  nouveauDepartVu: isoDate.nullable(),
  priorites: z.record(z.string(), z.string()),
  meteoFinVue: isoDate.nullable(),
  cartesVues: z.array(z.number()),
  cartesParJour: z.record(z.string(), z.number()),
  icsAJour: z.boolean(),
  nouvelAn: z.object({ fait: z.boolean(), jeSuisAvant: z.array(z.string()) }),
  bilan41: z
    .object({ garde: z.array(z.string()), lache: z.array(z.string()), projetRetenu: z.string().nullable(), fait: z.boolean() })
    .nullable(),
  remisesFaites: z.array(z.string()),
  plancherMonteVu: isoDate.nullable(),
});
export type Meta = z.infer<typeof metaSchema>;

export const etatSchema = z.object({
  reglages: reglagesSchema,
  journees: z.record(z.string(), journeeSchema),
  envies: z.array(envieSchema),
  mouvements: z.array(mouvementSchema),
  ventes: z.array(venteSchema),
  promesses: z.array(promesseSchema),
  achats: z.array(envieAchatSchema),
  parking: z.array(parkingSchema),
  bilans: z.array(bilanSemaineSchema),
  plansFete: z.array(planFeteSchema),
  lettre2027: z.string(),
  cycles: z.array(cycleSchema),
  meta: metaSchema,
});
export type Etat = z.infer<typeof etatSchema>;
