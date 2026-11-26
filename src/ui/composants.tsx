// Composants d'interface partagés.
import type { ComponentChildren } from 'preact';
import { useEffect, useRef } from 'preact/hooks';
import { IcoRetour } from './icones';
import { toast } from '../store/state';
import { victoire } from './feedback';

export function EcranTitre({ titre, retour = '/aujourdhui', sansRetour }: { titre: string; retour?: string; sansRetour?: boolean }) {
  return (
    <div class="ecran-titre">
      {!sansRetour && (
        <a class="retour-btn" href={`#${retour}`} aria-label="Retour">
          <IcoRetour />
        </a>
      )}
      <h1>{titre}</h1>
    </div>
  );
}

/** Zone fixe en bas d'écran pour l'unique bouton principal. */
export function Pied({ children }: { children: ComponentChildren }) {
  return (
    <div class="pied">
      <div>{children}</div>
    </div>
  );
}

export function Progression({ n, total }: { n: number; total: number }) {
  return (
    <div class="progression-etapes" role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={n + 1} aria-label={`Étape ${n + 1} sur ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <i key={i} class={i <= n ? 'ok' : ''} />
      ))}
    </div>
  );
}

export function Puces<T extends string>({
  options,
  valeur,
  onChange,
  libelle,
}: {
  options: readonly { v: T; l: string }[] | readonly T[];
  valeur: T | T[] | null;
  onChange: (v: T) => void;
  libelle?: string;
}) {
  const opts = (options as readonly (T | { v: T; l: string })[]).map((o) => (typeof o === 'string' ? { v: o, l: o } : o));
  const actif = (v: T) => (Array.isArray(valeur) ? valeur.includes(v) : valeur === v);
  return (
    <div class="puces" role="group" aria-label={libelle}>
      {opts.map((o) => (
        <button type="button" key={o.v} class="puce" aria-pressed={actif(o.v)} onClick={() => onChange(o.v)}>
          {o.l}
        </button>
      ))}
    </div>
  );
}

export function basculer<T>(liste: T[], v: T): T[] {
  return liste.includes(v) ? liste.filter((x) => x !== v) : [...liste, v];
}

export function Curseur({ valeur, onChange, min = 0, max = 10, libelle }: { valeur: number; onChange: (v: number) => void; min?: number; max?: number; libelle: string }) {
  return (
    <div class="curseur">
      <div class="valeur chiffre" aria-hidden="true">
        {valeur}
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={1}
        value={valeur}
        aria-label={libelle}
        onInput={(e) => onChange(Number(e.currentTarget.value))}
      />
      <div class="ligne-h espace muted petit" aria-hidden="true">
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </div>
  );
}

export function Toast() {
  if (!toast.value) return null;
  return (
    <div class="toast" role="status" aria-live="polite">
      {toast.value}
    </div>
  );
}

export function Victoire() {
  const v = victoire.value;
  if (!v) return null;
  const n = v.type === 'onde' ? 3 : 18;
  return (
    <div class={`victoire ${v.type}`} key={v.cle} aria-hidden="true">
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2;
        const style =
          v.type === 'eclat'
            ? { '--dx': `${Math.cos(a) * 140}px`, '--dy': `${Math.sin(a) * 140}px` }
            : v.type === 'pluie'
              ? { '--x': `${(i * 37) % 100}%`, '--d': `${(i % 6) * 0.03}s` }
              : { '--d': `${i * 0.08}s` };
        return <i key={i} style={style} />;
      })}
    </div>
  );
}

/** Appui long (550 ms) sans bloquer le tap simple. */
export function useAppuiLong(surLong: () => void, delai = 550) {
  const t = useRef<ReturnType<typeof setTimeout> | null>(null);
  const declenche = useRef(false);
  const annuler = () => {
    if (t.current) clearTimeout(t.current);
    t.current = null;
  };
  useEffect(() => annuler, []);
  return {
    gestes: {
      onPointerDown: () => {
        declenche.current = false;
        annuler();
        t.current = setTimeout(() => {
          declenche.current = true;
          surLong();
        }, delai);
      },
      onPointerUp: annuler,
      onPointerLeave: annuler,
      onPointerCancel: annuler,
      onContextMenu: (e: Event) => e.preventDefault(),
    },
    /** Vrai si le clic qui suit est la fin d'un appui long (à ignorer). */
    consommer: () => {
      const d = declenche.current;
      declenche.current = false;
      return d;
    },
  };
}

export function Stat({ valeur, libelle }: { valeur: ComponentChildren; libelle: string }) {
  return (
    <div class="stat">
      <b>{valeur}</b>
      <span>{libelle}</span>
    </div>
  );
}

export function Barre({ pct, blanc }: { pct: number; blanc?: boolean }) {
  return (
    <div class={`barre${blanc ? ' blanc' : ''}`} role="presentation">
      <i style={{ width: `${Math.max(0, Math.min(100, pct))}%` }} />
    </div>
  );
}
