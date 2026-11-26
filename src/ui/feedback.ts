// Retour immédiat : vibration, son léger (WebAudio, aucun fichier), animations de victoire.
import { signal } from '@preact/signals';
import { etat } from '../store/state';

let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
  try {
    if (!ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function note(freq: number, debut: number, duree: number, volume = 0.08): void {
  const c = audio();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = 'sine';
  o.frequency.value = freq;
  const t = c.currentTime + debut;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(volume, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + duree + 0.02);
}

export type Son = 'tap' | 'bonus' | 'fin' | 'victoire';

export function son(type: Son, force = false): void {
  if (!force && !etat.value.reglages.sons) return;
  if (type === 'tap') note(660, 0, 0.12);
  if (type === 'bonus') {
    note(660, 0, 0.1);
    note(990, 0.08, 0.16);
  }
  if (type === 'victoire') {
    note(523, 0, 0.14);
    note(659, 0.1, 0.14);
    note(784, 0.2, 0.25);
  }
  if (type === 'fin') {
    note(784, 0, 0.3, 0.12);
    note(784, 0.4, 0.3, 0.12);
    note(1046, 0.8, 0.6, 0.12);
  }
}

export function vibrer(motif: number | number[] = 15): void {
  if (!etat.value.reglages.vibrations) return;
  try {
    navigator.vibrate?.(motif);
  } catch {
    /* non disponible (iPhone) */
  }
}

export type TypeVictoire = 'eclat' | 'pluie' | 'onde';
export const victoire = signal<{ type: TypeVictoire; cle: number } | null>(null);

/** Une des 3 animations de victoire, tirée au hasard. */
export function celebrer(): void {
  const types: TypeVictoire[] = ['eclat', 'pluie', 'onde'];
  victoire.value = { type: types[Math.floor(Math.random() * types.length)], cle: Date.now() };
  son('victoire');
  vibrer([20, 40, 20]);
  setTimeout(() => (victoire.value = null), 900);
}

export function retourTap(niveau: 'plancher' | 'bonus' | 'aucun'): void {
  if (niveau === 'aucun') return;
  vibrer(niveau === 'bonus' ? [12, 30, 12] : 15);
  son(niveau === 'bonus' ? 'bonus' : 'tap');
}
