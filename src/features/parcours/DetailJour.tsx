// Détail d'un jour : état, piliers, joker, mode fête.
import { useState } from 'preact/hooks';
import { aujourdhui, etat, maj, montrerToast, repares } from '../../store/state';
import { basculerFete, utiliserJoker } from '../../store/actions';
import { estFete, journeeVide, peutUtiliserJoker, raisonValide, statutJour } from '../../engine/scoring';
import { formatDateLongue, jourDuCycle } from '../../engine/dates';
import { programmeActif } from '../../engine/cycles';
import { PILIERS_TEXTE } from '../../content/textes';
import { EcranTitre } from '../../ui/composants';
import { LIBELLES_STATUT } from './Grille';
import { PILIERS } from '../../store/schema';

export function DetailJour({ date }: { date: string }) {
  const e = etat.value;
  const jour = aujourdhui.value;
  const [raison, setRaison] = useState('');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return <EcranTitre titre="Jour" retour="/parcours" />;
  const j = e.journees[date] ?? journeeVide(date);
  const s = statutJour(e, date, jour, repares.value);
  const p = programmeActif(e, date);
  const joker = peutUtiliserJoker(e, date, jour);
  const fete = estFete(e, date);
  const feteProgramme = p.joursFete.includes(date);
  const niv = (n: string) => (n === 'bonus' ? 'bonus ★' : n === 'plancher' ? 'plancher ✓' : '—');

  return (
    <>
      <EcranTitre titre={`J${jourDuCycle(p, date)} · ${formatDateLongue(date)}`} retour="/parcours" />
      <p class="grand-texte">
        État : <strong>{LIBELLES_STATUT[s]}</strong>
        {fete ? ' · mode fête' : ''}
      </p>
      {s !== 'futur' && (
        <section class="carte">
          <ul class="liste">
            {PILIERS.map((pi) => (
              <li key={pi}>
                <span class="grow">{PILIERS_TEXTE[pi].nom}</span>
                <span>{pi === 'clean' ? (j.ecart ? 'écart' : j.piliers.clean !== 'rien' ? 'clean ✓' : '—') : niv(j.piliers[pi])}</span>
              </li>
            ))}
            <li>
              <span class="grow">Ma 1 chose</span>
              <span>{j.uneChose.texte ? `${j.uneChose.texte} ${j.uneChose.tenue === true ? '✓' : j.uneChose.tenue === false ? '· non' : ''}` : '—'}</span>
            </li>
            {j.jeune && (
              <li>
                <span class="grow">Jeûne</span>
                <span>{j.jeune}</span>
              </li>
            )}
            {j.creer.length > 0 && (
              <li>
                <span class="grow">Créer</span>
                <span>{j.creer.reduce((t, c) => t + c.minutes, 0)} min</span>
              </li>
            )}
            {j.joker?.utilise && (
              <li>
                <span class="grow">Joker</span>
                <span class="muted">{j.joker.raison}</span>
              </li>
            )}
          </ul>
        </section>
      )}
      {j.ecart && !j.protocoleEcart?.fait && (
        <a class="btn plein mb" href={`#/ecart/${date}`}>
          Faire le protocole Écart
        </a>
      )}
      {joker && (
        <section class="carte or-bord">
          <h2>Poser un joker</h2>
          <p class="muted">Écris pourquoi, en 3 mots ou plus. Un joker compte pour la chaîne.</p>
          <label class="champ">
            <span class="sr">Raison</span>
            <input type="text" value={raison} onInput={(ev) => setRaison(ev.currentTarget.value)} />
          </label>
          <button
            type="button"
            class="btn-principal"
            disabled={!raisonValide(raison)}
            onClick={() => {
              maj((x) => void utiliserJoker(x, date, raison, jour));
              montrerToast('Joker posé.');
            }}
          >
            Utiliser un joker
          </button>
        </section>
      )}
      {date >= jour && !feteProgramme && (
        <label class="interrupteur">
          <span>Compter ce jour en mode fête (2 planchers + Clean)</span>
          <input type="checkbox" checked={j.modeFete} onChange={() => maj((x) => basculerFete(x, date))} />
        </label>
      )}
    </>
  );
}
