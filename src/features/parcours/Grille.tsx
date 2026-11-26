// Grille des jours du cycle (7 colonnes, lundi → dimanche).
import { aujourdhui, etat, repares } from '../../store/state';
import { statutJour, type StatutJour } from '../../engine/scoring';
import { jourSemaine, plageDates, versDate } from '../../engine/dates';
import type { Programme } from '../../config/programme';

export const LIBELLES_STATUT: Record<StatutJour, string> = {
  plein: 'plein',
  tenu: 'tenu',
  joker: 'joker',
  repare: 'réparé',
  ecart: 'écart',
  nonTenu: 'non tenu',
  enCours: 'aujourd’hui',
  futur: 'à venir',
};

export function Grille({ p, lien = true }: { p: Programme; lien?: boolean }) {
  const e = etat.value;
  const jour = aujourdhui.value;
  const jours = plageDates(p.debut, p.fin);
  const decalage = (jourSemaine(p.debut) + 6) % 7;
  return (
    <>
      <div class="grille" role="grid" aria-label="Grille des jours">
        {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((l, i) => (
          <div key={i} class="tete" aria-hidden="true">
            {l}
          </div>
        ))}
        {Array.from({ length: decalage }, (_, i) => (
          <div key={`v${i}`} class="case vide" aria-hidden="true" />
        ))}
        {jours.map((d, i) => {
          const s = statutJour(e, d, jour, repares.value);
          const num = versDate(d).getUTCDate();
          const contenu = (
            <>
              {num}
              <span class="sr">
                {' '}
                J{i + 1} : {LIBELLES_STATUT[s]}
              </span>
            </>
          );
          return lien ? (
            <a key={d} class="case" data-s={s} href={`#/parcours/jour/${d}`} data-date={d} style={{ textDecoration: 'none' }}>
              {contenu}
            </a>
          ) : (
            <div key={d} class="case" data-s={s} data-date={d}>
              {contenu}
            </div>
          );
        })}
      </div>
      <div class="legende" aria-hidden="true">
        <span><i style={{ background: 'var(--or)' }} />plein</span>
        <span><i style={{ background: '#fff' }} />tenu</span>
        <span><i style={{ background: 'repeating-linear-gradient(135deg,#fff 0 3px,#0a0a0a 3px 6px)' }} />joker</span>
        <span><i style={{ background: 'repeating-linear-gradient(135deg,#f5b301 0 3px,#0a0a0a 3px 6px)' }} />réparé</span>
        <span><i style={{ background: 'var(--nuit)' }} />écart</span>
        <span><i style={{ background: 'var(--gris)' }} />non tenu</span>
      </div>
    </>
  );
}
