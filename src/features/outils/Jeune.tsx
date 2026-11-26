// Module Jeûne : règles (annexe D), réglages, prochaines dates.
import { aujourdhui, etat, maj, prog } from '../../store/state';
import { joursDeJeune } from '../../engine/scoring';
import { ajouterJours, formatDateLongue, nomJour } from '../../engine/dates';
import { REGLES_JEUNE } from '../../content/jeune';
import { EcranTitre } from '../../ui/composants';

export function ReglagesJeune() {
  const r = etat.value.reglages.jeune;
  return (
    <>
      <label class="interrupteur">
        <span>Jeûne actif</span>
        <input type="checkbox" checked={r.actif} onChange={(ev) => maj((e) => void (e.reglages.jeune.actif = ev.currentTarget.checked))} />
      </label>
      <p class="mt">
        <strong>Jour de la semaine</strong>
      </p>
      <div class="puces">
        {[1, 2, 3, 4, 5, 6, 0].map((d) => (
          <button type="button" key={d} class="puce" aria-pressed={r.jourSemaine === d} onClick={() => maj((e) => void (e.reglages.jeune.jourSemaine = d))}>
            {nomJour(d)}
          </button>
        ))}
      </div>
      <p>
        <strong>Type</strong>
      </p>
      <div class="puces">
        <button type="button" class="puce" aria-pressed={r.type === 'eau'} onClick={() => maj((e) => void (e.reglages.jeune.type = 'eau'))}>
          Avec eau (recommandé)
        </button>
        <button type="button" class="puce" aria-pressed={r.type === 'sec'} onClick={() => maj((e) => void (e.reglages.jeune.type = 'sec'))}>
          Sec
        </button>
      </div>
      <label class="champ">
        <span>Heure de rupture</span>
        <input
          type="time"
          value={r.rupture}
          onChange={(ev) =>
            maj((e) => {
              e.reglages.jeune.rupture = ev.currentTarget.value || '18:00';
              e.meta.icsAJour = false;
            })
          }
        />
      </label>
    </>
  );
}

export function Jeune() {
  const e = etat.value;
  const jour = aujourdhui.value;
  const prochains = joursDeJeune(e, jour, ajouterJours(jour, 45)).filter((d) => d <= prog.value.fin).slice(0, 4);
  return (
    <>
      <EcranTitre titre="Jeûne" retour="/outils" />
      <section class="carte">
        <h2>Règles</h2>
        <ul>
          {REGLES_JEUNE.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </section>
      <section class="carte">
        <h2>Prochains jeûnes</h2>
        {e.reglages.jeune.jourSemaine === null ? (
          <p class="muted">Choisis un jour ci-dessous.</p>
        ) : prochains.length ? (
          <ul>
            {prochains.map((d) => (
              <li key={d}>{formatDateLongue(d)}</li>
            ))}
          </ul>
        ) : (
          <p class="muted">Aucun pour l’instant (jamais avant le 8e jour clean, jamais un jour de fête).</p>
        )}
      </section>
      <section class="carte">
        <h2>Réglages</h2>
        <ReglagesJeune />
      </section>
    </>
  );
}
