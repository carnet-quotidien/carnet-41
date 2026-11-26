// Annexe D — Règles du jeûne (affichées dans le module).
export const JEUNE_TITRE = 'Jour de jeûne';

export const REGLES_JEUNE = [
  'Jeûne du réveil jusqu’à l’heure de rupture choisie.',
  'Avec eau recommandé : il fait chaud, ton corps a besoin d’eau.',
  'Ce jour-là : marche douce seulement, pas de séance intense.',
  'Rompre doucement : eau, un fruit, puis un repas normal.',
  'Arrête et mange si : vertiges, malaise, cœur qui s’emballe, gros mal de tête.',
  'Si tu suis un traitement, ou si tu as un souci de sucre (glycémie) ou de tension : demande l’avis d’un médecin avant de jeûner.',
  'Un jeûne interrompu compte comme « partiel ». Ça compte : tu as pratiqué.',
];

export const JEUNE_TEXTE = {
  rupture: (h: string) => `Rupture à ${h}.`,
  rompre: 'Rompre',
  complet: 'Jeûne complet',
  partielFait: 'Jeûne partiel. Ça compte : tu as pratiqué.',
  completFait: 'Jeûne complet. Bien joué.',
  type: { eau: 'avec eau', sec: 'sec' },
  decale: (jour: string) => `Ton jour de jeûne tombe un jour de fête : il passe à ${jour}.`,
};
