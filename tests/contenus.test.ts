import { describe, expect, it } from 'vitest';
import { execSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { CARTES } from '../src/content/cartes';
import { BIBLIOTHEQUE_SI_ALORS } from '../src/content/siAlors';
import { CONTRAT } from '../src/content/textes';
import { NOM_FICHIER_ICS } from '../src/ics/ics';
import { nomFichierSauvegarde } from '../src/store/backup';

const RACINE = join(__dirname, '..');

function fichiers(dossier: string, ext: RegExp): string[] {
  const out: string[] = [];
  for (const n of readdirSync(dossier)) {
    const p = join(dossier, n);
    if (statSync(p).isDirectory()) out.push(...fichiers(p, ext));
    else if (ext.test(n)) out.push(p);
  }
  return out;
}

/** Chaînes visibles : littéraux entre quotes/backticks et texte JSX entre balises. */
function chainesVisibles(code: string): string[] {
  const sansCommentaires = code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
  const lits = [...sansCommentaires.matchAll(/'([^'\\\n]|\\.)*'|"([^"\\\n]|\\.)*"|`([^`\\]|\\.)*`/g)].map((m) => m[0]);
  const jsx = [...sansCommentaires.matchAll(/>([^<>{}]+)</g)].map((m) => m[1]);
  return [...lits, ...jsx];
}

// mots de honte (et pluriels) : ne jamais les afficher
const HONTE = /(?<![\p{L}])(échecs?|ratée?s?|rechutes?)(?![\p{L}])/iu;

describe('vocabulaire sans honte', () => {
  const sources = [...fichiers(join(RACINE, 'src/content'), /\.ts$/), ...fichiers(join(RACINE, 'src'), /\.tsx$/)];
  it('aucun mot de honte dans content/ ni dans les chaînes des composants', () => {
    const trouves: string[] = [];
    for (const f of sources) {
      for (const s of chainesVisibles(readFileSync(f, 'utf8'))) if (HONTE.test(s)) trouves.push(`${f}: ${s}`);
    }
    expect(trouves).toEqual([]);
  });
  it('le test détecte bien les mots visés', () => {
    expect(HONTE.test('un raté')).toBe(true);
    expect(HONTE.test('Échecs')).toBe(true);
    expect(HONTE.test('une rechute')).toBe(true);
    expect(HONTE.test('ratatouille')).toBe(false);
  });
});

const INDISCRET = /conso|joint|cannabis|drogue/i;

describe('discrétion hors de l’appli', () => {
  it('nom, titre, manifeste, fichiers exportés, texte au témoin', () => {
    const html = readFileSync(join(RACINE, 'index.html'), 'utf8');
    const vite = readFileSync(join(RACINE, 'vite.config.ts'), 'utf8');
    const manifeste = vite.slice(vite.indexOf('manifest:'), vite.indexOf('workbox:'));
    for (const t of [html.match(/<title>(.*)<\/title>/)?.[1] ?? '', manifeste, NOM_FICHIER_ICS, nomFichierSauvegarde('2026-11-29'), CONTRAT.temoin]) {
      expect(t).not.toMatch(INDISCRET);
    }
  });
  it('textes affichés sur Aujourd’hui sans mots sensibles', () => {
    const fichiersAujourdhui = [
      ...fichiers(join(RACINE, 'src/features/aujourdhui'), /\.tsx$/),
      join(RACINE, 'src/features/retour/Retour.tsx'),
      join(RACINE, 'src/content/sevrage.ts'),
      join(RACINE, 'src/content/jeune.ts'),
      join(RACINE, 'src/content/siAlors.ts'),
    ];
    for (const f of fichiersAujourdhui) {
      for (const s of chainesVisibles(readFileSync(f, 'utf8'))) expect(s, f).not.toMatch(/joint|cannabis|drogue/i);
    }
    const textes = readFileSync(join(RACINE, 'src/content/textes.ts'), 'utf8');
    const blocAujourdhui = textes.slice(textes.indexOf('export const AUJOURDHUI'), textes.indexOf('export const RETOUR'));
    expect(blocAujourdhui).not.toMatch(/joint|cannabis|drogue/i);
  });
});

describe('contenus des annexes', () => {
  it('41 cartes, ≤ 280 caractères, sans chiffre hors base scientifique', () => {
    expect(CARTES).toHaveLength(41);
    expect(CARTES.filter((c) => c.science)).toHaveLength(16);
    for (const c of CARTES) expect(c.texte.length, c.texte).toBeLessThanOrEqual(280);
    for (const c of CARTES.filter((x) => !x.science)) expect(c.texte, c.texte).not.toMatch(/\d/);
  });
  it('14 plans Si-alors, les 6 premiers cochés', () => {
    expect(BIBLIOTHEQUE_SI_ALORS).toHaveLength(14);
    expect(BIBLIOTHEQUE_SI_ALORS.map((p) => p.actif)).toEqual([true, true, true, true, true, true, false, false, false, false, false, false, false, false]);
  });
});

// Noms à ne jamais publier (encodés pour que ce fichier ne les contienne pas lui-même).
const d = (b: string) => Buffer.from(b, 'base64').toString('utf8');
const SENSIBLE_EXACT = [d('SnVzdGU=')]; // prénom, sensible à la casse (« juste » est un mot courant)
const SENSIBLE = [d('a291YXNzaQ=='), d('c2hpem5pdA=='), d('Y29jb2R5'), d('bGVnYWM='), d('YWJpZGphbg=='), d('b21icmUgZGUgbA==')];

describe('confidentialité du dépôt public', () => {
  let suivis: string[] = [];
  try {
    suivis = execSync('git ls-files', { cwd: RACINE, encoding: 'utf8' }).split('\n').filter(Boolean);
  } catch {
    suivis = [];
  }
  it('les fichiers de travail ne sont pas suivis par git', () => {
    for (const f of ['PROMPT.md', 'PLAN.md', 'DECISIONS.md', 'BACKLOG.md', 'GUIDE.md']) expect(suivis).not.toContain(f);
  });
  it('aucun fichier suivi ne contient de nom ou de lieu personnel', () => {
    const trouves: string[] = [];
    for (const f of suivis) {
      if (/\.(png|woff2?|ico)$/.test(f)) continue;
      let t = '';
      try {
        t = readFileSync(join(RACINE, f), 'utf8');
      } catch {
        continue;
      }
      for (const m of SENSIBLE_EXACT) if (new RegExp(`(?<![\\p{L}])${m}(?![\\p{L}])`, 'u').test(t)) trouves.push(`${f}: ${m.length}`);
      for (const m of SENSIBLE) if (t.toLowerCase().includes(m)) trouves.push(`${f}: ${m.length}`);
    }
    expect(trouves).toEqual([]);
  });
  it('les messages de commit sont neutres', () => {
    let log = '';
    try {
      log = execSync('git log --format=%an%n%ae%n%B', { cwd: RACINE, encoding: 'utf8' });
    } catch {
      return;
    }
    for (const m of [...SENSIBLE_EXACT]) expect(log.includes(m)).toBe(false);
    for (const m of SENSIBLE) expect(log.toLowerCase().includes(m)).toBe(false);
  });
});
