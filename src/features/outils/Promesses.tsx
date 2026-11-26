// Promesses : crédibilité sociale. Ajout en 10 secondes.
import { useState } from 'preact/hooks';
import { aujourdhui, etat, maj } from '../../store/state';
import { nouvelId } from '../../store/actions';
import { ajouterJours, formatDateCourte } from '../../engine/dates';
import { paroleTenue, pct } from '../../engine/stats';
import { PROMESSES_TEXTE } from '../../content/textes';
import { EcranTitre } from '../../ui/composants';
import { vibrer } from '../../ui/feedback';
import type { Promesse } from '../../store/schema';

export function Promesses() {
  const e = etat.value;
  const jour = aujourdhui.value;
  const [a, setA] = useState('');
  const [quoi, setQuoi] = useState('');
  const [quand, setQuand] = useState(ajouterJours(jour, 1));
  const ouvertes = e.promesses.filter((p) => p.statut === 'ouverte').sort((x, y) => (x.echeance < y.echeance ? -1 : 1));
  const fermees = e.promesses.filter((p) => p.statut !== 'ouverte');
  const statut = (id: string, s: Promesse['statut']) => {
    maj((x) => void (x.promesses.find((p) => p.id === id)!.statut = s));
    vibrer(15);
  };
  const ajouter = () => {
    if (!a.trim() || !quoi.trim() || !quand) return;
    maj((x) => {
      x.promesses.push({ id: nouvelId('pr'), a: a.trim(), quoi: quoi.trim(), echeance: quand, statut: 'ouverte' });
    });
    setA('');
    setQuoi('');
    vibrer(15);
  };
  return (
    <>
      <EcranTitre titre={PROMESSES_TEXTE.titre} retour="/outils" />
      <p class="grand-texte or">{PROMESSES_TEXTE.stat(pct(paroleTenue(e, jour)))}</p>
      <div class="duo">
        <label class="champ">
          <span>{PROMESSES_TEXTE.a}</span>
          <input type="text" value={a} onInput={(ev) => setA(ev.currentTarget.value)} />
        </label>
        <label class="champ">
          <span>{PROMESSES_TEXTE.quand}</span>
          <input type="date" value={quand} min={jour} onInput={(ev) => setQuand(ev.currentTarget.value)} />
        </label>
      </div>
      <label class="champ">
        <span>{PROMESSES_TEXTE.quoi}</span>
        <input type="text" value={quoi} onInput={(ev) => setQuoi(ev.currentTarget.value)} />
      </label>
      <button type="button" class="btn-principal" onClick={ajouter} disabled={!a.trim() || !quoi.trim()}>
        {PROMESSES_TEXTE.ajouter}
      </button>
      <p class="muted petit mt">{PROMESSES_TEXTE.renegocieeAide}</p>
      {ouvertes.length > 0 && (
        <section class="carte mt">
          <h2>Ouvertes</h2>
          <ul class="liste">
            {ouvertes.map((p) => (
              <li key={p.id} style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                <span>
                  <strong>{p.a}</strong> · {p.quoi}{' '}
                  <span class={p.echeance < jour ? 'or' : 'muted'}>· {formatDateCourte(p.echeance)}</span>
                </span>
                <div class="trio">
                  <button type="button" class="btn" onClick={() => statut(p.id, 'tenue')}>
                    {PROMESSES_TEXTE.tenue}
                  </button>
                  <button type="button" class="btn" onClick={() => statut(p.id, 'renegociee')}>
                    Renégociée
                  </button>
                  <button type="button" class="btn" onClick={() => statut(p.id, 'manquee')}>
                    {PROMESSES_TEXTE.manquee}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
      {fermees.length > 0 && (
        <section class="carte">
          <h2>Fermées</h2>
          <ul class="liste">
            {fermees.map((p) => (
              <li key={p.id}>
                <span class="grow">
                  {p.a} · {p.quoi}
                </span>
                <span class="muted petit">{p.statut === 'tenue' ? 'tenue' : p.statut === 'renegociee' ? 'renégociée' : 'pas tenue'}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
