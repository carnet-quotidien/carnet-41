// État global (signaux) + sauvegarde différée de 300 ms + instantané quotidien.
import { computed, signal } from '@preact/signals';
import type { Etat, ISODate, Journee } from './schema';
import { chargerEtat, CLE_ETAT, ecrireEtat, ecrireInstantane, listerInstantanes, PREFIXE_SNAP, validerEtat } from './storage';
import { etatParDefaut } from '../config/defaults';
import { maintenant } from '../engine/clock';
import { dateLogique, jourDuCycle, phaseDe } from '../engine/dates';
import { programmeActif } from '../engine/cycles';
import { calculerReparations, journeeVide } from '../engine/scoring';

export const horloge = signal<Date>(maintenant());
export const etat = signal<Etat>(etatParDefaut());
export const sourceChargement = signal<'stockage' | 'instantane' | 'neuf'>('neuf');
export const ecritureImpossible = signal(false);

export const aujourdhui = computed<ISODate>(() => dateLogique(horloge.value, etat.value.reglages.basculeJour));
export const prog = computed(() => programmeActif(etat.value, aujourdhui.value));
export const jDuJour = computed(() => jourDuCycle(prog.value, aujourdhui.value));
export const phaseDuJour = computed(() => phaseDe(prog.value, aujourdhui.value));
export const journeeDuJour = computed<Journee>(() => etat.value.journees[aujourdhui.value] ?? journeeVide(aujourdhui.value));
export const repares = computed(() => calculerReparations(etat.value, aujourdhui.value));

let minuterie: ReturnType<typeof setTimeout> | undefined;

export function sauverMaintenant(): void {
  if (minuterie) clearTimeout(minuterie);
  minuterie = undefined;
  const ok = ecrireEtat(etat.value);
  ecritureImpossible.value = !ok;
  const jour = aujourdhui.value;
  if (ok && !listerInstantanes().includes(PREFIXE_SNAP + jour)) ecrireInstantane(etat.value, jour);
}

function planifierSauvegarde(): void {
  if (minuterie) clearTimeout(minuterie);
  minuterie = setTimeout(sauverMaintenant, 300);
}

/** Garde le champ `reparee` des journées aligné sur le moteur. */
function normaliser(e: Etat, jour: ISODate): void {
  const r = calculerReparations(e, jour);
  for (const j of Object.values(e.journees)) j.reparee = r.has(j.date);
}

/** Modifie l'état : copie, applique, normalise, publie, sauvegarde (300 ms). */
export function maj(fn: (e: Etat) => void): void {
  const copie = structuredClone(etat.value);
  fn(copie);
  normaliser(copie, dateLogique(horloge.value, copie.reglages.basculeJour));
  etat.value = copie;
  planifierSauvegarde();
}

export function remplacerEtat(e: Etat): void {
  etat.value = e;
  sauverMaintenant();
}

export function rafraichirHorloge(): void {
  horloge.value = maintenant();
}

export function initStore(): void {
  const { etat: e, source } = chargerEtat();
  etat.value = e;
  sourceChargement.value = source;
  horloge.value = maintenant();
  setInterval(rafraichirHorloge, 15_000);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) sauverMaintenant();
    else rafraichirHorloge();
  });
  window.addEventListener('pagehide', sauverMaintenant);
  // Appli ouverte dans un autre onglet : on reprend son état au lieu de l'écraser.
  window.addEventListener('storage', (ev) => {
    if (ev.key !== CLE_ETAT || !ev.newValue) return;
    try {
      const autre = validerEtat(JSON.parse(ev.newValue));
      if (autre) etat.value = autre;
    } catch {
      /* ignoré */
    }
  });
  // première ouverture du jour + date d'installation
  maj((x) => {
    const jour = dateLogique(horloge.value, x.reglages.basculeJour);
    if (!x.meta.installeLe) x.meta.installeLe = jour;
    if (!x.journees[jour]) x.journees[jour] = journeeVide(jour);
    if (!x.journees[jour].premiereOuverture) x.journees[jour].premiereOuverture = horloge.value.toISOString();
  });
}

// ---------- Retours visuels ----------

export const toast = signal<string | null>(null);
let minuterieToast: ReturnType<typeof setTimeout> | undefined;
export function montrerToast(message: string, ms = 2600): void {
  toast.value = message;
  if (minuterieToast) clearTimeout(minuterieToast);
  minuterieToast = setTimeout(() => (toast.value = null), ms);
}
