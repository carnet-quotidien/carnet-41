// Bilan du soir : 4 écrans, moins de 90 secondes.
import { useState } from 'preact/hooks';
import { aujourdhui, etat, maj } from '../../store/state';
import { assurerJournee, declarerClean, declarerEcart, ecrireUneChose, tenueUneChose, verser } from '../../store/actions';
import { estPlein, tenuLe } from '../../engine/scoring';
import { ajouterJours, hhmmVersMinutes, versDate } from '../../engine/dates';
import { formatF } from '../../engine/coffre';
import { BILAN_SOIR } from '../../content/textes';
import { retenirCarte, tirerCarte } from '../../content/cartes';
import { EcranTitre, Pied, Progression } from '../../ui/composants';
import { celebrer, vibrer } from '../../ui/feedback';
import { aller, segments } from '../../router';
import { TrierParking } from '../outils/Parking';

const TOTAL = 4;

export function BilanSoir() {
  const etape = Number(segments()[1] ?? 0) || 0;
  const e = etat.value;
  const jour = aujourdhui.value;
  const demain = ajouterJours(jour, 1);
  const j = e.journees[jour];
  const bonus = e.mouvements.find((m) => m.type === 'bonusClean' && m.date === jour);
  const [demainTexte, setDemainTexte] = useState(e.journees[demain]?.uneChose.texte ?? '');
  const suivant = (n: number) => aller(`/bilan-soir/${n}`, true);

  if (etape >= TOTAL) {
    const carte = tirerCarte(e, jour);
    const plein = estPlein(j);
    const tenu = tenuLe(e, jour);
    return (
      <>
        <EcranTitre titre={BILAN_SOIR.titre} retour="/aujourdhui" />
        <section class="carte or-bord apparaitre centre">
          <h1 class={plein || tenu ? 'or' : ''}>{plein ? BILAN_SOIR.plein : tenu ? BILAN_SOIR.tenu : BILAN_SOIR.posee}</h1>
        </section>
        {carte && (
          <section class="carte apparaitre">
            <h2>Carte du jour</h2>
            <p class="citation">{carte.texte}</p>
          </section>
        )}
        <Pied>
          <button type="button" class="btn-principal" onClick={() => aller('/aujourdhui')}>
            OK
          </button>
        </Pied>
      </>
    );
  }

  const ouvertsParking = e.parking.filter((p) => p.statut === 'ouvert');

  return (
    <>
      <EcranTitre titre={BILAN_SOIR.titre} retour="/aujourdhui" />
      <Progression n={etape} total={TOTAL} />

      {etape === 0 && (
        <section>
          <h2>{BILAN_SOIR.clean}</h2>
          {!j || (j.piliers.clean === 'rien' && !j.ecart) ? (
            <div class="duo mt">
              <button
                type="button"
                class="btn"
                data-testid="bilan-clean-oui"
                onClick={() => {
                  maj((x) => void declarerClean(x, jour));
                  vibrer(15);
                }}
              >
                {BILAN_SOIR.oui}
              </button>
              <button
                type="button"
                class="btn"
                data-testid="bilan-ecart"
                onClick={() => {
                  maj((x) => declarerEcart(x, jour));
                  aller(`/ecart/${jour}`);
                }}
              >
                {BILAN_SOIR.ecart}
              </button>
            </div>
          ) : j.ecart ? (
            <p class="muted">Écart noté. Le protocole t’aide à reprendre.</p>
          ) : (
            <>
              {bonus && bonus.statut === 'enAttente' ? (
                <div class="carte or-bord mt" data-testid="bilan-bonus">
                  <p class="grand-texte">{BILAN_SOIR.bonus(formatF(bonus.montant))}</p>
                  <p class="muted">{BILAN_SOIR.bonusAide}</p>
                  <div class="duo">
                    <button type="button" class="btn or" onClick={() => { maj((x) => verser(x, bonus.id)); vibrer([15, 30, 15]); }}>
                      {BILAN_SOIR.fait}
                    </button>
                    <button
                      type="button"
                      class="btn"
                      onClick={() =>
                        maj((x) => {
                          const m = x.mouvements.find((y) => y.id === bonus.id);
                          if (m) m.reporteA = new Date(versDate(demain).getTime() + hhmmVersMinutes(x.reglages.reveil) * 60_000).toISOString();
                        })
                      }
                    >
                      {BILAN_SOIR.demain}
                    </button>
                  </div>
                  {bonus.reporteA && <p class="muted petit mt">Noté : à verser demain. Il reste sur l’onglet Coffre.</p>}
                </div>
              ) : (
                <p class="or grand-texte mt">Clean ✓ {bonus?.statut === 'fait' ? `· ${formatF(bonus.montant)} au coffre` : ''}</p>
              )}
            </>
          )}
        </section>
      )}

      {etape === 1 && (
        <section>
          <h2>{BILAN_SOIR.uneChose}</h2>
          {j?.uneChose.texte ? (
            <>
              <p class="grand-texte">« {j.uneChose.texte} »</p>
              <div class="duo mt">
                <button type="button" class="puce" aria-pressed={j.uneChose.tenue === true} onClick={() => maj((x) => tenueUneChose(x, jour, true))}>
                  Oui
                </button>
                <button type="button" class="puce" aria-pressed={j.uneChose.tenue === false} onClick={() => maj((x) => tenueUneChose(x, jour, false))}>
                  Non
                </button>
              </div>
              {j.uneChose.tenue === false && (
                <div class="carte mt">
                  <p>{BILAN_SOIR.reporter}</p>
                  <button
                    type="button"
                    class="btn plein"
                    onClick={() => {
                      maj((x) => ecrireUneChose(x, demain, j.uneChose.texte));
                      setDemainTexte(j.uneChose.texte);
                      vibrer(15);
                    }}
                  >
                    Oui, demain
                  </button>
                </div>
              )}
            </>
          ) : (
            <p class="muted">Pas de « 1 chose » écrite aujourd’hui. Demain, tu peux la préparer ce soir.</p>
          )}
        </section>
      )}

      {etape === 2 && (
        <section>
          <h2>{BILAN_SOIR.parking}</h2>
          {ouvertsParking.length ? <TrierParking /> : <p class="muted">{BILAN_SOIR.parkingVide}</p>}
        </section>
      )}

      {etape === 3 && (
        <section>
          <h2>{BILAN_SOIR.demainChose}</h2>
          <label class="champ">
            <span class="sr">{BILAN_SOIR.demainChose}</span>
            <input type="text" maxLength={140} placeholder="Demain je…" value={demainTexte} onInput={(ev) => setDemainTexte(ev.currentTarget.value)} />
            <small>{BILAN_SOIR.demainAide}</small>
          </label>
        </section>
      )}

      <Pied>
        <button
          type="button"
          class="btn-principal"
          data-testid="bilan-suivant"
          onClick={() => {
            if (etape === 3) {
              const t = demainTexte.trim();
              const avantPlein = estPlein(etat.value.journees[jour]);
              maj((x) => {
                if (t) ecrireUneChose(x, demain, t);
                assurerJournee(x, jour);
                retenirCarte(x, jour);
              });
              if (tenuLe(etat.value, jour) || avantPlein) celebrer();
            }
            suivant(etape + 1);
          }}
        >
          {etape === 3 ? BILAN_SOIR.terminer : 'Suivant'}
        </button>
      </Pied>
    </>
  );
}
