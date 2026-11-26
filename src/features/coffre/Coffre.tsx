// Onglet Coffre : solde, objectif, versements, vente, retrait d'urgence (24 h), 72 h.
import { useState } from 'preact/hooks';
import { aujourdhui, etat, horloge, maj, montrerToast, prog } from '../../store/state';
import { ajouterAutre, ajouterVente, demanderRetrait, reporter, supprimerMouvement, validerRetrait, verser } from '../../store/actions';
import {
  DELAI_RETRAIT_MS,
  economise,
  enAttente,
  estVerrouille,
  formatF,
  partVente,
  projection,
  retraitsDemandes,
  retraitValidable,
  solde,
  tempsAvantRetrait,
} from '../../engine/coffre';
import { formatDateCourte, formatDateLongue, MS_HEURE } from '../../engine/dates';
import { COFFRE_TEXTE } from '../../content/textes';
import { Barre, EcranTitre, Puces } from '../../ui/composants';
import { celebrer, son, vibrer } from '../../ui/feedback';
import { ListeAchats } from '../outils/EnvieAchat';
import { aller } from '../../router';
import type { Mouvement } from '../../store/schema';

function LigneAttente({ m }: { m: Mouvement }) {
  return (
    <div class="carte braise-bord" data-testid="versement-attente">
      <p class="grand-texte">{COFFRE_TEXTE.verseMaintenant(formatF(m.montant))}</p>
      <p class="muted petit">
        {m.type === 'vente' ? `Vente · ${m.note}` : m.type === 'bonusClean' ? `Bonus clean · ${formatDateCourte(m.date)}` : m.note || 'Versement'}
        {m.reporteA && new Date(m.reporteA) > horloge.value ? ' · reporté' : ''}
      </p>
      <div class="duo">
        <button
          type="button"
          class="btn or"
          onClick={() => {
            maj((x) => verser(x, m.id));
            vibrer([15, 30, 15]);
            son('bonus');
          }}
        >
          Fait
        </button>
        <button type="button" class="btn" onClick={() => maj((x) => reporter(x, m.id, horloge.value))}>
          Dans 1 h
        </button>
      </div>
      <button type="button" class="btn-fantome" style={{ width: '100%' }} onClick={() => maj((x) => supprimerMouvement(x, m.id))}>
        Je ne le verse pas
      </button>
    </div>
  );
}

function Vente() {
  const r = etat.value.reglages.coffre;
  const [livres, setLivres] = useState(1);
  const [montantLibre, setMontantLibre] = useState('');
  const [canal, setCanal] = useState<string>('direct');
  const [cree, setCree] = useState<string | null>(null);
  const montant = montantLibre ? Number(montantLibre) || 0 : livres * r.prixLivre;
  const part = partVente(montant, r.pctVentes);
  const m = cree ? etat.value.mouvements.find((x) => x.id === cree) : null;

  if (m) {
    return (
      <>
        <EcranTitre titre={COFFRE_TEXTE.vendu} retour="/coffre" />
        <section class="maintenant">
          <div class="etiquette">Maintenant</div>
          <h2>{COFFRE_TEXTE.verseMaintenant(formatF(m.montant))}</h2>
          <p>Avant toute sortie ou achat.</p>
          {m.statut === 'enAttente' ? (
            <>
              <button
                type="button"
                class="btn-principal mt"
                onClick={() => {
                  maj((x) => verser(x, m.id));
                  celebrer();
                  aller('/coffre');
                }}
              >
                Fait
              </button>
              <button
                type="button"
                class="btn-fantome"
                style={{ width: '100%', color: 'inherit' }}
                onClick={() => {
                  maj((x) => reporter(x, m.id, horloge.value));
                  aller('/coffre');
                }}
              >
                Dans 1 h
              </button>
            </>
          ) : null}
        </section>
      </>
    );
  }

  return (
    <>
      <EcranTitre titre={COFFRE_TEXTE.vendu} retour="/coffre" />
      <p>
        <strong>Combien de livres ?</strong> ({formatF(r.prixLivre)} l’un)
      </p>
      <div class="puces">
        {[1, 2, 3, 5, 10].map((n) => (
          <button
            type="button"
            key={n}
            class="puce"
            aria-pressed={!montantLibre && livres === n}
            onClick={() => {
              setLivres(n);
              setMontantLibre('');
            }}
          >
            {n}
          </button>
        ))}
      </div>
      <label class="champ">
        <span>Ou le montant total (F)</span>
        <input type="number" inputMode="numeric" min="0" value={montantLibre} onInput={(ev) => setMontantLibre(ev.currentTarget.value)} data-testid="vente-montant" />
      </label>
      <p>
        <strong>Canal</strong>
      </p>
      <Puces libelle="Canal" options={COFFRE_TEXTE.canaux} valeur={canal} onChange={setCanal} />
      <div class="carte or-bord">
        <p class="grand-texte">
          Vente : {formatF(montant)} → <span class="or">{COFFRE_TEXTE.part(r.pctVentes, formatF(part))}</span>
        </p>
      </div>
      <button
        type="button"
        class="btn-principal"
        disabled={montant <= 0}
        data-testid="vente-enregistrer"
        onClick={() => {
          let id = '';
          maj((x) => {
            id = ajouterVente(x, aujourdhui.value, { montant, livres: montantLibre ? Math.round(montant / (r.prixLivre || 1)) : livres, canal }).id;
          });
          vibrer(15);
          setCree(id);
        }}
      >
        Enregistrer la vente
      </button>
    </>
  );
}

function Autre() {
  const [montant, setMontant] = useState('');
  const [note, setNote] = useState('');
  return (
    <>
      <EcranTitre titre={COFFRE_TEXTE.autre} retour="/coffre" />
      <label class="champ">
        <span>Montant (F)</span>
        <input type="number" inputMode="numeric" min="0" value={montant} onInput={(ev) => setMontant(ev.currentTarget.value)} />
      </label>
      <label class="champ">
        <span>Note (facultatif)</span>
        <input type="text" value={note} onInput={(ev) => setNote(ev.currentTarget.value)} />
      </label>
      <button
        type="button"
        class="btn-principal"
        disabled={!(Number(montant) > 0)}
        onClick={() => {
          maj((x) => void ajouterAutre(x, aujourdhui.value, Number(montant), note.trim(), true));
          vibrer([15, 30, 15]);
          montrerToast(`${formatF(Number(montant))} au coffre.`);
          aller('/coffre');
        }}
      >
        C’est versé
      </button>
    </>
  );
}

function Retrait() {
  const e = etat.value;
  const verrou = estVerrouille(e, prog.value, aujourdhui.value);
  const [montant, setMontant] = useState('');
  const [raison, setRaison] = useState<string | null>(null);
  const [phrase, setPhrase] = useState('');
  const ok = Number(montant) > 0 && Number(montant) <= solde(e.mouvements) && raison && (raison !== 'autre' || phrase.trim().length > 2);
  return (
    <>
      <EcranTitre titre={COFFRE_TEXTE.retraitTitre} retour="/coffre" />
      {verrou && <p class="carte nuit grand-texte">{COFFRE_TEXTE.retraitMerci}</p>}
      <label class="champ">
        <span>Montant (F)</span>
        <input type="number" inputMode="numeric" min="0" value={montant} onInput={(ev) => setMontant(ev.currentTarget.value)} />
        <small>Solde : {formatF(solde(e.mouvements))}</small>
      </label>
      <p>
        <strong>Raison</strong>
      </p>
      <Puces libelle="Raison" options={COFFRE_TEXTE.retraitRaisons} valeur={raison} onChange={setRaison} />
      <label class="champ">
        <span>En une phrase</span>
        <input type="text" value={phrase} onInput={(ev) => setPhrase(ev.currentTarget.value)} />
      </label>
      {verrou && <p class="muted">{COFFRE_TEXTE.retraitDelai}</p>}
      <button
        type="button"
        class="btn-principal"
        disabled={!ok}
        onClick={() => {
          maj((x) => void demanderRetrait(x, aujourdhui.value, Number(montant), `${raison}${phrase ? ` · ${phrase.trim()}` : ''}`, horloge.value, !verrou));
          montrerToast(verrou ? 'Demande notée. Valide-la dans 24 h si tu en as toujours besoin.' : 'Retrait noté.');
          aller('/coffre');
        }}
      >
        {verrou ? 'Demander le retrait' : 'Retirer'}
      </button>
    </>
  );
}

export function Coffre({ vue }: { vue?: string }) {
  if (vue === 'vente') return <Vente />;
  if (vue === 'autre') return <Autre />;
  if (vue === 'retrait') return <Retrait />;

  const e = etat.value;
  const r = e.reglages.coffre;
  const p = prog.value;
  const jour = aujourdhui.value;
  const s = solde(e.mouvements);
  const attente = enAttente(e.mouvements);
  const retraits = retraitsDemandes(e.mouvements);
  const verrou = estVerrouille(e, p, jour);
  const now = horloge.value;
  const historique = [...e.mouvements].filter((m) => m.statut === 'fait').reverse().slice(0, 8);

  return (
    <>
      <div class="ecran-titre">
        <h1>{COFFRE_TEXTE.titre}</h1>
      </div>
      {attente.map((m) => (
        <LigneAttente key={m.id} m={m} />
      ))}
      <section class="carte or-bord">
        <p class="muted">{r.nomObjectif}</p>
        <div class="solde" data-testid="solde">
          {formatF(s)}
        </div>
        <Barre pct={r.objectif ? (s / r.objectif) * 100 : 0} />
        <p class="muted petit">
          {r.objectif ? `${Math.round((s / r.objectif) * 100)} % de ${formatF(r.objectif)}` : ''}
        </p>
        <p>{COFFRE_TEXTE.projection(formatF(projection(e.mouvements, p, jour)), formatDateLongue(p.fin))}</p>
        {verrou && <p class="muted petit">{COFFRE_TEXTE.verrou(formatDateLongue(p.fin))}</p>}
      </section>
      <a class="btn-principal mb" href="#/coffre/vente" data-testid="j-ai-vendu">
        {COFFRE_TEXTE.vendu}
      </a>
      <a class="btn plein mb" href="#/coffre/autre">
        {COFFRE_TEXTE.autre}
      </a>
      <section class="carte">
        <h2>{COFFRE_TEXTE.lieu}</h2>
        <p class={r.lieu ? '' : 'muted'}>{r.lieu || COFFRE_TEXTE.lieuVide}</p>
        <a class="lien-ligne" href="#/parcours/reglages" style={{ borderBottom: 0 }}>
          Régler le coffre
        </a>
      </section>
      {retraits.map((m) => {
        const ok = retraitValidable(m, now);
        const h = Math.ceil(tempsAvantRetrait(m, now) / MS_HEURE);
        return (
          <section class="carte nuit" key={m.id}>
            <h2>Retrait demandé : {formatF(m.montant)}</h2>
            <p>{ok ? 'Les 24 h sont passées. Tu en as toujours besoin ?' : `Encore ${h} h avant de pouvoir valider.`}</p>
            <div class="duo">
              <button type="button" class="btn" disabled={!ok} onClick={() => maj((x) => void validerRetrait(x, m.id, horloge.value, DELAI_RETRAIT_MS))}>
                Valider
              </button>
              <button type="button" class="btn" onClick={() => maj((x) => supprimerMouvement(x, m.id))}>
                J’attends
              </button>
            </div>
          </section>
        );
      })}
      <section class="carte">
        <h2>Envie d’acheter (72 h)</h2>
        <ListeAchats compact />
        <p class="mt">
          {COFFRE_TEXTE.economise} : <strong class="or">{formatF(economise(e))}</strong>
        </p>
        <a class="lien-ligne" href="#/outils/achat" style={{ borderBottom: 0 }}>
          Ajouter une envie d’achat
        </a>
      </section>
      {historique.length > 0 && (
        <section class="carte">
          <h2>Derniers mouvements</h2>
          <ul class="liste">
            {historique.map((m) => (
              <li key={m.id}>
                <span class="grow">
                  {m.type === 'bonusClean' ? 'Bonus clean' : m.type === 'vente' ? 'Vente' : m.type === 'retrait' ? 'Retrait' : m.note || 'Versement'}
                  <span class="muted petit"> · {formatDateCourte(m.date)}</span>
                </span>
                <span class={m.type === 'retrait' ? '' : 'or'}>
                  {m.type === 'retrait' ? '−' : '+'}
                  {formatF(m.montant)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <a class="btn-fantome" style={{ width: '100%' }} href="#/coffre/retrait">
        {COFFRE_TEXTE.retraitTitre}
      </a>
    </>
  );
}
