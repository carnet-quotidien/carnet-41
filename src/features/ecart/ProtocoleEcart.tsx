// Protocole Écart : sans jugement, transforme l'écart en plan.
import { useState } from 'preact/hooks';
import { aujourdhui, etat, horloge, maj } from '../../store/state';
import { assurerJournee, declarerEcart, nouvelId } from '../../store/actions';
import { apresHeureLogique, formatDateLongue } from '../../engine/dates';
import { DECLENCHEURS, ECART } from '../../content/textes';
import { basculer, EcranTitre, Pied, Progression, Puces } from '../../ui/composants';
import { aller, segments } from '../../router';

const SI: Record<string, string> = {
  ennui: 'je m’ennuie',
  stress: 'je suis stressé',
  fatigue: 'je suis fatigué',
  'soirée/amis': 'je sors en soirée ou avec des amis',
  'argent qui rentre': 'de l’argent rentre',
  dispute: 'je me dispute avec quelqu’un',
  autre: 'la même situation revient',
};

const ALORS: Record<string, string> = {
  'un plan Si-alors': 'j’ouvre « Surfer l’envie » et j’attends 10 minutes avant toute décision.',
  'quelqu’un': 'j’appelle tout de suite quelqu’un de ma liste SOS.',
  'partir plus tôt': 'je pars plus tôt, avant que l’envie monte.',
  manger: 'je mange d’abord, avant toute décision.',
  dormir: 'je vais dormir plus tôt.',
  'ne pas avoir d’argent sur moi': 'je laisse mon argent au coffre et je sors avec le minimum.',
  autre: 'j’ouvre « Surfer l’envie » et j’attends 10 minutes.',
};

const TOTAL = 5;

export function ProtocoleEcart({ date }: { date: string }) {
  const etape = Number(segments()[2] ?? 0) || 0;
  const jour = /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : aujourdhui.value;
  const e = etat.value;
  const deja = e.journees[jour]?.protocoleEcart;
  const [avant, setAvant] = useState<string[]>(deja?.avant ?? []);
  const [aide, setAide] = useState<string[]>(deja?.aide ?? []);
  const [si, setSi] = useState('');
  const [alors, setAlors] = useState('');
  const [action, setAction] = useState<string | null>(deja?.action || null);
  const aEtape = (n: number) => aller(`/ecart/${jour}/${n}`, true);

  const preRemplir = () => {
    setSi(SI[avant[0] ?? 'autre'] ?? SI.autre);
    setAlors(ALORS[aide[0] ?? 'autre'] ?? ALORS.autre);
  };

  const terminer = () => {
    maj((x) => {
      declarerEcart(x, jour);
      let planId: string | null = null;
      if (si.trim() && alors.trim()) {
        planId = nouvelId('sa');
        x.reglages.siAlors.unshift({ id: planId, si: si.trim(), alors: alors.trim(), pilier: 'envie', actif: true });
      }
      assurerJournee(x, jour).protocoleEcart = { avant, aide, action: action ?? '', planId, fait: true };
    });
    const soir = jour === aujourdhui.value && apresHeureLogique(horloge.value, e.reglages.moments.bilanSoir, e.reglages.basculeJour);
    aller(soir ? '/bilan-soir/1' : '/aujourdhui');
  };

  return (
    <>
      <EcranTitre titre={ECART.titre} retour="/aujourdhui" />
      <Progression n={etape} total={TOTAL} />
      {jour !== aujourdhui.value && <p class="muted">Pour le {formatDateLongue(jour)}.</p>}

      {etape === 0 && (
        <section class="carte nuit">
          <p class="grand-texte">{ECART.info}</p>
        </section>
      )}
      {etape === 1 && (
        <section>
          <h2>{ECART.avant}</h2>
          <Puces libelle={ECART.avant} options={DECLENCHEURS} valeur={avant} onChange={(v) => setAvant((l) => basculer(l, v))} />
        </section>
      )}
      {etape === 2 && (
        <section>
          <h2>{ECART.aide}</h2>
          <Puces libelle={ECART.aide} options={ECART.aides} valeur={aide} onChange={(v) => setAide((l) => basculer(l, v))} />
        </section>
      )}
      {etape === 3 && (
        <section>
          <h2>{ECART.plan}</h2>
          <p class="muted">{ECART.planAide}</p>
          <label class="champ">
            <span>Si…</span>
            <input type="text" value={si} onInput={(ev) => setSi(ev.currentTarget.value)} />
          </label>
          <label class="champ">
            <span>alors…</span>
            <textarea value={alors} onInput={(ev) => setAlors(ev.currentTarget.value)} />
          </label>
        </section>
      )}
      {etape === 4 && (
        <section>
          <h2>{ECART.heure}</h2>
          <Puces libelle={ECART.heure} options={ECART.actions} valeur={action} onChange={(v) => setAction(v)} />
          <div class="carte nuit mt">
            <p class="grand-texte">{ECART.pardon}</p>
            <p>{ECART.fin}</p>
          </div>
        </section>
      )}

      <Pied>
        {etape < 4 ? (
          <button
            type="button"
            class="btn-principal"
            data-testid="ecart-suivant"
            onClick={() => {
              if (etape === 0) maj((x) => declarerEcart(x, jour));
              if (etape === 2) preRemplir();
              aEtape(etape + 1);
            }}
          >
            Continuer
          </button>
        ) : (
          <button type="button" class="btn-principal" data-testid="ecart-fin" onClick={terminer}>
            {ECART.bouton}
          </button>
        )}
      </Pied>
    </>
  );
}
