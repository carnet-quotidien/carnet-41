// Coffre : solde, versements en attente, projection, verrou et retrait à 24 h.
import type { Etat, ISODate, Mouvement } from '../store/schema';
import type { Programme } from '../config/programme';
import { MS_HEURE, joursEntre } from './dates';

export const DELAI_RETRAIT_MS = 24 * MS_HEURE;

export function solde(mouvements: Mouvement[]): number {
  return mouvements.reduce((s, m) => {
    if (m.statut !== 'fait') return s;
    return m.type === 'retrait' ? s - m.montant : s + m.montant;
  }, 0);
}

export function enAttente(mouvements: Mouvement[]): Mouvement[] {
  return mouvements.filter((m) => m.statut === 'enAttente' && m.type !== 'retrait');
}

export function totalEnAttente(mouvements: Mouvement[]): number {
  return enAttente(mouvements).reduce((s, m) => s + m.montant, 0);
}

/** Versements en attente à montrer maintenant (« Dans 1 h » les cache pendant 1 h). */
export function enAttenteVisibles(mouvements: Mouvement[], maintenant: Date): Mouvement[] {
  return enAttente(mouvements).filter((m) => !m.reporteA || new Date(m.reporteA).getTime() <= maintenant.getTime());
}

export function retraitsDemandes(mouvements: Mouvement[]): Mouvement[] {
  return mouvements.filter((m) => m.type === 'retrait' && m.statut === 'retraitDemande');
}

export function retraitValidable(m: Mouvement, maintenant: Date): boolean {
  if (m.type !== 'retrait' || m.statut !== 'retraitDemande' || !m.demandeLe) return false;
  return maintenant.getTime() - new Date(m.demandeLe).getTime() >= DELAI_RETRAIT_MS;
}

export function tempsAvantRetrait(m: Mouvement, maintenant: Date): number {
  if (!m.demandeLe) return DELAI_RETRAIT_MS;
  return Math.max(0, new Date(m.demandeLe).getTime() + DELAI_RETRAIT_MS - maintenant.getTime());
}

/** Verrouillé jusqu'à la remise des clés du cycle (le dernier jour, tant que la remise n'est pas faite). */
export function estVerrouille(etat: Pick<Etat, 'meta'>, prog: Programme, aujourdhui: ISODate): boolean {
  if (aujourdhui < prog.debut) return true;
  if (aujourdhui < prog.fin) return true;
  if (aujourdhui === prog.fin) return !etat.meta.remisesFaites.includes(prog.id);
  return false;
}

/** Projection : moyenne journalière depuis le début × jours restants + solde. */
export function projection(mouvements: Mouvement[], prog: Programme, aujourdhui: ISODate): number {
  const s = solde(mouvements);
  const ecoules = Math.max(1, Math.min(joursEntre(prog.debut, aujourdhui) + 1, joursEntre(prog.debut, prog.fin) + 1));
  const restants = Math.max(0, joursEntre(aujourdhui, prog.fin));
  return Math.round(s + (s / ecoules) * restants);
}

export function partVente(montant: number, pct: number): number {
  return Math.round((montant * pct) / 100);
}

/** Montant économisé grâce à la règle des 72 h. */
export function economise(etat: Pick<Etat, 'achats'>): number {
  return etat.achats.filter((a) => a.statut === 'abandonne').reduce((s, a) => s + a.prix, 0);
}

export function formatF(n: number): string {
  const s = Math.round(Math.abs(n))
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${n < 0 ? '−' : ''}${s} F`;
}
