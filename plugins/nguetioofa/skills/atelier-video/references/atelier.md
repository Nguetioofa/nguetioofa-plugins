# L'atelier : installer et utiliser les outils

## Installer (machine Windows, tout sur un disque qui a de la place)

Versions portables préférées (rien dans le registre, un dossier se copie d'une machine à l'autre).

| Outil | Comment | Contrôle |
|---|---|---|
| Kdenlive | miroir officiel KDE : `kdenlive-<version>_standalone.exe` (archive auto-extractible) → `-o"D:\Logiciels" -y`, renommer le dossier `Kdenlive` | `bin\melt.exe -version` |
| LMMS 1.2.2 | pas de version portable : installeur officiel en silencieux `/S /D=D:\Logiciels\LMMS` | `lmms.exe --help` |
| Blender | ZIP officiel (empreinte SHA-256 vérifiée), décompressé dans `D:\Logiciels\Blender` | `blender.exe -b --version` |
| Node | déjà installé ; `pnpm` en version récente | |
| Atelier Node | `D:\Logiciels\atelier-video` : `package.json` et `pnpm-workspace.yaml` de [`outils/`](../outils/), `pnpm install` | `node_modules\ffmpeg-static\ffmpeg.exe` existe |
| Navigateurs | `PLAYWRIGHT_BROWSERS_PATH=D:\Logiciels\playwright-browsers` (variable utilisateur), `npx playwright install chromium` | Remotion réutilise ce Chromium |
| Store pnpm | `pnpm config set store-dir D:\Logiciels\pnpm-store --global` | |

- `download.kde.org` peut couper la connexion : passer par un miroir (`mirrors.mit.edu/kde/...`).
- Un `node_modules` de plusieurs milliers de fichiers ne se **déplace** pas (chemins trop longs,
  copie à moitié) : le supprimer (`rmdir /s /q "\\?\<chemin>"`) et le réinstaller depuis le store.
- `pnpm-workspace.yaml` doit autoriser les scripts d'installation d'`ffmpeg-static` et
  d'`esbuild` ; après tout `pnpm add`, vérifier que `ffmpeg.exe` est toujours là.
- Git Bash traduit mal les chemins passés à Node (`/d/...` devient `D:\d\...`, et crée des
  dossiers fantômes) : donner des chemins Windows, lancer Node depuis PowerShell.
- Sous PowerShell, `[IO.File]::ReadAllText` suit le dossier du **processus**, pas `Set-Location` :
  chemins absolus. `Get-Content | Set-Content` réencode un `.mjs` (accents cassés) : écrire en
  UTF-8 sans BOM (`[IO.File]::WriteAllText(…, New-Object Text.UTF8Encoding $false)`) ou par l'outil d'édition.
- `ffmpeg-static` ne gère pas `-pattern_type glob` sous Windows : passer les fichiers un par un.
- Une commande coupée par `| head` arrête le processus avant sa fin (fichier jamais écrit) ;
  un script écrit par `node -e '…'` casse souvent sur les échappements : écrire un fichier.

## Les bibliothèques (`lib/`, copies dans `outils/`)

### `voix-azure.mjs`

```js
import { voixAzure, ajouterPrononciation } from "file:///D:/Logiciels/atelier-video/lib/voix-azure.mjs";
ajouterPrononciation(/MaMarque/g, "Mamarque");        // correction propre au projet (texte lu seulement)
await voixAzure("Bonjour.", "voix.mp3", "fr-FR-RemyMultilingualNeural", "+0%", null /* ou "en-GB" */);
```

Palier gratuit F0 : 500 000 caractères par mois (une vidéo de 5 min ≈ 4 500). Repli sans clé :
edge-tts (`msedge-tts`), service non officiel — demander avant de publier avec. Azure ajoute
≈ 0,5 s de silence au début et à la fin de chaque phrase, et rend vers −23 LUFS (remonter de 8 à
9 dB au mixage).

### `nettoyage.mjs` — obligatoire après chaque `bundle()` de Remotion

`nettoyerApres(serveUrl)` efface le bundle et les médias du rendu à la fin du script (sinon `%TEMP%`
se remplit d'environ 1 Go par rendu ; voir [`remotion.md`](remotion.md)).

### `lmms.mjs` — voir [`musique.md`](musique.md)

`ecrireProjet(fichier, { bpm, mesures, volume, pistes: [{ nom, instrument, vol, pan, notes }] })`,
`rendre(projet, wav)`, `touche("F#4")`, constantes `MESURE` (192 tics), `TEMPS`, `CROCHE`, `DOUBLE`.

### `sons.mjs` — voir [`sons.md`](sons.md)

`ecrireSon(fichier, souffle({ duree }))`, et `pop`, `clic`, `montee`, `impact`, `scintillement`,
`carillon`, `oiseaux`, `coeur`, `declencheur`.

### `mlt.mjs` — voir [`montage-et-livraison.md`](montage-et-livraison.md)

`new Montage()`, `.piste(nom, { audio, filtres })`, `.poser(piste, { fichier, debut, entree, duree, filtres })`,
`.volet(a, b, debut, duree, { motif, sortie })`, `.ecrire(fichier)`, `volumeAnime([[s, dB]…])`, `gain(dB)`,
`rendreMelt(projet, sortie)`.
