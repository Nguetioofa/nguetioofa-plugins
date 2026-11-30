# Outils de l'atelier vidéo (copie de référence)

Copie fidèle des bibliothèques de l'atelier commun, pour le remonter sur une autre machine :

1. Créer `D:\Logiciels\atelier-video\` ; y copier `package.json`, `pnpm-workspace.yaml` et `lib/`.
2. `pnpm install` (le `pnpm-workspace.yaml` autorise les scripts d'installation d'`ffmpeg-static`
   et d'`esbuild`), puis vérifier que `node_modules\ffmpeg-static\ffmpeg.exe` existe.
3. Installer Kdenlive, LMMS et Blender (voir `references/atelier.md`), puis
   `node fabriquer-gabarit-zyn.mjs` (gabarit ZynAddSubFX tiré d'une démo de LMMS).
4. Voix : écrire `secrets/azure-tts.local` (lignes `cle=` et `region=`) — par l'utilisateur, jamais
   dans la conversation.

Quand une bibliothèque de l'atelier change, recopier ici la nouvelle version.