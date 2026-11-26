// Routage maison par hash : #/aujourdhui, #/outils, #/coffre, #/parcours (+ sous-routes).
import { signal } from '@preact/signals';

export const ONGLETS = ['/aujourdhui', '/outils', '/coffre', '/parcours'] as const;

function lireHash(): string {
  const h = typeof location === 'undefined' ? '' : decodeURIComponent(location.hash.replace(/^#/, ''));
  return h && h.startsWith('/') ? h : '/aujourdhui';
}

export const chemin = signal<string>(lireHash());

if (typeof window !== 'undefined') {
  window.addEventListener('hashchange', () => {
    chemin.value = lireHash();
    window.scrollTo(0, 0);
  });
}

export function aller(c: string, remplacer = false): void {
  if (remplacer) {
    history.replaceState(null, '', `#${c}`);
    chemin.value = c;
    window.scrollTo(0, 0);
  } else if (lireHash() !== c) {
    location.hash = c;
  }
}

export function segments(c = chemin.value): string[] {
  return c.split('?')[0].split('/').filter(Boolean);
}

export function ongletActif(c = chemin.value): string {
  const s = segments(c)[0] ?? 'aujourdhui';
  if (['outils', 'envie', 'ecart'].includes(s)) return '/outils';
  if (s === 'coffre') return '/coffre';
  if (s === 'parcours') return '/parcours';
  return '/aujourdhui';
}
