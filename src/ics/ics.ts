// Générateur de calendrier RFC 5545 (sans dépendance).
// CRLF, lignes pliées à 75 octets, UID uniques, heures en UTC (« Z ») : le programme est en UTC+0 toute l'année.
import type { Etat, ISODate } from '../store/schema';
import type { Programme } from '../config/programme';
import { ajouterJours, hhmmVersMinutes, jourSemaine, minutesVersHHMM, versDate } from '../engine/dates';
import { joursDeJeune } from '../engine/scoring';

export interface EvenementIcs {
  uid: string;
  debut: Date;
  dureeMin: number;
  titre: string;
  rrule?: string;
}

const CRLF = '\r\n';

export function echapper(t: string): string {
  return t.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}

/** Plie une ligne en morceaux de 75 octets max (sans couper un caractère UTF-8). */
export function plier(ligne: string): string {
  const octets = new TextEncoder().encode(ligne);
  if (octets.length <= 75) return ligne;
  const morceaux: string[] = [];
  const dec = new TextDecoder();
  let i = 0;
  let premier = true;
  while (i < octets.length) {
    const max = premier ? 75 : 74;
    let fin = Math.min(i + max, octets.length);
    while (fin < octets.length && (octets[fin] & 0xc0) === 0x80) fin--;
    morceaux.push((premier ? '' : ' ') + dec.decode(octets.slice(i, fin)));
    i = fin;
    premier = false;
  }
  return morceaux.join(CRLF);
}

const p2 = (n: number) => String(n).padStart(2, '0');

export function formatUTC(d: Date): string {
  return `${d.getUTCFullYear()}${p2(d.getUTCMonth() + 1)}${p2(d.getUTCDate())}T${p2(d.getUTCHours())}${p2(d.getUTCMinutes())}${p2(d.getUTCSeconds())}Z`;
}

export function aHeure(iso: ISODate, hhmm: string): Date {
  return new Date(versDate(iso).getTime() + hhmmVersMinutes(hhmm) * 60_000);
}

export function genererIcs(evts: EvenementIcs[], maintenant: Date, nomCalendrier = 'Rappels'): string {
  const stamp = formatUTC(maintenant);
  const seq = Math.floor(maintenant.getTime() / 60_000) % 2_000_000_000;
  const l: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//carnet//rappels//FR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${echapper(nomCalendrier)}`,
  ];
  for (const e of evts) {
    l.push(
      'BEGIN:VEVENT',
      `UID:${e.uid}`,
      `DTSTAMP:${stamp}`,
      `SEQUENCE:${seq}`,
      `DTSTART:${formatUTC(e.debut)}`,
      `DURATION:PT${e.dureeMin}M`,
      `SUMMARY:${echapper(e.titre)}`,
    );
    if (e.rrule) l.push(`RRULE:${e.rrule}`);
    l.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${echapper(e.titre)}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT');
  }
  l.push('END:VCALENDAR');
  return l.map(plier).join(CRLF) + CRLF;
}

export interface Rappel {
  heure: string;
  titre: string;
}

/** Les 4 rappels quotidiens (aussi proposés en alarmes dans l'app Horloge). */
export function rappelsQuotidiens(etat: Pick<Etat, 'reglages'>): Rappel[] {
  const r = etat.reglages;
  const rev = hhmmVersMinutes(r.reveil);
  return [
    { heure: r.reveil, titre: 'Lancement' },
    { heure: minutesVersHHMM(rev + 30), titre: `Bouger ${r.plancherMinutes.bouger} min` },
    { heure: minutesVersHHMM(rev + 120), titre: 'Créer : 1 bloc' },
    { heure: '21:30', titre: 'Propre + bilan du soir' },
  ];
}

/** Tous les événements du cycle, calculés depuis les réglages et le programme. */
export function evenementsRappels(etat: Etat, prog: Programme): EvenementIcs[] {
  const r = etat.reglages;
  const until = `UNTIL=${prog.fin.replace(/-/g, '')}T235959Z`;
  const id = (s: string) => `${s}-${prog.id}@carnet.invalid`;
  const evts: EvenementIcs[] = [];

  rappelsQuotidiens(etat).forEach((q, i) => {
    evts.push({ uid: id(`jour-${i + 1}`), debut: aHeure(prog.debut, q.heure), dureeMin: 15, titre: q.titre, rrule: `FREQ=DAILY;${until}` });
  });

  // Dimanche 18 h : bilan
  let dimanche = prog.debut;
  while (jourSemaine(dimanche) !== 0) dimanche = ajouterJours(dimanche, 1);
  if (dimanche <= prog.fin) {
    evts.push({ uid: id('dimanche'), debut: aHeure(dimanche, '18:00'), dureeMin: 15, titre: 'Bilan du dimanche', rrule: `FREQ=WEEKLY;BYDAY=SU;${until}` });
  }

  // Jeûne : dates calculées (8e jour clean minimum, jamais un jour de fête)
  for (const d of joursDeJeune(etat, prog.debut, prog.fin)) {
    evts.push({ uid: id(`jeune-${d}`), debut: aHeure(d, r.reveil), dureeMin: 15, titre: 'Jour de jeûne' });
    evts.push({ uid: id(`rupture-${d}`), debut: aHeure(d, r.jeune.rupture), dureeMin: 15, titre: 'Rupture' });
  }

  // Ponctuels
  const rit = prog.rituels;
  if (rit.plansFete) evts.push({ uid: id('plans-fete'), debut: aHeure(rit.plansFete, '18:00'), dureeMin: 15, titre: 'Préparer les plans de fête' });
  for (const d of prog.joursFete) {
    if (prog.joursFete.includes(ajouterJours(d, -1))) continue; // un seul rappel par série de fêtes
    evts.push({ uid: id(`fete-${d}`), debut: aHeure(d, '16:00'), dureeMin: 15, titre: 'Relire mon plan' });
  }
  if (rit.nouvelleAnnee) evts.push({ uid: id('nouvel-an'), debut: aHeure(rit.nouvelleAnnee, '10:00'), dureeMin: 15, titre: 'Rituel Nouvelle Année' });
  if (rit.bilan41) evts.push({ uid: id('bilan-final'), debut: aHeure(rit.bilan41, '18:00'), dureeMin: 15, titre: 'Bilan 41' });
  if (rit.remiseCles) evts.push({ uid: id('remise'), debut: aHeure(rit.remiseCles, '10:00'), dureeMin: 15, titre: 'Remise des clés' });
  return evts;
}

export const NOM_FICHIER_ICS = 'reset41-rappels.ics';
