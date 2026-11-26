// Critères d'acceptation (section 9), vérifiés dans le navigateur.
import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { etatPret, etatStocke, jourTenu, naviguer, ouvrir } from './aides';
import { BASE } from '../playwright.config';

const ORIGINE = new URL(BASE).origin;

test.describe('Fluidité', () => {
  test('1 tap par plancher, 5 planchers en moins de 60 s', async ({ page }) => {
    await ouvrir(page, { date: '2026-11-27T20:30' });
    const t0 = Date.now();
    for (const p of ['lancement', 'bouger', 'creer', 'propre', 'clean']) {
      await page.getByTestId(`pilier-${p}`).click();
      await expect(page.locator(`[data-pilier="${p}"]`)).toHaveAttribute('data-niveau', 'plancher');
    }
    expect(Date.now() - t0).toBeLessThan(60_000);
    const e = await etatStocke(page);
    expect(Object.values(e.journees['2026-11-27'].piliers).every((n) => n === 'plancher')).toBe(true);
  });

  test('le bouton Envie ouvre Surfer l’envie en 1 tap depuis chaque écran', async ({ page }) => {
    await ouvrir(page);
    for (const r of ['/aujourdhui', '/outils', '/coffre', '/parcours', '/parcours/reglages', '/outils/minuteur', '/bilan-soir', '/dimanche']) {
      await naviguer(page, r);
      await page.getByTestId('bouton-envie').click();
      await expect(page).toHaveURL(/#\/envie$/);
      await expect(page.locator('h1')).toHaveText('Surfer l’envie');
    }
  });

  test('aucun écran n’a plus d’un bouton principal', async ({ page }) => {
    const e = etatPret();
    e.reglages.sos.contacts = [
      { prenom: 'A', tel: '0700000000' },
      { prenom: 'B', tel: '0500000000' },
    ];
    await ouvrir(page, { etat: e, date: '2026-12-24T21:00' });
    const routes = ['/aujourdhui', '/outils', '/outils/demarrer', '/outils/minuteur', '/envie', '/outils/parking', '/outils/respirer', '/outils/achat', '/outils/si-alors', '/outils/sos', '/outils/promesses', '/jeune', '/coffre', '/coffre/vente', '/coffre/autre', '/coffre/retrait', '/parcours', '/parcours/reglages', '/parcours/donnees', '/parcours/rappels', '/bilan-soir', '/ecart/2026-12-24', '/lundi', '/dimanche', '/fete/2026-12-24', '/nouvel-an', '/bilan41', '/remise', '/bienvenue/7', '/pilier/bouger', '/parcours/jour/2026-12-23'];
    for (const r of routes) {
      await naviguer(page, r);
      await page.waitForTimeout(60);
      expect(await page.locator('.btn-principal:visible').count(), r).toBeLessThanOrEqual(1);
    }
  });

  test('premier affichage rapide', async ({ page }) => {
    await ouvrir(page);
    const t = await page.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      return nav.domContentLoadedEventEnd;
    });
    expect(t).toBeLessThan(1500);
  });
});

test.describe('Robustesse au raté', () => {
  test('après 3 jours d’absence : Retour, joker pour la veille, puis planchers seuls', async ({ page }) => {
    const e = etatPret();
    e.journees['2026-11-26'] = jourTenu('2026-11-26');
    await ouvrir(page, { etat: e, date: '2026-11-30T09:00', garderInstallation: true });
    await expect(page.getByTestId('carte-retour')).toBeVisible();
    await expect(page.getByText('Tu as été absent 3 jours')).toBeVisible();
    await expect(page.getByTestId('retour-joker')).toBeVisible();
    await page.getByTestId('retour-joker').check();
    await page.getByTestId('retour-raison').fill('week-end chargé, trop fatigué');
    await page.getByTestId('je-reprends').click();
    await expect(page.getByTestId('carte-retour')).toHaveCount(0);
    await expect(page.locator('h1')).toHaveText('Nouveau départ');
    await page.getByTestId('lundi-go').click();
    await page.getByTestId('pilier-bouger').click();
    await expect(page.locator('[data-pilier="bouger"]')).toHaveAttribute('data-niveau', 'plancher');
    await expect(page.locator('.pilier .plus')).toHaveCount(0);
    await page.getByTestId('pilier-bouger').click();
    await expect(page.locator('[data-pilier="bouger"]')).toHaveAttribute('data-niveau', 'plancher');
    const s = await etatStocke(page);
    expect(s.journees['2026-11-29'].joker?.utilise).toBe(true);
  });

  test('un jour cassé suivi d’un jour plein apparaît réparé', async ({ page }) => {
    const e = etatPret();
    e.journees['2026-11-30'] = jourTenu('2026-11-30');
    const plein = jourTenu('2026-12-02');
    plein.uneChose = { texte: 'écrire', tenue: true };
    e.journees['2026-12-02'] = plein;
    await ouvrir(page, { etat: e, date: '2026-12-03T09:00', route: '/parcours' });
    await expect(page.locator('[data-date="2026-12-01"]')).toHaveAttribute('data-s', 'repare');
    await naviguer(page, '/aujourdhui');
    await expect(page.getByTestId('pastille-chaine')).toHaveText('Chaîne 3');
  });

  test('les totaux ne baissent pas après un écart', async ({ page }) => {
    const e = etatPret();
    for (const d of ['2026-11-26', '2026-11-27', '2026-11-28']) e.journees[d] = jourTenu(d);
    await ouvrir(page, { etat: e, date: '2026-11-29T21:00' });
    await expect(page.getByTestId('pastille-clean')).toHaveText('3 jours clean');
    await naviguer(page, '/bilan-soir');
    await page.getByTestId('bilan-ecart').click();
    await expect(page.locator('h1')).toHaveText('Écart');
    for (let i = 0; i < 4; i++) await page.getByTestId('ecart-suivant').click();
    await page.getByTestId('ecart-fin').click();
    await naviguer(page, '/aujourdhui');
    await expect(page.getByTestId('pastille-clean')).toHaveText('3 jours clean');
    await expect(page.getByTestId('pastille-chaine')).toContainText('3');
  });

  test('Aujourd’hui ne montre jamais de mot sensible', async ({ page }) => {
    const e = etatPret();
    e.meta.cartesVues = [];
    for (const date of ['2026-11-26T08:00', '2026-11-27T13:00', '2026-11-28T19:00', '2026-12-03T08:00', '2026-12-24T21:00', '2027-01-01T01:30']) {
      await page.context().clearCookies();
      await ouvrir(page, { etat: e, date });
      const texte = (await page.locator('#contenu').innerText()).toLowerCase();
      expect(texte, date).not.toMatch(/joint|cannabis|drogue/);
      await page.evaluate(() => sessionStorage.clear());
    }
  });
});

test.describe('Calendrier', () => {
  test('01 h 30 le 01/01/2027 = journée du 31/12 (J36, mode fête)', async ({ page }) => {
    await ouvrir(page, { date: '2027-01-01T01:30' });
    await expect(page.locator('h1.j')).toContainText('J36');
    await expect(page.getByText('Mode fête').first()).toBeVisible();
  });
  test('J1 et J41, phases', async ({ page }) => {
    await ouvrir(page, { date: '2026-11-26T09:00' });
    await expect(page.locator('h1.j')).toContainText('J1');
    await expect(page.getByText('Phase 0 · Atterrissage')).toBeVisible();
    await page.evaluate(() => sessionStorage.clear());
    await ouvrir(page, { date: '2027-01-05T09:00' });
    await expect(page.locator('h1.j')).toContainText('J41');
    await expect(page.getByText('Phase 3 · Passage')).toBeVisible();
  });
  test('le fichier .ics contient les alarmes et suit l’heure de réveil', async ({ page }) => {
    await ouvrir(page, { route: '/parcours/rappels' });
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByTestId('telecharger-ics').click()]);
    expect(dl.suggestedFilename()).toBe('reset41-rappels.ics');
    const ics = readFileSync((await dl.path())!, 'utf8');
    expect(ics).toContain('BEGIN:VALARM');
    expect(ics).toContain('DTSTART:20261126T073000Z');
    expect(ics.toLowerCase()).not.toMatch(/conso|joint|cannabis|drogue/);
    await naviguer(page, '/parcours/reglages');
    await page.getByLabel('Réveil').fill('06:45');
    await page.getByLabel('Réveil').blur();
    await naviguer(page, '/parcours/rappels');
    const [dl2] = await Promise.all([page.waitForEvent('download'), page.getByTestId('telecharger-ics').click()]);
    const ics2 = readFileSync((await dl2.path())!, 'utf8');
    expect(ics2).toContain('DTSTART:20261126T064500Z');
  });
  test('changer le réveil change la carte Maintenant', async ({ page }) => {
    await ouvrir(page, { date: '2026-11-27T07:00' });
    await expect(page.getByTestId('maintenant')).toHaveCount(0);
    await expect(page.getByText('Repos. Réveil à 07 h 30.')).toBeVisible();
    await naviguer(page, '/parcours/reglages');
    await page.getByLabel('Réveil').fill('06:30');
    await page.getByLabel('Réveil').blur();
    await naviguer(page, '/aujourdhui');
    await expect(page.getByTestId('maintenant')).toContainText('Lancement');
  });
});

test.describe('Coffre', () => {
  test('vente de 9 000 F → 1 800 F en attente, visible sur Coffre et Aujourd’hui', async ({ page }) => {
    await ouvrir(page, { date: '2026-12-01T10:00', route: '/coffre/vente' });
    await page.getByTestId('vente-montant').fill('9000');
    await expect(page.getByText('20 % : 1 800 F')).toBeVisible();
    await page.getByTestId('vente-enregistrer').click();
    await expect(page.getByText('Verse 1 800 F au coffre maintenant.')).toBeVisible();
    await naviguer(page, '/coffre');
    await expect(page.getByTestId('versement-attente')).toContainText('1 800 F');
    await naviguer(page, '/aujourdhui');
    await expect(page.getByTestId('maintenant')).toContainText('Verse 1 800 F au coffre maintenant.');
  });
  test('soir clean → bonus proposé ; soir d’écart → aucun bonus, aucun reproche', async ({ page }) => {
    await ouvrir(page, { date: '2026-12-01T21:00', route: '/bilan-soir' });
    await page.getByTestId('bilan-clean-oui').click();
    await expect(page.getByTestId('bilan-bonus')).toContainText('1 000 F');
    await page.evaluate(() => sessionStorage.clear());
    await ouvrir(page, { date: '2026-12-02T21:00', route: '/bilan-soir' });
    await page.getByTestId('bilan-ecart').click();
    await expect(page.locator('h1')).toHaveText('Écart');
    const texte = await page.locator('#contenu').innerText();
    expect(texte).not.toMatch(/bonus/i);
    expect(texte).toContain('C’est une information.');
    const s = await etatStocke(page);
    expect(s.mouvements.filter((m) => m.date === '2026-12-02')).toHaveLength(0);
  });
  test('retrait validable seulement 24 h après la demande', async ({ page }) => {
    const e = etatPret();
    e.mouvements.push({ id: 'm1', date: '2026-12-01', montant: 5000, type: 'autre', statut: 'fait', note: '' });
    e.mouvements.push({ id: 'r1', date: '2026-12-05', montant: 2000, type: 'retrait', statut: 'retraitDemande', note: 'santé', demandeLe: '2026-12-05T10:00:00.000Z' });
    await ouvrir(page, { etat: e, date: '2026-12-06T09:00', route: '/coffre' });
    await expect(page.getByRole('button', { name: 'Valider' })).toBeDisabled();
    await page.evaluate(() => sessionStorage.clear());
    await ouvrir(page, { etat: e, date: '2026-12-06T10:01', route: '/coffre' });
    await expect(page.getByRole('button', { name: 'Valider' })).toBeEnabled();
  });
});

test.describe('Données', () => {
  test('export → réinitialisation → import restaure exactement l’état', async ({ page }) => {
    const e = etatPret();
    e.journees['2026-11-26'] = jourTenu('2026-11-26');
    e.lettre2027 = 'Bonjour 2027';
    await ouvrir(page, { etat: e, date: '2026-11-27T10:00', route: '/parcours/donnees' });
    await page.evaluate(() => localStorage.setItem('autre.site', 'garder'));
    const avant = await etatStocke(page);
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByTestId('telecharger-sauvegarde').click()]);
    expect(dl.suggestedFilename()).toBe('reset41-sauvegarde-2026-11-27.json');
    const chemin = (await dl.path())!;
    await page.getByTestId('reinitialiser').click();
    await page.getByTestId('reinitialiser').click();
    await expect(page).toHaveURL(/#\/bienvenue\/0$/);
    const cles = await page.evaluate(() => Object.keys(localStorage));
    expect(cles).toContain('autre.site');
    expect(cles.filter((k) => k.startsWith('reset41.') && k !== 'reset41.etat' && !k.startsWith('reset41.snap.'))).toEqual([]);
    await naviguer(page, '/parcours/donnees');
    await page.getByTestId('import-fichier').setInputFiles(chemin);
    await expect(page.getByTestId('apercu-import')).toContainText('jours enregistrés');
    await page.getByTestId('confirmer-import').click();
    const apres = await etatStocke(page);
    expect(apres).toEqual(avant);
  });

  test('aucune requête réseau hors de l’origine', async ({ page }) => {
    const externes: string[] = [];
    page.on('request', (r) => {
      const u = r.url();
      if (!u.startsWith(ORIGINE) && !u.startsWith('data:') && !u.startsWith('blob:')) externes.push(u);
    });
    await ouvrir(page, { date: '2026-11-27T20:30' });
    for (const r of ['/aujourdhui', '/outils', '/outils/minuteur', '/envie', '/coffre', '/parcours', '/parcours/reglages', '/parcours/sources', '/bilan-soir', '/bienvenue/0']) {
      await naviguer(page, r);
      await page.waitForTimeout(100);
    }
    expect(externes).toEqual([]);
  });

  test('fonctionne hors ligne après le premier chargement', async ({ page, context }) => {
    await ouvrir(page);
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    await page.reload();
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    await context.setOffline(true);
    await page.reload();
    await expect(page.locator('h1.j')).toBeVisible();
    await naviguer(page, '/coffre');
    await expect(page.locator('h1')).toHaveText('Coffre');
    await context.setOffline(false);
  });
});

test.describe('Confidentialité', () => {
  test('noindex et robots.txt bloquant', async ({ page, request }) => {
    await ouvrir(page);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
    const r = await request.get(`${BASE}robots.txt`);
    expect(await r.text()).toContain('Disallow: /');
  });
});

test.describe('PWA', () => {
  test('installable : manifeste, service worker, icônes', async ({ page, request }) => {
    await ouvrir(page);
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    const cdp = await page.context().newCDPSession(page);
    const r = (await cdp.send('Page.getInstallabilityErrors')) as { installabilityErrors: unknown[] };
    expect(r.installabilityErrors).toEqual([]);
    const m = await (await request.get(`${BASE}manifest.webmanifest`)).json();
    expect(m.scope).toBe('/carnet-41/');
    expect(m.start_url).toBe('/carnet-41/');
    expect(m.name).toBe('RESET 41');
    expect(JSON.stringify(m).toLowerCase()).not.toMatch(/conso|joint|cannabis|drogue/);
  });
});
