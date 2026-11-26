// Bilan 41 (avant-dernier jour) + rapport imprimable.
import { useState } from 'preact/hooks';
import { aujourdhui, etat, maj, prog, repares } from '../../store/state';
import { plusLongueChaine, totalClean, totalPleins, totalTenus } from '../../engine/scoring';
import { formatF, solde } from '../../engine/coffre';
import { coherence, compteJeunes, minutesParChantier, paroleTenue, pct } from '../../engine/stats';
import { dureeCycle, formatDateLongue } from '../../engine/dates';
import { EcranTitre, Pied, Progression, Stat } from '../../ui/composants';
import { Grille } from '../parcours/Grille';
import { Objectifs2027 } from '../parcours/Parcours';
import { celebrer } from '../../ui/feedback';
import { aller } from '../../router';

function Chiffres41() {
  const e = etat.value;
  const p = prog.value;
  const jour = aujourdhui.value;
  const j = compteJeunes(e, p.debut, p.fin);
  return (
    <div class="stats">
      <Stat valeur={`${totalTenus(e, p.debut, p.fin)}/${dureeCycle(p)}`} libelle="jours tenus" />
      <Stat valeur={totalPleins(e, p.debut, p.fin)} libelle="jours pleins" />
      <Stat valeur={totalClean(e, p.debut, p.fin)} libelle="jours clean" />
      <Stat valeur={plusLongueChaine(e, jour, repares.value)} libelle="plus longue chaîne" />
      <Stat valeur={pct(coherence(e, p.debut, p.fin))} libelle="cohérence" />
      <Stat valeur={pct(paroleTenue(e, jour))} libelle="parole tenue" />
      <Stat valeur={`${j.complet} + ${j.partiel}`} libelle="jeûnes" />
      <Stat valeur={formatF(solde(e.mouvements))} libelle="au coffre" />
    </div>
  );
}

export function Bilan41() {
  const e = etat.value;
  const b = e.meta.bilan41 ?? { garde: ['', '', ''], lache: [''], projetRetenu: null, fait: false };
  const [n, setN] = useState(0);
  const [garde, setGarde] = useState<string[]>([...b.garde, '', '', ''].slice(0, 3));
  const [lache, setLache] = useState(b.lache.join(', '));
  const [projet, setProjet] = useState<string | null>(b.projetRetenu);
  const boite = e.parking.filter((x) => x.statut === 'boite2027' || (x.type === 'idee' && x.statut === 'ouvert'));
  const enregistrer = (fait: boolean) =>
    maj((x) => {
      x.meta.bilan41 = { garde: garde.map((s) => s.trim()).filter(Boolean), lache: lache.split(',').map((s) => s.trim()).filter(Boolean), projetRetenu: projet, fait };
    });
  const min = minutesParChantier(e, prog.value.debut, prog.value.fin);
  return (
    <>
      <EcranTitre titre="Bilan 41" retour="/aujourdhui" />
      <Progression n={n} total={4} />
      {n === 0 && (
        <section>
          <h2>Tous tes chiffres</h2>
          <Chiffres41 />
          <div class="carte mt">
            <Grille p={prog.value} lien={false} />
          </div>
        </section>
      )}
      {n === 1 && (
        <section>
          <h2>Tes chantiers</h2>
          {e.reglages.chantiers.map((c, i) => (
            <div class="carte" key={c.id}>
              <h3>{c.nom}</h3>
              <p class="muted">{c.livrable || 'Livrable non écrit'} · {min[c.id] ?? 0} min</p>
              <label class="interrupteur">
                <span>Livré</span>
                <input type="checkbox" checked={c.livre} onChange={(ev) => maj((x) => void (x.reglages.chantiers[i].livre = ev.currentTarget.checked))} />
              </label>
            </div>
          ))}
        </section>
      )}
      {n === 2 && (
        <section>
          <h2>Les 3 habitudes que tu gardes</h2>
          {garde.map((g, i) => (
            <label class="champ" key={i}>
              <span>Habitude {i + 1}</span>
              <input
                type="text"
                value={g}
                onInput={(ev) => {
                  const c = [...garde];
                  c[i] = ev.currentTarget.value;
                  setGarde(c);
                }}
              />
            </label>
          ))}
          <label class="champ">
            <span>Ce que tu lâches</span>
            <input type="text" value={lache} onInput={(ev) => setLache(ev.currentTarget.value)} />
          </label>
        </section>
      )}
      {n === 3 && (
        <section>
          <h2>Tri final du Parking à idées</h2>
          <p class="muted">Au maximum 1 nouveau projet retenu pour le trimestre.</p>
          {boite.length === 0 && <p class="muted">Aucune idée en attente.</p>}
          {boite.map((x) => (
            <label class="coche" key={x.id}>
              <input type="radio" name="projet" checked={projet === x.id} onChange={() => setProjet(x.id)} />
              <span>{x.texte}</span>
            </label>
          ))}
          {projet && (
            <button type="button" class="btn-fantome" onClick={() => setProjet(null)}>
              Aucun nouveau projet
            </button>
          )}
          <a class="btn plein mt" href="#/bilan41/rapport" onClick={() => enregistrer(e.meta.bilan41?.fait ?? false)}>
            Rapport imprimable
          </a>
        </section>
      )}
      <Pied>
        <button
          type="button"
          class="btn-principal"
          onClick={() => {
            if (n < 3) return setN(n + 1);
            enregistrer(true);
            celebrer();
            aller('/aujourdhui');
          }}
        >
          {n < 3 ? 'Suivant' : 'Terminer le bilan'}
        </button>
      </Pied>
    </>
  );
}

export function Rapport() {
  const e = etat.value;
  const p = prog.value;
  const b = e.meta.bilan41;
  const projet = b?.projetRetenu ? e.parking.find((x) => x.id === b.projetRetenu)?.texte : null;
  return (
    <>
      <div class="ligne-h espace pas-imprimer mb">
        <a class="btn" href="#/bilan41">
          Retour
        </a>
        <button type="button" class="btn or" onClick={() => window.print()}>
          Imprimer
        </button>
      </div>
      <h1>
        {e.reglages.nomAppli} · Bilan
      </h1>
      <p class="muted">
        {formatDateLongue(p.debut, true)} → {formatDateLongue(p.fin, true)}
      </p>
      <Chiffres41 />
      <div class="carte mt">
        <Grille p={p} lien={false} />
      </div>
      <section class="carte">
        <h2>Chantiers</h2>
        <ul>
          {e.reglages.chantiers.map((c) => (
            <li key={c.id}>
              {c.nom} : {c.livrable || '—'} · {c.livre ? 'livré ✓' : 'pas livré'}
              {c.note ? ` · ${c.note}` : ''}
            </li>
          ))}
        </ul>
      </section>
      {b && (
        <section class="carte">
          <h2>Je garde</h2>
          <ul>
            {b.garde.map((g) => (
              <li key={g}>{g}</li>
            ))}
          </ul>
          {b.lache.length > 0 && <p>Je lâche : {b.lache.join(', ')}</p>}
          <p>Nouveau projet retenu : {projet ?? 'aucun'}</p>
        </section>
      )}
      <Objectifs2027 />
    </>
  );
}
