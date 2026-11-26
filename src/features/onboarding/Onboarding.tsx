// Onboarding (~6 min) : chaque étape peut être passée et reprise.
import { useEffect, useState } from 'preact/hooks';
import { etat, horloge, maj, montrerToast, prog } from '../../store/state';
import { formatDateLongue, formatHeure } from '../../engine/dates';
import { CONTRAT } from '../../content/textes';
import { textePlan } from '../../content/siAlors';
import { EcranTitre, Pied, Progression } from '../../ui/composants';
import { estInstallee, partagerTexte, plateforme } from '../../ui/fichiers';
import { celebrer } from '../../ui/feedback';
import { aller } from '../../router';
import { ReglagesJeune } from '../outils/Jeune';
import { ContactsForm } from '../outils/Sos';
import { BlocRappels } from '../parcours/Rappels';
import { ETAPES_ONBOARDING, TOTAL_ETAPES_ONBOARDING } from './etapes';

const EXEMPLES_LIVRABLE = [
  'plan complet du tome 1 et 3 chapitres en premier jet',
  '1 son terminé, maquette mixée',
  '3 publications par semaine pendant 5 semaines',
];

function Etape0() {
  const r = etat.value.reglages;
  return (
    <>
      <h1>41 jours. 5 actions par jour. Sauter un jour ne casse rien.</h1>
      <p class="grand-texte mt">Pas de mode héros. Des planchers petits, tous les jours, et un retour facile quand tu lâches.</p>
      <label class="champ mt">
        <span>Ton prénom</span>
        <input type="text" value={r.prenom} autoComplete="given-name" onChange={(ev) => maj((e) => void (e.reglages.prenom = ev.currentTarget.value.trim()))} data-testid="ob-prenom" />
      </label>
      <label class="champ">
        <span>Sous-titre affiché (facultatif)</span>
        <input type="text" value={r.sousTitre} placeholder="Saison 2" onChange={(ev) => maj((e) => void (e.reglages.sousTitre = ev.currentTarget.value))} />
        <small>Ces deux valeurs restent sur ce téléphone.</small>
      </label>
      <a class="lien-ligne" href="#/parcours/donnees">
        J’ai déjà une sauvegarde : l’importer
      </a>
    </>
  );
}

function Etape1() {
  const r = etat.value.reglages;
  return (
    <>
      <label class="champ">
        <span>Heure de réveil</span>
        <input
          type="time"
          value={r.reveil}
          onChange={(ev) =>
            maj((e) => {
              if (/^\d{2}:\d{2}$/.test(ev.currentTarget.value)) e.reglages.reveil = ev.currentTarget.value;
              e.meta.icsAJour = false;
            })
          }
        />
        <small>Le matin commence là. Tolérance : +30 min.</small>
      </label>
      <h2 class="mt">Jeûne (1 jour par semaine)</h2>
      <p class="muted">Jamais avant ton 8e jour clean, jamais un jour de fête.</p>
      <ReglagesJeune />
    </>
  );
}

function Etape2() {
  const r = etat.value.reglages;
  return (
    <>
      <p class="muted">3 chantiers maximum. Un seul livrable chacun pour le {formatDateLongue(prog.value.fin)}.</p>
      {r.chantiers.map((c, i) => (
        <div class="carte" key={c.id}>
          <label class="champ">
            <span>Chantier {i + 1}</span>
            <input type="text" value={c.nom} onChange={(ev) => maj((e) => void (e.reglages.chantiers[i].nom = ev.currentTarget.value.trim() || c.nom))} />
          </label>
          <label class="champ">
            <span>Livrable en une phrase</span>
            <input type="text" value={c.livrable} placeholder={EXEMPLES_LIVRABLE[i] ?? ''} onChange={(ev) => maj((e) => void (e.reglages.chantiers[i].livrable = ev.currentTarget.value))} />
          </label>
        </div>
      ))}
      <p class="muted petit">
        Rotation : lun {r.chantiers[0]?.nom} · mar {r.chantiers[1]?.nom} · mer {r.chantiers[2]?.nom} · jeu {r.chantiers[0]?.nom} · ven {r.chantiers[1]?.nom} · sam{' '}
        {r.chantiers[2]?.nom} · dim au choix. Modifiable dans Réglages.
      </p>
    </>
  );
}

function Etape3() {
  const r = etat.value.reglages;
  return (
    <>
      {r.jeSuis.map((t, i) => (
        <label class="champ" key={i}>
          <span>Phrase {i + 1}</span>
          <input type="text" value={t} onChange={(ev) => maj((e) => void (e.reglages.jeSuis[i] = ev.currentTarget.value))} />
        </label>
      ))}
      <p class="muted">C’est un rituel. La science est partagée sur son effet.</p>
    </>
  );
}

function Etape4() {
  const plans = etat.value.reglages.siAlors;
  const n = plans.filter((p) => p.actif).length;
  return (
    <>
      <p class="muted">Coches-en au moins 6. Ton cerveau n’aura plus à décider : la situation déclenche l’action.</p>
      <p class={n >= 6 ? 'or' : 'muted'}>{n} choisis</p>
      {plans.map((p) => (
        <label class="coche" key={p.id}>
          <input type="checkbox" checked={p.actif} onChange={(ev) => maj((e) => void (e.reglages.siAlors.find((x) => x.id === p.id)!.actif = ev.currentTarget.checked))} />
          <span>{textePlan(p)}</span>
        </label>
      ))}
      <a class="lien-ligne" href="#/outils/si-alors">
        Modifier le texte des plans
      </a>
    </>
  );
}

function Etape5() {
  const c = etat.value.reglages.coffre;
  return (
    <>
      <label class="champ">
        <span>Où est ton coffre réel ?</span>
        <input type="text" value={c.lieu} placeholder="2e portefeuille sans carte, compte épargne, boîte confiée…" onChange={(ev) => maj((e) => void (e.reglages.coffre.lieu = ev.currentTarget.value))} />
        <small>Un endroit que tu ne vois pas tous les jours. L’appli le reflète.</small>
      </label>
      <label class="champ">
        <span>Bonus clean chaque soir (F)</span>
        <input type="number" inputMode="numeric" min={c.bonusCleanMin} value={c.bonusClean} onChange={(ev) => maj((e) => void (e.reglages.coffre.bonusClean = Math.max(c.bonusCleanMin, Number(ev.currentTarget.value) || c.bonusCleanMin)))} />
        <small>Minimum {c.bonusCleanMin} F. C’est l’argent qui allait ailleurs.</small>
      </label>
      <label class="champ">
        <span>Part de chaque vente (%)</span>
        <input type="number" inputMode="numeric" min={0} max={100} value={c.pctVentes} onChange={(ev) => maj((e) => void (e.reglages.coffre.pctVentes = Math.min(100, Math.max(0, Number(ev.currentTarget.value) || 0))))} />
      </label>
      <label class="champ">
        <span>Objectif (F)</span>
        <input type="number" inputMode="numeric" min={0} value={c.objectif} onChange={(ev) => maj((e) => void (e.reglages.coffre.objectif = Math.max(0, Number(ev.currentTarget.value) || 0)))} />
      </label>
    </>
  );
}

function Etape6() {
  return (
    <>
      <p class="muted">2 personnes de confiance (facultatif). Un bouton ouvrira WhatsApp avec un message prêt.</p>
      <ContactsForm />
    </>
  );
}

function Etape7() {
  const e = etat.value;
  const p = prog.value;
  const [nom, setNom] = useState('');
  const signe = !!e.reglages.contratSigneLe;
  const prenom = e.reglages.prenom;
  const ok = nom.trim().length > 1 && (!prenom || nom.trim().toLowerCase() === prenom.toLowerCase());
  return (
    <>
      <div class="carte or-bord">
        <p>
          Du <strong>{formatDateLongue(p.debut)}</strong> au <strong>{formatDateLongue(p.fin, true)}</strong>, je m’engage à :
        </p>
        <ul>
          <li>faire mes 5 planchers chaque jour, autant que possible ;</li>
          <li>rester clean : rien d’illicite ;</li>
          <li>rester focus solo : aucune relation avant la fin du programme ;</li>
          <li>
            livrer :{' '}
            {e.reglages.chantiers.map((c) => `${c.nom}${c.livrable ? ` (${c.livrable})` : ''}`).join(' · ')}.
          </li>
        </ul>
        <p class="muted petit">Si je lâche un jour, je reviens avec le plancher. Sans procès.</p>
      </div>
      {signe ? (
        <p class="or grand-texte">Signé ✓</p>
      ) : (
        <>
          <label class="champ">
            <span>{CONTRAT.signer}</span>
            <input type="text" value={nom} onInput={(ev) => setNom(ev.currentTarget.value)} data-testid="ob-signature" />
          </label>
          <button
            type="button"
            class="btn or plein"
            disabled={!ok}
            onClick={() => {
              maj((x) => {
                x.reglages.contratSigneLe = horloge.value.toISOString();
                if (!x.reglages.prenom) x.reglages.prenom = nom.trim();
              });
              celebrer();
            }}
          >
            Signer
          </button>
        </>
      )}
      <button
        type="button"
        class="btn-fantome"
        style={{ width: '100%' }}
        onClick={async () => {
          if (await partagerTexte(CONTRAT.temoin)) montrerToast('Prêt à envoyer.');
        }}
      >
        Envoyer à un témoin
      </button>
    </>
  );
}

function Etape9() {
  const os = plateforme();
  if (estInstallee()) return <p class="grand-texte">L’appli est déjà sur ton écran d’accueil. ✓</p>;
  return (
    <>
      {os !== 'android' && (
        <div class="carte">
          <h2>Sur iPhone (Safari)</h2>
          <ol>
            <li>Touche le bouton Partager (carré avec une flèche).</li>
            <li>Choisis « Sur l’écran d’accueil ».</li>
            <li>Touche « Ajouter ».</li>
          </ol>
        </div>
      )}
      {os !== 'ios' && (
        <div class="carte">
          <h2>Sur Android (Chrome)</h2>
          <ol>
            <li>Touche le menu ⋮ en haut à droite.</li>
            <li>Choisis « Installer l’application » ou « Ajouter à l’écran d’accueil ».</li>
          </ol>
        </div>
      )}
      <p class="muted">Après, l’appli marche même en mode avion.</p>
    </>
  );
}

export function Onboarding({ etape }: { etape: number }) {
  const n = Number.isFinite(etape) ? Math.min(Math.max(0, etape), TOTAL_ETAPES_ONBOARDING - 1) : 0;
  useEffect(() => {
    maj((e) => {
      if (!e.meta.onboardingFini) e.meta.onboardingEtape = n;
    });
  }, [n]);

  const finir = () => {
    maj((e) => {
      e.meta.onboardingFini = true;
      e.meta.onboardingEtape = TOTAL_ETAPES_ONBOARDING;
    });
    aller('/aujourdhui');
  };
  const suivant = () => (n >= TOTAL_ETAPES_ONBOARDING - 1 ? finir() : aller(`/bienvenue/${n + 1}`));
  const plusTard = () => {
    maj((e) => void (e.meta.onboardingEtape = Math.max(1, n)));
    aller('/aujourdhui');
  };

  return (
    <>
      <EcranTitre titre={ETAPES_ONBOARDING[n]} retour={n > 0 ? `/bienvenue/${n - 1}` : '/aujourdhui'} sansRetour={n === 0} />
      <Progression n={n} total={TOTAL_ETAPES_ONBOARDING} />
      {n === 0 && <Etape0 />}
      {n === 1 && <Etape1 />}
      {n === 2 && <Etape2 />}
      {n === 3 && <Etape3 />}
      {n === 4 && <Etape4 />}
      {n === 5 && <Etape5 />}
      {n === 6 && <Etape6 />}
      {n === 7 && <Etape7 />}
      {n === 8 && (
        <>
          <p>Les rappels passent par le calendrier de ton téléphone. Réveil à {formatHeure(etat.value.reglages.reveil)}.</p>
          <BlocRappels />
        </>
      )}
      {n === 9 && <Etape9 />}
      <Pied>
        <button type="button" class="btn-principal" onClick={suivant} data-testid="ob-suivant">
          {n >= TOTAL_ETAPES_ONBOARDING - 1 ? 'Terminer' : 'Suivant'}
        </button>
        <div class="duo">
          <button type="button" class="btn-fantome" onClick={suivant} data-testid="ob-passer">
            Passer
          </button>
          <button type="button" class="btn-fantome" onClick={plusTard} data-testid="ob-plus-tard">
            Plus tard
          </button>
        </div>
      </Pied>
    </>
  );
}
