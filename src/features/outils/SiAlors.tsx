// Mes plans Si-alors : cocher, modifier, ajouter.
import { useState } from 'preact/hooks';
import { etat, maj } from '../../store/state';
import { nouvelId } from '../../store/actions';
import { BIBLIOTHEQUE_SI_ALORS } from '../../content/siAlors';
import { EcranTitre } from '../../ui/composants';
import type { PlanSiAlors } from '../../store/schema';

function LignePlan({ p }: { p: PlanSiAlors }) {
  const [edition, setEdition] = useState(false);
  const [si, setSi] = useState(p.si);
  const [alors, setAlors] = useState(p.alors);
  const majPlan = (f: (x: PlanSiAlors) => void) =>
    maj((e) => {
      const x = e.reglages.siAlors.find((y) => y.id === p.id);
      if (x) f(x);
    });
  const biblio = BIBLIOTHEQUE_SI_ALORS.some((b) => b.id === p.id);
  if (edition) {
    return (
      <div class="carte" style={{ background: 'var(--surface2)' }}>
        <label class="champ">
          <span>Si…</span>
          <input type="text" value={si} onInput={(ev) => setSi(ev.currentTarget.value)} />
        </label>
        <label class="champ">
          <span>alors…</span>
          <textarea value={alors} onInput={(ev) => setAlors(ev.currentTarget.value)} />
        </label>
        <div class="duo">
          <button
            type="button"
            class="btn or"
            onClick={() => {
              majPlan((x) => {
                x.si = si.trim();
                x.alors = alors.trim();
              });
              setEdition(false);
            }}
          >
            Enregistrer
          </button>
          {!biblio ? (
            <button type="button" class="btn" onClick={() => maj((e) => void (e.reglages.siAlors = e.reglages.siAlors.filter((y) => y.id !== p.id)))}>
              Supprimer
            </button>
          ) : (
            <button type="button" class="btn" onClick={() => setEdition(false)}>
              Annuler
            </button>
          )}
        </div>
      </div>
    );
  }
  return (
    <div class="coche">
      <input type="checkbox" checked={p.actif} aria-label={`Activer : Si ${p.si}`} onChange={(ev) => majPlan((x) => void (x.actif = ev.currentTarget.checked))} />
      <button type="button" class="grow" style={{ background: 'none', border: 0, textAlign: 'left', padding: 0 }} onClick={() => setEdition(true)}>
        <strong>Si</strong> {p.si}, <strong>alors</strong> {p.alors}
      </button>
    </div>
  );
}

export function SiAlors() {
  const plans = etat.value.reglages.siAlors;
  const actifs = plans.filter((p) => p.actif).length;
  return (
    <>
      <EcranTitre titre="Mes plans Si-alors" retour="/outils" />
      <p class="muted">Coche ceux que tu gardes ({actifs} actifs). Touche un plan pour le modifier.</p>
      <section class="carte">
        {plans.map((p) => (
          <LignePlan key={p.id} p={p} />
        ))}
      </section>
      <button
        type="button"
        class="btn-principal"
        onClick={() =>
          maj((e) => {
            e.reglages.siAlors.push({ id: nouvelId('sa'), si: 'quand…', alors: 'je…', actif: true });
          })
        }
      >
        Ajouter un plan
      </button>
    </>
  );
}
