// Bandeaux : jeûne, météo du corps, rendez-vous du jour.
import { aujourdhui, etat, horloge, journeeDuJour, maj, prog } from '../../store/state';
import { finirJeune, assurerJournee, declarerClean, declarerEcart } from '../../store/actions';
import {
  aUneAction,
  debutSevrage,
  estFete,
  estJourDeJeune,
  jeuneDecale,
  jourSevrage,
  peutUtiliserJoker,
} from '../../engine/scoring';
import { ajouterJours, apresHeureLogique, dansCycle, formatDateLongue, formatHeure, jourSemaine, lundiDe } from '../../engine/dates';
import { METEO_APRES_14, METEO_NOTE_MEDECIN, METEO_TITRE, texteMeteo } from '../../content/sevrage';
import { JEUNE_TEXTE, JEUNE_TITRE } from '../../content/jeune';
import { AUJOURDHUI, PROMESSES_TEXTE } from '../../content/textes';
import { IcoInfo } from '../../ui/icones';
import { vibrer } from '../../ui/feedback';
import { aller } from '../../router';
import { TOTAL_ETAPES_ONBOARDING } from '../onboarding/etapes';

export function BandeauJeune() {
  const e = etat.value;
  const jour = aujourdhui.value;
  const j = journeeDuJour.value;
  if (jeuneDecale(e, jour)) {
    let d = ajouterJours(jour, 1);
    while (!estJourDeJeune(e, d) && d <= ajouterJours(jour, 6)) d = ajouterJours(d, 1);
    return (
      <div class="bandeau">
        <p>{JEUNE_TEXTE.decale(estJourDeJeune(e, d) ? formatDateLongue(d) : 'la semaine prochaine')}</p>
      </div>
    );
  }
  if (!estJourDeJeune(e, jour)) return null;
  const r = e.reglages.jeune;
  return (
    <section class="bandeau or" aria-label={JEUNE_TITRE}>
      <h3>
        {JEUNE_TITRE} · {JEUNE_TEXTE.type[r.type]}
      </h3>
      {j.jeune === null ? (
        <>
          <p>{JEUNE_TEXTE.rupture(formatHeure(r.rupture))} Bouger : marche douce seulement.</p>
          <div class="duo">
            <button type="button" class="btn" onClick={() => maj((x) => finirJeune(x, jour, 'partiel'))}>
              {JEUNE_TEXTE.rompre}
            </button>
            <button type="button" class="btn or" onClick={() => { vibrer(20); maj((x) => finirJeune(x, jour, 'complet')); }}>
              {JEUNE_TEXTE.complet}
            </button>
          </div>
        </>
      ) : (
        <p>{j.jeune === 'complet' ? JEUNE_TEXTE.completFait : JEUNE_TEXTE.partielFait}</p>
      )}
      <a class="lien-ligne" href="#/jeune">
        Règles du jeûne <IcoInfo />
      </a>
    </section>
  );
}

export function BandeauMeteo() {
  const e = etat.value;
  const jour = aujourdhui.value;
  if (!dansCycle(prog.value, jour)) return null;
  const n = jourSevrage(e, jour);
  const t = texteMeteo(n);
  if (t) {
    return (
      <section class="bandeau" aria-label={METEO_TITRE}>
        <h3>
          {METEO_TITRE} · jour {n}
        </h3>
        <p>{t}</p>
        {n <= 3 && <p class="muted petit">{METEO_NOTE_MEDECIN}</p>}
      </section>
    );
  }
  const debut = debutSevrage(e, jour);
  if (n >= 15 && e.meta.meteoFinVue !== debut) {
    return (
      <section class="bandeau or" aria-label={METEO_TITRE}>
        <h3>{METEO_TITRE}</h3>
        <p>{METEO_APRES_14}</p>
        <button type="button" class="btn" onClick={() => maj((x) => void (x.meta.meteoFinVue = debut))}>
          Compris
        </button>
      </section>
    );
  }
  return null;
}

interface RendezVous {
  cle: string;
  titre: string;
  sous?: string;
  lien: string;
}

/** Rendez-vous du jour : configuration, rituels, fêtes, promesses, bilans. */
export function rendezVousDuJour(): RendezVous[] {
  const e = etat.value;
  const jour = aujourdhui.value;
  const p = prog.value;
  const out: RendezVous[] = [];
  if (!e.meta.onboardingFini) {
    out.push({ cle: 'config', titre: AUJOURDHUI.configReprendre(Math.min(e.meta.onboardingEtape + 1, TOTAL_ETAPES_ONBOARDING), TOTAL_ETAPES_ONBOARDING), sous: 'Reprendre là où tu t’es arrêté.', lien: `/bienvenue/${e.meta.onboardingEtape}` });
  }
  if (!dansCycle(p, jour)) {
    if (jour > p.fin && !e.cycles.some((c) => c.debut > p.fin)) out.push({ cle: 'remise', titre: 'Remise des clés', sous: 'Configure ton Cycle 2.', lien: '/remise' });
    return out;
  }
  const rit = p.rituels;
  if (rit.plansFete === jour) out.push({ cle: 'plans', titre: 'Prépare tes plans de fête', sous: '24/12, 25/12, 31/12.', lien: '/fete' });
  if (estFete(e, jour)) {
    const plan = e.plansFete.find((x) => x.date === jour);
    const apres16 = apresHeureLogique(horloge.value, '16:00', e.reglages.basculeJour);
    out.push({ cle: 'fete', titre: plan && apres16 ? 'Relis ton plan de fête' : 'Mode fête', sous: plan ? AUJOURDHUI.feteCarte : 'Écris ton plan de fête (2 min).', lien: `/fete/${jour}` });
  }
  if (rit.nouvelleAnnee === jour && !e.meta.nouvelAn.fait) out.push({ cle: 'na', titre: 'Rituel Nouvelle Année', sous: 'Nouvelle année, nouvelle version.', lien: '/nouvel-an' });
  if (rit.bilan41 && jour >= rit.bilan41 && !e.meta.bilan41?.fait) out.push({ cle: 'b41', titre: 'Bilan 41', sous: 'Tous tes chiffres, ce que tu gardes, ce que tu lâches.', lien: '/bilan41' });
  if (rit.remiseCles === jour && !e.meta.remisesFaites.includes(p.id)) out.push({ cle: 'remise', titre: 'Remise des clés', sous: 'Coffre déverrouillé. Cycle 2.', lien: '/remise' });
  if (jourSemaine(jour) === 0 && !e.bilans.some((b) => b.lundi === lundiDe(jour))) out.push({ cle: 'dim', titre: 'Bilan du dimanche', sous: '10 minutes pour régler la semaine.', lien: '/dimanche' });
  const demain = ajouterJours(jour, 1);
  for (const pr of e.promesses.filter((x) => x.statut === 'ouverte' && x.echeance === demain)) {
    out.push({ cle: `pr-${pr.id}`, titre: PROMESSES_TEXTE.demain(pr.a, pr.quoi), sous: 'Tenir, ou prévenir à temps.', lien: '/outils/promesses' });
  }
  return out;
}

export function RendezVous() {
  const liste = rendezVousDuJour();
  if (!liste.length) return null;
  return (
    <section aria-label="Rendez-vous du jour" class="mb">
      {liste.map((r) => (
        <a key={r.cle} class="carte or-bord lien-ligne" style={{ borderBottom: '1px solid rgba(245,179,1,.55)' }} href={`#${r.lien}`}>
          <span class="grow">
            <span style={{ display: 'block' }}>{r.titre}</span>
            {r.sous && <span class="muted petit" style={{ display: 'block', fontWeight: 400 }}>{r.sous}</span>}
          </span>
          <IcoInfo />
        </a>
      ))}
    </section>
  );
}

/** Hier : activité mais pas de bilan → une question pour rattraper. */
export function RattrapageHier() {
  const e = etat.value;
  const jour = aujourdhui.value;
  const hier = ajouterJours(jour, -1);
  const jh = e.journees[hier];
  if (!jh || !aUneAction(jh) || jh.piliers.clean !== 'rien' || jh.ecart) return null;
  if (hier < prog.value.debut && hier < e.cycles[0].debut) return null;
  const joker = peutUtiliserJoker(e, hier, jour);
  return (
    <section class="carte braise-bord" aria-label={AUJOURDHUI.hierClean}>
      <h2>{AUJOURDHUI.hierClean}</h2>
      <p class="muted">{AUJOURDHUI.hierCleanSous}</p>
      <div class="duo">
        <button
          type="button"
          class="btn"
          onClick={() => {
            vibrer(15);
            maj((x) => {
              assurerJournee(x, hier);
              declarerClean(x, hier);
            });
          }}
        >
          Oui, clean
        </button>
        <button
          type="button"
          class="btn"
          onClick={() => {
            maj((x) => declarerEcart(x, hier));
            aller(`/ecart/${hier}`);
          }}
        >
          Écart
        </button>
      </div>
      {joker && <p class="muted petit mt">Tu peux aussi poser un joker pour hier depuis Parcours.</p>}
    </section>
  );
}
