// Code d'accès : simple masque à l'ouverture (pas un chiffrement).
import { useState } from 'preact/hooks';
import { vibrer } from '../../ui/feedback';
import { reinitialiserStockage } from '../../store/storage';
import { remplacerEtat } from '../../store/state';
import { etatParDefaut } from '../../config/defaults';

export function CodeAcces({ code, onOk }: { code: string; onOk: () => void }) {
  const [saisie, setSaisie] = useState('');
  const [oubli, setOubli] = useState(0);
  const taper = (c: string) => {
    const s = (saisie + c).slice(0, 4);
    setSaisie(s);
    if (s.length === 4) {
      if (s === code) onOk();
      else {
        vibrer([40, 40, 40]);
        setTimeout(() => setSaisie(''), 250);
      }
    }
  };
  return (
    <main class="verrou">
      <div class="centre">
        <h1>Code</h1>
        <div class="points-code" aria-label={`${saisie.length} chiffres saisis`}>
          {[0, 1, 2, 3].map((i) => (
            <i key={i} class={i < saisie.length ? 'ok' : ''} />
          ))}
        </div>
        <div class="pave">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map((c, i) =>
            c === '' ? (
              <span key={i} />
            ) : (
              <button type="button" key={i} aria-label={c === '⌫' ? 'Effacer' : c} onClick={() => (c === '⌫' ? setSaisie(saisie.slice(0, -1)) : taper(c))}>
                {c}
              </button>
            ),
          )}
        </div>
        <button type="button" class="btn-fantome mt" onClick={() => setOubli(oubli ? 0 : 1)}>
          Code oublié ?
        </button>
        {oubli > 0 && (
          <div class="carte mt" style={{ textAlign: 'left' }}>
            <p>Le code est un simple masque. Pour l’enlever, il faut tout réinitialiser, puis importer ta dernière sauvegarde.</p>
            <button
              type="button"
              class="btn plein"
              onClick={() => {
                if (oubli < 2) return setOubli(2);
                remplacerEtat(etatParDefaut());
                reinitialiserStockage();
                location.reload();
              }}
            >
              {oubli < 2 ? 'Tout réinitialiser' : 'Confirmer : tout effacer'}
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
