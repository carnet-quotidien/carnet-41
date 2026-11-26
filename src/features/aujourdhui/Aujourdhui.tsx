// Écran Aujourd'hui (ordre exact de la section 6.3).
import { useEffect } from 'preact/hooks';
import { aujourdhui, etat, horloge, jDuJour, phaseDuJour, prog, repares } from '../../store/state';
import { chaine, semainePlancherActive, totalClean, totalTenus } from '../../engine/scoring';
import { apresHeureLogique, dansCycle, dureeCycle, jourSemaine } from '../../engine/dates';
import { retourNecessaire } from '../../engine/maintenant';
import { AUJOURDHUI } from '../../content/textes';
import { CarteRetour } from '../retour/Retour';
import { CarteMaintenant } from './CarteMaintenant';
import { Piliers } from './Piliers';
import { UneChose } from './UneChose';
import { BandeauJeune, BandeauMeteo, RattrapageHier, RendezVous } from './Bandeaux';
import { aller } from '../../router';

function EnTete() {
  const e = etat.value;
  const jour = aujourdhui.value;
  const p = prog.value;
  const j = jDuJour.value;
  const duree = dureeCycle(p);
  const ch = chaine(e, jour, repares.value);
  const tenus = totalTenus(e);
  const clean = totalClean(e);
  const ph = phaseDuJour.value;
  return (
    <header class="entete">
      <div>
        <h1 class="j" aria-label={`Jour ${Math.max(0, j)} sur ${duree}`}>
          {j < 1 ? 'J0' : j > duree ? `J${duree}` : `J${j}`}
          <small> / {duree}</small>
        </h1>
        <div class="phase">
          {ph ? `Phase ${ph.n} · ${ph.nom}` : p.nom}
          {e.reglages.sousTitre ? ` · ${e.reglages.sousTitre}` : ''}
        </div>
      </div>
      <div class="pastilles">
        <span class="pastille or" data-testid="pastille-chaine">
          {ch > 0 ? `Chaîne ${ch}` : tenus > 0 ? `${tenus} jour${tenus > 1 ? 's' : ''} tenu${tenus > 1 ? 's' : ''}` : 'Chaîne à lancer'}
        </span>
        <span class="pastille" data-testid="pastille-clean">
          {clean > 0 ? `${clean} jour${clean > 1 ? 's' : ''} clean` : 'Clean : ce soir'}
        </span>
      </div>
    </header>
  );
}

export function Aujourdhui() {
  const e = etat.value;
  const jour = aujourdhui.value;
  const retour = retourNecessaire(e, jour);
  const lundiAVoir =
    !retour && e.meta.onboardingFini && jourSemaine(jour) === 1 && e.meta.nouveauDepartVu !== jour && dansCycle(prog.value, jour);

  useEffect(() => {
    if (lundiAVoir) aller('/lundi');
  }, [lundiAVoir]);

  if (retour) {
    return (
      <>
        <EnTete />
        <CarteRetour />
      </>
    );
  }

  const j = e.journees[jour];
  const soir = apresHeureLogique(horloge.value, e.reglages.moments.bilanSoir, e.reglages.basculeJour);
  const enCycle = dansCycle(prog.value, jour);
  const ph = phaseDuJour.value;
  let note: string | null = null;
  if (j?.planchersSeuls) note = AUJOURDHUI.planchersSeuls;
  else if (semainePlancherActive(e, jour)) note = AUJOURDHUI.semainePlancher;
  else if (ph && !ph.bonus) note = AUJOURDHUI.phase0;

  return (
    <>
      <EnTete />
      <CarteMaintenant />
      <RattrapageHier />
      <RendezVous />
      {enCycle && (
        <>
          {note && <p class="muted petit">{note}</p>}
          <Piliers />
          <UneChose />
          <BandeauJeune />
          <BandeauMeteo />
          {soir && (
            <a class="btn plein mb" href="#/bilan-soir" data-testid="bilan-soir">
              {AUJOURDHUI.bilanSoir} · <span class="muted">{AUJOURDHUI.bilanSoirSous}</span>
            </a>
          )}
        </>
      )}
    </>
  );
}
