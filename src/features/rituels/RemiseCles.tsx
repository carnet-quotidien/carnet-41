// Remise des clés (dernier jour) : coffre déverrouillé, puis Cycle 2.
import { useState } from 'preact/hooks';
import { aujourdhui, etat, maj, prog } from '../../store/state';
import { formatF, solde } from '../../engine/coffre';
import { ajouterJours, formatDateLongue } from '../../engine/dates';
import { MODELE_CYCLE_2 } from '../../config/programme';
import { EcranTitre, Pied } from '../../ui/composants';
import { celebrer } from '../../ui/feedback';
import { aller } from '../../router';

export function RemiseCles() {
  const e = etat.value;
  const p = prog.value;
  const jour = aujourdhui.value;
  const fait = e.meta.remisesFaites.includes(p.id);
  const suivant = e.cycles.find((c) => c.debut > p.fin);
  const debutDefaut = MODELE_CYCLE_2.debut > p.fin ? MODELE_CYCLE_2.debut : ajouterJours(p.fin, 1);
  const [debut, setDebut] = useState(debutDefaut);
  const [jours, setJours] = useState(90);
  const [nom, setNom] = useState(p.id === 'cycle-1' ? MODELE_CYCLE_2.nom : `Cycle ${e.cycles.length + 1}`);
  const [objectif, setObjectif] = useState(e.reglages.coffre.objectif + 50000);
  const [bouger, setBouger] = useState(e.reglages.plancherMinutes.bouger);
  const [creer, setCreer] = useState(e.reglages.plancherMinutes.creer);
  const avant = jour < p.fin;

  if (!fait) {
    return (
      <>
        <EcranTitre titre="Remise des clés" retour="/aujourdhui" />
        {avant ? (
          <p class="grand-texte">La remise des clés a lieu le {formatDateLongue(p.fin)}. Encore un peu de patience.</p>
        ) : (
          <>
            <section class="carte or-bord centre apparaitre">
              <p class="muted">Ton coffre</p>
              <div class="solde">{formatF(solde(e.mouvements))}</div>
              <p class="grand-texte mt">Tu l’as construit soir après soir. Il est à toi.</p>
            </section>
            <Pied>
              <button
                type="button"
                class="btn-principal"
                onClick={() => {
                  maj((x) => void x.meta.remisesFaites.push(p.id));
                  celebrer();
                }}
              >
                Déverrouiller le coffre
              </button>
            </Pied>
          </>
        )}
      </>
    );
  }

  if (suivant) {
    return (
      <>
        <EcranTitre titre="Remise des clés" retour="/aujourdhui" />
        <p class="grand-texte">
          {suivant.nom} : du {formatDateLongue(suivant.debut, true)} au {formatDateLongue(suivant.fin, true)}. Même moteur, mêmes piliers.
        </p>
        <a class="btn plein mt" href="#/parcours/rappels">
          Télécharger les rappels du nouveau cycle
        </a>
      </>
    );
  }

  const fin = ajouterJours(debut, Math.max(7, jours) - 1);
  return (
    <>
      <EcranTitre titre="Cycle suivant" retour="/aujourdhui" />
      <p class="muted">Coffre déverrouillé ✓. Configure la suite : mêmes piliers, planchers éventuellement relevés.</p>
      <label class="champ">
        <span>Nom</span>
        <input type="text" value={nom} onInput={(ev) => setNom(ev.currentTarget.value)} />
      </label>
      <div class="duo">
        <label class="champ">
          <span>Début</span>
          <input type="date" value={debut} min={ajouterJours(p.fin, 1)} onInput={(ev) => setDebut(ev.currentTarget.value || debutDefaut)} />
        </label>
        <label class="champ">
          <span>Durée (jours)</span>
          <input type="number" inputMode="numeric" min={7} value={jours} onInput={(ev) => setJours(Number(ev.currentTarget.value) || 90)} />
        </label>
      </div>
      <p class="muted">Fin : {formatDateLongue(fin, true)}</p>
      <label class="champ">
        <span>Nouvel objectif de coffre (F)</span>
        <input type="number" inputMode="numeric" min={0} value={objectif} onInput={(ev) => setObjectif(Number(ev.currentTarget.value) || 0)} />
      </label>
      <div class="duo">
        <label class="champ">
          <span>Plancher Bouger (min)</span>
          <input type="number" inputMode="numeric" min={2} max={60} value={bouger} onInput={(ev) => setBouger(Number(ev.currentTarget.value) || 10)} />
        </label>
        <label class="champ">
          <span>Plancher Créer (min)</span>
          <input type="number" inputMode="numeric" min={2} max={60} value={creer} onInput={(ev) => setCreer(Number(ev.currentTarget.value) || 10)} />
        </label>
      </div>
      <Pied>
        <button
          type="button"
          class="btn-principal"
          onClick={() => {
            maj((x) => {
              const id = p.id === 'cycle-1' ? MODELE_CYCLE_2.id : `cycle-${x.cycles.length + 1}`;
              x.cycles.push({ id, debut, fin, nom: nom.trim() || 'Cycle 2' });
              x.reglages.coffre.objectif = Math.max(0, objectif);
              x.reglages.plancherMinutes = { bouger: Math.min(60, Math.max(2, bouger)), creer: Math.min(60, Math.max(2, creer)) };
              x.meta.icsAJour = false;
            });
            celebrer();
            aller('/parcours/rappels');
          }}
        >
          Lancer {nom.trim() || 'le cycle'}
        </button>
      </Pied>
    </>
  );
}
