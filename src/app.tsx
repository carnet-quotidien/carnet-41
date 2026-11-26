// Squelette : routes, barre d'onglets, bouton Envie, verrou, onboarding.
import { useEffect } from 'preact/hooks';
import { signal } from '@preact/signals';
import { chemin, ongletActif, segments, aller } from './router';
import { etat, aujourdhui, ecritureImpossible, montrerToast, sourceChargement } from './store/state';
import { BOUTON_ENVIE, ONGLETS_TEXTE } from './content/textes';
import { IcoAujourdhui, IcoCoffre, IcoOutils, IcoParcours } from './ui/icones';
import { Toast, Victoire } from './ui/composants';
import { Aujourdhui } from './features/aujourdhui/Aujourdhui';
import { DetailPilier } from './features/aujourdhui/DetailPilier';
import { BilanSoir } from './features/bilanSoir/BilanSoir';
import { ProtocoleEcart } from './features/ecart/ProtocoleEcart';
import { Outils } from './features/outils/Outils';
import { Demarrer } from './features/outils/Demarrer';
import { Minuteur } from './features/outils/Minuteur';
import { SurferEnvie } from './features/outils/SurferEnvie';
import { ParkingEcran } from './features/outils/Parking';
import { Respirer } from './features/outils/Respirer';
import { EnvieAchat } from './features/outils/EnvieAchat';
import { SiAlors } from './features/outils/SiAlors';
import { Sos } from './features/outils/Sos';
import { Promesses } from './features/outils/Promesses';
import { Jeune } from './features/outils/Jeune';
import { Coffre } from './features/coffre/Coffre';
import { Parcours } from './features/parcours/Parcours';
import { DetailJour } from './features/parcours/DetailJour';
import { Reglages } from './features/parcours/Reglages';
import { Donnees } from './features/parcours/Donnees';
import { Aide, Sources } from './features/parcours/Aide';
import { Rappels } from './features/parcours/Rappels';
import { Onboarding } from './features/onboarding/Onboarding';
import { NouveauDepart } from './features/rituels/NouveauDepart';
import { BilanDimanche } from './features/rituels/BilanDimanche';
import { PlanFete, ListeFetes } from './features/rituels/PlanFete';
import { NouvelAn } from './features/rituels/NouvelAn';
import { Bilan41, Rapport } from './features/rituels/Bilan41';
import { RemiseCles } from './features/rituels/RemiseCles';
import { CodeAcces } from './features/verrou/CodeAcces';

export const deverrouille = signal(false);

const PLEIN_ECRAN = new Set(['bienvenue', 'envie', 'ecart', 'bilan-soir', 'lundi', 'dimanche', 'nouvel-an', 'bilan41', 'remise']);
const SANS_ENVIE = new Set(['bienvenue', 'envie']);
/** Flux à étapes : l'écran garde son état d'une étape à l'autre. */
const FLUX_ETAPES = new Set(['ecart', 'bilan-soir', 'bienvenue', 'dimanche', 'nouvel-an', 'bilan41', 'remise', 'envie']);

function cleEcran(s: string[]): string {
  if (FLUX_ETAPES.has(s[0])) return s[0] === 'ecart' ? `ecart/${s[1] ?? ''}` : s[0] === 'bilan41' && s[1] === 'rapport' ? 'rapport' : s[0];
  return s.join('/');
}

function Ecran({ s }: { s: string[] }) {
  const [a, b, c] = s;
  switch (a) {
    case 'aujourdhui':
      return <Aujourdhui />;
    case 'pilier':
      return <DetailPilier p={b} />;
    case 'bilan-soir':
      return <BilanSoir />;
    case 'ecart':
      return <ProtocoleEcart date={b ?? aujourdhui.value} />;
    case 'envie':
      return <SurferEnvie />;
    case 'jeune':
      return <Jeune />;
    case 'outils':
      if (b === 'demarrer') return <Demarrer />;
      if (b === 'minuteur') return <Minuteur />;
      if (b === 'parking') return <ParkingEcran />;
      if (b === 'respirer') return <Respirer />;
      if (b === 'achat') return <EnvieAchat />;
      if (b === 'si-alors') return <SiAlors />;
      if (b === 'sos') return <Sos />;
      if (b === 'promesses') return <Promesses />;
      return <Outils />;
    case 'coffre':
      return <Coffre vue={b} />;
    case 'parcours':
      if (b === 'jour' && c) return <DetailJour date={c} />;
      if (b === 'reglages') return <Reglages />;
      if (b === 'donnees') return <Donnees />;
      if (b === 'aide') return <Aide />;
      if (b === 'sources') return <Sources />;
      if (b === 'rappels') return <Rappels />;
      return <Parcours vue={b} />;
    case 'bienvenue':
      return <Onboarding etape={b ? Number(b) : etat.value.meta.onboardingEtape} />;
    case 'lundi':
      return <NouveauDepart />;
    case 'dimanche':
      return <BilanDimanche />;
    case 'fete':
      return b ? <PlanFete date={b} /> : <ListeFetes />;
    case 'nouvel-an':
      return <NouvelAn />;
    case 'bilan41':
      return b === 'rapport' ? <Rapport /> : <Bilan41 />;
    case 'remise':
      return <RemiseCles />;
    default:
      return <Aujourdhui />;
  }
}

function BarreOnglets() {
  const actif = ongletActif();
  const onglets = [
    { c: '/aujourdhui', l: ONGLETS_TEXTE.aujourdhui, I: IcoAujourdhui },
    { c: '/outils', l: ONGLETS_TEXTE.outils, I: IcoOutils },
    { c: '/coffre', l: ONGLETS_TEXTE.coffre, I: IcoCoffre },
    { c: '/parcours', l: ONGLETS_TEXTE.parcours, I: IcoParcours },
  ];
  const attente = etat.value.mouvements.some((m) => m.statut === 'enAttente');
  return (
    <nav class="tabbar" aria-label="Onglets">
      {onglets.map(({ c, l, I }) => (
        <a key={c} class="tab" href={`#${c}`} aria-current={actif === c ? 'page' : undefined} data-testid={`onglet-${c.slice(1)}`}>
          <I />
          <span>
            {l}
            {c === '/coffre' && attente ? <span class="or"> •</span> : null}
          </span>
          {c === '/coffre' && attente ? <span class="sr">1 versement en attente</span> : null}
        </a>
      ))}
    </nav>
  );
}

export function App() {
  const e = etat.value;
  const s = segments(chemin.value);
  const premier = s[0] ?? 'aujourdhui';

  useEffect(() => {
    if (sourceChargement.value === 'instantane') montrerToast('Données reprises depuis le dernier instantané.', 5000);
  }, []);

  useEffect(() => {
    document.title = e.reglages.nomAppli || 'RESET 41';
  }, [e.reglages.nomAppli]);

  const jamaisCommence = e.meta.onboardingEtape === 0 && !e.meta.onboardingFini;
  useEffect(() => {
    const libre = premier === 'bienvenue' || (premier === 'parcours' && s[1] === 'donnees');
    if (jamaisCommence && !libre) aller('/bienvenue/0', true);
  }, [jamaisCommence, premier, s[1]]);

  if (e.reglages.codeAcces && !deverrouille.value) {
    return <CodeAcces code={e.reglages.codeAcces} onOk={() => (deverrouille.value = true)} />;
  }

  const plein = PLEIN_ECRAN.has(premier);
  return (
    <>
      <main class={`app ${plein ? 'plein-ecran' : 'avec-tabs'}`} id="contenu">
        {ecritureImpossible.value && (
          <p class="bandeau braise" role="alert">
            Impossible d’enregistrer sur ce téléphone (stockage plein ou navigation privée). Exporte ta sauvegarde.
          </p>
        )}
        <Ecran s={s.length ? s : ['aujourdhui']} key={cleEcran(s)} />
      </main>
      {!plein && <BarreOnglets />}
      {!SANS_ENVIE.has(premier) && (
        <a class="fab-envie" href="#/envie" data-testid="bouton-envie" style={plein ? { bottom: 'calc(96px + var(--sab))' } : undefined}>
          <span class="point" aria-hidden="true" />
          {BOUTON_ENVIE}
        </a>
      )}
      <Toast />
      <Victoire />
    </>
  );
}
