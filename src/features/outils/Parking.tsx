// Parking : capture en 5 secondes, tri au bilan du soir.
import { useState } from 'preact/hooks';
import { etat, maj } from '../../store/state';
import { nouvelId } from '../../store/actions';
import { maintenant } from '../../engine/clock';
import { PARKING_TEXTE } from '../../content/textes';
import { EcranTitre, Puces } from '../../ui/composants';
import { vibrer } from '../../ui/feedback';
import type { Parking } from '../../store/schema';

export function TrierParking() {
  const ouverts = etat.value.parking.filter((p) => p.statut === 'ouvert');
  const trier = (id: string, statut: Parking['statut']) => {
    maj((x) => {
      const p = x.parking.find((y) => y.id === id);
      if (p) p.statut = statut;
    });
    vibrer(10);
  };
  return (
    <ul class="liste">
      {ouverts.map((p) => (
        <li key={p.id} style={{ flexDirection: 'column', alignItems: 'stretch' }}>
          <span>
            {p.texte} <span class="muted petit">· {PARKING_TEXTE.types.find((t) => t.v === p.type)?.l}</span>
          </span>
          <div class="trio">
            <button type="button" class="btn" onClick={() => trier(p.id, 'supprime')}>
              {PARKING_TEXTE.supprimer}
            </button>
            <button type="button" class="btn" onClick={() => trier(p.id, 'demain')}>
              {PARKING_TEXTE.demain}
            </button>
            <button type="button" class="btn" onClick={() => trier(p.id, 'boite2027')}>
              {PARKING_TEXTE.boite}
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function ParkingEcran() {
  const e = etat.value;
  const [texte, setTexte] = useState('');
  const [type, setType] = useState<Parking['type']>('pensee');
  const ajouter = () => {
    const t = texte.trim();
    if (!t) return;
    maj((x) => {
      x.parking.push({ id: nouvelId('p'), texte: t, type, creeLe: maintenant().toISOString(), statut: 'ouvert' });
    });
    setTexte('');
    vibrer(10);
  };
  const demain = e.parking.filter((p) => p.statut === 'demain');
  const boite = e.parking.filter((p) => p.statut === 'boite2027');
  const ouverts = e.parking.filter((p) => p.statut === 'ouvert');
  return (
    <>
      <EcranTitre titre={PARKING_TEXTE.titre} retour="/outils" />
      <p class="muted">{PARKING_TEXTE.aide}</p>
      <form
        onSubmit={(ev) => {
          ev.preventDefault();
          ajouter();
        }}
      >
        <label class="champ">
          <span class="sr">{PARKING_TEXTE.titre}</span>
          <input type="text" value={texte} placeholder={PARKING_TEXTE.placeholder} onInput={(ev) => setTexte(ev.currentTarget.value)} enterKeyHint="done" />
        </label>
        <Puces libelle="Type" options={PARKING_TEXTE.types} valeur={type} onChange={(v) => setType(v as Parking['type'])} />
        <button type="submit" class="btn-principal" disabled={!texte.trim()}>
          Garer
        </button>
      </form>
      <p class="bandeau or mt">{PARKING_TEXTE.regle}</p>
      {ouverts.length > 0 && (
        <section class="carte">
          <h2>À trier ce soir ({ouverts.length})</h2>
          <TrierParking />
        </section>
      )}
      {demain.length > 0 && (
        <section class="carte">
          <h2>Pour demain</h2>
          <ul class="liste">
            {demain.map((p) => (
              <li key={p.id}>
                <span class="grow">{p.texte}</span>
                <button type="button" class="btn" onClick={() => maj((x) => void (x.parking.find((y) => y.id === p.id)!.statut = 'supprime'))}>
                  Fait
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {boite.length > 0 && (
        <section class="carte">
          <h2>Boîte 2027 ({boite.length})</h2>
          <p class="muted petit">Examinée au Bilan 41, le 4 janvier.</p>
          <ul class="liste">
            {boite.map((p) => (
              <li key={p.id}>{p.texte}</li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
