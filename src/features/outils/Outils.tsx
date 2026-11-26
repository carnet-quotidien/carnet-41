// Onglet Outils : 6 grandes tuiles + plans, SOS, promesses.
import { aujourdhui } from '../../store/state';
import { IcoDemarrer, IcoMinuteur, IcoPanier, IcoParking, IcoPromesse, IcoRespirer, IcoSiAlors, IcoSos, IcoVague, IcoInfo } from '../../ui/icones';
import { minuterie, restantMs, formatDuree } from '../../ui/minuterie';

const TUILES = [
  { lien: '/outils/demarrer', titre: 'Démarrer (2 min)', sous: 'Contre le blocage', I: IcoDemarrer },
  { lien: '/outils/minuteur', titre: 'Minuteur', sous: '10 · 25 · 50 min', I: IcoMinuteur },
  { lien: '/envie', titre: 'Surfer l’envie', sous: '10 minutes guidées', I: IcoVague },
  { lien: '/outils/parking', titre: 'Parking', sous: 'Vider sa tête', I: IcoParking },
  { lien: '/outils/respirer', titre: 'Respirer', sous: 'Soupir · Cohérence', I: IcoRespirer },
  { lien: '/outils/achat', titre: 'Envie d’acheter', sous: 'Règle des 72 h', I: IcoPanier },
];

export function Outils() {
  const m = minuterie.value;
  return (
    <>
      <div class="ecran-titre">
        <h1>Outils</h1>
      </div>
      {m && (
        <a class="carte braise-bord lien-ligne" href="#/outils/minuteur">
          <span>
            {m.libelle} · <span class="chiffre">{formatDuree(restantMs())}</span>
          </span>
          <IcoInfo />
        </a>
      )}
      <div class="tuiles">
        {TUILES.map(({ lien, titre, sous, I }) => (
          <a key={lien} class="tuile" href={`#${lien}`}>
            <I />
            <span>
              <strong>{titre}</strong>
              <br />
              <span>{sous}</span>
            </span>
          </a>
        ))}
      </div>
      <nav class="carte" aria-label="Autres outils">
        <a class="lien-ligne" href="#/outils/si-alors">
          <span class="ligne-h">
            <IcoSiAlors /> Mes plans Si-alors
          </span>
          <IcoInfo />
        </a>
        <a class="lien-ligne" href="#/outils/sos">
          <span class="ligne-h">
            <IcoSos /> SOS
          </span>
          <IcoInfo />
        </a>
        <a class="lien-ligne" href="#/outils/promesses">
          <span class="ligne-h">
            <IcoPromesse /> Promesses
          </span>
          <IcoInfo />
        </a>
        <a class="lien-ligne" href={`#/fete/${aujourdhui.value}`}>
          <span>Plan de soirée</span>
          <IcoInfo />
        </a>
        <a class="lien-ligne" href="#/jeune" style={{ borderBottom: 0 }}>
          <span>Jeûne</span>
          <IcoInfo />
        </a>
      </nav>
    </>
  );
}
