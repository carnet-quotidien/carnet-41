// Minuteur visuel (anneau qui se vide) contre la cécité temporelle.
import { useState } from 'preact/hooks';
import { aujourdhui, etat, maj, montrerToast } from '../../store/state';
import { enregistrerBouger, enregistrerMinutesCreer, chantierDuJour } from '../../store/actions';
import { bonusVisibles } from '../../engine/scoring';
import { dateLogique } from '../../engine/dates';
import { maintenant } from '../../engine/clock';
import { MINUTEUR_TEXTE } from '../../content/textes';
import { EcranTitre } from '../../ui/composants';
import { arreterMinuterie, formatDuree, lancerMinuterie, minuterie, restantMs, surFin, terminee, type MinuterieActive } from '../../ui/minuterie';
import { celebrer } from '../../ui/feedback';

/** À la fin (même si l'écran a changé) : les minutes comptent. */
function compter(m: MinuterieActive, minutes: number): void {
  const e = etat.value;
  const jour = dateLogique(maintenant(), e.reglages.basculeJour);
  const permis = bonusVisibles(e, jour);
  if (m.pour === 'creer' && m.chantierId) maj((x) => enregistrerMinutesCreer(x, jour, m.chantierId!, minutes, permis));
  if (m.pour === 'bouger') maj((x) => enregistrerBouger(x, jour, minutes, permis));
}

surFin.push((m) => {
  compter(m, m.dureeMin);
  if (m.dureeMin >= 50 && m.pour === 'creer') celebrer();
});

export function Anneau({ restant, total, texte }: { restant: number; total: number; texte: string }) {
  const r = 120;
  const c = 2 * Math.PI * r;
  const frac = total > 0 ? restant / total : 0;
  return (
    <svg class="anneau" viewBox="0 0 300 300" role="img" aria-label={`Reste ${texte}`}>
      <circle class="fond-anneau" cx="150" cy="150" r={r} fill="none" stroke-width="22" />
      <circle
        class="progres"
        cx="150"
        cy="150"
        r={r}
        fill="none"
        stroke-width="22"
        stroke-linecap="round"
        stroke-dasharray={c}
        stroke-dashoffset={c * (1 - frac)}
        transform="rotate(-90 150 150)"
      />
      <text x="150" y="165" text-anchor="middle" font-size="52">
        {texte}
      </text>
    </svg>
  );
}

export function Minuteur() {
  const e = etat.value;
  const jour = aujourdhui.value;
  const [duree, setDuree] = useState(25);
  const [pour, setPour] = useState<string>(chantierDuJour(e, jour));
  const m = minuterie.value;
  const fin = terminee.value;

  if (m) {
    const restant = restantMs();
    return (
      <>
        <EcranTitre titre={MINUTEUR_TEXTE.titre} retour="/outils" />
        <p class="centre muted">{m.libelle}</p>
        <Anneau restant={restant} total={m.dureeMin * 60_000} texte={formatDuree(restant)} />
        {m.pour === 'bouger' && <p class="centre muted">{MINUTEUR_TEXTE.playlist}</p>}
        <button
          type="button"
          class="btn plein"
          onClick={() => {
            const a = arreterMinuterie();
            if (a) {
              const faites = Math.floor((maintenant().getTime() - a.debut) / 60_000);
              if (faites >= 2) {
                compter(a, faites);
                montrerToast(`${faites} min comptées.`);
              }
            }
          }}
        >
          {MINUTEUR_TEXTE.arreter}
        </button>
      </>
    );
  }

  const options = [
    ...e.reglages.chantiers.map((c) => ({ v: c.id, l: c.nom })),
    { v: 'bouger', l: 'Bouger' },
    { v: 'libre', l: 'Libre' },
  ];

  return (
    <>
      <EcranTitre titre={MINUTEUR_TEXTE.titre} retour="/outils" />
      {fin && (
        <div class="carte or-bord apparaitre">
          <p class="grand-texte">
            {MINUTEUR_TEXTE.fini} {fin.pour !== 'libre' ? `${fin.dureeMin} min comptées.` : ''}
          </p>
        </div>
      )}
      <Anneau restant={duree * 60_000} total={duree * 60_000} texte={`${duree}:00`} />
      <div class="trio">
        {[10, 25, 50].map((d) => (
          <button type="button" key={d} class="puce" aria-pressed={duree === d} onClick={() => setDuree(d)}>
            {d} min
          </button>
        ))}
      </div>
      <p class="mt">
        <strong>Pour quoi ?</strong>
      </p>
      <div class="puces">
        {options.map((o) => (
          <button type="button" key={o.v} class="puce" aria-pressed={pour === o.v} onClick={() => setPour(o.v)}>
            {o.l}
          </button>
        ))}
      </div>
      {pour === 'bouger' && <p class="muted">{MINUTEUR_TEXTE.playlist}</p>}
      {duree === 50 && e.reglages.chantiers.some((c) => c.id === pour) && <p class="muted">Un bloc de 50 min = bonus Créer.</p>}
      <button
        type="button"
        class="btn-principal mt"
        onClick={() => {
          const chantier = e.reglages.chantiers.find((c) => c.id === pour);
          if (chantier) lancerMinuterie(duree, `${chantier.nom} · ${duree} min`, 'creer', chantier.id);
          else if (pour === 'bouger') lancerMinuterie(duree, `Bouger · ${duree} min`, 'bouger');
          else lancerMinuterie(duree, `Minuteur · ${duree} min`, 'libre');
        }}
      >
        {MINUTEUR_TEXTE.lancer}
      </button>
    </>
  );
}
