// Rappels sans serveur : fichier calendrier .ics + secours alarmes Horloge.
import { etat, horloge, maj, prog } from '../../store/state';
import { evenementsRappels, genererIcs, NOM_FICHIER_ICS, rappelsQuotidiens } from '../../ics/ics';
import { formatHeure } from '../../engine/dates';
import { EcranTitre } from '../../ui/composants';
import { partagerOuTelecharger, plateforme, telecharger } from '../../ui/fichiers';

export function contenuIcs(): string {
  return genererIcs(evenementsRappels(etat.value, prog.value), horloge.value, 'Rappels');
}

export function BlocRappels() {
  const os = plateforme();
  const marquer = () => maj((e) => void (e.meta.icsAJour = true));
  return (
    <>
      <button
        type="button"
        class="btn-principal"
        data-testid="telecharger-ics"
        onClick={() => {
          telecharger(NOM_FICHIER_ICS, contenuIcs(), 'text/calendar');
          marquer();
        }}
      >
        Télécharger mes rappels
      </button>
      <button
        type="button"
        class="btn-fantome"
        style={{ width: '100%' }}
        onClick={async () => {
          const r = await partagerOuTelecharger(NOM_FICHIER_ICS, contenuIcs(), 'text/calendar');
          if (r !== 'annule') marquer();
        }}
      >
        Partager le fichier
      </button>
      <section class="carte mt">
        <h2>{os === 'android' ? 'Sur Android' : 'Sur iPhone'}</h2>
        {os === 'android' ? (
          <p>Ouvre le fichier téléchargé avec Google Agenda, puis « Importer ».</p>
        ) : (
          <p>Fais-le depuis Safari. Ouvre le fichier téléchargé (icône de téléchargement ou app Fichiers), puis touche « Tout ajouter ».</p>
        )}
        <p class="muted petit">{os === 'android' ? 'Sur iPhone : ouvre le fichier dans Safari, puis « Tout ajouter ».' : 'Sur Android : ouvre le fichier avec Google Agenda.'}</p>
      </section>
    </>
  );
}

export function Rappels() {
  const e = etat.value;
  const q = rappelsQuotidiens(e);
  return (
    <>
      <EcranTitre titre="Rappels" retour="/parcours" />
      <p>Les rappels passent par le calendrier de ton téléphone : ils marchent hors ligne, sans compte.</p>
      {!e.meta.icsAJour && <p class="bandeau braise">Ton fichier de rappels n’est pas à jour. Télécharge-le à nouveau.</p>}
      <BlocRappels />
      <section class="carte">
        <h2>Ce que contient le fichier</h2>
        <ul>
          {q.map((r) => (
            <li key={r.titre}>
              {formatHeure(r.heure)} · {r.titre} (chaque jour)
            </li>
          ))}
          <li>Dimanche 18 h · Bilan du dimanche</li>
          <li>Jours de jeûne · réveil et rupture</li>
          <li>Plans de fête, Nouvel An, Bilan 41, Remise des clés</li>
        </ul>
      </section>
      <section class="carte">
        <h2>Si les alertes n’apparaissent pas</h2>
        <p>Crée 4 alarmes dans l’app Horloge :</p>
        <ul>
          {q.map((r) => (
            <li key={r.heure}>
              <strong>{formatHeure(r.heure)}</strong> · {r.titre}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
