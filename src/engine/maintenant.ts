// Carte « Maintenant » : la seule chose à faire tout de suite.
import type { AutrePilier, Etat, ISODate, Mouvement } from '../store/schema';
import { apresHeureLogique, dansCycle, dateLogique, jourDuCycle, momentDe } from './dates';
import { programmeActif } from './cycles';
import { enAttenteVisibles } from './coffre';
import { aUneAction, journeeVide, joursAbsence } from './scoring';

export type Maintenant =
  | { type: 'horsCycle'; avant: boolean }
  | { type: 'versement'; mouvement: Mouvement }
  | { type: 'repos'; reveil: string }
  | { type: 'pilier'; pilier: AutrePilier }
  | { type: 'clean' }
  | { type: 'prochain'; pilier: AutrePilier | 'clean'; heure: string }
  | { type: 'fini' };

const ORDRE: Record<'matin' | 'journee' | 'soir', AutrePilier[]> = {
  matin: ['lancement', 'bouger', 'creer'],
  journee: ['bouger', 'creer'],
  soir: ['propre'],
};

export function calculerMaintenant(e: Etat, maintenant: Date): Maintenant {
  const r = e.reglages;
  const jour = dateLogique(maintenant, r.basculeJour);
  const prog = programmeActif(e, jour);
  if (!dansCycle(prog, jour)) return { type: 'horsCycle', avant: jour < prog.debut };
  const v = enAttenteVisibles(e.mouvements, maintenant)[0];
  if (v) return { type: 'versement', mouvement: v };
  const j = e.journees[jour] ?? journeeVide(jour);
  const moment = momentDe(maintenant, r);
  if (moment === 'repos') return { type: 'repos', reveil: r.reveil };
  for (const p of ORDRE[moment]) if (j.piliers[p] === 'rien') return { type: 'pilier', pilier: p };
  const cleanDit = j.piliers.clean !== 'rien' || j.ecart;
  if (moment === 'soir') {
    if (cleanDit) return { type: 'fini' };
    if (apresHeureLogique(maintenant, r.moments.bilanSoir, r.basculeJour)) return { type: 'clean' };
    return { type: 'prochain', pilier: 'clean', heure: r.moments.bilanSoir };
  }
  if (j.piliers.propre === 'rien') return { type: 'prochain', pilier: 'propre', heure: r.moments.soir };
  if (!cleanDit) return { type: 'prochain', pilier: 'clean', heure: r.moments.bilanSoir };
  return { type: 'fini' };
}

/** Écran « Retour sans honte » : à partir de J2, si aucune action la veille logique (ou plus). */
export function retourNecessaire(e: Etat, jour: ISODate): boolean {
  const prog = programmeActif(e, jour);
  if (!dansCycle(prog, jour) || jourDuCycle(prog, jour) < 2) return false;
  if (e.meta.retourTraite === jour) return false;
  if (aUneAction(e.journees[jour])) return false;
  return joursAbsence(e, jour) >= 1;
}
