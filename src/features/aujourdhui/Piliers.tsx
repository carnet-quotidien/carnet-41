// Les 5 piliers du jour : un tap = plancher, deuxième tap ou « + » = bonus, appui long = annuler.
import { useState } from 'preact/hooks';
import type { JSX } from 'preact';
import type { AutrePilier, Pilier } from '../../store/schema';
import { aujourdhui, etat, horloge, journeeDuJour, maj, montrerToast } from '../../store/state';
import { annulerClean, chantierDuJour, declarerClean, descendrePilier, monterPilier } from '../../store/actions';
import { bonusVisibles, estJourDeJeune, estPlein } from '../../engine/scoring';
import { apresHeureLogique, formatHeure, jourSemaine } from '../../engine/dates';
import { BONUS, gesteCreer, PILIERS_TEXTE, PLANCHER, AUJOURDHUI } from '../../content/textes';
import { IcoBouger, IcoClean, IcoCoche, IcoCreer, IcoEtoile, IcoInfo, IcoLancement, IcoPropre } from '../../ui/icones';
import { useAppuiLong } from '../../ui/composants';
import { celebrer, retourTap, vibrer } from '../../ui/feedback';
import { aller } from '../../router';

const ICONES: Record<Pilier, () => JSX.Element> = {
  lancement: IcoLancement,
  bouger: IcoBouger,
  creer: IcoCreer,
  propre: IcoPropre,
  clean: IcoClean,
};

export function textePlancher(p: Pilier): string {
  const e = etat.value;
  const jour = aujourdhui.value;
  const r = e.reglages;
  if (p === 'lancement') return PLANCHER.lancement;
  if (p === 'bouger') return estJourDeJeune(e, jour) ? PLANCHER.bougerJeune(r.plancherMinutes.bouger) : PLANCHER.bouger(r.plancherMinutes.bouger);
  if (p === 'creer') {
    const id = chantierDuJour(e, jour);
    const nom = r.chantiers.find((c) => c.id === id)?.nom ?? id;
    return PLANCHER.creer(r.plancherMinutes.creer, nom, gesteCreer(id));
  }
  if (p === 'propre') return PLANCHER.propre;
  return PLANCHER.clean.replace('20 h', formatHeure(r.moments.bilanSoir));
}

export function texteBonus(p: AutrePilier): string {
  if (p === 'propre') return BONUS.propre(jourSemaine(aujourdhui.value));
  return BONUS[p];
}

/** Valide un pilier depuis n'importe où (carte Maintenant, ligne). Renvoie le niveau atteint. */
export function taperPilier(p: AutrePilier): 'plancher' | 'bonus' | 'aucun' {
  const jour = aujourdhui.value;
  const permis = bonusVisibles(etat.value, jour);
  let res = 'aucun' as 'plancher' | 'bonus' | 'aucun';
  const etaitPlein = estPlein(etat.value.journees[jour]);
  maj((e) => {
    res = monterPilier(e, jour, p, permis);
  });
  retourTap(res);
  if (!etaitPlein && estPlein(etat.value.journees[jour])) celebrer();
  if (res === 'plancher' && p === 'lancement' && !etat.value.journees[jour]?.uneChose.texte) {
    setTimeout(() => document.getElementById('une-chose')?.focus(), 50);
  }
  return res;
}

export function declarerCleanMaintenant(): void {
  const jour = aujourdhui.value;
  const etaitPlein = estPlein(etat.value.journees[jour]);
  maj((e) => {
    declarerClean(e, jour);
  });
  retourTap('plancher');
  if (!etaitPlein && estPlein(etat.value.journees[jour])) celebrer();
}

function LignePilier({ p }: { p: Pilier }) {
  const j = journeeDuJour.value;
  const jour = aujourdhui.value;
  const e = etat.value;
  const niveau = p === 'clean' ? (j.ecart ? 'rien' : j.piliers.clean) : j.piliers[p];
  const bonusOk = p !== 'clean' && bonusVisibles(e, jour);
  const [anim, setAnim] = useState(0);
  const soirOuvert = apresHeureLogique(horloge.value, e.reglages.moments.bilanSoir, e.reglages.basculeJour);
  const Ico = ICONES[p];

  const appui = useAppuiLong(() => {
    vibrer([30, 30, 30]);
    if (p === 'clean') maj((x) => annulerClean(x, jour));
    else maj((x) => descendrePilier(x, jour, p));
    montrerToast('Annulé.');
  });

  const tap = () => {
    if (appui.consommer()) return;
    if (p === 'clean') {
      if (j.ecart) return aller(`/ecart/${jour}`);
      if (niveau !== 'rien') return;
      if (!soirOuvert) return montrerToast(AUJOURDHUI.cleanAvant(formatHeure(e.reglages.moments.bilanSoir)));
      declarerCleanMaintenant();
    } else {
      const r = taperPilier(p);
      if (r === 'aucun' && niveau !== 'rien' && !bonusOk) montrerToast('Plancher fait. C’est validé.');
    }
    setAnim((x) => x + 1);
  };

  let desc = niveau === 'bonus' && p !== 'clean' ? texteBonus(p) : textePlancher(p);
  if (p === 'clean' && j.ecart) desc = 'Écart noté. Ouvre le protocole pour reprendre.';
  const nbBlocs = p === 'creer' ? j.creer.filter((c) => c.minutes >= 50).length : 0;
  const etatTexte = niveau === 'rien' ? 'à faire' : niveau === 'plancher' ? 'plancher fait' : 'bonus fait';

  return (
    <div class={`pilier${anim ? ' anim-remplir' : ''}`} data-niveau={niveau} data-pilier={p} key={anim}>
      <button
        type="button"
        class="pilier-tap"
        {...appui.gestes}
        onClick={tap}
        aria-label={`${PILIERS_TEXTE[p].nom} : ${etatTexte}. ${desc}`}
        data-testid={`pilier-${p}`}
      >
        <span class="etat" aria-hidden="true">
          {niveau === 'bonus' ? <IcoEtoile /> : niveau === 'plancher' ? <IcoCoche /> : <Ico />}
        </span>
        <span class="grow">
          <span class="nom">
            {PILIERS_TEXTE[p].nom}
            {nbBlocs > 1 ? ' · 2 blocs' : ''}
          </span>
          <span class="desc">{desc}</span>
        </span>
      </button>
      {bonusOk && niveau === 'plancher' && (
        <button type="button" class="plus" aria-label={`Bonus ${PILIERS_TEXTE[p].nom}`} onClick={() => taperPilier(p as AutrePilier)}>
          +
        </button>
      )}
      <a class="info" href={`#/pilier/${p}`} aria-label={`Détail ${PILIERS_TEXTE[p].nom}`}>
        <IcoInfo />
      </a>
    </div>
  );
}

export function Piliers() {
  return (
    <section class="piliers" aria-label="Les 5 piliers du jour">
      {(['lancement', 'bouger', 'creer', 'propre', 'clean'] as const).map((p) => (
        <LignePilier key={p} p={p} />
      ))}
      <p class="muted petit centre">{AUJOURDHUI.appuiLong}</p>
    </section>
  );
}
