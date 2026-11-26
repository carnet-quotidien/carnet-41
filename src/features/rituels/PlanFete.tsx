// Plans de fête : 24/12, 25/12, 31/12 et toute soirée.
import { useState } from 'preact/hooks';
import { aujourdhui, etat, maj, montrerToast, prog } from '../../store/state';
import { basculerFete } from '../../store/actions';
import { estFete } from '../../engine/scoring';
import { formatDateLongue } from '../../engine/dates';
import { FETE_TEXTE } from '../../content/textes';
import { EcranTitre } from '../../ui/composants';
import { IcoInfo } from '../../ui/icones';
import { vibrer } from '../../ui/feedback';
import type { PlanFete as Plan } from '../../store/schema';

const CHAMPS: [keyof Omit<Plan, 'date'>, string, string?][] = [
  ['ou', FETE_TEXTE.ou],
  ['avecQui', FETE_TEXTE.avecQui],
  ['arrivee', FETE_TEXTE.arrivee, 'time'],
  ['depart', FETE_TEXTE.depart, 'time'],
  ['retour', FETE_TEXTE.retour],
  ['boisson', FETE_TEXTE.boisson],
  ['phrase', FETE_TEXTE.phrase],
  ['allie', FETE_TEXTE.allie],
  ['recompense', FETE_TEXTE.recompense],
];

export function PlanFete({ date }: { date: string }) {
  const e = etat.value;
  const d = /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : aujourdhui.value;
  const existant = e.plansFete.find((p) => p.date === d);
  const [plan, setPlan] = useState<Plan>(
    existant ?? { date: d, ou: '', avecQui: '', arrivee: '', depart: '', retour: '', boisson: '', phrase: FETE_TEXTE.phraseDefaut, allie: '', recompense: '' },
  );
  const fete = estFete(e, d);
  const feteProgramme = prog.value.joursFete.includes(d);
  return (
    <>
      <EcranTitre titre={FETE_TEXTE.titre} retour={feteProgramme ? '/fete' : '/outils'} />
      <p class="grand-texte">{formatDateLongue(d)}</p>
      {fete && <p class="bandeau or">Mode fête : Clean + 2 planchers sur 4 suffisent ce jour-là.</p>}
      {CHAMPS.map(([k, l, type]) => (
        <label class="champ" key={k}>
          <span>{l}</span>
          <input type={(type ?? 'text') as 'text'} value={plan[k]} onInput={(ev) => setPlan({ ...plan, [k]: ev.currentTarget.value })} />
        </label>
      ))}
      <p class="carte nuit grand-texte">{FETE_TEXTE.sortie}</p>
      {!feteProgramme && d >= aujourdhui.value && (
        <label class="interrupteur mb">
          <span>Compter ce jour en mode fête</span>
          <input type="checkbox" checked={e.journees[d]?.modeFete ?? false} onChange={() => maj((x) => basculerFete(x, d))} />
        </label>
      )}
      <button
        type="button"
        class="btn-principal"
        onClick={() => {
          maj((x) => {
            x.plansFete = [...x.plansFete.filter((p) => p.date !== d), plan];
          });
          vibrer(15);
          montrerToast(FETE_TEXTE.rappel);
        }}
      >
        Enregistrer mon plan
      </button>
    </>
  );
}

export function ListeFetes() {
  const e = etat.value;
  const p = prog.value;
  return (
    <>
      <EcranTitre titre="Plans de fête" retour="/aujourdhui" />
      <p class="muted">Prépare chaque soirée à l’avance. Le jour J, relis ton plan à 16 h.</p>
      <nav class="carte">
        {p.joursFete.map((d) => (
          <a class="lien-ligne" key={d} href={`#/fete/${d}`}>
            <span>
              {formatDateLongue(d)} {e.plansFete.some((x) => x.date === d) ? <span class="or">✓</span> : null}
            </span>
            <IcoInfo />
          </a>
        ))}
        <a class="lien-ligne" href={`#/fete/${aujourdhui.value}`} style={{ borderBottom: 0 }}>
          <span>Une autre soirée (aujourd’hui)</span>
          <IcoInfo />
        </a>
      </nav>
    </>
  );
}
