// Quel programme s'applique à une date donnée.
import type { Etat, ISODate } from '../store/schema';
import { PROGRAMME_CYCLE_1, programmePourCycle, type Programme } from '../config/programme';

export function cyclesTries(etat: Pick<Etat, 'cycles'>) {
  const c = etat.cycles.length ? etat.cycles : [{ id: PROGRAMME_CYCLE_1.id, debut: PROGRAMME_CYCLE_1.debut, fin: PROGRAMME_CYCLE_1.fin, nom: PROGRAMME_CYCLE_1.nom }];
  return [...c].sort((a, b) => (a.debut < b.debut ? -1 : 1));
}

/** Programme qui couvre la date ; avant le premier cycle : le premier ; après le dernier : le dernier. */
export function programmeActif(etat: Pick<Etat, 'cycles'>, iso: ISODate): Programme {
  const cs = cyclesTries(etat);
  const dedans = cs.find((c) => iso >= c.debut && iso <= c.fin);
  if (dedans) return programmePourCycle(dedans);
  if (iso < cs[0].debut) return programmePourCycle(cs[0]);
  const passes = cs.filter((c) => c.fin < iso);
  return programmePourCycle(passes[passes.length - 1] ?? cs[cs.length - 1]);
}

export function premierDebut(etat: Pick<Etat, 'cycles'>): ISODate {
  return cyclesTries(etat)[0].debut;
}

export function cycleSuivant(etat: Pick<Etat, 'cycles'>, iso: ISODate) {
  return cyclesTries(etat).find((c) => c.debut > iso) ?? null;
}
