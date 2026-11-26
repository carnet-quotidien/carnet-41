// Ajustement automatique au bilan du dimanche (6.12).
import type { Etat, ISODate } from '../store/schema';
import { ajouterJours } from './dates';
import { objectifsSemaine, statsSemaine } from './stats';

export type Adaptation =
  | { type: 'semainePlancher' }
  | { type: 'monterPlancher'; pilier: 'bouger' | 'creer'; de: number; a: number }
  | null;

export const PLANCHER_MAX = 30;

/**
 * ≤ 3 jours tenus sur une semaine complète (ou sous l'objectif d'une semaine partielle) → semaine plancher.
 * 7 jours tenus deux semaines de suite → monter un plancher de 5 minutes.
 */
export function propositionAdaptation(etat: Etat, lundi: ISODate, aujourdhui: ISODate): Adaptation {
  const s = statsSemaine(etat, lundi, aujourdhui);
  if (s.jours === 0) return null;
  if (s.jours >= 7) {
    if (s.tenus <= 3) return { type: 'semainePlancher' };
  } else {
    const obj = objectifsSemaine(etat, lundi);
    const vise = Math.min(obj?.tenus ?? s.jours, s.jours);
    if (s.tenus < vise) return { type: 'semainePlancher' };
  }
  const prec = statsSemaine(etat, ajouterJours(lundi, -7), aujourdhui);
  if (s.tenus === 7 && prec.jours === 7 && prec.tenus === 7) {
    const { bouger, creer } = etat.reglages.plancherMinutes;
    if (bouger < PLANCHER_MAX) return { type: 'monterPlancher', pilier: 'bouger', de: bouger, a: Math.min(PLANCHER_MAX, bouger + 5) };
    if (creer < PLANCHER_MAX) return { type: 'monterPlancher', pilier: 'creer', de: creer, a: Math.min(PLANCHER_MAX, creer + 5) };
  }
  return null;
}
