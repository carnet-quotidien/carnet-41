// Tenu, plein, mode fête, jokers, chaîne, réparation, clean, sevrage, jeûne.
import { AUTRES_PILIERS, type Etat, type ISODate, type Journee } from '../store/schema';
import { ajouterJours, dansCycle, jourSemaine, joursEntre, lundiDe, phaseDe, plageDates } from './dates';
import { premierDebut, programmeActif } from './cycles';

export function journeeVide(date: ISODate): Journee {
  return {
    date,
    piliers: { lancement: 'rien', bouger: 'rien', creer: 'rien', propre: 'rien', clean: 'rien' },
    ecart: false,
    uneChose: { texte: '', tenue: null },
    joker: null,
    reparee: false,
    modeFete: false,
    jeune: null,
    creer: [],
    sport: null,
    premiereOuverture: null,
  };
}

export function nbPlanchers(j: Journee): number {
  return AUTRES_PILIERS.filter((p) => j.piliers[p] !== 'rien').length;
}

/** Clean déclaré ce jour-là, sans écart. */
export function estJourClean(j: Journee | undefined): boolean {
  return !!j && j.piliers.clean !== 'rien' && !j.ecart;
}

export function estFete(etat: Pick<Etat, 'cycles' | 'journees'>, iso: ISODate): boolean {
  return programmeActif(etat, iso).joursFete.includes(iso) || etat.journees[iso]?.modeFete === true;
}

export function estTenu(j: Journee | undefined, fete: boolean): boolean {
  if (!j) return false;
  return estJourClean(j) && nbPlanchers(j) >= (fete ? 2 : 3);
}

export function estPlein(j: Journee | undefined): boolean {
  if (!j) return false;
  return estJourClean(j) && nbPlanchers(j) === 4 && j.uneChose.tenue === true;
}

export function tenuLe(etat: Pick<Etat, 'cycles' | 'journees'>, iso: ISODate): boolean {
  return estTenu(etat.journees[iso], estFete(etat, iso));
}

/** Au moins une action enregistrée ce jour-là. */
export function aUneAction(j: Journee | undefined): boolean {
  if (!j) return false;
  return Object.values(j.piliers).some((n) => n !== 'rien') || j.ecart || !!j.joker?.utilise || j.uneChose.texte.trim() !== '' || j.uneChose.tenue !== null || j.jeune !== null;
}

// ---------- Jokers ----------

/** Jokers autorisés pour la semaine qui commence ce lundi. La semaine partielle du début du programme suit l'objectif de sa phase (1). */
export function jokersAutorises(etat: Pick<Etat, 'cycles' | 'reglages'>, lundi: ISODate): number {
  const base = etat.reglages.jokersParSemaine;
  const prog = programmeActif(etat, lundi);
  if (lundi < prog.debut) {
    const ph = phaseDe(prog, prog.debut);
    const o = ph ? prog.objectifsHebdo[ph.n] : undefined;
    return o ? Math.min(o.jokers, base) : base;
  }
  return base;
}

export function jokersUtilises(etat: Pick<Etat, 'cycles' | 'journees'>, lundi: ISODate): number {
  let n = 0;
  for (let i = 0; i < 7; i++) {
    const iso = ajouterJours(lundi, i);
    const j = etat.journees[iso];
    if (j?.joker?.utilise && !tenuLe(etat, iso)) n++;
  }
  return n;
}

export function jokersRestants(etat: Pick<Etat, 'cycles' | 'journees' | 'reglages'>, iso: ISODate): number {
  const l = lundiDe(iso);
  return Math.max(0, jokersAutorises(etat, l) - jokersUtilises(etat, l));
}

export function raisonValide(raison: string): boolean {
  return raison.trim().split(/\s+/).filter(Boolean).length >= 3;
}

/** Joker : jour non tenu sans écart, le jour même ou la veille, s'il en reste dans la semaine du jour. */
export function peutUtiliserJoker(etat: Etat, iso: ISODate, aujourdhui: ISODate): boolean {
  if (iso !== aujourdhui && iso !== ajouterJours(aujourdhui, -1)) return false;
  if (iso < premierDebut(etat)) return false;
  const j = etat.journees[iso];
  if (j && (tenuLe(etat, iso) || j.ecart || j.joker?.utilise)) return false;
  return jokersRestants(etat, iso) > 0;
}

// ---------- Réparation et chaîne ----------

/** Un jour « casse » la chaîne s'il n'est ni tenu ni joker. */
function casse(etat: Etat, iso: ISODate): boolean {
  const j = etat.journees[iso];
  if (tenuLe(etat, iso)) return false;
  return !j?.joker?.utilise;
}

/**
 * Jours réparés : jour cassé suivi d'un jour plein, au plus `reparationsParSemaine` par semaine (semaine du jour cassé).
 * La réparation d'un écart exige aussi le Protocole Écart complété.
 */
export function calculerReparations(etat: Etat, aujourdhui: ISODate): Set<ISODate> {
  const res = new Set<ISODate>();
  const parSemaine = new Map<ISODate, number>();
  const debut = premierDebut(etat);
  const max = etat.reglages.reparationsParSemaine;
  if (aujourdhui <= debut) return res;
  for (const iso of plageDates(debut, ajouterJours(aujourdhui, -1))) {
    if (!casse(etat, iso)) continue;
    const lendemain = ajouterJours(iso, 1);
    if (!estPlein(etat.journees[lendemain])) continue;
    const j = etat.journees[iso];
    if (j?.ecart && !j.protocoleEcart?.fait) continue;
    const l = lundiDe(iso);
    const n = parSemaine.get(l) ?? 0;
    if (n >= max) continue;
    parSemaine.set(l, n + 1);
    res.add(iso);
  }
  return res;
}

export type StatutJour = 'plein' | 'tenu' | 'joker' | 'repare' | 'ecart' | 'nonTenu' | 'enCours' | 'futur';

export function statutJour(etat: Etat, iso: ISODate, aujourdhui: ISODate, repares: Set<ISODate>): StatutJour {
  if (iso > aujourdhui) return 'futur';
  const j = etat.journees[iso];
  if (estPlein(j)) return 'plein';
  if (tenuLe(etat, iso)) return 'tenu';
  if (j?.joker?.utilise) return 'joker';
  if (repares.has(iso)) return 'repare';
  if (j?.ecart) return 'ecart';
  if (iso === aujourdhui) return 'enCours';
  return 'nonTenu';
}

const MAILLON: StatutJour[] = ['plein', 'tenu', 'joker', 'repare'];

/** Chaîne : jours consécutifs jusqu'à hier (tenus, jokers, réparés) + aujourd'hui s'il est déjà tenu. */
export function chaine(etat: Etat, aujourdhui: ISODate, repares = calculerReparations(etat, aujourdhui)): number {
  const debut = premierDebut(etat);
  let n = MAILLON.includes(statutJour(etat, aujourdhui, aujourdhui, repares)) ? 1 : 0;
  for (let d = ajouterJours(aujourdhui, -1); d >= debut; d = ajouterJours(d, -1)) {
    if (!MAILLON.includes(statutJour(etat, d, aujourdhui, repares))) break;
    n++;
  }
  return n;
}

export function plusLongueChaine(etat: Etat, aujourdhui: ISODate, repares = calculerReparations(etat, aujourdhui)): number {
  let best = 0;
  let cur = 0;
  for (const d of plageDates(premierDebut(etat), aujourdhui)) {
    if (MAILLON.includes(statutJour(etat, d, aujourdhui, repares))) {
      cur++;
      best = Math.max(best, cur);
    } else if (d !== aujourdhui) cur = 0;
  }
  return best;
}

/** Totaux qui ne baissent jamais : un jour manqué ou un écart ne retire rien. */
export function totalTenus(etat: Etat, de?: ISODate, a?: ISODate): number {
  return Object.keys(etat.journees).filter((d) => (!de || d >= de) && (!a || d <= a) && tenuLe(etat, d)).length;
}

export function totalPleins(etat: Etat, de?: ISODate, a?: ISODate): number {
  return Object.values(etat.journees).filter((j) => (!de || j.date >= de) && (!a || j.date <= a) && estPlein(j)).length;
}

export function totalClean(etat: Pick<Etat, 'journees'>, de?: ISODate, a?: ISODate): number {
  return Object.values(etat.journees).filter((j) => (!de || j.date >= de) && (!a || j.date <= a) && estJourClean(j)).length;
}

// ---------- Clean et sevrage ----------

export function dernierEcart(etat: Pick<Etat, 'journees'>, auPlusTard: ISODate): ISODate | null {
  let best: ISODate | null = null;
  for (const j of Object.values(etat.journees)) if (j.ecart && j.date <= auPlusTard && (!best || j.date > best)) best = j.date;
  return best;
}

/** Premier jour de sevrage (J1) : lendemain du dernier écart, sinon début du programme. */
export function debutSevrage(etat: Pick<Etat, 'journees' | 'cycles'>, iso: ISODate): ISODate {
  const e = dernierEcart(etat, iso);
  return e ? ajouterJours(e, 1) : premierDebut(etat);
}

/** Jour de sevrage (1 = premier jour clean). 0 ou moins = pas encore commencé (jour d'écart). */
export function jourSevrage(etat: Pick<Etat, 'journees' | 'cycles'>, iso: ISODate): number {
  return joursEntre(debutSevrage(etat, iso), iso) + 1;
}

/** Jours clean d'affilée en cours (depuis le dernier écart). */
export function serieClean(etat: Pick<Etat, 'journees' | 'cycles'>, aujourdhui: ISODate): number {
  const n = jourSevrage(etat, aujourdhui);
  return Math.max(0, estJourClean(etat.journees[aujourdhui]) ? n : n - 1);
}

// ---------- Jeûne ----------

function jeunePossibleCeJour(etat: Etat, iso: ISODate): boolean {
  const prog = programmeActif(etat, iso);
  if (!dansCycle(prog, iso)) return false;
  const ph = phaseDe(prog, iso);
  const o = ph ? prog.objectifsHebdo[ph.n] : undefined;
  if (o && o.jeune === 0) return false;
  return jourSevrage(etat, iso) >= prog.jeuneApresJourClean;
}

/**
 * Jour de jeûne : le jour de la semaine choisi, jamais avant le 8e jour clean, jamais un jour de fête.
 * Si le jour prévu tombe un jour de fête, le jeûne est décalé au premier jour suivant sans fête de la même semaine.
 */
export function estJourDeJeune(etat: Etat, iso: ISODate): boolean {
  const r = etat.reglages.jeune;
  if (!r.actif || r.jourSemaine === null) return false;
  if (estFete(etat, iso) || !jeunePossibleCeJour(etat, iso)) return false;
  if (jourSemaine(iso) === r.jourSemaine) return true;
  const lundi = lundiDe(iso);
  for (let d = ajouterJours(iso, -1); d >= lundi; d = ajouterJours(d, -1)) {
    if (!estFete(etat, d)) return false;
    if (jourSemaine(d) === r.jourSemaine) return true;
  }
  return false;
}

/** Le jour prévu pour le jeûne tombe un jour de fête (pour afficher le décalage). */
export function jeuneDecale(etat: Etat, iso: ISODate): boolean {
  const r = etat.reglages.jeune;
  return r.actif && r.jourSemaine !== null && jourSemaine(iso) === r.jourSemaine && estFete(etat, iso);
}

/** Prochains jours de jeûne entre deux dates. */
export function joursDeJeune(etat: Etat, de: ISODate, a: ISODate): ISODate[] {
  return plageDates(de, a).filter((d) => estJourDeJeune(etat, d));
}

// ---------- Affichage ----------

/** Bonus visibles ce jour-là : la phase le permet, pas de semaine plancher, pas de jour « planchers seuls ». */
export function bonusVisibles(etat: Etat, iso: ISODate): boolean {
  const prog = programmeActif(etat, iso);
  const ph = phaseDe(prog, iso);
  if (ph && !ph.bonus) return false;
  if (semainePlancherActive(etat, iso)) return false;
  return !etat.journees[iso]?.planchersSeuls;
}

/** Semaine plancher choisie au bilan du dimanche précédent. */
export function semainePlancherActive(etat: Pick<Etat, 'bilans'>, iso: ISODate): boolean {
  const lundiPrecedent = ajouterJours(lundiDe(iso), -7);
  return etat.bilans.some((b) => b.lundi === lundiPrecedent && b.semainePlancher);
}

/** Jours d'absence consécutifs (sans aucune action) qui se terminent hier. Ne compte pas les jours avant l'installation. */
export function joursAbsence(etat: Etat, aujourdhui: ISODate): number {
  const debut = [premierDebut(etat), etat.meta.installeLe ?? aujourdhui].sort().reverse()[0];
  let n = 0;
  for (let d = ajouterJours(aujourdhui, -1); d >= debut; d = ajouterJours(d, -1)) {
    if (aUneAction(etat.journees[d])) break;
    n++;
  }
  return n;
}
