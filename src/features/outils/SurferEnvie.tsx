// Surfer l'envie : 10 minutes guidées, 5 consignes (une toutes les 2 min).
import { useEffect, useState } from 'preact/hooks';
import { etat, maj } from '../../store/state';
import { nouvelId } from '../../store/actions';
import { baisseMoyenneEnvie } from '../../engine/stats';
import { maintenant } from '../../engine/clock';
import { DECLENCHEURS, ENVIE } from '../../content/textes';
import { Curseur, EcranTitre, Pied, Puces } from '../../ui/composants';
import { Anneau } from './Minuteur';
import { formatDuree } from '../../ui/minuterie';
import { son, vibrer } from '../../ui/feedback';
import { aller } from '../../router';
import { lancerMinuterie } from '../../ui/minuterie';

const DUREE = 10 * 60_000;

export function SurferEnvie() {
  const [etape, setEtape] = useState<'avant' | 'vague' | 'apres' | 'fin'>('avant');
  const [avant, setAvant] = useState(6);
  const [apres, setApres] = useState(4);
  const [decl, setDecl] = useState<string | null>(null);
  const [id, setId] = useState<string | null>(null);
  const [debut, setDebut] = useState(0);
  const [, setTic] = useState(0);

  useEffect(() => {
    if (etape !== 'vague') return;
    const t = setInterval(() => setTic((x) => x + 1), 500);
    return () => clearInterval(t);
  }, [etape]);

  const ecoule = etape === 'vague' ? maintenant().getTime() - debut : 0;
  const idx = Math.min(4, Math.floor(ecoule / 120_000));
  useEffect(() => {
    if (etape === 'vague' && idx > 0) vibrer(20);
  }, [idx, etape]);
  useEffect(() => {
    if (etape === 'vague' && ecoule >= DUREE) {
      son('fin', true);
      vibrer([200, 100, 200]);
      setEtape('apres');
    }
  });

  const lancer = () => {
    const nid = nouvelId('e');
    setId(nid);
    maj((x) => {
      x.envies.push({ id: nid, debut: maintenant().toISOString(), avant, apres: null, declencheur: decl ?? '', issue: 'abandon' });
    });
    setDebut(maintenant().getTime());
    setEtape('vague');
  };

  const enregistrer = () => {
    maj((x) => {
      const en = x.envies.find((y) => y.id === id);
      if (en) {
        en.apres = apres;
        en.issue = 'passee';
      }
    });
    setEtape('fin');
  };

  if (etape === 'avant') {
    return (
      <>
        <EcranTitre titre={ENVIE.titre} retour="/aujourdhui" />
        <p class="grand-texte">{ENVIE.intro}</p>
        <h2 class="mt">{ENVIE.niveau}</h2>
        <Curseur libelle={ENVIE.niveau} valeur={avant} onChange={setAvant} />
        <h2>{ENVIE.declencheur}</h2>
        <Puces libelle={ENVIE.declencheur} options={DECLENCHEURS} valeur={decl} onChange={setDecl} />
        <Pied>
          <button type="button" class="btn-principal" onClick={lancer} data-testid="envie-lancer">
            {ENVIE.demarrer}
          </button>
        </Pied>
      </>
    );
  }

  if (etape === 'vague') {
    const restant = Math.max(0, DUREE - ecoule);
    return (
      <>
        <EcranTitre titre={ENVIE.titre} retour="/aujourdhui" />
        <Anneau restant={restant} total={DUREE} texte={formatDuree(restant)} />
        <p class="consigne apparaitre" key={idx} aria-live="polite">
          {ENVIE.consignes[idx]}
        </p>
        <Pied>
          <button type="button" class="btn plein" onClick={() => setEtape('apres')}>
            {ENVIE.terminerTot}
          </button>
        </Pied>
      </>
    );
  }

  if (etape === 'apres') {
    return (
      <>
        <EcranTitre titre={ENVIE.titre} retour="/aujourdhui" />
        <h2>{ENVIE.apres}</h2>
        <Curseur libelle={ENVIE.apres} valeur={apres} onChange={setApres} />
        <Pied>
          <button type="button" class="btn-principal" onClick={enregistrer}>
            {ENVIE.enregistrer}
          </button>
        </Pied>
      </>
    );
  }

  const stats = baisseMoyenneEnvie(etat.value);
  return (
    <>
      <EcranTitre titre={ENVIE.titre} retour="/aujourdhui" />
      {apres >= 7 ? (
        <section class="carte nuit">
          <p class="grand-texte">{ENVIE.encore}</p>
          <div class="pile mt">
            <a class="btn plein" href="#/outils/sos">
              SOS
            </a>
            <button
              type="button"
              class="btn plein"
              onClick={() => {
                lancerMinuterie(10, 'Marche · 10 min', 'bouger');
                aller('/outils/minuteur');
              }}
            >
              {ENVIE.marcher}
            </button>
          </div>
        </section>
      ) : (
        <section class="carte or-bord">
          <p class="grand-texte">{ENVIE.bravo}</p>
          <p class="muted">
            {avant} → {apres}
          </p>
        </section>
      )}
      {stats.n >= 3 && (
        <section class="carte">
          <p>{ENVIE.moyenne(String(stats.baisse).replace('.', ','), stats.n)}</p>
        </section>
      )}
      <Pied>
        <button type="button" class="btn-principal" onClick={() => aller('/aujourdhui')}>
          OK
        </button>
      </Pied>
    </>
  );
}
