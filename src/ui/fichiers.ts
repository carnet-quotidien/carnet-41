// Partage ou téléchargement d'un fichier généré dans le navigateur (aucun serveur).

export function telecharger(nom: string, contenu: string, type: string): void {
  const blob = new Blob([contenu], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nom;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

/** Partage le fichier (feuille de partage du téléphone) si possible, sinon le télécharge. */
export async function partagerOuTelecharger(nom: string, contenu: string, type: string): Promise<'partage' | 'telechargement' | 'annule'> {
  try {
    const fichier = new File([contenu], nom, { type });
    if (navigator.canShare?.({ files: [fichier] }) && navigator.share) {
      await navigator.share({ files: [fichier], title: nom });
      return 'partage';
    }
  } catch (err) {
    if ((err as DOMException)?.name === 'AbortError') return 'annule';
  }
  telecharger(nom, contenu, type);
  return 'telechargement';
}

export async function partagerTexte(texte: string): Promise<boolean> {
  try {
    if (navigator.share) {
      await navigator.share({ text: texte });
      return true;
    }
  } catch {
    return false;
  }
  try {
    await navigator.clipboard.writeText(texte);
    return true;
  } catch {
    return false;
  }
}

export function lireFichier(f: File): Promise<string> {
  return f.text();
}

export type Plateforme = 'ios' | 'android' | 'autre';

export function plateforme(): Plateforme {
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return 'ios';
  if (/Android/i.test(ua)) return 'android';
  return 'autre';
}

export function estInstallee(): boolean {
  return window.matchMedia?.('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
}
