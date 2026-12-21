// Messages d'erreur explicites : l'admin n'affiche jamais une « Erreur interne » opaque
// quand la cause est connue (droits, disque plein, installation incomplète…).

const FS_CAUSES = {
  EACCES: "droits insuffisants pour l'utilisateur du service",
  EPERM: "opération refusée pour l'utilisateur du service",
  EROFS: 'système de fichiers en lecture seule (vérifier ReadWritePaths dans le service systemd)',
  ENOSPC: 'disque plein',
  EDQUOT: 'quota disque dépassé',
  ENOENT: 'fichier ou dossier introuvable',
  ENOTDIR: "un élément du chemin n'est pas un dossier",
  EISDIR: 'un dossier se trouve là où un fichier ou un lien est attendu',
  EEXIST: 'un fichier existe déjà à cet emplacement',
  EBUSY: 'ressource occupée',
};

/** Utilisateur qui fait tourner le service (pour les messages de droits). */
const serviceUser = () => { try { return (process.getuid?.() === 0 ? 'root' : process.env.USER) || 'xt-blog'; } catch { return 'xt-blog'; } };

/** Texte lisible pour une erreur quelconque : cause du système de fichiers, sinon le message d'origine. */
export function describeError(error) {
  if (!error) return 'Erreur inconnue.';
  const cause = FS_CAUSES[error.code];
  if (cause) {
    const target = error.dest ? `${error.path} → ${error.dest}` : error.path;
    const hint = ['EACCES', 'EPERM'].includes(error.code) ? ` Vérifier que ${serviceUser()} est propriétaire de ce chemin (voir « Droits » dans docs/admin-en-ligne.md).` : '';
    return `${cause} (${error.code}${error.syscall ? `, ${error.syscall}` : ''})${target ? ` : ${target}` : ''}.${hint}`;
  }
  return error.message || String(error);
}

/** Erreur de stockage de l'admin (état, sessions) : cause explicite, statut 500. */
export class StorageError extends Error {
  constructor(what, error, action = 'enregistrer') {
    super(`Impossible ${action === 'lire' ? 'de lire' : `d'${action}`} ${what} : ${describeError(error)}`);
    this.status = 500;
    this.cause = error;
  }
}
