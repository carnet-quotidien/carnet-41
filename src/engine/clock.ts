// Horloge unique de l'appli. En mode test (activé dans Réglages), `?date=2026-12-24T21:00`
// simule l'heure (heure du programme, UTC+0) ; le temps avance ensuite normalement.

export const CLE_MODE_TEST = 'reset41.modeTest';

let decalageMs = 0;
let simule = false;

export function parseDateTest(s: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?$/.exec(s.trim());
  if (!m) return null;
  const [, a, mo, j, h = '12', mi = '00'] = m;
  const t = Date.UTC(+a, +mo - 1, +j, +h, +mi);
  return Number.isFinite(t) ? t : null;
}

export function modeTestActif(): boolean {
  try {
    return localStorage.getItem(CLE_MODE_TEST) === '1';
  } catch {
    return false;
  }
}

export function initHorloge(search: string): void {
  decalageMs = 0;
  simule = false;
  if (!modeTestActif()) return;
  const p = new URLSearchParams(search).get('date');
  if (!p) return;
  const t = parseDateTest(p);
  if (t === null) return;
  decalageMs = t - Date.now();
  simule = true;
}

export function heureSimulee(): boolean {
  return simule;
}

export function maintenant(): Date {
  return new Date(Date.now() + decalageMs);
}
