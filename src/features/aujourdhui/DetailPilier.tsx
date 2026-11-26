// Détail d'un pilier : plancher, bonus, plan Si-alors, et pour Bouger le guide sport.
import { aujourdhui, etat, journeeDuJour, maj } from '../../store/state';
import { assurerJournee, chantierDuJour } from '../../store/actions';
import { bonusVisibles } from '../../engine/scoring';
import { PILIERS_TEXTE } from '../../content/textes';
import { textePlan } from '../../content/siAlors';
import { AUTRES_BONUS, COUPLAGE, ECHAUFFEMENT, PLANCHER_BOUGER_DETAIL, PROGRESSION, REGLE_DOULEUR, SEANCE_A, SEANCE_B, TYPES_SEANCE } from '../../content/sport';
import { Curseur, EcranTitre } from '../../ui/composants';
import { texteBonus, textePlancher } from './Piliers';
import type { AutrePilier, Pilier } from '../../store/schema';

const PILIERS_VALIDES = ['lancement', 'bouger', 'creer', 'propre', 'clean'];

export function DetailPilier({ p }: { p?: string }) {
  if (!p || !PILIERS_VALIDES.includes(p)) return <EcranTitre titre="Pilier" />;
  const pil = p as Pilier;
  const e = etat.value;
  const jour = aujourdhui.value;
  const j = journeeDuJour.value;
  const plans = e.reglages.siAlors.filter((x) => x.actif && x.pilier === pil);

  return (
    <>
      <EcranTitre titre={PILIERS_TEXTE[pil].nom} />
      <section class="carte">
        <h2>Plancher</h2>
        <p>{textePlancher(pil)}</p>
        {pil !== 'clean' && (
          <>
            <h2 class="mt">Bonus</h2>
            <p>{texteBonus(pil as AutrePilier)}</p>
            {!bonusVisibles(e, jour) && <p class="muted petit">Les bonus sont masqués aujourd’hui : le plancher suffit.</p>}
          </>
        )}
        {pil === 'clean' && <p class="muted">Clean = rien d’illicite aujourd’hui. Chaque soir clean, ton bonus part au coffre.</p>}
      </section>

      {plans.length > 0 && (
        <section class="carte">
          <h2>Mes plans Si-alors</h2>
          {plans.map((pl) => (
            <p key={pl.id}>{textePlan(pl)}</p>
          ))}
        </section>
      )}

      {pil === 'creer' && (
        <section class="carte">
          <h2>Chantier du jour</h2>
          <p class="grand-texte">{e.reglages.chantiers.find((c) => c.id === chantierDuJour(e, jour))?.nom}</p>
          <div class="duo mt">
            <a class="btn" href="#/outils/demarrer">
              Démarrer (2 min)
            </a>
            <a class="btn" href="#/outils/minuteur">
              Minuteur
            </a>
          </div>
        </section>
      )}

      {pil === 'bouger' && (
        <>
          <section class="carte">
            <h2>Plancher au choix</h2>
            <ul>
              {PLANCHER_BOUGER_DETAIL.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <p class="muted petit">{COUPLAGE}</p>
          </section>
          {j.piliers.bouger === 'bonus' && (
            <section class="carte or-bord">
              <h2>Ta séance</h2>
              <div class="puces">
                {TYPES_SEANCE.map((t) => (
                  <button
                    type="button"
                    key={t.v}
                    class="puce"
                    aria-pressed={j.sport?.type === t.v}
                    onClick={() =>
                      maj((x) => {
                        const jj = assurerJournee(x, jour);
                        jj.sport = { ...(jj.sport ?? {}), type: t.v, minutes: t.minutes };
                      })
                    }
                  >
                    {t.l}
                  </button>
                ))}
              </div>
              <p>Douleur genoux (0 à 10)</p>
              <Curseur
                libelle="Douleur genoux"
                valeur={j.sport?.douleurGenoux ?? 0}
                onChange={(v) =>
                  maj((x) => {
                    const jj = assurerJournee(x, jour);
                    jj.sport = { type: 'autre', minutes: 25, ...(jj.sport ?? {}), douleurGenoux: v };
                  })
                }
              />
              <p>Douleur dos (0 à 10)</p>
              <Curseur
                libelle="Douleur dos"
                valeur={j.sport?.douleurDos ?? 0}
                onChange={(v) =>
                  maj((x) => {
                    const jj = assurerJournee(x, jour);
                    jj.sport = { type: 'autre', minutes: 25, ...(jj.sport ?? {}), douleurDos: v };
                  })
                }
              />
            </section>
          )}
          <section class="carte">
            <h2>Règle de douleur</h2>
            <ul>
              {REGLE_DOULEUR.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </section>
          <section class="carte">
            <h2>Échauffement (5 min)</h2>
            <p>{ECHAUFFEMENT}</p>
            <h2 class="mt">Séance A (25 min)</h2>
            <ul>
              {SEANCE_A.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <h2 class="mt">Séance B (25 min)</h2>
            <ul>
              {SEANCE_B.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <h2 class="mt">Autres bonus</h2>
            <ul>
              {AUTRES_BONUS.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <p class="muted">{PROGRESSION}</p>
          </section>
        </>
      )}
    </>
  );
}
