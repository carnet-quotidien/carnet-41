// Ma 1 chose : le matin, une phrase ; le soir, « Tenue ? » Oui / Non.
import { useEffect, useState } from 'preact/hooks';
import { aujourdhui, horloge, journeeDuJour, etat, maj } from '../../store/state';
import { ecrireUneChose, tenueUneChose } from '../../store/actions';
import { momentDe } from '../../engine/dates';
import { estPlein } from '../../engine/scoring';
import { AUJOURDHUI } from '../../content/textes';
import { celebrer, vibrer } from '../../ui/feedback';

export function UneChose() {
  const j = journeeDuJour.value;
  const jour = aujourdhui.value;
  const moment = momentDe(horloge.value, etat.value.reglages);
  const [texte, setTexte] = useState(j.uneChose.texte);
  const [edition, setEdition] = useState(!j.uneChose.texte);
  useEffect(() => {
    setTexte(j.uneChose.texte);
    setEdition(!j.uneChose.texte);
  }, [jour, j.uneChose.texte]);

  const enregistrer = () => {
    const t = texte.trim();
    maj((e) => ecrireUneChose(e, jour, t));
    if (t) setEdition(false);
  };

  const repondre = (tenue: boolean) => {
    const avant = estPlein(etat.value.journees[jour]);
    maj((e) => tenueUneChose(e, jour, tenue));
    vibrer(15);
    if (!avant && estPlein(etat.value.journees[jour])) celebrer();
  };

  return (
    <section class="carte" aria-labelledby="titre-une-chose">
      <h2 id="titre-une-chose">{AUJOURDHUI.uneChoseTitre}</h2>
      {edition ? (
        <form
          onSubmit={(ev) => {
            ev.preventDefault();
            enregistrer();
          }}
        >
          <label class="champ">
            <span class="sr">{AUJOURDHUI.uneChoseTitre}</span>
            <input
              id="une-chose"
              type="text"
              maxLength={140}
              placeholder={AUJOURDHUI.uneChosePlaceholder}
              value={texte}
              onInput={(ev) => setTexte(ev.currentTarget.value)}
              onBlur={enregistrer}
              enterKeyHint="done"
            />
            <small>{AUJOURDHUI.uneChoseAide}</small>
          </label>
        </form>
      ) : (
        <>
          <button type="button" class="lien-ligne" onClick={() => setEdition(true)} aria-label={`Modifier Ma 1 chose : ${j.uneChose.texte}`}>
            <span class="grand-texte">{j.uneChose.texte}</span>
          </button>
          {(moment === 'soir' || j.uneChose.tenue !== null) && (
            <div class="mt">
              <p class="muted">{AUJOURDHUI.uneChoseTenue}</p>
              <div class="duo">
                <button type="button" class="puce" aria-pressed={j.uneChose.tenue === true} onClick={() => repondre(true)}>
                  Oui
                </button>
                <button type="button" class="puce" aria-pressed={j.uneChose.tenue === false} onClick={() => repondre(false)}>
                  Non
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
