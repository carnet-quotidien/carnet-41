// Export / import de la sauvegarde (fichier JSON).
import type { Etat } from './schema';
import { validerEtat } from './storage';
import { solde } from '../engine/coffre';

export const FORMAT_SAUVEGARDE = 'reset41-sauvegarde';

export function nomFichierSauvegarde(iso: string): string {
  return `reset41-sauvegarde-${iso}.json`;
}

export function serialiser(etat: Etat, maintenant: Date): string {
  return JSON.stringify({ format: FORMAT_SAUVEGARDE, version: etat.reglages.schemaVersion, exporteLe: maintenant.toISOString(), etat }, null, 1);
}

export interface ApercuImport {
  etat: Etat;
  jours: number;
  solde: number;
  exporteLe: string | null;
}

export function lireSauvegarde(texte: string): ApercuImport | { erreur: string } {
  let brut: unknown;
  try {
    brut = JSON.parse(texte);
  } catch {
    return { erreur: 'Ce fichier n’est pas une sauvegarde lisible.' };
  }
  const env = brut as { format?: string; etat?: unknown; exporteLe?: string };
  const contenu = env && typeof env === 'object' && 'etat' in env ? env.etat : brut;
  const c = contenu as { reglages?: unknown; journees?: unknown } | null;
  if (!c || typeof c !== 'object' || typeof c.reglages !== 'object' || typeof c.journees !== 'object') {
    return { erreur: 'Ce fichier ne correspond pas à une sauvegarde de l’appli.' };
  }
  const etat = validerEtat(contenu);
  if (!etat) return { erreur: 'Ce fichier ne correspond pas à une sauvegarde de l’appli.' };
  return { etat, jours: Object.keys(etat.journees).length, solde: solde(etat.mouvements), exporteLe: typeof env.exporteLe === 'string' ? env.exporteLe : null };
}
