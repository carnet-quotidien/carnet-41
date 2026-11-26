// Bilan du dimanche : 10 minutes, 6 écrans.
import { useState } from 'preact/hooks';
import { aujourdhui, etat, maj, montrerToast } from '../../store/state';
import { propositionAdaptation } from '../../engine/adapt';
import { objectifsSemaine, statsSemaine } from '../../engine/stats';
import { ajouterJours, formatDateCourte, jourSemaine, lundiDe } from '../../engine/dates';
import { DIMANCHE, PILIERS_TEXTE } from '../../content/textes';
import { basculer, EcranTitre, Pied, Progression, Puces, Stat } from '../../ui/composants';
import { aller } from '../../router';
import { celebrer } from '../../ui/feedback';
import { exporterSauvegarde, telechargerSauvegarde } from '../parcours/Donnees';
import type { BilanSemaine } from '../../store/schema';

const TOTAL = 6;

export function BilanDimanche() {
  const e = etat.value;
  const jour = aujourdhui.value;
  const lundi = jourSemaine(jour) === 0 ? lundiDe(jour) : ajouterJours(lundiDe(jour), -7);
  const existant = e.bilans.find((b) => b.lundi === lundi);
  const [n, setN] = useState(0);
  const [b, setB] = useState<BilanSemaine>(
    existant ?? {
      lundi,
      marche: '',
      bloque: [],
      blocageTexte: '',
      chantierPrioritaire: e.meta.priorites[ajouterJours(lundi, 7)] ?? e.reglages.chantiers[0]?.id ?? '',
      recompense: '',
      focusSolo: null,
      semainePlancher: false,
      joursRisque: '',
    },
  );
  const [monte, setMonte] = useState(false);
  const s = statsSemaine(e, lundi, jour);
  const obj = objectifsSemaine(e, lundi);
  const adapt = propositionAdaptation(e, lundi, jour);
  const set = (p: Partial<BilanSemaine>) => setB((x) => ({ ...x, ...p }));

  const terminer = () => {
    maj((x) => {
      x.bilans = [...x.bilans.filter((y) => y.lundi !== lundi), b];
      if (b.chantierPrioritaire) x.meta.priorites[ajouterJours(lundi, 7)] = b.chantierPrioritaire;
      if (monte && adapt?.type === 'monterPlancher') x.reglages.plancherMinutes[adapt.pilier] = adapt.a;
      if (b.recompense && !x.reglages.recompenses.includes(b.recompense)) x.reglages.recompenses.push(b.recompense);
    });
    celebrer();
    montrerToast('Bilan enregistré. Bonne semaine.');
    aller('/aujourdhui');
  };

  return (
    <>
      <EcranTitre titre={DIMANCHE.titre} retour="/aujourdhui" />
      <Progression n={n} total={TOTAL} />
      <p class="muted">Semaine du {formatDateCourte(lundi)}</p>

      {n === 0 && (
        <section>
          <h2>{DIMANCHE.chiffres}</h2>
          <div class="stats">
            <Stat valeur={`${s.tenus}/${s.jours}`} libelle={`jours tenus${obj ? ` (visé ${obj.tenus})` : ''}`} />
            <Stat valeur={s.pleins} libelle="jours pleins" />
            <Stat valeur={s.clean} libelle="jours clean" />
            <Stat valeur={s.jokers} libelle="jokers" />
            <Stat valeur={s.sport} libelle={`séances${obj?.sport ? ` (visé ${obj.sport})` : ''}`} />
            <Stat valeur={s.blocs} libelle={`blocs Créer${obj?.blocs ? ` (visé ${obj.blocs})` : ''}`} />
            <Stat valeur={s.jeunes} libelle="jeûne" />
            <Stat valeur={`${s.minutesCreer} min`} libelle="de création" />
          </div>
        </section>
      )}
      {n === 1 && (
        <section>
          <h2>{DIMANCHE.marche}</h2>
          <label class="champ">
            <span class="sr">{DIMANCHE.marche}</span>
            <input type="text" value={b.marche} onInput={(ev) => set({ marche: ev.currentTarget.value })} />
          </label>
        </section>
      )}
      {n === 2 && (
        <section>
          <h2>{DIMANCHE.bloque}</h2>
          <Puces libelle={DIMANCHE.bloque} options={DIMANCHE.blocages} valeur={b.bloque} onChange={(v) => set({ bloque: basculer(b.bloque, v) })} />
          <label class="champ">
            <span>En une ligne</span>
            <input type="text" value={b.blocageTexte} onInput={(ev) => set({ blocageTexte: ev.currentTarget.value })} />
          </label>
        </section>
      )}
      {n === 3 && (
        <section>
          <h2>Ajustement</h2>
          {adapt?.type === 'semainePlancher' ? (
            <div class="carte nuit">
              <p class="grand-texte">Semaine plancher la semaine prochaine : bonus masqués, aucun objectif hebdo.</p>
              <p>{DIMANCHE.plancher}</p>
              <button type="button" class="puce" aria-pressed={b.semainePlancher} onClick={() => set({ semainePlancher: !b.semainePlancher })}>
                {DIMANCHE.plancherBouton}
              </button>
            </div>
          ) : adapt?.type === 'monterPlancher' ? (
            <div class="carte or-bord">
              <p class="grand-texte">{DIMANCHE.monter(PILIERS_TEXTE[adapt.pilier].nom, adapt.de, adapt.a)}</p>
              <button type="button" class="puce" aria-pressed={monte} onClick={() => setMonte(!monte)}>
                Oui, on monte
              </button>
            </div>
          ) : (
            <p class="grand-texte">Rien à changer. Le rythme est bon.</p>
          )}
        </section>
      )}
      {n === 4 && (
        <section>
          <h2>{DIMANCHE.prochaine}</h2>
          <p>
            <strong>{DIMANCHE.chantier}</strong>
          </p>
          <Puces libelle={DIMANCHE.chantier} options={e.reglages.chantiers.map((c) => ({ v: c.id, l: c.nom }))} valeur={b.chantierPrioritaire} onChange={(v) => set({ chantierPrioritaire: v })} />
          <label class="champ">
            <span>{DIMANCHE.risque}</span>
            <textarea value={b.joursRisque ?? ''} onInput={(ev) => set({ joursRisque: ev.currentTarget.value })} />
          </label>
          <label class="champ">
            <span>{DIMANCHE.recompense}</span>
            <input type="text" value={b.recompense} placeholder={DIMANCHE.recompenseEx} onInput={(ev) => set({ recompense: ev.currentTarget.value })} />
          </label>
          <p>
            <strong>{DIMANCHE.focus}</strong>
          </p>
          <div class="duo">
            <button type="button" class="puce" aria-pressed={b.focusSolo === true} onClick={() => set({ focusSolo: true })}>
              Oui
            </button>
            <button type="button" class="puce" aria-pressed={b.focusSolo === false} onClick={() => set({ focusSolo: false })}>
              Non
            </button>
          </div>
        </section>
      )}
      {n === 5 && (
        <section>
          <h2>{DIMANCHE.sauvegarde}</h2>
          <p>{DIMANCHE.sauvegardeAide}</p>
          <button type="button" class="btn or plein" onClick={() => void exporterSauvegarde()}>
            Exporter ma sauvegarde
          </button>
          <button type="button" class="btn-fantome" style={{ width: '100%' }} onClick={telechargerSauvegarde}>
            Télécharger le fichier
          </button>
        </section>
      )}

      <Pied>
        <button type="button" class="btn-principal" onClick={() => (n >= TOTAL - 1 ? terminer() : setN(n + 1))} data-testid="dimanche-suivant">
          {n >= TOTAL - 1 ? 'Terminer' : 'Suivant'}
        </button>
      </Pied>
    </>
  );
}
