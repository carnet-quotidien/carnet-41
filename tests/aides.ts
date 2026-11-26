import { etatParDefaut } from '../src/config/defaults';
import type { Etat, ISODate, Journee } from '../src/store/schema';
import { journeeVide } from '../src/engine/scoring';

export function etatTest(): Etat {
  const e = etatParDefaut();
  e.meta.installeLe = '2026-11-26';
  return e;
}

type Forme = 'plein' | 'tenu' | 'vide' | 'ecart' | 'tenuFete' | 'clean';

/** Fabrique une journée typique. */
export function jour(date: ISODate, forme: Forme, extra: Partial<Journee> = {}): Journee {
  const j = journeeVide(date);
  if (forme === 'plein') {
    j.piliers = { lancement: 'plancher', bouger: 'plancher', creer: 'plancher', propre: 'plancher', clean: 'plancher' };
    j.uneChose = { texte: 'écrire', tenue: true };
  } else if (forme === 'tenu') {
    j.piliers = { lancement: 'plancher', bouger: 'plancher', creer: 'plancher', propre: 'rien', clean: 'plancher' };
  } else if (forme === 'tenuFete') {
    j.piliers = { lancement: 'plancher', bouger: 'plancher', creer: 'rien', propre: 'rien', clean: 'plancher' };
  } else if (forme === 'ecart') {
    j.piliers = { lancement: 'plancher', bouger: 'plancher', creer: 'plancher', propre: 'plancher', clean: 'rien' };
    j.ecart = true;
  } else if (forme === 'clean') {
    j.piliers.clean = 'plancher';
  }
  return { ...j, ...extra };
}

export function avec(e: Etat, ...js: Journee[]): Etat {
  for (const j of js) e.journees[j.date] = j;
  return e;
}
