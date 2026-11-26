// Données : export, import (avec aperçu), instantanés, réinitialisation (clés reset41.* seulement).
import { useState } from 'preact/hooks';
import { aujourdhui, etat, horloge, montrerToast, remplacerEtat } from '../../store/state';
import { lireSauvegarde, nomFichierSauvegarde, serialiser, type ApercuImport } from '../../store/backup';
import { listerInstantanes, PREFIXE_SNAP, reinitialiserStockage, validerEtat } from '../../store/storage';
import { etatParDefaut } from '../../config/defaults';
import { formatF } from '../../engine/coffre';
import { formatJJMM } from '../../engine/dates';
import { EcranTitre } from '../../ui/composants';
import { lireFichier, partagerOuTelecharger, telecharger } from '../../ui/fichiers';
import { aller } from '../../router';

export async function exporterSauvegarde(): Promise<void> {
  const nom = nomFichierSauvegarde(aujourdhui.value);
  const r = await partagerOuTelecharger(nom, serialiser(etat.value, horloge.value), 'application/json');
  if (r !== 'annule') montrerToast('Sauvegarde exportée.');
}

export function telechargerSauvegarde(): void {
  telecharger(nomFichierSauvegarde(aujourdhui.value), serialiser(etat.value, horloge.value), 'application/json');
}

export function Donnees() {
  const [apercu, setApercu] = useState<ApercuImport | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [confirmeReset, setConfirmeReset] = useState(0);
  const snaps = listerInstantanes().reverse();

  return (
    <>
      <EcranTitre titre="Données" retour="/parcours" />
      <p class="bandeau or">Tes données sont seulement sur ce téléphone. Exporte chaque dimanche.</p>

      <section class="carte">
        <h2>Exporter</h2>
        <p class="muted">Un fichier « {nomFichierSauvegarde(aujourdhui.value)} » à garder dans tes fichiers ou à t’envoyer.</p>
        <button type="button" class="btn-principal" onClick={() => void exporterSauvegarde()}>
          Exporter ma sauvegarde
        </button>
        <button type="button" class="btn-fantome" style={{ width: '100%' }} onClick={telechargerSauvegarde} data-testid="telecharger-sauvegarde">
          Télécharger le fichier
        </button>
      </section>

      <section class="carte">
        <h2>Importer</h2>
        <label class="champ">
          <span>Choisir un fichier de sauvegarde</span>
          <input
            type="file"
            accept="application/json,.json"
            data-testid="import-fichier"
            onChange={async (ev) => {
              const f = ev.currentTarget.files?.[0];
              setErreur(null);
              setApercu(null);
              if (!f) return;
              const r = lireSauvegarde(await lireFichier(f));
              if ('erreur' in r) setErreur(r.erreur);
              else setApercu(r);
            }}
          />
        </label>
        {erreur && <p class="bandeau">{erreur}</p>}
        {apercu && (
          <div class="carte or-bord" data-testid="apercu-import">
            <p>
              {apercu.jours} jours enregistrés · coffre {formatF(apercu.solde)}
              {apercu.exporteLe ? ` · exporté le ${formatJJMM(apercu.exporteLe.slice(0, 10))}` : ''}
            </p>
            <p class="muted">Ça remplace les données actuelles de ce téléphone.</p>
            <button
              type="button"
              class="btn or plein"
              data-testid="confirmer-import"
              onClick={() => {
                remplacerEtat(apercu.etat);
                setApercu(null);
                montrerToast('Sauvegarde restaurée.');
                aller('/aujourdhui');
              }}
            >
              Remplacer par cette sauvegarde
            </button>
          </div>
        )}
      </section>

      {snaps.length > 0 && (
        <section class="carte">
          <h2>Instantanés automatiques</h2>
          <p class="muted petit">Un par jour, les 7 derniers. Utile si quelque chose s’est mal passé.</p>
          <ul class="liste">
            {snaps.map((k) => (
              <li key={k}>
                <span class="grow">{formatJJMM(k.slice(PREFIXE_SNAP.length))}</span>
                <button
                  type="button"
                  class="btn"
                  onClick={() => {
                    try {
                      const e = validerEtat(JSON.parse(localStorage.getItem(k) ?? ''));
                      if (e) {
                        remplacerEtat(e);
                        montrerToast('Instantané restauré.');
                      }
                    } catch {
                      montrerToast('Instantané illisible.');
                    }
                  }}
                >
                  Restaurer
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section class="carte">
        <h2>Réinitialiser</h2>
        <p class="muted">Efface tout ce que l’appli a gardé sur ce téléphone (et rien d’autre). Exporte avant.</p>
        <button
          type="button"
          class="btn plein"
          data-testid="reinitialiser"
          onClick={() => {
            if (confirmeReset < 1) {
              setConfirmeReset(1);
              return;
            }
            reinitialiserStockage();
            remplacerEtat(etatParDefaut());
            reinitialiserStockage();
            setConfirmeReset(0);
            montrerToast('Appli remise à zéro.');
            aller('/bienvenue/0');
          }}
        >
          {confirmeReset ? 'Confirmer : tout effacer' : 'Réinitialiser'}
        </button>
      </section>
    </>
  );
}
