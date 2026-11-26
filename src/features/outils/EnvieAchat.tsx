// Envie d'acheter : règle des 72 h.
import { useState } from 'preact/hooks';
import { aujourdhui, etat, horloge, maj, montrerToast } from '../../store/state';
import { ajouterAutre, nouvelId } from '../../store/actions';
import { economise, formatF } from '../../engine/coffre';
import { MS_HEURE } from '../../engine/dates';
import { maintenant } from '../../engine/clock';
import { ACHAT_TEXTE } from '../../content/textes';
import { EcranTitre } from '../../ui/composants';
import { vibrer } from '../../ui/feedback';
import type { EnvieAchat as Achat } from '../../store/schema';

const ATTENTE = 72 * MS_HEURE;

function restant(a: Achat, now: Date): number {
  return Math.max(0, new Date(a.creeLe).getTime() + ATTENTE - now.getTime());
}

export function ListeAchats({ compact }: { compact?: boolean }) {
  const e = etat.value;
  const now = horloge.value;
  const jour = aujourdhui.value;
  const attente = e.achats.filter((a) => a.statut === 'attente');
  const abandonnes = e.achats.filter((a) => a.statut === 'abandonne' && !a.verse);
  const decider = (id: string, statut: Achat['statut']) => maj((x) => void (x.achats.find((y) => y.id === id)!.statut = statut));
  return (
    <>
      {attente.length > 0 && (
        <ul class="liste">
          {attente.map((a) => {
            const r = restant(a, now);
            const h = Math.ceil(r / MS_HEURE);
            return (
              <li key={a.id} style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                <span>
                  <strong>{a.objet}</strong> · {formatF(a.prix)}{' '}
                  <span class="muted petit">{r > 0 ? `· encore ${h} h` : '· 72 h passées'}</span>
                </span>
                <div class="duo">
                  <button type="button" class="btn" disabled={r > 0} onClick={() => decider(a.id, 'achete')}>
                    {ACHAT_TEXTE.achete}
                  </button>
                  <button
                    type="button"
                    class="btn or"
                    onClick={() => {
                      decider(a.id, 'abandonne');
                      vibrer([15, 30, 15]);
                      montrerToast(`${formatF(a.prix)} économisés.`);
                    }}
                  >
                    {ACHAT_TEXTE.abandonne}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {!compact &&
        abandonnes.map((a) => (
          <div class="ligne-h espace mt" key={a.id}>
            <span>
              {a.objet} · {formatF(a.prix)}
            </span>
            <button
              type="button"
              class="btn or"
              onClick={() =>
                maj((x) => {
                  ajouterAutre(x, jour, a.prix, `Économisé : ${a.objet}`, true);
                  x.achats.find((y) => y.id === a.id)!.verse = true;
                })
              }
            >
              {ACHAT_TEXTE.verser}
            </button>
          </div>
        ))}
    </>
  );
}

export function EnvieAchat() {
  const e = etat.value;
  const [objet, setObjet] = useState('');
  const [prix, setPrix] = useState('');
  const ajouter = () => {
    const p = Number(prix.replace(/\s/g, ''));
    if (!objet.trim() || !Number.isFinite(p) || p <= 0) return;
    maj((x) => {
      x.achats.push({ id: nouvelId('a'), objet: objet.trim(), prix: p, creeLe: maintenant().toISOString(), statut: 'attente' });
    });
    setObjet('');
    setPrix('');
    vibrer(15);
  };
  return (
    <>
      <EcranTitre titre={ACHAT_TEXTE.titre} retour="/outils" />
      <p class="muted">{ACHAT_TEXTE.aide}</p>
      <label class="champ">
        <span>{ACHAT_TEXTE.objet}</span>
        <input type="text" value={objet} onInput={(ev) => setObjet(ev.currentTarget.value)} />
      </label>
      <label class="champ">
        <span>{ACHAT_TEXTE.prix}</span>
        <input type="number" inputMode="numeric" min="0" value={prix} onInput={(ev) => setPrix(ev.currentTarget.value)} />
      </label>
      <button type="button" class="btn-principal" onClick={ajouter} disabled={!objet.trim() || !prix}>
        {ACHAT_TEXTE.ajouter}
      </button>
      <section class="carte mt">
        <ListeAchats />
        <p class="mt">
          {ACHAT_TEXTE.economise} : <strong class="or">{formatF(economise(e))}</strong>
        </p>
      </section>
    </>
  );
}
