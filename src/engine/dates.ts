// Dates et heures. Fuseau du programme : UTC+0 sans heure d'été.
// On utilise donc les accesseurs UTC : le résultat ne dépend pas du fuseau de l'appareil.
import type { ISODate, Reglages } from '../store/schema';
import type { Phase, Programme } from '../config/programme';

export const MS_HEURE = 3_600_000;
export const MS_JOUR = 86_400_000;

const pad = (n: number) => String(n).padStart(2, '0');

export function isoUTC(d: Date): ISODate {
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

export function versDate(iso: ISODate): Date {
  const [a, m, j] = iso.split('-').map(Number);
  return new Date(Date.UTC(a, m - 1, j));
}

export function ajouterJours(iso: ISODate, n: number): ISODate {
  return isoUTC(new Date(versDate(iso).getTime() + n * MS_JOUR));
}

/** Nombre de jours de a à b (b − a). */
export function joursEntre(a: ISODate, b: ISODate): number {
  return Math.round((versDate(b).getTime() - versDate(a).getTime()) / MS_JOUR);
}

/** 0 = dimanche … 6 = samedi. */
export function jourSemaine(iso: ISODate): number {
  return versDate(iso).getUTCDay();
}

/** Lundi de la semaine (lundi → dimanche) qui contient la date. */
export function lundiDe(iso: ISODate): ISODate {
  const js = jourSemaine(iso);
  return ajouterJours(iso, js === 0 ? -6 : 1 - js);
}

/** Journée logique : la date change à `bascule` heures (un bilan à 1 h compte pour la veille). */
export function dateLogique(maintenant: Date, bascule = 4): ISODate {
  return isoUTC(new Date(maintenant.getTime() - bascule * MS_HEURE));
}

/** Minutes écoulées depuis minuit (heure locale du programme). */
export function minutesDuJour(maintenant: Date): number {
  return maintenant.getUTCHours() * 60 + maintenant.getUTCMinutes();
}

export function hhmmVersMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function minutesVersHHMM(min: number): string {
  const t = ((Math.round(min) % 1440) + 1440) % 1440;
  return `${pad(Math.floor(t / 60))}:${pad(t % 60)}`;
}

/** '07:30' → '07 h 30' ; '18:00' → '18 h'. */
export function formatHeure(hhmm: string): string {
  const [h, m] = hhmm.split(':');
  return m === '00' ? `${h} h` : `${h} h ${m}`;
}

const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const JOURS_COURTS = ['dim', 'lun', 'mar', 'mer', 'jeu', 'ven', 'sam'];
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

export const nomJour = (js: number) => JOURS[js];
export const nomJourCourt = (js: number) => JOURS_COURTS[js];

/** 'jeu 26/11' */
export function formatDateCourte(iso: ISODate): string {
  const d = versDate(iso);
  return `${JOURS_COURTS[d.getUTCDay()]} ${pad(d.getUTCDate())}/${pad(d.getUTCMonth() + 1)}`;
}

/** 'jeudi 26 novembre' */
export function formatDateLongue(iso: ISODate, avecAnnee = false): string {
  const d = versDate(iso);
  const base = `${JOURS[d.getUTCDay()]} ${d.getUTCDate() === 1 ? '1er' : d.getUTCDate()} ${MOIS[d.getUTCMonth()]}`;
  return avecAnnee ? `${base} ${d.getUTCFullYear()}` : base;
}

/** '26/11' */
export function formatJJMM(iso: ISODate): string {
  const d = versDate(iso);
  return `${pad(d.getUTCDate())}/${pad(d.getUTCMonth() + 1)}`;
}

/** J du cycle : J1 = premier jour. Peut être ≤ 0 (avant) ou > durée (après). */
export function jourDuCycle(prog: Pick<Programme, 'debut'>, iso: ISODate): number {
  return joursEntre(prog.debut, iso) + 1;
}

export function dureeCycle(prog: Pick<Programme, 'debut' | 'fin'>): number {
  return joursEntre(prog.debut, prog.fin) + 1;
}

export function phaseDe(prog: Programme, iso: ISODate): Phase | null {
  return prog.phases.find((p) => iso >= p.debut && iso <= p.fin) ?? null;
}

export function dansCycle(prog: Pick<Programme, 'debut' | 'fin'>, iso: ISODate): boolean {
  return iso >= prog.debut && iso <= prog.fin;
}

/** Liste des dates de a à b inclus. */
export function plageDates(a: ISODate, b: ISODate): ISODate[] {
  const out: ISODate[] = [];
  for (let d = a; d <= b; d = ajouterJours(d, 1)) out.push(d);
  return out;
}

export type Moment = 'repos' | 'matin' | 'journee' | 'soir';

/**
 * Matin = réveil → 12 h · Journée = 12 h → 18 h · Soir = 18 h → bascule (4 h) · Repos = bascule → réveil.
 */
export function momentDe(maintenant: Date, r: Pick<Reglages, 'reveil' | 'basculeJour' | 'moments'>): Moment {
  const m = minutesDuJour(maintenant);
  const bascule = r.basculeJour * 60;
  const reveil = hhmmVersMinutes(r.reveil);
  const journee = hhmmVersMinutes(r.moments.journee);
  const soir = hhmmVersMinutes(r.moments.soir);
  if (m < bascule) return 'soir';
  if (m >= soir) return 'soir';
  if (m >= journee) return 'journee';
  if (m >= reveil) return 'matin';
  return 'repos';
}

/** Vrai si l'heure courante est passée `hhmm` dans la journée logique (gère l'après-minuit). */
export function apresHeureLogique(maintenant: Date, hhmm: string, bascule = 4): boolean {
  const m = minutesDuJour(maintenant);
  const b = bascule * 60;
  const decale = (x: number) => (x < b ? x + 1440 : x);
  return decale(m) >= decale(hhmmVersMinutes(hhmm));
}
