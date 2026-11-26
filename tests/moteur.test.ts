import { describe, expect, it } from 'vitest';
import { PROGRAMME_CYCLE_1, type Programme } from '../src/config/programme';
import {
  ajouterJours,
  apresHeureLogique,
  dateLogique,
  dureeCycle,
  jourDuCycle,
  lundiDe,
  momentDe,
  phaseDe,
  plageDates,
} from '../src/engine/dates';
import {
  bonusVisibles,
  calculerReparations,
  chaine,
  estFete,
  estJourDeJeune,
  estPlein,
  estTenu,
  jokersAutorises,
  jokersRestants,
  joursAbsence,
  joursDeJeune,
  jourSevrage,
  peutUtiliserJoker,
  plusLongueChaine,
  serieClean,
  statutJour,
  totalClean,
  totalTenus,
} from '../src/engine/scoring';
import { programmeActif } from '../src/engine/cycles';
import { estVerrouille, projection, retraitValidable, solde, totalEnAttente, DELAI_RETRAIT_MS, formatF } from '../src/engine/coffre';
import { coherence, paroleTenue } from '../src/engine/stats';
import { propositionAdaptation } from '../src/engine/adapt';
import { ajouterVente, declarerClean, declarerEcart, demanderRetrait, monterPilier, descendrePilier, utiliserJoker, validerRetrait, verser } from '../src/store/actions';
import { reglagesParDefaut } from '../src/config/defaults';
import { avec, etatTest, jour } from './aides';

const P = PROGRAMME_CYCLE_1;
const utc = (s: string) => new Date(s + 'Z');

describe('journée logique', () => {
  it('bascule à 4 h', () => {
    expect(dateLogique(utc('2026-11-27T03:59:00'))).toBe('2026-11-26');
    expect(dateLogique(utc('2026-11-27T04:00:00'))).toBe('2026-11-27');
  });
  it('01 h 30 le 01/01/2027 = 31/12/2026', () => {
    expect(dateLogique(utc('2027-01-01T01:30:00'))).toBe('2026-12-31');
  });
  it('ne dépend pas du fuseau de l’appareil (calcul UTC)', () => {
    expect(dateLogique(new Date(Date.UTC(2027, 0, 1, 1, 30)))).toBe('2026-12-31');
  });
  it('après-minuit compte encore pour le soir', () => {
    expect(apresHeureLogique(utc('2026-11-27T01:00:00'), '20:00')).toBe(true);
    expect(apresHeureLogique(utc('2026-11-26T19:59:00'), '20:00')).toBe(false);
  });
});

describe('J et phases', () => {
  it('J1 = jeu 26/11/2026, J41 = mar 05/01/2027', () => {
    expect(jourDuCycle(P, '2026-11-26')).toBe(1);
    expect(jourDuCycle(P, '2027-01-05')).toBe(41);
    expect(dureeCycle(P)).toBe(41);
  });
  it('bornes exactes des phases', () => {
    const attendu: [string, number][] = [
      ['2026-11-26', 0], ['2026-11-29', 0], ['2026-11-30', 1], ['2026-12-13', 1],
      ['2026-12-14', 2], ['2026-12-27', 2], ['2026-12-28', 3], ['2027-01-05', 3],
    ];
    for (const [d, n] of attendu) expect(phaseDe(P, d)?.n, d).toBe(n);
    expect(phaseDe(P, '2026-11-25')).toBeNull();
    expect(phaseDe(P, '2027-01-06')).toBeNull();
  });
  it('les phases 1, 2 et 3 commencent un lundi', () => {
    for (const ph of P.phases.slice(1)) expect(lundiDe(ph.debut)).toBe(ph.debut);
  });
  it('les 41 jours ont tous une phase', () => {
    const jours = plageDates(P.debut, P.fin);
    expect(jours).toHaveLength(41);
    for (const d of jours) expect(phaseDe(P, d)).not.toBeNull();
  });
  it('24/12, 25/12, 31/12 en mode fête', () => {
    const e = etatTest();
    for (const d of ['2026-12-24', '2026-12-25', '2026-12-31']) expect(estFete(e, d)).toBe(true);
    expect(estFete(e, '2026-12-26')).toBe(false);
  });
  it('phase 0 : planchers seulement', () => {
    const e = etatTest();
    expect(bonusVisibles(e, '2026-11-27')).toBe(false);
    expect(bonusVisibles(e, '2026-11-30')).toBe(true);
  });
});

describe('moments de la journée', () => {
  const r = reglagesParDefaut();
  it('repos, matin, journée, soir', () => {
    expect(momentDe(utc('2026-11-26T07:29:00'), r)).toBe('repos');
    expect(momentDe(utc('2026-11-26T07:30:00'), r)).toBe('matin');
    expect(momentDe(utc('2026-11-26T12:00:00'), r)).toBe('journee');
    expect(momentDe(utc('2026-11-26T18:00:00'), r)).toBe('soir');
    expect(momentDe(utc('2026-11-27T02:00:00'), r)).toBe('soir');
    expect(momentDe(utc('2026-11-27T04:00:00'), r)).toBe('repos');
  });
  it('changer le réveil déplace le matin', () => {
    const r2 = { ...r, reveil: '06:00' };
    expect(momentDe(utc('2026-11-26T06:10:00'), r2)).toBe('matin');
  });
});

describe('tenu, plein, mode fête', () => {
  it('tenu = clean + 3 planchers', () => {
    expect(estTenu(jour('2026-11-26', 'tenu'), false)).toBe(true);
    expect(estTenu(jour('2026-11-26', 'tenuFete'), false)).toBe(false);
    expect(estTenu(jour('2026-11-26', 'tenuFete'), true)).toBe(true);
  });
  it('un écart n’est jamais tenu', () => {
    expect(estTenu(jour('2026-11-26', 'ecart'), false)).toBe(false);
  });
  it('plein = 5 planchers + Ma 1 chose tenue', () => {
    expect(estPlein(jour('2026-11-26', 'plein'))).toBe(true);
    const j = jour('2026-11-26', 'plein');
    j.uneChose.tenue = false;
    expect(estPlein(j)).toBe(false);
  });
  it('tenu avec mode fête le 24/12', () => {
    const e = avec(etatTest(), jour('2026-12-24', 'tenuFete'));
    expect(totalTenus(e)).toBe(1);
  });
});

describe('jokers', () => {
  it('semaine 0 = 1 joker, ensuite 2', () => {
    const e = etatTest();
    expect(jokersAutorises(e, lundiDe('2026-11-26'))).toBe(1);
    expect(jokersAutorises(e, '2026-11-30')).toBe(2);
    expect(jokersRestants(e, '2026-11-27')).toBe(1);
  });
  it('joker : jour même ou veille, non tenu, sans écart, raison de 3 mots', () => {
    const e = etatTest();
    expect(peutUtiliserJoker(e, '2026-11-27', '2026-11-28')).toBe(true);
    expect(peutUtiliserJoker(e, '2026-11-26', '2026-11-28')).toBe(false);
    expect(utiliserJoker(e, '2026-11-27', 'fatigue', '2026-11-28')).toBe(false);
    expect(utiliserJoker(e, '2026-11-27', 'trop de fatigue hier', '2026-11-28')).toBe(true);
    expect(jokersRestants(e, '2026-11-28')).toBe(0);
    expect(peutUtiliserJoker(e, '2026-11-28', '2026-11-28')).toBe(false);
    avec(e, jour('2026-12-01', 'ecart'), jour('2026-12-02', 'tenu'));
    expect(peutUtiliserJoker(e, '2026-12-01', '2026-12-02')).toBe(false);
    expect(peutUtiliserJoker(e, '2026-12-02', '2026-12-02')).toBe(false);
  });
  it('un joker compte pour la chaîne, pas pour les jours tenus', () => {
    const e = avec(etatTest(), jour('2026-11-26', 'tenu'), jour('2026-11-28', 'tenu'));
    utiliserJoker(e, '2026-11-27', 'journée trop chargée hier', '2026-11-28');
    expect(totalTenus(e)).toBe(2);
    expect(chaine(e, '2026-11-28')).toBe(3);
  });
});

describe('chaîne et réparation', () => {
  it('chaîne jusqu’à hier + aujourd’hui s’il est tenu', () => {
    const e = avec(etatTest(), jour('2026-11-30', 'tenu'), jour('2026-12-01', 'tenu'));
    expect(chaine(e, '2026-12-02')).toBe(2);
    avec(e, jour('2026-12-02', 'tenu'));
    expect(chaine(e, '2026-12-02')).toBe(3);
  });
  it('jour cassé suivi d’un jour plein = réparé, la chaîne continue', () => {
    const e = avec(etatTest(), jour('2026-11-30', 'tenu'), jour('2026-12-02', 'plein'));
    const r = calculerReparations(e, '2026-12-03');
    expect(r.has('2026-12-01')).toBe(true);
    expect(statutJour(e, '2026-12-01', '2026-12-03', r)).toBe('repare');
    expect(chaine(e, '2026-12-03')).toBe(3);
  });
  it('1 réparation par semaine maximum', () => {
    const e = avec(etatTest(), jour('2026-11-30', 'tenu'), jour('2026-12-02', 'plein'), jour('2026-12-04', 'plein'));
    const r = calculerReparations(e, '2026-12-05');
    expect(r.has('2026-12-01')).toBe(true);
    expect(r.has('2026-12-03')).toBe(false);
    expect(chaine(e, '2026-12-05')).toBe(1);
    expect(plusLongueChaine(e, '2026-12-05')).toBe(3);
  });
  it('réparer un écart exige le Protocole Écart', () => {
    const e = avec(etatTest(), jour('2026-12-01', 'ecart'), jour('2026-12-02', 'plein'));
    expect(calculerReparations(e, '2026-12-03').has('2026-12-01')).toBe(false);
    e.journees['2026-12-01'].protocoleEcart = { avant: ['stress'], aide: ['manger'], action: 'douche', planId: null, fait: true };
    expect(calculerReparations(e, '2026-12-03').has('2026-12-01')).toBe(true);
  });
});

describe('clean et sevrage', () => {
  it('le total clean ne baisse jamais après un écart', () => {
    const e = avec(etatTest(), jour('2026-11-26', 'clean'), jour('2026-11-27', 'clean'), jour('2026-11-28', 'clean'));
    expect(totalClean(e)).toBe(3);
    avec(e, jour('2026-11-29', 'ecart'));
    expect(totalClean(e)).toBe(3);
    expect(serieClean(e, '2026-11-30')).toBe(0);
    avec(e, jour('2026-11-30', 'clean'));
    expect(totalClean(e)).toBe(4);
    expect(serieClean(e, '2026-11-30')).toBe(1);
  });
  it('le total des jours tenus ne baisse jamais', () => {
    const e = avec(etatTest(), jour('2026-11-26', 'tenu'), jour('2026-11-27', 'tenu'));
    const avant = totalTenus(e);
    avec(e, jour('2026-11-28', 'ecart'), jour('2026-11-29', 'vide'));
    expect(totalTenus(e)).toBe(avant);
  });
  it('jour de sevrage : J1 = premier jour clean, repart après un écart', () => {
    const e = etatTest();
    expect(jourSevrage(e, '2026-11-26')).toBe(1);
    expect(jourSevrage(e, '2026-12-09')).toBe(14);
    avec(e, jour('2026-12-01', 'ecart'));
    expect(jourSevrage(e, '2026-12-02')).toBe(1);
  });
});

describe('jeûne', () => {
  const FETES = ['2026-12-24', '2026-12-25', '2026-12-31'];
  it('jamais avant le 8e jour clean ni un jour de fête, quel que soit le jour choisi', () => {
    for (let js = 0; js < 7; js++) {
      const e = etatTest();
      e.reglages.jeune.jourSemaine = js;
      const jours = joursDeJeune(e, P.debut, P.fin);
      expect(jours.length).toBeGreaterThan(0);
      for (const d of jours) {
        expect(d >= '2026-12-03', `${js} ${d}`).toBe(true);
        expect(FETES.includes(d)).toBe(false);
      }
    }
  });
  it('jeudi : 24/12 et 31/12 décalés au premier jour sans fête', () => {
    const e = etatTest();
    e.reglages.jeune.jourSemaine = 4;
    expect(estJourDeJeune(e, '2026-12-24')).toBe(false);
    expect(estJourDeJeune(e, '2026-12-26')).toBe(true);
    expect(estJourDeJeune(e, '2027-01-01')).toBe(true);
    expect(estJourDeJeune(e, '2026-12-03')).toBe(true);
    expect(estJourDeJeune(e, '2026-11-26')).toBe(false);
  });
  it('après un écart, pas de jeûne avant le 8e jour clean', () => {
    const e = avec(etatTest(), jour('2026-12-05', 'ecart'));
    e.reglages.jeune.jourSemaine = 4;
    expect(estJourDeJeune(e, '2026-12-10')).toBe(false);
    expect(estJourDeJeune(e, '2026-12-17')).toBe(true);
  });
});

describe('coffre', () => {
  it('vente de 9 000 F à 20 % → 1 800 F en attente', () => {
    const e = etatTest();
    const m = ajouterVente(e, '2026-11-26', { montant: 9000, livres: 1, canal: 'direct' });
    expect(m.montant).toBe(1800);
    expect(m.statut).toBe('enAttente');
    expect(totalEnAttente(e.mouvements)).toBe(1800);
    expect(solde(e.mouvements)).toBe(0);
    verser(e, m.id);
    expect(solde(e.mouvements)).toBe(1800);
  });
  it('soir clean → bonus proposé ; écart → pas de bonus', () => {
    const e = etatTest();
    const m = declarerClean(e, '2026-11-26');
    expect(m?.montant).toBe(1000);
    expect(totalEnAttente(e.mouvements)).toBe(1000);
    declarerEcart(e, '2026-11-26');
    expect(totalEnAttente(e.mouvements)).toBe(0);
  });
  it('bonus minimum respecté', () => {
    const e = etatTest();
    e.reglages.coffre.bonusClean = 50;
    expect(declarerClean(e, '2026-11-26')?.montant).toBe(200);
  });
  it('retrait validable seulement 24 h après la demande', () => {
    const e = etatTest();
    const t0 = utc('2026-12-10T10:00:00');
    const m = demanderRetrait(e, '2026-12-10', 5000, 'santé', t0);
    expect(retraitValidable(m, new Date(t0.getTime() + DELAI_RETRAIT_MS - 60_000))).toBe(false);
    expect(validerRetrait(e, m.id, new Date(t0.getTime() + DELAI_RETRAIT_MS - 60_000), DELAI_RETRAIT_MS)).toBe(false);
    expect(validerRetrait(e, m.id, new Date(t0.getTime() + DELAI_RETRAIT_MS), DELAI_RETRAIT_MS)).toBe(true);
  });
  it('solde, retraits en négatif, projection', () => {
    const e = etatTest();
    for (const d of ['2026-11-26', '2026-11-27']) {
      const m = declarerClean(e, d)!;
      verser(e, m.id);
    }
    expect(solde(e.mouvements)).toBe(2000);
    // 2 jours écoulés au 27/11, 39 restants → 2000 + 1000 × 39
    expect(projection(e.mouvements, P, '2026-11-27')).toBe(41000);
    demanderRetrait(e, '2026-11-27', 500, 'essentiel', utc('2026-11-27T10:00:00'), true);
    expect(solde(e.mouvements)).toBe(1500);
  });
  it('verrou jusqu’à la remise des clés', () => {
    const e = etatTest();
    expect(estVerrouille(e, P, '2026-12-20')).toBe(true);
    expect(estVerrouille(e, P, '2027-01-05')).toBe(true);
    e.meta.remisesFaites.push(P.id);
    expect(estVerrouille(e, P, '2027-01-05')).toBe(false);
  });
  it('format monétaire', () => {
    expect(formatF(1800)).toBe('1 800 F');
    expect(formatF(50000)).toBe('50 000 F');
  });
});

describe('piliers (taps)', () => {
  it('tap → plancher, 2e tap → bonus, appui long → annule', () => {
    const e = etatTest();
    const d = '2026-12-01';
    expect(monterPilier(e, d, 'creer', true)).toBe('plancher');
    expect(e.journees[d].creer).toHaveLength(1);
    expect(monterPilier(e, d, 'creer', true)).toBe('bonus');
    expect(monterPilier(e, d, 'creer', true)).toBe('bonus');
    expect(monterPilier(e, d, 'creer', true)).toBe('aucun');
    descendrePilier(e, d, 'creer');
    expect(e.journees[d].piliers.creer).toBe('bonus');
    descendrePilier(e, d, 'creer');
    expect(e.journees[d].piliers.creer).toBe('plancher');
    descendrePilier(e, d, 'creer');
    expect(e.journees[d].piliers.creer).toBe('rien');
  });
  it('bonus refusé quand il est masqué', () => {
    const e = etatTest();
    monterPilier(e, '2026-11-27', 'bouger', false);
    expect(monterPilier(e, '2026-11-27', 'bouger', false)).toBe('aucun');
  });
});

describe('cohérence, parole, absence', () => {
  it('cohérence = tenues / renseignées', () => {
    const e = etatTest();
    avec(e, jour('2026-11-26', 'plein'), jour('2026-11-27', 'tenu', { uneChose: { texte: 'x', tenue: false } }), jour('2026-11-28', 'tenu'));
    expect(coherence(e)).toBe(0.5);
  });
  it('parole tenue : renégociée compte comme tenue', () => {
    const e = etatTest();
    e.promesses = [
      { id: '1', a: 'A', quoi: 'x', echeance: '2026-11-27', statut: 'tenue' },
      { id: '2', a: 'B', quoi: 'y', echeance: '2026-11-27', statut: 'renegociee' },
      { id: '3', a: 'C', quoi: 'z', echeance: '2026-11-27', statut: 'manquee' },
      { id: '4', a: 'D', quoi: 'w', echeance: '2026-12-30', statut: 'ouverte' },
    ];
    expect(paroleTenue(e, '2026-11-28')).toBeCloseTo(2 / 3);
  });
  it('absence : 3 jours sans action', () => {
    const e = avec(etatTest(), jour('2026-11-26', 'tenu'));
    expect(joursAbsence(e, '2026-11-30')).toBe(3);
    expect(joursAbsence(e, '2026-11-27')).toBe(0);
  });
  it('pas d’absence comptée avant l’installation', () => {
    const e = etatTest();
    e.meta.installeLe = '2026-11-29';
    expect(joursAbsence(e, '2026-11-29')).toBe(0);
  });
});

describe('adaptation', () => {
  it('≤ 3 jours tenus → semaine plancher', () => {
    const e = avec(etatTest(), jour('2026-11-30', 'tenu'), jour('2026-12-01', 'tenu'));
    expect(propositionAdaptation(e, '2026-11-30', '2026-12-06')).toEqual({ type: 'semainePlancher' });
  });
  it('7 jours tenus deux semaines de suite → monter un plancher', () => {
    const e = etatTest();
    for (const d of plageDates('2026-11-30', '2026-12-13')) avec(e, jour(d, 'tenu'));
    expect(propositionAdaptation(e, '2026-12-07', '2026-12-13')).toEqual({ type: 'monterPlancher', pilier: 'bouger', de: 10, a: 15 });
    expect(propositionAdaptation(e, '2026-11-30', '2026-12-06')).toBeNull();
  });
});

describe('programme modifiable', () => {
  it('un autre programme suffit à créer un nouveau cycle', () => {
    const e = etatTest();
    e.cycles.push({ id: 'cycle-2', debut: '2027-01-06', fin: '2027-04-05', nom: 'Cycle 2' });
    const p2: Programme = programmeActif(e, '2027-02-01');
    expect(p2.id).toBe('cycle-2');
    expect(jourDuCycle(p2, '2027-01-06')).toBe(1);
    expect(dureeCycle(p2)).toBe(90);
    expect(phaseDe(p2, '2027-02-01')).not.toBeNull();
    expect(programmeActif(e, '2026-12-01').id).toBe('cycle-1');
  });
  it('les dates viennent du programme, pas du code', () => {
    const autre: Programme = { ...P, debut: '2027-03-01', fin: '2027-04-10', phases: [{ ...P.phases[0], debut: '2027-03-01', fin: '2027-04-10' }] };
    expect(jourDuCycle(autre, '2027-03-01')).toBe(1);
    expect(dureeCycle(autre)).toBe(41);
    expect(ajouterJours(autre.debut, 40)).toBe(autre.fin);
  });
});

import { calculerMaintenant, retourNecessaire } from '../src/engine/maintenant';

describe('carte Maintenant', () => {
  it('suit le moment de la journée et le réveil', () => {
    const e = etatTest();
    expect(calculerMaintenant(e, utc('2026-11-27T07:00:00'))).toEqual({ type: 'repos', reveil: '07:30' });
    expect(calculerMaintenant(e, utc('2026-11-27T08:00:00'))).toEqual({ type: 'pilier', pilier: 'lancement' });
    e.reglages.reveil = '06:30';
    expect(calculerMaintenant(e, utc('2026-11-27T07:00:00'))).toEqual({ type: 'pilier', pilier: 'lancement' });
    expect(calculerMaintenant(e, utc('2026-11-27T13:00:00'))).toEqual({ type: 'pilier', pilier: 'bouger' });
    expect(calculerMaintenant(e, utc('2026-11-27T19:00:00'))).toEqual({ type: 'pilier', pilier: 'propre' });
  });
  it('soir : propre, puis clean dès 20 h, puis fini', () => {
    const e = avec(etatTest(), jour('2026-11-27', 'vide', { piliers: { lancement: 'rien', bouger: 'rien', creer: 'rien', propre: 'plancher', clean: 'rien' } }));
    expect(calculerMaintenant(e, utc('2026-11-27T19:00:00'))).toEqual({ type: 'prochain', pilier: 'clean', heure: '20:00' });
    expect(calculerMaintenant(e, utc('2026-11-27T21:00:00'))).toEqual({ type: 'clean' });
    expect(calculerMaintenant(e, utc('2026-11-28T01:00:00'))).toEqual({ type: 'clean' });
    declarerClean(e, '2026-11-27');
    expect(calculerMaintenant(e, utc('2026-11-27T21:00:00')).type).toBe('versement');
  });
  it('un versement de vente passe en premier', () => {
    const e = etatTest();
    ajouterVente(e, '2026-11-27', { montant: 9000, livres: 1, canal: 'direct' });
    const m = calculerMaintenant(e, utc('2026-11-27T10:00:00'));
    expect(m.type === 'versement' && m.mouvement.montant).toBe(1800);
  });
  it('retour sans honte après absence, pas le premier jour', () => {
    const e = avec(etatTest(), jour('2026-11-26', 'tenu'));
    expect(retourNecessaire(e, '2026-11-26')).toBe(false);
    expect(retourNecessaire(e, '2026-11-27')).toBe(false);
    expect(retourNecessaire(e, '2026-11-30')).toBe(true);
    e.meta.retourTraite = '2026-11-30';
    expect(retourNecessaire(e, '2026-11-30')).toBe(false);
  });
});
