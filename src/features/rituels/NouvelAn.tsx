// Rituel Nouvelle Année (1er janvier).
import { useState } from 'preact/hooks';
import { etat, maj } from '../../store/state';
import { EcranTitre, Pied, Progression } from '../../ui/composants';
import { celebrer } from '../../ui/feedback';
import { aller } from '../../router';

export function NouvelAn() {
  const e = etat.value;
  const [n, setN] = useState(0);
  const [lettre, setLettre] = useState(e.lettre2027);
  const [jeSuis, setJeSuis] = useState<[string, string, string]>([...e.reglages.jeSuis]);
  const prenom = e.reglages.prenom || 'toi';
  const finir = () => {
    maj((x) => {
      x.lettre2027 = lettre;
      if (!x.meta.nouvelAn.fait) x.meta.nouvelAn.jeSuisAvant = [...x.reglages.jeSuis];
      x.reglages.jeSuis = jeSuis;
      x.meta.nouvelAn.fait = true;
    });
    celebrer();
    aller('/aujourdhui');
  };
  return (
    <>
      <EcranTitre titre="Nouvelle année" retour="/aujourdhui" />
      <Progression n={n} total={4} />
      {n === 0 && (
        <section class="centre apparaitre">
          <h1 class="or" style={{ fontSize: '34px', marginTop: '40px' }}>
            Nouvelle année, nouvelle version.
          </h1>
          <p class="grand-texte mt">Tu as traversé décembre. Prends 5 minutes pour la suite.</p>
        </section>
      )}
      {n === 1 && (
        <section>
          <h2>Lettre à {prenom} du 31 décembre 2027</h2>
          <p class="muted">Ce que tu veux lui dire. Elle reste dans l’appli.</p>
          <textarea style={{ minHeight: '240px' }} value={lettre} onInput={(ev) => setLettre(ev.currentTarget.value)} aria-label="Lettre" />
        </section>
      )}
      {n === 2 && (
        <section>
          <h2>Tes 3 « Je suis… » pour 2027</h2>
          {jeSuis.map((t, i) => (
            <label class="champ" key={i}>
              <span>Phrase {i + 1}</span>
              <input
                type="text"
                value={t}
                onInput={(ev) => {
                  const c = [...jeSuis] as [string, string, string];
                  c[i] = ev.currentTarget.value;
                  setJeSuis(c);
                }}
              />
            </label>
          ))}
        </section>
      )}
      {n === 3 && (
        <section>
          <h2>Tes objectifs 2027</h2>
          <ul>
            <li>Personnel : jeûner · épargner · être propre · être cohérent.</li>
            <li>Professionnel : {e.reglages.chantiers.map((c) => c.nom).join(' · ')}.</li>
            <li>Social : construire ta crédibilité · rester focus solo.</li>
          </ul>
          <a class="lien-ligne" href="#/parcours/objectifs">
            Voir tes chiffres
          </a>
        </section>
      )}
      <Pied>
        <button type="button" class="btn-principal" onClick={() => (n >= 3 ? finir() : setN(n + 1))}>
          {n >= 3 ? 'Terminer' : 'Suivant'}
        </button>
      </Pied>
    </>
  );
}
