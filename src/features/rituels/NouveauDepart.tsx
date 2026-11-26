// Lundi : Nouveau départ (première ouverture de la semaine).
import { useState } from 'preact/hooks';
import { aujourdhui, etat, maj, phaseDuJour, prog } from '../../store/state';
import { chantierDuJour } from '../../store/actions';
import { lundiDe } from '../../engine/dates';
import { NOUVEAU_DEPART } from '../../content/textes';
import { EcranTitre, Pied, Puces } from '../../ui/composants';
import { aller } from '../../router';
import { vibrer } from '../../ui/feedback';

export function NouveauDepart() {
  const e = etat.value;
  const jour = aujourdhui.value;
  const ph = phaseDuJour.value;
  const obj = ph ? prog.value.objectifsHebdo[ph.n] : undefined;
  const lundi = lundiDe(jour);
  const [chantier, setChantier] = useState<string>(e.meta.priorites[lundi] ?? chantierDuJour(e, jour));
  const dernier = [...e.bilans].sort((a, b) => (a.lundi < b.lundi ? 1 : -1))[0];
  return (
    <>
      <EcranTitre titre={NOUVEAU_DEPART.titre} retour="/aujourdhui" />
      <p class="grand-texte">{NOUVEAU_DEPART.sous}</p>
      {ph && (
        <section class="carte or-bord">
          <h2>
            Phase {ph.n} · {ph.nom}
          </h2>
          <p>{ph.but}</p>
          {obj && (
            <p class="muted petit">
              Objectifs de la semaine (bonus, jamais obligatoires) : {obj.tenus} jours tenus
              {obj.sport ? ` · ${obj.sport} séances` : ''}
              {obj.blocs ? ` · ${obj.blocs} blocs Créer` : ''}
              {obj.jeune ? ` · ${obj.jeune} jeûne` : ''}.
            </p>
          )}
        </section>
      )}
      {dernier?.joursRisque && (
        <section class="carte">
          <h2>Tes jours à risque</h2>
          <p>{dernier.joursRisque}</p>
        </section>
      )}
      <h2>{NOUVEAU_DEPART.chantier}</h2>
      <Puces libelle={NOUVEAU_DEPART.chantier} options={e.reglages.chantiers.map((c) => ({ v: c.id, l: c.nom }))} valeur={chantier} onChange={setChantier} />
      <Pied>
        <button
          type="button"
          class="btn-principal"
          data-testid="lundi-go"
          onClick={() => {
            maj((x) => {
              x.meta.nouveauDepartVu = jour;
              x.meta.priorites[lundi] = chantier;
            });
            vibrer(20);
            aller('/aujourdhui');
          }}
        >
          {NOUVEAU_DEPART.bouton}
        </button>
      </Pied>
    </>
  );
}
