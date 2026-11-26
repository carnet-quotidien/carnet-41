import type { Page } from '@playwright/test';
import { etatParDefaut } from '../src/config/defaults';
import { journeeVide } from '../src/engine/scoring';
import type { Etat, Journee } from '../src/store/schema';

export function etatPret(): Etat {
  const e = etatParDefaut();
  e.meta.installeLe = '2026-11-26';
  e.meta.onboardingFini = true;
  e.meta.onboardingEtape = 10;
  e.meta.icsAJour = true;
  e.reglages.prenom = 'Testeur';
  e.reglages.jeune.jourSemaine = 4;
  return e;
}

export function jourTenu(date: string): Journee {
  const j = journeeVide(date);
  j.piliers = { lancement: 'plancher', bouger: 'plancher', creer: 'plancher', propre: 'plancher', clean: 'plancher' };
  return j;
}

/** Journée logique d'une date simulée 'AAAA-MM-JJTHH:MM' (bascule à 4 h). */
export function jourLogique(date: string): string {
  const d = new Date(date + ':00Z');
  return new Date(d.getTime() - 4 * 3600_000).toISOString().slice(0, 10);
}

export async function ouvrir(page: Page, opts: { etat?: Etat; date?: string; route?: string; garderInstallation?: boolean } = {}): Promise<void> {
  const etat = structuredClone(opts.etat ?? etatPret());
  // par défaut, l'appli est installée le jour simulé (pas d'écran Retour non voulu)
  if (opts.date && !opts.garderInstallation) etat.meta.installeLe = jourLogique(opts.date);
  await page.addInitScript(
    ([e]) => {
      if (sessionStorage.getItem('e2e.init')) return;
      sessionStorage.setItem('e2e.init', '1');
      localStorage.setItem('reset41.modeTest', '1');
      localStorage.setItem('reset41.etat', e);
    },
    [JSON.stringify(etat)],
  );
  const q = opts.date ? `?date=${opts.date}` : '';
  await page.goto(`./${q}#${opts.route ?? '/aujourdhui'}`);
  await page.waitForSelector('#contenu');
}

export async function etatStocke(page: Page): Promise<Etat> {
  await page.waitForTimeout(450);
  return page.evaluate(() => JSON.parse(localStorage.getItem('reset41.etat') ?? 'null'));
}

/** Change d'écran sans recharger la page (garde l'heure simulée). */
export async function naviguer(page: Page, route: string): Promise<void> {
  await page.evaluate((r) => {
    location.hash = r;
  }, route);
  await page.waitForFunction((r) => location.hash === `#${r}`, route);
  await page.waitForTimeout(80);
}
