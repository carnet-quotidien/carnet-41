import { describe, expect, it } from 'vitest';
import { etatParDefaut } from '../src/config/defaults';
import { PROGRAMME_CYCLE_1 } from '../src/config/programme';
import { migrer, validerEtat } from '../src/store/storage';
import { lireSauvegarde, nomFichierSauvegarde, serialiser } from '../src/store/backup';
import { evenementsRappels, genererIcs, NOM_FICHIER_ICS, plier, rappelsQuotidiens } from '../src/ics/ics';
import { ajouterVente, declarerClean } from '../src/store/actions';
import { avec, etatTest, jour } from './aides';

describe('stockage et migrations', () => {
  it('l’état par défaut est valide', () => {
    expect(validerEtat(etatParDefaut())).not.toBeNull();
  });
  it('un état ancien (sans schemaVersion, champs manquants) est complété', () => {
    const vieux = { reglages: { reveil: '06:45' }, journees: { '2026-11-26': { date: '2026-11-26', piliers: { clean: 'plancher' } } } };
    const e = validerEtat(vieux);
    expect(e).not.toBeNull();
    expect(e!.reglages.schemaVersion).toBe(1);
    expect(e!.reglages.reveil).toBe('06:45');
    expect(e!.reglages.coffre.bonusClean).toBe(1000);
    expect(e!.journees['2026-11-26'].piliers.lancement).toBe('rien');
    expect(e!.journees['2026-11-26'].piliers.clean).toBe('plancher');
  });
  it('un état invalide est refusé', () => {
    expect(validerEtat({ reglages: { reveil: 'pas une heure' } })).toBeNull();
    expect(validerEtat('n’importe quoi')).toBeNull();
  });
  it('migrer garde les dictionnaires tels quels', () => {
    const e = etatParDefaut();
    e.reglages.rotation = { 1: 'son' };
    const m = migrer(JSON.parse(JSON.stringify(e))) as typeof e;
    expect(m.reglages.rotation).toEqual({ 1: 'son' });
  });
});

describe('sauvegarde', () => {
  it('export → import restaure exactement l’état', () => {
    const e = avec(etatTest(), jour('2026-11-26', 'plein'), jour('2026-11-27', 'ecart'));
    ajouterVente(e, '2026-11-27', { montant: 9000, livres: 1, canal: 'Wave' });
    declarerClean(e, '2026-11-26');
    e.lettre2027 = 'Salut, toi de 2027.';
    const texte = serialiser(e, new Date('2026-11-29T18:00:00Z'));
    const r = lireSauvegarde(texte);
    expect('erreur' in r).toBe(false);
    if ('erreur' in r) return;
    expect(r.etat).toEqual(e);
    expect(r.jours).toBe(2);
  });
  it('fichier abîmé → message clair', () => {
    expect(lireSauvegarde('{oups')).toHaveProperty('erreur');
    expect(lireSauvegarde('{"a":1}')).not.toHaveProperty('etat');
  });
  it('nom de fichier', () => {
    expect(nomFichierSauvegarde('2026-11-29')).toBe('reset41-sauvegarde-2026-11-29.json');
  });
});

describe('calendrier .ics', () => {
  const e = etatTest();
  e.reglages.jeune.jourSemaine = 4;
  const ics = genererIcs(evenementsRappels(e, PROGRAMME_CYCLE_1), new Date('2026-11-26T10:00:00Z'));
  const lignes = ics.split('\r\n');

  it('CRLF partout, lignes ≤ 75 octets', () => {
    expect(ics.endsWith('\r\n')).toBe(true);
    expect(ics.replace(/\r\n/g, '')).not.toMatch(/[\r\n]/);
    for (const l of lignes) expect(new TextEncoder().encode(l).length).toBeLessThanOrEqual(75);
  });
  it('structure valide, UID uniques, VALARM présents', () => {
    expect(lignes[0]).toBe('BEGIN:VCALENDAR');
    expect(ics).toContain('VERSION:2.0');
    expect(ics).toContain('PRODID:');
    const nbEvt = lignes.filter((l) => l === 'BEGIN:VEVENT').length;
    expect(lignes.filter((l) => l === 'END:VEVENT').length).toBe(nbEvt);
    expect(lignes.filter((l) => l === 'BEGIN:VALARM').length).toBe(nbEvt);
    expect(lignes.filter((l) => l === 'TRIGGER:PT0M').length).toBe(nbEvt);
    const uids = lignes.filter((l) => l.startsWith('UID:'));
    expect(new Set(uids).size).toBe(uids.length);
    expect(nbEvt).toBeGreaterThan(10);
  });
  it('heures en UTC et récurrence jusqu’au 05/01/2027', () => {
    expect(ics).toContain('DTSTART:20261126T073000Z');
    expect(ics).toContain('DTSTART:20261126T080000Z');
    expect(ics).toContain('DTSTART:20261126T093000Z');
    expect(ics).toContain('DTSTART:20261126T213000Z');
    expect(ics).toContain('RRULE:FREQ=DAILY;UNTIL=20270105T235959Z');
    expect(ics).toContain('RRULE:FREQ=WEEKLY;BYDAY=SU;UNTIL=20270105T235959Z');
    expect(ics).toContain('DTSTART:20261129T180000Z');
  });
  it('ponctuels et jeûne', () => {
    expect(ics).toContain('DTSTART:20261220T180000Z');
    expect(ics).toContain('DTSTART:20261224T160000Z');
    expect(ics).toContain('DTSTART:20261231T160000Z');
    expect(ics).not.toContain('DTSTART:20261225T160000Z');
    expect(ics).toContain('DTSTART:20270101T100000Z');
    expect(ics).toContain('DTSTART:20270104T180000Z');
    expect(ics).toContain('DTSTART:20270105T100000Z');
    expect(ics).toContain('SUMMARY:Jour de jeûne');
    expect(ics).toContain('DTSTART:20261203T073000Z');
    expect(ics).not.toContain('DTSTART:20261126T180000Z');
  });
  it('changer le réveil met à jour le fichier', () => {
    const e2 = etatTest();
    e2.reglages.reveil = '06:15';
    const ics2 = genererIcs(evenementsRappels(e2, PROGRAMME_CYCLE_1), new Date());
    expect(ics2).toContain('DTSTART:20261126T061500Z');
    expect(ics2).toContain('DTSTART:20261126T064500Z');
    expect(ics2).toContain('DTSTART:20261126T081500Z');
    expect(rappelsQuotidiens(e2).map((r) => r.heure)).toEqual(['06:15', '06:45', '08:15', '21:30']);
  });
  it('pliage sans couper un caractère accentué', () => {
    const long = 'SUMMARY:' + 'é'.repeat(80);
    const plie = plier(long);
    for (const l of plie.split('\r\n')) expect(new TextEncoder().encode(l).length).toBeLessThanOrEqual(75);
    expect(plie.split('\r\n').map((l, i) => (i ? l.slice(1) : l)).join('')).toBe(long);
  });
  it('titres discrets', () => {
    expect(ics.toLowerCase()).not.toMatch(/conso|joint|cannabis|drogue/);
    expect(NOM_FICHIER_ICS).not.toMatch(/conso|joint|cannabis|drogue/);
  });
});
