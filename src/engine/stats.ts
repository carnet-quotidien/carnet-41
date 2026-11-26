// Agrégats pour Parcours et les bilans.
import type { Etat, ISODate } from '../store/schema';
import { ajouterJours, dansCycle, phaseDe } from './dates';
import { programmeActif } from './cycles';
import { estJourClean, estPlein, jokersUtilises, tenuLe } from './scoring';
import type { ObjectifsHebdo } from '../config/programme';

export interface StatsSemaine {
  lundi: ISODate;
  /** Jours de la semaine qui sont dans un cycle et déjà commencés. */
  jours: number;
  tenus: number;
  pleins: number;
  jokers: number;
  sport: number;
  blocs: number;
  jeunes: number;
  clean: number;
  ecarts: number;
  minutesCreer: number;
}

export const estSeance = (minutes: number) => minutes >= 25;
export const estBloc = (minutes: number) => minutes >= 50;

export function statsSemaine(etat: Etat, lundi: ISODate, aujourdhui: ISODate): StatsSemaine {
  const s: StatsSemaine = { lundi, jours: 0, tenus: 0, pleins: 0, jokers: jokersUtilises(etat, lundi), sport: 0, blocs: 0, jeunes: 0, clean: 0, ecarts: 0, minutesCreer: 0 };
  for (let i = 0; i < 7; i++) {
    const d = ajouterJours(lundi, i);
    if (d > aujourdhui) break;
    if (!dansCycle(programmeActif(etat, d), d)) continue;
    s.jours++;
    const j = etat.journees[d];
    if (tenuLe(etat, d)) s.tenus++;
    if (!j) continue;
    if (estPlein(j)) s.pleins++;
    if (j.sport && estSeance(j.sport.minutes)) s.sport++;
    s.blocs += j.creer.filter((c) => estBloc(c.minutes)).length;
    s.minutesCreer += j.creer.reduce((t, c) => t + c.minutes, 0);
    if (j.jeune) s.jeunes++;
    if (estJourClean(j)) s.clean++;
    if (j.ecart) s.ecarts++;
  }
  return s;
}

export function objectifsSemaine(etat: Etat, lundi: ISODate): ObjectifsHebdo | null {
  for (let i = 0; i < 7; i++) {
    const d = ajouterJours(lundi, i);
    const prog = programmeActif(etat, d);
    if (!dansCycle(prog, d)) continue;
    const ph = phaseDe(prog, d);
    return ph ? (prog.objectifsHebdo[ph.n] ?? null) : null;
  }
  return null;
}

/** Ma 1 chose tenues / renseignées le soir. null si rien encore. */
export function coherence(etat: Pick<Etat, 'journees'>, de?: ISODate, a?: ISODate): number | null {
  const js = Object.values(etat.journees).filter((j) => (!de || j.date >= de) && (!a || j.date <= a) && j.uneChose.tenue !== null);
  if (!js.length) return null;
  return js.filter((j) => j.uneChose.tenue === true).length / js.length;
}

/** (tenues + renégociées) / promesses échues ou fermées. */
export function paroleTenue(etat: Pick<Etat, 'promesses'>, aujourdhui: ISODate): number | null {
  const echues = etat.promesses.filter((p) => p.statut !== 'ouverte' || p.echeance < aujourdhui);
  if (!echues.length) return null;
  return echues.filter((p) => p.statut === 'tenue' || p.statut === 'renegociee').length / echues.length;
}

export function minutesParChantier(etat: Pick<Etat, 'journees'>, de?: ISODate, a?: ISODate): Record<string, number> {
  const out: Record<string, number> = {};
  for (const j of Object.values(etat.journees)) {
    if ((de && j.date < de) || (a && j.date > a)) continue;
    for (const c of j.creer) out[c.chantierId] = (out[c.chantierId] ?? 0) + c.minutes;
  }
  return out;
}

export function blocsParChantier(etat: Pick<Etat, 'journees'>, de?: ISODate, a?: ISODate): Record<string, number> {
  const out: Record<string, number> = {};
  for (const j of Object.values(etat.journees)) {
    if ((de && j.date < de) || (a && j.date > a)) continue;
    for (const c of j.creer) if (estBloc(c.minutes)) out[c.chantierId] = (out[c.chantierId] ?? 0) + 1;
  }
  return out;
}

export function compteJeunes(etat: Pick<Etat, 'journees'>, de?: ISODate, a?: ISODate) {
  let complet = 0;
  let partiel = 0;
  for (const j of Object.values(etat.journees)) {
    if ((de && j.date < de) || (a && j.date > a)) continue;
    if (j.jeune === 'complet') complet++;
    if (j.jeune === 'partiel') partiel++;
  }
  return { complet, partiel };
}

export function joursPropre(etat: Pick<Etat, 'journees'>, de?: ISODate, a?: ISODate): number {
  return Object.values(etat.journees).filter((j) => (!de || j.date >= de) && (!a || j.date <= a) && j.piliers.propre !== 'rien').length;
}

/** Envies : baisse moyenne en 10 minutes (après 3 utilisations complètes). */
export function baisseMoyenneEnvie(etat: Pick<Etat, 'envies'>): { n: number; baisse: number } {
  const ok = etat.envies.filter((e) => e.apres !== null);
  if (!ok.length) return { n: 0, baisse: 0 };
  const baisse = ok.reduce((s, e) => s + (e.avant - (e.apres ?? e.avant)), 0) / ok.length;
  return { n: ok.length, baisse: Math.round(baisse * 10) / 10 };
}

export function pct(x: number | null): string {
  return x === null ? '—' : `${Math.round(x * 100)} %`;
}
