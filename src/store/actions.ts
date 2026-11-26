// Actions : fonctions pures qui modifient un brouillon d'état (testables sans interface).
import type { AutrePilier, Etat, ISODate, Journee, Mouvement, Pilier } from './schema';
import { journeeVide, peutUtiliserJoker, raisonValide } from '../engine/scoring';
import { partVente } from '../engine/coffre';
import { jourSemaine, lundiDe, MS_HEURE } from '../engine/dates';
import { estBloc } from '../engine/stats';

let compteur = 0;
export function nouvelId(prefixe = 'x'): string {
  compteur = (compteur + 1) % 1e6;
  const alea = Math.random().toString(36).slice(2, 8);
  return `${prefixe}-${Date.now().toString(36)}-${compteur.toString(36)}-${alea}`;
}

export function assurerJournee(e: Etat, iso: ISODate): Journee {
  if (!e.journees[iso]) e.journees[iso] = journeeVide(iso);
  return e.journees[iso];
}

/** Chantier du jour : la rotation ; un jour « au choix » prend le chantier prioritaire de la semaine. */
export function chantierDuJour(e: Etat, iso: ISODate): string {
  const r = e.reglages.rotation[String(jourSemaine(iso))];
  const ids = e.reglages.chantiers.map((c) => c.id);
  if (r && ids.includes(r)) return r;
  const prio = e.meta.priorites[lundiDe(iso)];
  if (prio && ids.includes(prio)) return prio;
  return ids[0] ?? 'livre';
}

export const MINUTES_BLOC = 50;
export const MINUTES_SEANCE = 25;
export const MAX_BLOCS_JOUR = 2;

/** Un tap : rien → plancher → bonus (Créer : jusqu'à 2 blocs). Clean n'est pas géré ici. */
export function monterPilier(e: Etat, iso: ISODate, p: AutrePilier, bonusPermis: boolean): 'plancher' | 'bonus' | 'aucun' {
  const j = assurerJournee(e, iso);
  const n = j.piliers[p];
  if (n === 'rien') {
    j.piliers[p] = 'plancher';
    if (p === 'creer') j.creer.push({ chantierId: chantierDuJour(e, iso), minutes: e.reglages.plancherMinutes.creer });
    return 'plancher';
  }
  if (!bonusPermis) return 'aucun';
  if (n === 'plancher') {
    j.piliers[p] = 'bonus';
    if (p === 'creer') j.creer.push({ chantierId: chantierDuJour(e, iso), minutes: MINUTES_BLOC });
    if (p === 'bouger' && !j.sport) j.sport = { type: 'autre', minutes: MINUTES_SEANCE };
    return 'bonus';
  }
  if (p === 'creer' && j.creer.filter((c) => estBloc(c.minutes)).length < MAX_BLOCS_JOUR) {
    j.creer.push({ chantierId: chantierDuJour(e, iso), minutes: MINUTES_BLOC });
    return 'bonus';
  }
  return 'aucun';
}

/** Appui long : annule le dernier niveau. */
export function descendrePilier(e: Etat, iso: ISODate, p: AutrePilier): void {
  const j = e.journees[iso];
  if (!j) return;
  const n = j.piliers[p];
  if (n === 'bonus') {
    if (p === 'creer') {
      const idx = j.creer.map((c) => estBloc(c.minutes)).lastIndexOf(true);
      if (idx >= 0) j.creer.splice(idx, 1);
      if (j.creer.some((c) => estBloc(c.minutes))) return;
    }
    if (p === 'bouger') j.sport = null;
    j.piliers[p] = 'plancher';
    return;
  }
  if (n === 'plancher') {
    j.piliers[p] = 'rien';
    if (p === 'creer') j.creer = [];
    if (p === 'bouger') j.sport = null;
  }
}

export function niveauPilier(e: Etat, iso: ISODate, p: Pilier) {
  return e.journees[iso]?.piliers[p] ?? 'rien';
}

/** Minutes de création (minuteur, démarreur) : valide le plancher, un bloc de 50 min = bonus. */
export function enregistrerMinutesCreer(e: Etat, iso: ISODate, chantierId: string, minutes: number, bonusPermis: boolean): void {
  if (minutes <= 0) return;
  const j = assurerJournee(e, iso);
  j.creer.push({ chantierId, minutes });
  if (estBloc(minutes) && bonusPermis) j.piliers.creer = 'bonus';
  else if (j.piliers.creer === 'rien') j.piliers.creer = 'plancher';
}

/** Minutes de mouvement (minuteur) : plancher, 25 min et plus = bonus. */
export function enregistrerBouger(e: Etat, iso: ISODate, minutes: number, bonusPermis: boolean): void {
  const j = assurerJournee(e, iso);
  if (minutes >= MINUTES_SEANCE && bonusPermis) {
    j.piliers.bouger = 'bonus';
    if (!j.sport) j.sport = { type: 'autre', minutes };
  } else if (j.piliers.bouger === 'rien') j.piliers.bouger = 'plancher';
}

// ---------- Clean et coffre ----------

function bonusCleanDuJour(e: Etat, iso: ISODate): Mouvement | undefined {
  return e.mouvements.find((m) => m.type === 'bonusClean' && m.date === iso);
}

/** « Aujourd'hui : clean » → pilier fait + versement du bonus proposé (en attente jusqu'à « Fait »). */
export function declarerClean(e: Etat, iso: ISODate): Mouvement | null {
  const j = assurerJournee(e, iso);
  j.piliers.clean = 'plancher';
  j.ecart = false;
  j.protocoleEcart = null;
  const montant = Math.max(e.reglages.coffre.bonusCleanMin, e.reglages.coffre.bonusClean);
  const exist = bonusCleanDuJour(e, iso);
  if (exist) return exist;
  if (montant <= 0) return null;
  const m: Mouvement = { id: nouvelId('m'), date: iso, montant, type: 'bonusClean', statut: 'enAttente', note: '' };
  e.mouvements.push(m);
  return m;
}

/** Écart : pas de bonus ce jour-là (conséquence naturelle), aucun autre effet. */
export function declarerEcart(e: Etat, iso: ISODate): void {
  const j = assurerJournee(e, iso);
  j.piliers.clean = 'rien';
  j.ecart = true;
  e.mouvements = e.mouvements.filter((m) => !(m.type === 'bonusClean' && m.date === iso && m.statut === 'enAttente'));
}

/** Annuler la déclaration du soir (appui long). */
export function annulerClean(e: Etat, iso: ISODate): void {
  const j = e.journees[iso];
  if (!j) return;
  j.piliers.clean = 'rien';
  j.ecart = false;
  j.protocoleEcart = null;
  e.mouvements = e.mouvements.filter((m) => !(m.type === 'bonusClean' && m.date === iso && m.statut === 'enAttente'));
}

export function verser(e: Etat, id: string): void {
  const m = e.mouvements.find((x) => x.id === id);
  if (m && m.statut === 'enAttente') {
    m.statut = 'fait';
    delete m.reporteA;
  }
}

export function reporter(e: Etat, id: string, maintenant: Date, heures = 1): void {
  const m = e.mouvements.find((x) => x.id === id);
  if (m) m.reporteA = new Date(maintenant.getTime() + heures * MS_HEURE).toISOString();
}

export function supprimerMouvement(e: Etat, id: string): void {
  e.mouvements = e.mouvements.filter((m) => m.id !== id);
  e.ventes = e.ventes.filter((v) => v.mouvementId !== id);
}

/** Vente : la part (20 %) devient immédiatement un versement « en attente ». */
export function ajouterVente(e: Etat, iso: ISODate, v: { montant: number; livres: number; canal: string }): Mouvement {
  const part = partVente(v.montant, e.reglages.coffre.pctVentes);
  const m: Mouvement = { id: nouvelId('m'), date: iso, montant: part, type: 'vente', statut: 'enAttente', note: v.canal };
  e.mouvements.push(m);
  e.ventes.push({ id: nouvelId('v'), date: iso, montant: v.montant, livres: v.livres, canal: v.canal, mouvementId: m.id });
  return m;
}

export function ajouterAutre(e: Etat, iso: ISODate, montant: number, note: string, fait = true): Mouvement {
  const m: Mouvement = { id: nouvelId('m'), date: iso, montant, type: 'autre', statut: fait ? 'fait' : 'enAttente', note };
  e.mouvements.push(m);
  return m;
}

export function demanderRetrait(e: Etat, iso: ISODate, montant: number, raison: string, maintenant: Date, immediat = false): Mouvement {
  const m: Mouvement = {
    id: nouvelId('m'),
    date: iso,
    montant,
    type: 'retrait',
    statut: immediat ? 'fait' : 'retraitDemande',
    note: raison,
    demandeLe: maintenant.toISOString(),
  };
  e.mouvements.push(m);
  return m;
}

export function validerRetrait(e: Etat, id: string, maintenant: Date, delaiMs: number): boolean {
  const m = e.mouvements.find((x) => x.id === id);
  if (!m || m.type !== 'retrait' || m.statut !== 'retraitDemande' || !m.demandeLe) return false;
  if (maintenant.getTime() - new Date(m.demandeLe).getTime() < delaiMs) return false;
  m.statut = 'fait';
  return true;
}

// ---------- Ma 1 chose, joker, jeûne ----------

export function ecrireUneChose(e: Etat, iso: ISODate, texte: string): void {
  assurerJournee(e, iso).uneChose.texte = texte;
}

export function tenueUneChose(e: Etat, iso: ISODate, tenue: boolean | null): void {
  assurerJournee(e, iso).uneChose.tenue = tenue;
}

export function utiliserJoker(e: Etat, iso: ISODate, raison: string, aujourdhui: ISODate): boolean {
  if (!raisonValide(raison) || !peutUtiliserJoker(e, iso, aujourdhui)) return false;
  assurerJournee(e, iso).joker = { utilise: true, raison: raison.trim() };
  return true;
}

export function finirJeune(e: Etat, iso: ISODate, issue: 'complet' | 'partiel' | null): void {
  assurerJournee(e, iso).jeune = issue;
}

export function basculerFete(e: Etat, iso: ISODate): void {
  const j = assurerJournee(e, iso);
  j.modeFete = !j.modeFete;
}
