// Annexe B — Bibliothèque « Si… alors… » (les 6 premiers cochés par défaut).
import type { PlanSiAlors } from '../store/schema';

export const BIBLIOTHEQUE_SI_ALORS: PlanSiAlors[] = [
  { id: 'sa01', si: 'je me réveille', alors: 'je pose les pieds par terre et je bois un verre d’eau avant de toucher le téléphone.', pilier: 'lancement', actif: true },
  { id: 'sa02', si: 'je finis de m’habiller le matin', alors: 'je fais mes 10 minutes de Bouger tout de suite.', pilier: 'bouger', actif: true },
  { id: 'sa03', si: 'une envie de consommer arrive', alors: 'j’ouvre « Surfer l’envie » et je laisse passer 10 minutes avant toute décision.', pilier: 'clean', actif: true },
  { id: 'sa04', si: 'quelqu’un me propose de consommer', alors: 'je dis : « Non merci, je suis en programme jusqu’au 5 janvier » et je change de place.', pilier: 'envie', actif: true },
  { id: 'sa05', si: 'de l’argent rentre', alors: 'je verse d’abord 20 % au coffre, avant toute sortie ou achat.', pilier: 'argent', actif: true },
  { id: 'sa06', si: 'je lâche un jour', alors: 'demain je fais juste les planchers. Jamais deux jours de suite.', pilier: 'lancement', actif: true },
  { id: 'sa07', si: 'je m’assois pour créer et que je bloque', alors: 'je lance « Démarrer (2 min) ».', pilier: 'creer', actif: false },
  { id: 'sa08', si: 'je m’ennuie le soir', alors: 'je sors marcher 15 minutes ou j’appelle quelqu’un de ma liste SOS.', pilier: 'envie', actif: false },
  { id: 'sa09', si: 'j’ai envie d’acheter un truc non prévu', alors: 'je le mets dans la liste 72 h.', pilier: 'argent', actif: false },
  { id: 'sa10', si: 'une nouvelle idée de projet arrive', alors: 'je la mets au Parking et je n’y touche pas avant le 4 janvier.', pilier: 'creer', actif: false },
  { id: 'sa11', si: 'quelqu’un me plaît', alors: 'je reste respectueux et sympa, et je ne m’engage dans aucune relation avant la fin du programme.', pilier: 'social', actif: false },
  { id: 'sa12', si: 'je promets quelque chose à quelqu’un', alors: 'je le note tout de suite dans Promesses, avec une date.', pilier: 'social', actif: false },
  { id: 'sa13', si: 'il est 23 h', alors: 'le téléphone va charger loin du lit.', pilier: 'propre', actif: false },
  { id: 'sa14', si: 'c’est jour de jeûne et que j’ai la tête qui tourne', alors: 'je bois, je romps le jeûne et je ne culpabilise pas.', pilier: 'bouger', actif: false },
];

/** Texte complet d'un plan. */
export function textePlan(p: Pick<PlanSiAlors, 'si' | 'alors'>): string {
  return `Si ${p.si}, alors ${p.alors}`;
}
