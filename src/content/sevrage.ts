// Annexe C — Météo du corps (selon les jours depuis le dernier écart). Bandeau discret.
export const METEO_TITRE = 'Météo du corps';

export function texteMeteo(jour: number): string | null {
  if (jour < 1) return null;
  if (jour === 1) return 'Ton corps commence à s’ajuster. Bois de l’eau. Mange à heure fixe, même sans faim.';
  if (jour <= 3) return 'Ça peut monter : nervosité, irritation, sommeil agité, moins faim. C’est ton cerveau qui se recalibre, pas un signe de faiblesse.';
  if (jour <= 6) return 'Souvent le pic. Rêves bizarres possibles. Bouge, douche tiède le soir, pas d’écran au lit.';
  if (jour <= 10) return 'Pour la plupart des gens, ça redescend. Tiens bon, tu passes le plus dur.';
  if (jour <= 14) return 'La plupart des effets sont passés. Le sommeil peut rester bizarre plus longtemps : c’est connu, et ça passe.';
  return null;
}

export const METEO_APRES_14 =
  'Le plus dur pour le corps est en général derrière toi. Le vrai défi maintenant : l’ennui, le stress, les soirées. Tes plans Si-alors sont faits pour ça.';

export const METEO_NOTE_MEDECIN =
  'Si tu bois aussi de l’alcool tous les jours ou si tu prends des médicaments pour dormir ou te calmer, parle à un médecin avant d’arrêter d’un coup.';
