// Minuteur partagé : survit au changement d'écran et à la mise en veille (heure de fin stockée).
import { signal } from '@preact/signals';
import { maintenant } from '../engine/clock';
import { son, vibrer } from './feedback';

export interface MinuterieActive {
  debut: number;
  fin: number;
  dureeMin: number;
  libelle: string;
  pour: 'libre' | 'creer' | 'bouger';
  chantierId?: string;
}

const CLE = 'reset41.minuteur';

function lire(): MinuterieActive | null {
  try {
    const t = localStorage.getItem(CLE);
    return t ? (JSON.parse(t) as MinuterieActive) : null;
  } catch {
    return null;
  }
}

export const minuterie = signal<MinuterieActive | null>(lire());
export const tic = signal(Date.now());
export const terminee = signal<MinuterieActive | null>(null);

/** Appelés à la fin d'une minuterie, quel que soit l'écran affiché. */
export const surFin: ((m: MinuterieActive) => void)[] = [];

let verrouEcran: { release: () => Promise<void> } | null = null;
let boucle: ReturnType<typeof setInterval> | undefined;

async function garderEcranAllume(): Promise<void> {
  try {
    const wl = (navigator as unknown as { wakeLock?: { request: (t: 'screen') => Promise<{ release: () => Promise<void> }> } }).wakeLock;
    if (wl && !verrouEcran) verrouEcran = await wl.request('screen');
  } catch {
    verrouEcran = null;
  }
}

function libererEcran(): void {
  void verrouEcran?.release().catch(() => undefined);
  verrouEcran = null;
}

function enregistrer(m: MinuterieActive | null): void {
  try {
    if (m) localStorage.setItem(CLE, JSON.stringify(m));
    else localStorage.removeItem(CLE);
  } catch {
    /* rien */
  }
}

function verifier(): void {
  tic.value = maintenant().getTime();
  const m = minuterie.value;
  if (m && tic.value >= m.fin) {
    minuterie.value = null;
    enregistrer(null);
    terminee.value = m;
    for (const f of surFin) f(m);
    libererEcran();
    son('fin', true);
    vibrer([200, 100, 200, 100, 400]);
    arreterBoucle();
  }
}

function demarrerBoucle(): void {
  if (!boucle) boucle = setInterval(verifier, 250);
}

function arreterBoucle(): void {
  if (boucle) clearInterval(boucle);
  boucle = undefined;
}

export function lancerMinuterie(dureeMin: number, libelle: string, pour: MinuterieActive['pour'], chantierId?: string): void {
  const t = maintenant().getTime();
  const m: MinuterieActive = { debut: t, fin: t + dureeMin * 60_000, dureeMin, libelle, pour, chantierId };
  minuterie.value = m;
  terminee.value = null;
  enregistrer(m);
  void garderEcranAllume();
  demarrerBoucle();
  verifier();
}

export function arreterMinuterie(): MinuterieActive | null {
  const m = minuterie.value;
  minuterie.value = null;
  enregistrer(null);
  libererEcran();
  arreterBoucle();
  return m;
}

export function restantMs(): number {
  const m = minuterie.value;
  return m ? Math.max(0, m.fin - tic.value) : 0;
}

export function formatDuree(ms: number): string {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

if (typeof document !== 'undefined') {
  if (minuterie.value) demarrerBoucle();
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && minuterie.value) {
      void garderEcranAllume();
      verifier();
    }
  });
}
