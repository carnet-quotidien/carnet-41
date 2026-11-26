// Respirer : Soupir (3 min) et Cohérence (5 s / 5 s, 5 min), avec une bulle animée.
import { useEffect, useRef, useState } from 'preact/hooks';
import { RESPIRER_TEXTE } from '../../content/textes';
import { EcranTitre } from '../../ui/composants';
import { formatDuree } from '../../ui/minuterie';
import { son, vibrer } from '../../ui/feedback';

interface Temps {
  texte: string;
  ms: number;
  echelle: number;
}

const SOUPIR: Temps[] = [
  { texte: RESPIRER_TEXTE.inspire, ms: 2000, echelle: 1.6 },
  { texte: RESPIRER_TEXTE.inspire2, ms: 1000, echelle: 1.9 },
  { texte: RESPIRER_TEXTE.expire, ms: 6000, echelle: 1 },
];
const COHERENCE: Temps[] = [
  { texte: RESPIRER_TEXTE.inspire, ms: 5000, echelle: 1.9 },
  { texte: RESPIRER_TEXTE.expireSimple, ms: 5000, echelle: 1 },
];

export function Respirer() {
  const [mode, setMode] = useState<'soupir' | 'coherence' | null>(null);
  const [i, setI] = useState(0);
  const [fin, setFin] = useState(0);
  const [, setTic] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cycle = mode === 'soupir' ? SOUPIR : COHERENCE;

  useEffect(() => {
    if (!mode) return;
    const t = cycle[i % cycle.length];
    timer.current = setTimeout(() => {
      if (Date.now() >= fin) {
        setMode(null);
        son('fin', true);
        vibrer([100, 60, 100]);
        return;
      }
      setI((x) => x + 1);
    }, t.ms);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [mode, i]);

  useEffect(() => {
    if (!mode) return;
    const t = setInterval(() => setTic((x) => x + 1), 1000);
    return () => clearInterval(t);
  }, [mode]);

  const lancer = (m: 'soupir' | 'coherence') => {
    setI(0);
    setFin(Date.now() + (m === 'soupir' ? 3 : 5) * 60_000);
    setMode(m);
  };

  if (mode) {
    const t = cycle[i % cycle.length];
    return (
      <>
        <EcranTitre titre={mode === 'soupir' ? RESPIRER_TEXTE.soupir : RESPIRER_TEXTE.coherence} retour="/outils" />
        <div class="bulle-zone" aria-hidden="true">
          <div class="bulle" style={{ '--s': String(t.echelle), transitionDuration: `${t.ms}ms` }} />
        </div>
        <p class="consigne" aria-live="polite">
          {t.texte}
        </p>
        <p class="centre muted chiffre">{formatDuree(Math.max(0, fin - Date.now()))}</p>
        <button type="button" class="btn plein mt" onClick={() => setMode(null)}>
          Arrêter
        </button>
      </>
    );
  }

  return (
    <>
      <EcranTitre titre={RESPIRER_TEXTE.titre} retour="/outils" />
      <section class="carte">
        <h2>{RESPIRER_TEXTE.soupir}</h2>
        <p class="muted">{RESPIRER_TEXTE.soupirAide}</p>
        <button type="button" class="btn-principal" onClick={() => lancer('soupir')}>
          Commencer
        </button>
      </section>
      <section class="carte">
        <h2>{RESPIRER_TEXTE.coherence}</h2>
        <p class="muted">{RESPIRER_TEXTE.coherenceAide}</p>
        <button type="button" class="btn plein" onClick={() => lancer('coherence')}>
          Commencer
        </button>
      </section>
    </>
  );
}
