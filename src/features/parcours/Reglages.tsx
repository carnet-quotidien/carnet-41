// Réglages : tout se règle ici, sans toucher au code.
import { useState } from 'preact/hooks';
import { etat, maj, montrerToast } from '../../store/state';
import { CLE_MODE_TEST, heureSimulee, maintenant, modeTestActif } from '../../engine/clock';
import { nomJour } from '../../engine/dates';
import type { Reglages as R } from '../../store/schema';
import { EcranTitre } from '../../ui/composants';
import { ReglagesJeune } from '../outils/Jeune';
import { ContactsForm } from '../outils/Sos';

const VERSION = '1.0.0';

function Texte({ libelle, valeur, onSet, aide, type = 'text' }: { libelle: string; valeur: string; onSet: (v: string) => void; aide?: string; type?: string }) {
  return (
    <label class="champ">
      <span>{libelle}</span>
      <input type={type as 'text'} value={valeur} onChange={(ev) => onSet(ev.currentTarget.value)} />
      {aide && <small>{aide}</small>}
    </label>
  );
}

function Nombre({ libelle, valeur, onSet, min = 0, aide }: { libelle: string; valeur: number; onSet: (v: number) => void; min?: number; aide?: string }) {
  return (
    <label class="champ">
      <span>{libelle}</span>
      <input
        type="number"
        inputMode="numeric"
        min={min}
        value={valeur}
        onChange={(ev) => {
          const v = Number(ev.currentTarget.value);
          if (Number.isFinite(v)) onSet(Math.max(min, v));
        }}
      />
      {aide && <small>{aide}</small>}
    </label>
  );
}

const reg = (f: (r: R) => void) => maj((e) => f(e.reglages));
const heure = (f: (r: R, v: string) => void) => (v: string) =>
  maj((e) => {
    if (!/^\d{2}:\d{2}$/.test(v)) return;
    f(e.reglages, v);
    e.meta.icsAJour = false;
  });

export function Reglages() {
  const e = etat.value;
  const r = e.reglages;
  const [taps, setTaps] = useState(0);
  const [test, setTest] = useState(modeTestActif());
  const [code, setCode] = useState('');
  const [dateTest, setDateTest] = useState(maintenant().toISOString().slice(0, 16));

  return (
    <>
      <EcranTitre titre="Réglages" retour="/parcours" />
      <p class="bandeau or">Tes données sont seulement sur ce téléphone. Exporte chaque dimanche.</p>

      <section class="carte">
        <h2>Toi</h2>
        <Texte libelle="Prénom" valeur={r.prenom} onSet={(v) => reg((x) => void (x.prenom = v.trim()))} />
        <Texte libelle="Sous-titre affiché" valeur={r.sousTitre} onSet={(v) => reg((x) => void (x.sousTitre = v))} aide="Reste sur ce téléphone." />
        <Texte libelle="Nom de l’appli" valeur={r.nomAppli} onSet={(v) => reg((x) => void (x.nomAppli = v.trim() || 'RESET 41'))} />
      </section>

      <section class="carte">
        <h2>Heures</h2>
        {!e.meta.icsAJour && (
          <a class="bandeau braise" href="#/parcours/rappels" style={{ display: 'block', textDecoration: 'none' }}>
            Tes heures ont changé : télécharge le nouveau fichier de rappels.
          </a>
        )}
        <Texte type="time" libelle="Réveil" valeur={r.reveil} onSet={heure((x, v) => (x.reveil = v))} aide="Le matin commence ici (tolérance +30 min)." />
        <Texte type="time" libelle="Début de la journée" valeur={r.moments.journee} onSet={heure((x, v) => (x.moments.journee = v))} />
        <Texte type="time" libelle="Début du soir" valeur={r.moments.soir} onSet={heure((x, v) => (x.moments.soir = v))} />
        <Texte type="time" libelle="Bilan du soir à partir de" valeur={r.moments.bilanSoir} onSet={heure((x, v) => (x.moments.bilanSoir = v))} />
        <Nombre libelle="La journée change à (heure)" valeur={r.basculeJour} min={0} onSet={(v) => reg((x) => void (x.basculeJour = Math.min(8, Math.round(v))))} aide="Un bilan fait à 1 h compte pour la veille." />
      </section>

      <section class="carte">
        <h2>Planchers</h2>
        <Nombre libelle="Bouger (minutes)" valeur={r.plancherMinutes.bouger} min={2} onSet={(v) => reg((x) => void (x.plancherMinutes.bouger = Math.min(60, v)))} />
        <Nombre libelle="Créer (minutes)" valeur={r.plancherMinutes.creer} min={2} onSet={(v) => reg((x) => void (x.plancherMinutes.creer = Math.min(60, v)))} />
        <Nombre libelle="Jokers par semaine" valeur={r.jokersParSemaine} onSet={(v) => reg((x) => void (x.jokersParSemaine = Math.min(7, Math.round(v))))} />
        <Nombre libelle="Réparations par semaine" valeur={r.reparationsParSemaine} onSet={(v) => reg((x) => void (x.reparationsParSemaine = Math.min(7, Math.round(v))))} />
      </section>

      <section class="carte">
        <h2>Coffre</h2>
        <Texte libelle="Où est ton coffre réel ?" valeur={r.coffre.lieu} onSet={(v) => reg((x) => void (x.coffre.lieu = v))} aide="2e portefeuille sans carte, compte épargne, boîte confiée…" />
        <Nombre libelle="Bonus clean (F)" valeur={r.coffre.bonusClean} min={r.coffre.bonusCleanMin} onSet={(v) => reg((x) => void (x.coffre.bonusClean = v))} aide={`Minimum ${r.coffre.bonusCleanMin} F.`} />
        <Nombre libelle="Part des ventes (%)" valeur={r.coffre.pctVentes} onSet={(v) => reg((x) => void (x.coffre.pctVentes = Math.min(100, v)))} />
        <Nombre libelle="Prix d’un livre (F)" valeur={r.coffre.prixLivre} onSet={(v) => reg((x) => void (x.coffre.prixLivre = v))} />
        <Nombre libelle="Objectif (F)" valeur={r.coffre.objectif} onSet={(v) => reg((x) => void (x.coffre.objectif = v))} />
        <Texte libelle="Nom de l’objectif" valeur={r.coffre.nomObjectif} onSet={(v) => reg((x) => void (x.coffre.nomObjectif = v.trim() || 'Coussin 2027'))} />
      </section>

      <section class="carte">
        <h2>Chantiers</h2>
        {r.chantiers.map((c, i) => (
          <div key={c.id} class="mb">
            <Texte libelle={`Chantier ${i + 1}`} valeur={c.nom} onSet={(v) => reg((x) => void (x.chantiers[i].nom = v.trim() || c.nom))} />
            <Texte libelle="Livrable pour la fin du cycle" valeur={c.livrable} onSet={(v) => reg((x) => void (x.chantiers[i].livrable = v))} />
          </div>
        ))}
        <h3>Rotation</h3>
        {[1, 2, 3, 4, 5, 6, 0].map((d) => (
          <label class="champ" key={d}>
            <span>{nomJour(d)}</span>
            <select value={r.rotation[String(d)] ?? ''} onChange={(ev) => reg((x) => void (x.rotation[String(d)] = ev.currentTarget.value || null))}>
              <option value="">Au choix (chantier prioritaire)</option>
              {r.chantiers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nom}
                </option>
              ))}
            </select>
          </label>
        ))}
      </section>

      <section class="carte">
        <h2>Jeûne</h2>
        <ReglagesJeune />
      </section>

      <section class="carte">
        <h2>Je suis…</h2>
        {r.jeSuis.map((t, i) => (
          <Texte key={i} libelle={`Phrase ${i + 1}`} valeur={t} onSet={(v) => reg((x) => void (x.jeSuis[i] = v))} />
        ))}
        <p class="muted petit">C’est un rituel. La science est partagée sur son effet.</p>
      </section>

      <section class="carte">
        <h2>Récompenses</h2>
        <Texte
          libelle="Tes récompenses (séparées par des virgules)"
          valeur={r.recompenses.join(', ')}
          onSet={(v) => reg((x) => void (x.recompenses = v.split(',').map((s) => s.trim()).filter(Boolean)))}
          aide="Sans substance, budgétées : garba entre potes, ciné…"
        />
      </section>

      <section class="carte">
        <h2>SOS</h2>
        <ContactsForm />
      </section>

      <section class="carte">
        <h2>Retours</h2>
        <label class="interrupteur">
          <span>Sons</span>
          <input type="checkbox" checked={r.sons} onChange={(ev) => reg((x) => void (x.sons = ev.currentTarget.checked))} />
        </label>
        <label class="interrupteur">
          <span>Vibrations (si le téléphone le permet)</span>
          <input type="checkbox" checked={r.vibrations} onChange={(ev) => reg((x) => void (x.vibrations = ev.currentTarget.checked))} />
        </label>
      </section>

      <section class="carte">
        <h2>Code d’accès</h2>
        <p class="muted">
          Un simple masque à l’ouverture, pas un chiffrement : tes données restent lisibles par quelqu’un qui a ton téléphone et des outils.
        </p>
        {r.codeAcces ? (
          <button type="button" class="btn plein" onClick={() => reg((x) => void (x.codeAcces = null))}>
            Retirer le code
          </button>
        ) : (
          <div class="ligne-h">
            <input type="password" inputMode="numeric" maxLength={4} placeholder="4 chiffres" value={code} onInput={(ev) => setCode(ev.currentTarget.value.replace(/\D/g, '').slice(0, 4))} aria-label="Nouveau code à 4 chiffres" />
            <button
              type="button"
              class="btn"
              disabled={code.length !== 4}
              onClick={() => {
                reg((x) => void (x.codeAcces = code));
                setCode('');
                montrerToast('Code enregistré.');
              }}
            >
              Enregistrer
            </button>
          </div>
        )}
      </section>

      <button
        type="button"
        class="btn-fantome"
        style={{ width: '100%' }}
        onClick={() => {
          const n = taps + 1;
          setTaps(n);
          if (n >= 7) {
            const actif = !modeTestActif();
            try {
              if (actif) localStorage.setItem(CLE_MODE_TEST, '1');
              else localStorage.removeItem(CLE_MODE_TEST);
            } catch {
              /* rien */
            }
            setTest(actif);
            setTaps(0);
            montrerToast(actif ? 'Mode test activé.' : 'Mode test désactivé.');
          }
        }}
      >
        Version {VERSION}
      </button>

      {test && (
        <section class="carte nuit">
          <h2>Mode test</h2>
          <p class="petit">Simule une date et une heure (heure du programme). {heureSimulee() ? 'Heure simulée active.' : ''}</p>
          <input type="datetime-local" value={dateTest} onInput={(ev) => setDateTest(ev.currentTarget.value)} aria-label="Date simulée" />
          <div class="duo mt">
            <button
              type="button"
              class="btn"
              onClick={() => {
                const u = new URL(location.href);
                u.searchParams.set('date', dateTest);
                location.href = u.toString();
                location.reload();
              }}
            >
              Simuler
            </button>
            <button
              type="button"
              class="btn"
              onClick={() => {
                const u = new URL(location.href);
                u.searchParams.delete('date');
                location.href = u.toString();
                location.reload();
              }}
            >
              Heure réelle
            </button>
          </div>
        </section>
      )}
    </>
  );
}
