// Carte « Maintenant » : une seule chose, un seul bouton.
import { aujourdhui, etat, horloge, maj, prog } from '../../store/state';
import { calculerMaintenant } from '../../engine/maintenant';
import { formatDateLongue, formatHeure } from '../../engine/dates';
import { formatF } from '../../engine/coffre';
import { reporter, verser } from '../../store/actions';
import { AUJOURDHUI, PILIERS_TEXTE } from '../../content/textes';
import { textePlan } from '../../content/siAlors';
import { declarerCleanMaintenant, taperPilier, textePlancher } from './Piliers';
import { vibrer, son } from '../../ui/feedback';
import { aller } from '../../router';
import type { Pilier } from '../../store/schema';
import { tirerCarte } from '../../content/cartes';

function planPour(p: Pilier): string | null {
  const plans = etat.value.reglages.siAlors.filter((x) => x.actif);
  const pl = plans.find((x) => x.pilier === p) ?? (p === 'clean' ? plans.find((x) => x.pilier === 'envie') : undefined);
  return pl ? textePlan(pl) : null;
}

export function CarteMaintenant() {
  const e = etat.value;
  const now = horloge.value;
  const m = calculerMaintenant(e, now);
  const jour = aujourdhui.value;

  if (m.type === 'horsCycle') {
    return (
      <section class="maintenant calme" aria-label={AUJOURDHUI.maintenant}>
        <div class="etiquette">{AUJOURDHUI.maintenant}</div>
        <h2>{m.avant ? AUJOURDHUI.avantDebut(formatDateLongue(prog.value.debut)) : AUJOURDHUI.apresFin}</h2>
        {!m.avant && (
          <button type="button" class="btn-principal mt" onClick={() => aller('/remise')}>
            Remise des clés
          </button>
        )}
      </section>
    );
  }

  if (m.type === 'versement') {
    const v = m.mouvement;
    return (
      <section class="maintenant" aria-label={AUJOURDHUI.maintenant} data-testid="maintenant">
        <div class="etiquette">Coffre</div>
        <h2>{AUJOURDHUI.versement(formatF(v.montant))}</h2>
        <p>{v.type === 'vente' ? 'Ta part de la vente, avant toute dépense.' : 'Ton bonus clean. Un tap quand c’est rangé.'}</p>
        <button
          type="button"
          class="btn-principal mt"
          onClick={() => {
            maj((x) => verser(x, v.id));
            vibrer([15, 30, 15]);
            son('bonus');
          }}
        >
          {AUJOURDHUI.fait}
        </button>
        <button type="button" class="btn-fantome" style={{ width: '100%', color: 'inherit' }} onClick={() => maj((x) => reporter(x, v.id, horloge.value))}>
          {AUJOURDHUI.dans1h}
        </button>
      </section>
    );
  }

  if (m.type === 'repos') {
    return (
      <section class="maintenant calme" aria-label={AUJOURDHUI.maintenant}>
        <div class="etiquette">{AUJOURDHUI.maintenant}</div>
        <h2>{AUJOURDHUI.repos(formatHeure(m.reveil))}</h2>
      </section>
    );
  }

  if (m.type === 'pilier' || m.type === 'clean') {
    const p: Pilier = m.type === 'clean' ? 'clean' : m.pilier;
    const plan = planPour(p);
    return (
      <section class="maintenant" aria-label={AUJOURDHUI.maintenant} data-testid="maintenant">
        <div class="etiquette">{AUJOURDHUI.maintenant}</div>
        <h2>{m.type === 'clean' ? AUJOURDHUI.cleanQuestion : PILIERS_TEXTE[p].nom}</h2>
        <p>{m.type === 'clean' ? 'Dis-le, et ton bonus part au coffre.' : textePlancher(p)}</p>
        <button
          type="button"
          class="btn-principal mt"
          data-testid="maintenant-fait"
          onClick={() => (m.type === 'clean' ? declarerCleanMaintenant() : taperPilier(m.pilier))}
        >
          {m.type === 'clean' ? AUJOURDHUI.cleanBouton : AUJOURDHUI.cestFait}
        </button>
        {m.type === 'clean' && (
          <button type="button" class="btn-fantome" style={{ width: '100%', color: 'inherit' }} onClick={() => aller(`/ecart/${jour}`)}>
            {AUJOURDHUI.ecartLien}
          </button>
        )}
        {plan && <p class="plan">{plan}</p>}
      </section>
    );
  }

  if (m.type === 'prochain') {
    return (
      <section class="maintenant calme" aria-label={AUJOURDHUI.maintenant}>
        <div class="etiquette">{AUJOURDHUI.toutFait}</div>
        <h2>{AUJOURDHUI.prochain(PILIERS_TEXTE[m.pilier].nom, formatHeure(m.heure))}</h2>
      </section>
    );
  }

  // fini : carte du jour (sans mots sensibles sur cet écran) ou bilan du soir
  const carte = tirerCarte(e, jour, true);
  return (
    <section class="maintenant calme" aria-label={AUJOURDHUI.maintenant}>
      <div class="etiquette">{AUJOURDHUI.journeeFinie}</div>
      {carte ? <p class="citation">{carte.texte}</p> : <h2>{AUJOURDHUI.journeeFinie}</h2>}
    </section>
  );
}
