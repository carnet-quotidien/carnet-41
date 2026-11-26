// Démarrer (2 min) : contre le blocage au démarrage.
import { useEffect, useState } from 'preact/hooks';
import { aujourdhui, etat, maj, montrerToast } from '../../store/state';
import { chantierDuJour, enregistrerMinutesCreer } from '../../store/actions';
import { bonusVisibles } from '../../engine/scoring';
import { DEMARRER_TEXTE } from '../../content/textes';
import { EcranTitre } from '../../ui/composants';
import { Anneau } from './Minuteur';
import { formatDuree, lancerMinuterie } from '../../ui/minuterie';
import { son, vibrer } from '../../ui/feedback';
import { aller } from '../../router';
import { maintenant } from '../../engine/clock';

export function Demarrer() {
  const e = etat.value;
  const jour = aujourdhui.value;
  const [chantier, setChantier] = useState<string | null>(chantierDuJour(e, jour));
  const [tache, setTache] = useState('');
  const [geste, setGeste] = useState('');
  const [debut, setDebut] = useState<number | null>(null);
  const [, setTic] = useState(0);
  const DUREE = 120_000;

  useEffect(() => {
    if (debut === null) return;
    const t = setInterval(() => setTic((x) => x + 1), 250);
    return () => clearInterval(t);
  }, [debut]);

  const ecoule = debut === null ? 0 : maintenant().getTime() - debut;
  const fini = debut !== null && ecoule >= DUREE;
  useEffect(() => {
    if (fini) {
      son('fin', true);
      vibrer([200, 100, 200]);
    }
  }, [fini]);

  const valider = () => {
    if (chantier) maj((x) => enregistrerMinutesCreer(x, jour, chantier, 2, bonusVisibles(x, jour)));
    vibrer(15);
    montrerToast(chantier ? 'Créer : plancher validé.' : 'Validé. Bien démarré.');
    aller('/aujourdhui');
  };

  if (debut !== null) {
    return (
      <>
        <EcranTitre titre={DEMARRER_TEXTE.titre} retour="/outils" />
        <p class="centre grand-texte">{geste || 'Le tout premier geste.'}</p>
        <Anneau restant={Math.max(0, DUREE - ecoule)} total={DUREE} texte={formatDuree(Math.max(0, DUREE - ecoule))} />
        {fini ? (
          <div class="pile">
            <button
              type="button"
              class="btn-principal"
              onClick={() => {
                if (chantier) {
                  maj((x) => enregistrerMinutesCreer(x, jour, chantier, 2, bonusVisibles(x, jour)));
                  const nom = e.reglages.chantiers.find((c) => c.id === chantier)?.nom ?? '';
                  lancerMinuterie(25, `${nom} · 25 min`, 'creer', chantier);
                } else lancerMinuterie(25, `${tache || 'Tâche'} · 25 min`, 'libre');
                aller('/outils/minuteur');
              }}
            >
              {DEMARRER_TEXTE.continuer}
            </button>
            <button type="button" class="btn plein" onClick={valider}>
              {DEMARRER_TEXTE.arreter}
            </button>
          </div>
        ) : (
          <button type="button" class="btn plein" onClick={valider}>
            {DEMARRER_TEXTE.arreter}
          </button>
        )}
      </>
    );
  }

  return (
    <>
      <EcranTitre titre={DEMARRER_TEXTE.titre} retour="/outils" />
      <p>
        <strong>{DEMARRER_TEXTE.quoi}</strong>
      </p>
      <div class="puces">
        {e.reglages.chantiers.map((c) => (
          <button
            type="button"
            key={c.id}
            class="puce"
            aria-pressed={chantier === c.id}
            onClick={() => {
              setChantier(c.id);
              setTache('');
            }}
          >
            {c.nom}
          </button>
        ))}
      </div>
      <label class="champ">
        <span>{DEMARRER_TEXTE.tache}</span>
        <input
          type="text"
          value={tache}
          onInput={(ev) => {
            setTache(ev.currentTarget.value);
            if (ev.currentTarget.value) setChantier(null);
          }}
        />
      </label>
      <label class="champ">
        <span>{DEMARRER_TEXTE.geste}</span>
        <input type="text" value={geste} placeholder={DEMARRER_TEXTE.gesteEx} onInput={(ev) => setGeste(ev.currentTarget.value)} />
      </label>
      <button type="button" class="btn-principal" onClick={() => setDebut(maintenant().getTime())} disabled={!chantier && !tache.trim()}>
        {DEMARRER_TEXTE.go}
      </button>
    </>
  );
}
