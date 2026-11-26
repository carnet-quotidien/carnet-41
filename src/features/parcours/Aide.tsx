// Comment ça marche (1 écran) et Sources (annexe F).
import { EcranTitre } from '../../ui/composants';
import { SOURCES } from '../../content/sources';

export function Aide() {
  return (
    <>
      <EcranTitre titre="Comment ça marche" retour="/parcours" />
      <section class="carte">
        <h2>5 actions par jour</h2>
        <p>Lancement, Bouger, Créer, Propre, Clean. Chacune a un plancher (le minimum) et un bonus (facultatif).</p>
        <p>Un tap = plancher fait. Un 2e tap ou « + » = bonus. Appui long = annuler.</p>
      </section>
      <section class="carte">
        <h2>Tenu, plein</h2>
        <p>Jour tenu = Clean + 3 planchers sur 4. Jour plein = les 5 planchers + Ma 1 chose tenue.</p>
        <p>Mode fête (24/12, 25/12, 31/12 ou un jour que tu marques) : Clean + 2 planchers suffisent.</p>
      </section>
      <section class="carte">
        <h2>Sauter un jour ne casse rien</h2>
        <p>2 jokers par semaine (1 la première), à payer par une phrase. Un jour cassé suivi d’un jour plein est réparé (1 par semaine).</p>
        <p>Tes totaux de jours tenus et de jours clean ne baissent jamais.</p>
      </section>
      <section class="carte">
        <h2>Le coffre</h2>
        <p>Chaque soir clean, ton bonus part au coffre. Chaque vente, 20 % tout de suite. Verrouillé jusqu’au bout du cycle.</p>
      </section>
      <section class="carte">
        <h2>Tes données</h2>
        <p>Tout reste sur ce téléphone. Aucun compte, aucun serveur. Exporte ta sauvegarde chaque dimanche.</p>
      </section>
    </>
  );
}

export function Sources() {
  return (
    <>
      <EcranTitre titre="Sources" retour="/parcours" />
      <p class="muted">Les phrases « pourquoi » de l’appli s’appuient sur ces travaux.</p>
      <ul class="liste">
        {SOURCES.map((s) => (
          <li key={s} style={{ display: 'block' }}>
            {s}
          </li>
        ))}
      </ul>
    </>
  );
}
