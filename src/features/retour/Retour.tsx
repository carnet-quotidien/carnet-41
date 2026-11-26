// Retour sans honte : remplace l'écran Aujourd'hui tant qu'il n'est pas traité.
import { useState } from 'preact/hooks';
import { aujourdhui, etat, maj, montrerToast } from '../../store/state';
import { assurerJournee, utiliserJoker } from '../../store/actions';
import { joursAbsence, peutUtiliserJoker, raisonValide } from '../../engine/scoring';
import { ajouterJours, lundiDe } from '../../engine/dates';
import { RETOUR } from '../../content/textes';
import { Puces } from '../../ui/composants';
import { vibrer } from '../../ui/feedback';

export function CarteRetour() {
  const e = etat.value;
  const jour = aujourdhui.value;
  const hier = ajouterJours(jour, -1);
  const absence = joursAbsence(e, jour);
  const jokerPossible = peutUtiliserJoker(e, hier, jour);
  const reparationsSemaine = Object.values(e.journees).filter((j) => j.reparee && lundiDe(j.date) === lundiDe(hier)).length;
  const reparationPossible = reparationsSemaine < e.reglages.reparationsParSemaine;
  const [raison, setRaison] = useState<string | null>(null);
  const [joker, setJoker] = useState(false);
  const [phrase, setPhrase] = useState('');

  const reprendre = () => {
    if (joker && !raisonValide(phrase)) {
      montrerToast(RETOUR.jokerAide);
      return;
    }
    maj((x) => {
      if (joker) utiliserJoker(x, hier, phrase, jour);
      const j = assurerJournee(x, jour);
      j.planchersSeuls = true;
      x.meta.retourTraite = jour;
    });
    vibrer([15, 40, 15]);
    montrerToast(joker ? 'Joker posé. On reprend.' : 'On reprend. Planchers seulement aujourd’hui.');
  };

  return (
    <section class="carte or-bord apparaitre" aria-labelledby="retour-titre" data-testid="carte-retour">
      <h1 id="retour-titre">{RETOUR.titre}</h1>
      <p class="grand-texte">{RETOUR.absent(absence)}</p>
      <p class="mt">
        <strong>{RETOUR.question}</strong>
      </p>
      <Puces libelle={RETOUR.question} options={RETOUR.raisons} valeur={raison} onChange={(v) => setRaison(v)} />
      {jokerPossible && (
        <div class="carte" style={{ background: 'var(--surface2)' }}>
          <label class="coche" style={{ borderBottom: 0 }}>
            <input type="checkbox" checked={joker} onChange={(ev) => setJoker(ev.currentTarget.checked)} data-testid="retour-joker" />
            <span>
              <strong>{RETOUR.joker}</strong>
              <br />
              <span class="muted petit">{RETOUR.jokerAide}</span>
            </span>
          </label>
          {joker && (
            <label class="champ">
              <span class="sr">Raison du joker</span>
              <input type="text" value={phrase} placeholder="ex. trop fatigué après le studio" onInput={(ev) => setPhrase(ev.currentTarget.value)} data-testid="retour-raison" />
            </label>
          )}
        </div>
      )}
      {!joker && reparationPossible && <p class="bandeau or">{RETOUR.reparer}</p>}
      <p class="citation">{RETOUR.pardon}</p>
      <button type="button" class="btn-principal" onClick={reprendre} data-testid="je-reprends">
        {RETOUR.bouton}
      </button>
    </section>
  );
}
