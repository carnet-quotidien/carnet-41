// Onglet Parcours : grille, chiffres, objectifs 2027, chantiers, bilans, réglages.
import { aujourdhui, etat, maj, prog, repares } from '../../store/state';
import { chaine, plusLongueChaine, totalClean, totalPleins, totalTenus } from '../../engine/scoring';
import { solde, formatF } from '../../engine/coffre';
import { blocsParChantier, coherence, compteJeunes, joursPropre, minutesParChantier, paroleTenue, pct, statsSemaine } from '../../engine/stats';
import { ajouterJours, dureeCycle, formatDateCourte, lundiDe } from '../../engine/dates';
import { Barre, EcranTitre, Stat } from '../../ui/composants';
import { IcoInfo } from '../../ui/icones';
import { Grille } from './Grille';
import type { ComponentChildren } from 'preact';

function Lien({ href, children }: { href: string; children: ComponentChildren }) {
  return (
    <a class="lien-ligne" href={`#${href}`}>
      <span>{children}</span>
      <IcoInfo />
    </a>
  );
}

export function Chiffres() {
  const e = etat.value;
  const p = prog.value;
  const jour = aujourdhui.value;
  const duree = dureeCycle(p);
  const minutes = minutesParChantier(e, p.debut, p.fin);
  const max = Math.max(60, ...Object.values(minutes));
  const jeunes = compteJeunes(e, p.debut, p.fin);
  const semaines: { lundi: string; sport: number }[] = [];
  for (let l = lundiDe(p.debut); l <= p.fin && l <= jour; l = ajouterJours(l, 7)) semaines.push({ lundi: l, sport: statsSemaine(e, l, jour).sport });
  return (
    <>
      <div class="stats">
        <Stat valeur={`${totalTenus(e, p.debut, p.fin)}/${duree}`} libelle="jours tenus" />
        <Stat valeur={totalPleins(e, p.debut, p.fin)} libelle="jours pleins" />
        <Stat valeur={totalClean(e, p.debut, p.fin)} libelle="jours clean" />
        <Stat valeur={plusLongueChaine(e, jour, repares.value)} libelle={`plus longue chaîne (en cours : ${chaine(e, jour, repares.value)})`} />
        <Stat valeur={pct(coherence(e, p.debut, p.fin))} libelle="cohérence (Ma 1 chose)" />
        <Stat valeur={pct(paroleTenue(e, jour))} libelle="parole tenue" />
        <Stat valeur={`${jeunes.complet} + ${jeunes.partiel}`} libelle="jeûnes complets + partiels" />
        <Stat valeur={formatF(solde(e.mouvements))} libelle="au coffre" />
      </div>
      <section class="carte mt barres">
        <h2>Minutes par chantier</h2>
        {e.reglages.chantiers.map((c) => (
          <div class="ligne-barre" key={c.id}>
            <div class="ligne-h espace">
              <span>{c.nom}</span>
              <span class="chiffre">{minutes[c.id] ?? 0} min</span>
            </div>
            <Barre pct={((minutes[c.id] ?? 0) / max) * 100} blanc={c.id !== 'livre'} />
          </div>
        ))}
      </section>
      <section class="carte">
        <h2>Séances de sport par semaine</h2>
        <ul class="liste">
          {semaines.map((s) => (
            <li key={s.lundi}>
              <span class="grow">Semaine du {formatDateCourte(s.lundi)}</span>
              <span class="chiffre">{s.sport}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

export function Objectifs2027() {
  const e = etat.value;
  const p = prog.value;
  const jour = aujourdhui.value;
  const min = minutesParChantier(e, p.debut, p.fin);
  const blocs = blocsParChantier(e, p.debut, p.fin);
  const j = compteJeunes(e, p.debut, p.fin);
  const s = solde(e.mouvements);
  const focus = e.bilans.filter((b) => b.focusSolo !== null);
  const lignes: [string, string, string][] = [
    ['Jeûner', 'Module Jeûne', `${j.complet} complets · ${j.partiel} partiels`],
    ['Épargner', 'Coffre', `${formatF(s)} · ${e.reglages.coffre.objectif ? Math.round((s / e.reglages.coffre.objectif) * 100) : 0} %`],
    ['Être propre', 'Piliers Propre et Clean', `${joursPropre(e, p.debut, p.fin)} jours Propre · ${totalClean(e, p.debut, p.fin)} jours clean`],
    ['Être cohérent', 'Ma 1 chose', pct(coherence(e, p.debut, p.fin))],
    ...e.reglages.chantiers.map((c): [string, string, string] => [`Produire : ${c.nom}`, `Chantier ${c.nom}`, `${min[c.id] ?? 0} min · ${blocs[c.id] ?? 0} blocs${c.livre ? ' · livré ✓' : ''}`]),
    ['Crédibilité sociale', 'Promesses', `parole tenue ${pct(paroleTenue(e, jour))}`],
    ['Ne pas se lier', 'Contrat 41 + bilan', focus.length ? `${focus.filter((b) => b.focusSolo).length}/${focus.length} semaines focus solo` : '—'],
  ];
  return (
    <>
      <EcranTitre titre="Mes objectifs 2027" retour="/parcours" />
      <table class="tableau">
        <thead>
          <tr>
            <th>Objectif</th>
            <th>Mesure</th>
          </tr>
        </thead>
        <tbody>
          {lignes.map(([o, ou, m]) => (
            <tr key={o}>
              <td>
                <strong>{o}</strong>
                <br />
                <span class="muted petit">{ou}</span>
              </td>
              <td>{m}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

export function Chantiers() {
  const e = etat.value;
  const min = minutesParChantier(e, prog.value.debut, prog.value.fin);
  return (
    <>
      <EcranTitre titre="Chantiers" retour="/parcours" />
      <p class="muted">3 chantiers maximum. Un seul livrable chacun pour le {formatDateCourte(prog.value.fin)}. Toute nouvelle idée va au Parking.</p>
      {e.reglages.chantiers.map((c, i) => (
        <section class="carte" key={c.id}>
          <h2>{c.nom}</h2>
          <p>
            <span class="muted">Livrable : </span>
            {c.livrable || <span class="muted">à écrire dans Réglages</span>}
          </p>
          <p class="muted">{min[c.id] ?? 0} min</p>
          <label class="interrupteur">
            <span>Livré</span>
            <input type="checkbox" checked={c.livre} onChange={(ev) => maj((x) => void (x.reglages.chantiers[i].livre = ev.currentTarget.checked))} />
          </label>
          <label class="champ mt">
            <span>Note d’avancement</span>
            <input type="text" value={c.note} onChange={(ev) => maj((x) => void (x.reglages.chantiers[i].note = ev.currentTarget.value))} />
          </label>
        </section>
      ))}
    </>
  );
}

export function Bilans() {
  const e = etat.value;
  const bilans = [...e.bilans].sort((a, b) => (a.lundi < b.lundi ? 1 : -1));
  return (
    <>
      <EcranTitre titre="Bilans du dimanche" retour="/parcours" />
      {bilans.length === 0 && <p class="muted">Ton premier bilan arrive dimanche.</p>}
      {bilans.map((b) => (
        <section class="carte" key={b.lundi}>
          <h2>Semaine du {formatDateCourte(b.lundi)}</h2>
          {b.marche && <p>✓ {b.marche}</p>}
          {(b.bloque.length > 0 || b.blocageTexte) && (
            <p class="muted">
              Bloqué : {b.bloque.join(', ')} {b.blocageTexte}
            </p>
          )}
          {b.recompense && <p>Récompense : {b.recompense}</p>}
          {b.semainePlancher && <p class="muted">Semaine plancher choisie.</p>}
          {b.focusSolo !== null && <p class="muted">Focus solo : {b.focusSolo ? 'oui' : 'non'}</p>}
        </section>
      ))}
    </>
  );
}

export function Parcours({ vue }: { vue?: string }) {
  if (vue === 'objectifs') return <Objectifs2027 />;
  if (vue === 'chantiers') return <Chantiers />;
  if (vue === 'bilans') return <Bilans />;
  const p = prog.value;
  return (
    <>
      <div class="ecran-titre">
        <h1>Parcours</h1>
      </div>
      <section class="carte">
        <h2>{p.nom}</h2>
        <Grille p={p} />
      </section>
      <Chiffres />
      <nav class="carte" aria-label="Parcours">
        <Lien href="/parcours/objectifs">Mes objectifs 2027</Lien>
        <Lien href="/parcours/chantiers">Chantiers</Lien>
        <Lien href="/parcours/bilans">Bilans du dimanche</Lien>
        <Lien href="/parcours/rappels">Rappels (calendrier)</Lien>
        <Lien href="/parcours/reglages">Réglages</Lien>
        <Lien href="/parcours/donnees">Données</Lien>
        <Lien href="/parcours/aide">Comment ça marche</Lien>
        <Lien href="/parcours/sources">Sources</Lien>
      </nav>
    </>
  );
}
