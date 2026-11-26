// localStorage : état validé, instantanés quotidiens, migrations.
// Le domaine <compte>.github.io est partagé : toutes les clés commencent par « reset41. »
// et la réinitialisation n'efface que celles-là (jamais localStorage.clear()).
import { etatSchema, type Etat } from './schema';
import { etatParDefaut } from '../config/defaults';
import { journeeVide } from '../engine/scoring';

export const PREFIXE = 'reset41.';
export const CLE_ETAT = 'reset41.etat';
export const PREFIXE_SNAP = 'reset41.snap.';
export const NB_INSTANTANES = 7;
export const VERSION_SCHEMA = 1;

type Brut = Record<string, unknown>;
const estObjet = (x: unknown): x is Brut => typeof x === 'object' && x !== null && !Array.isArray(x);

/** Complète `brut` avec les valeurs par défaut (récursif sur les objets ; tableaux et dictionnaires repris tels quels). */
export function completer(defaut: unknown, brut: unknown, dictionnaires = new Set<string>(), chemin = ''): unknown {
  if (brut === undefined) return defaut;
  if (estObjet(defaut) && estObjet(brut) && !dictionnaires.has(chemin)) {
    const out: Brut = { ...brut };
    for (const k of Object.keys(defaut)) out[k] = completer(defaut[k], brut[k], dictionnaires, chemin ? `${chemin}.${k}` : k);
    return out;
  }
  return brut;
}

const DICTIONNAIRES = new Set(['journees', 'reglages.rotation', 'meta.priorites', 'meta.cartesParJour']);

/** Migrations versionnées. v0 (sans schemaVersion) → v1. Ajouter ici les futures étapes. */
export function migrer(brut: unknown): unknown {
  if (!estObjet(brut)) return brut;
  const e: Brut = { ...brut };
  const r = estObjet(e.reglages) ? { ...e.reglages } : {};
  const v = typeof r.schemaVersion === 'number' ? r.schemaVersion : 0;
  if (v < 1) r.schemaVersion = 1;
  e.reglages = r;
  // champs manquants → valeurs par défaut
  const complet = completer(etatParDefaut(), e, DICTIONNAIRES) as Brut;
  if (estObjet(complet.journees)) {
    const js: Brut = {};
    for (const [d, j] of Object.entries(complet.journees)) js[d] = completer(journeeVide(d), j);
    complet.journees = js;
  }
  return complet;
}

export function validerEtat(brut: unknown): Etat | null {
  const r = etatSchema.safeParse(migrer(brut));
  return r.success ? r.data : null;
}

function lire(cle: string): string | null {
  try {
    return localStorage.getItem(cle);
  } catch {
    return null;
  }
}

function ecrire(cle: string, val: string): boolean {
  try {
    localStorage.setItem(cle, val);
    return true;
  } catch {
    return false;
  }
}

export function listerCles(): string[] {
  const out: string[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(PREFIXE)) out.push(k);
    }
  } catch {
    /* stockage indisponible */
  }
  return out;
}

export function listerInstantanes(): string[] {
  return listerCles()
    .filter((k) => k.startsWith(PREFIXE_SNAP))
    .sort();
}

export function chargerEtat(): { etat: Etat; source: 'stockage' | 'instantane' | 'neuf' } {
  const brut = lire(CLE_ETAT);
  if (brut) {
    try {
      const e = validerEtat(JSON.parse(brut));
      if (e) return { etat: e, source: 'stockage' };
    } catch {
      /* JSON abîmé : on tente les instantanés */
    }
    for (const k of listerInstantanes().reverse()) {
      try {
        const e = validerEtat(JSON.parse(lire(k) ?? ''));
        if (e) return { etat: e, source: 'instantane' };
      } catch {
        /* suivant */
      }
    }
  }
  return { etat: etatParDefaut(), source: 'neuf' };
}

export function ecrireEtat(etat: Etat): boolean {
  return ecrire(CLE_ETAT, JSON.stringify(etat));
}

/** Instantané du jour (une fois par jour), on garde les 7 derniers. */
export function ecrireInstantane(etat: Etat, iso: string): void {
  const cle = PREFIXE_SNAP + iso;
  ecrire(cle, JSON.stringify(etat));
  const tous = listerInstantanes();
  for (const k of tous.slice(0, Math.max(0, tous.length - NB_INSTANTANES))) {
    try {
      localStorage.removeItem(k);
    } catch {
      /* rien */
    }
  }
}

/** Réinitialiser : supprime uniquement les clés « reset41.* ». */
export function reinitialiserStockage(): number {
  const cles = listerCles();
  for (const k of cles) {
    try {
      localStorage.removeItem(k);
    } catch {
      /* rien */
    }
  }
  try {
    for (const k of Object.keys(sessionStorage)) if (k.startsWith(PREFIXE)) sessionStorage.removeItem(k);
  } catch {
    /* rien */
  }
  return cles.length;
}

export async function demanderPersistance(): Promise<void> {
  try {
    if (navigator.storage?.persist && !(await navigator.storage.persisted())) await navigator.storage.persist();
  } catch {
    /* non disponible */
  }
}
