// Nettoyage des temporaires de Remotion à la fin d'un script de rendu.
// Pourquoi : chaque bundle() recopie tout le dossier public (captures, suites d'images 3D) dans %TEMP% et ne l'efface
// jamais ; les rendus laissent aussi des dossiers « remotion-v4…-assets… ». En deux jours de vidéos : 40 Go sur C:.
// Usage : const serveUrl = await bundle(…); nettoyerApres(serveUrl);   (une ligne, juste après le bundle)
import { readdirSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const debut = Date.now();

export function nettoyerApres(serveUrl) {
  const nettoyer = () => {
    try { rmSync(serveUrl, { recursive: true, force: true }); } catch { /* déjà parti */ }
    // Dossiers de médias créés par ce rendu (pas ceux d'un autre rendu plus ancien encore en cours).
    for (const nom of readdirSync(tmpdir())) {
      if (!/^remotion-v\d.*-assets/.test(nom)) continue;
      const chemin = join(tmpdir(), nom);
      try { if (statSync(chemin).birthtimeMs >= debut - 1000) rmSync(chemin, { recursive: true, force: true }); } catch { /* occupé ou parti */ }
    }
  };
  process.on("exit", nettoyer);
  // Ctrl+C ou arrêt demandé : nettoyer aussi (un arrêt forcé du processus, lui, ne passe pas ici).
  for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => { nettoyer(); process.exit(130); });
  return serveUrl;
}
