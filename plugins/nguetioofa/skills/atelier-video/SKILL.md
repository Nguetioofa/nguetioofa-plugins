---
name: atelier-video
description: Méthode et outils de Nguetioofa pour faire des vidéos de bout en bout par du code, sans logiciel piloté à la souris — tutoriel filmé d'une application (Playwright), voix off (Azure), habillage et motion design 2D (Remotion), plans 3D réalistes (Blender, Cycles ou EEVEE), musique originale composée note par note (LMMS), bruitages synthétisés, montage multipiste (MLT, le moteur de Kdenlive, rendu par melt), mixage, volume et livraison (YouTube, WhatsApp, 16:9 ou 9:16). À utiliser dès qu'on parle de vidéo, tutoriel, démo, promo, spot, clip, film souvenir, motion design, animation, 3D, montage, musique de fond, bruitage, voix off, sous-titres ou miniature — même si l'utilisateur dit seulement « fais une vidéo », « une démo », « un petit film pour… » ou « mets de la musique ». Le skill vidéo propre à un projet (sa charte, son instance filmée, ses scénarios), s'il y en a un, s'y ajoute et l'emporte.
---

# L'atelier vidéo — faire une vidéo par du code

Tout se fabrique par des scripts, donc **tout se refait** : quand un écran, une phrase ou une
musique change, on relance au lieu de remonter à la main. Les outils sont gratuits, installés
une fois dans un **atelier commun** à tous les projets ; ce skill dit lequel sert à quoi,
comment les enchaîner, et les pièges déjà payés.

- **Le skill vidéo du projet l'emporte** (charte, ton, instance à filmer, scénarios) ; le
  `CLAUDE.md` du projet aussi, quand il a tranché.
- **Claude ne voit pas une vidéo en mouvement et n'entend rien.** Il contrôle par images fixes
  et par mesures (fiche [`controle.md`](references/controle.md)) ; l'utilisateur regarde, écoute
  et juge. Ne jamais annoncer « parfait » : dire ce qui a été vu, mesuré, et ce qui ne l'a pas été.

## 1. L'atelier

Emplacement par défaut : `D:\Logiciels` (un autre chemin se lit dans le `CLAUDE.md` du projet).

| Outil | Où | Sert à |
|---|---|---|
| `atelier-video/` | paquets Node (Remotion, Three, Playwright, ffmpeg-static, msedge-tts, polices fontsource) et `lib/` | tout ce qui s'écrit en Node |
| `lib/voix-azure.mjs` | clé dans `atelier-video/secrets/azure-tts.local`, **jamais lue dans la conversation** | voix off |
| `lib/lmms.mjs` (+ `lmms-zyn-gabarit.xml`) | | écrire un projet LMMS note par note et le rendre |
| `lib/sons.mjs` | | bruitages synthétisés (aucun échantillon, aucune licence) |
| `lib/mlt.mjs` | | écrire un montage MLT et le rendre par melt |
| `lib/nettoyage.mjs` | **après chaque `bundle()`** | effacer les temporaires de Remotion (sinon ≈ 1 Go par rendu dans `%TEMP%`) |
| `Blender/` (portable) | `blender.exe -b -P script.py -- …` | 3D réaliste, sans interface |
| `Kdenlive/` (portable) | `bin\melt.exe` | moteur de montage MLT ; l'interface pour retoucher à la main |
| `LMMS/` | `lmms.exe render …` | moteur de la musique |
| `playwright-browsers/`, `pnpm-store/` | variable `PLAYWRIGHT_BROWSERS_PATH`, `store-dir` global | navigateurs et paquets partagés |

**Brancher un projet** : dans son dossier vidéo, un `package.json` (`"type": "module"`) et une
jonction `node_modules` → `atelier-video\node_modules`. Les scripts importent les outils par
`file:///D:/Logiciels/atelier-video/lib/<outil>.mjs`. Un paquet nouveau s'ajoute **dans
l'atelier** (`pnpm add`), jamais dans le projet.

**Si l'atelier manque** (autre machine) : le remonter avec [`atelier.md`](references/atelier.md)
(versions portables préférées) ; une copie des bibliothèques est dans [`outils/`](outils/).

## 2. Choisir la chaîne selon la vidéo

| Vidéo | Chaîne | Durée type |
|---|---|---|
| **Tutoriel** d'une fonctionnalité | scénario → voix par scène → tournage Playwright → habillage Remotion | 1 à 5 min |
| **Présentation** de tout un produit | tutoriel long + ouverture 3D, cartons de chapitre, fin 3D ; montage MLT, musique LMMS | 4 à 6 min |
| **Promo / spot** | motion design Remotion calé sur la musique, plans filmés courts, 3D | 30 à 60 s |
| **Spot vertical** réseaux sociaux | écrans recréés (pas de capture), 3D, synthèse | 15 à 45 s |
| **Film personnel** (photos, souvenir, message) | photos en plein cadre et polaroïds, 3D d'ambiance, mots écrits, musique originale | 45 à 90 s |

Quel outil pour quoi :

- **Remotion** : tout ce qui est image 2D — titres, mots animés, cadres, annotations,
  sous-titres, cartons, photos, collages, transitions dessinées. Il assemble aussi des suites
  d'images 3D. Fiche [`remotion.md`](references/remotion.md).
- **Blender** : un objet ou un lieu réaliste (ordinateur, téléphone, chambre, objets posés), de
  la vraie lumière (rayons, ombres, reflets). Cycles pour le photoréalisme d'un objet, **EEVEE**
  quand le temps presse ou pour l'ambiance. Fiche [`blender.md`](references/blender.md).
- **Three.js dans Remotion** : une 3D simple qui doit suivre l'habillage image par image.
- **Playwright** : filmer une application réelle. Fiche [`capture.md`](references/capture.md).
- **LMMS** : la musique originale. Fiche [`musique.md`](references/musique.md).
- **`lib/sons.mjs`** : les bruitages. Fiche [`sons.md`](references/sons.md).
- **MLT (melt, Kdenlive)** : le montage quand il y a des **plans à assembler** (tranches d'une
  capture, cartons, voix posées une à une, musique qui baisse sous la parole) ; le fichier
  s'ouvre ensuite dans Kdenlive. Un film entièrement fabriqué image par image se monte dans
  Remotion et se mixe dans ffmpeg. Fiche [`montage-et-livraison.md`](references/montage-et-livraison.md).

## 3. Les principes

1. **Cadrer d'abord, avec l'utilisateur** : public, durée, ton, et ce qui ne se dit pas. Les
   décisions de fond (garder une voix, changer de musique, publier) sont les siennes ; le reste,
   je tranche et je le dis.
2. **Tout se compte en temps de musique** quand la vidéo a du rythme : BPM choisi d'abord, coupes
   et chapitres sur les premiers temps, cartons dont la durée fait tomber la suite sur la mesure.
   Un plan minuté (`plan.json`) est la source unique : musique, images, sons et montage le lisent.
3. **Un script par étape, rejouable** : plan → voix → 3D → musique → sons → habillage → montage
   → livraison. Chaque script a un mode **essai** (quelques images, basse qualité) avant le rendu
   complet ; les rendus longs partent en arrière-plan.
4. **Contrôler par mesure, pas à l'œil** : planches d'images denses, stabilité des zones
   annotées, niveaux de chaque piste, spectrogramme, volume final. Fiche [`controle.md`](references/controle.md).
5. **Direction artistique décidée et dite** (palette, typographie, mouvement, son) avant d'écrire.
   Fiche [`direction-artistique.md`](references/direction-artistique.md).
6. **Données réelles protégées** : photos de personnes, d'enfants, comptes d'essai — tout reste
   sur la machine ; rien n'est envoyé à un service en ligne sauf la voix (le texte seul) ; les
   écrans d'un produit portent la mention « données fictives » quand la charte l'exige.
7. **Ranger** : `livrables/` (seulement ce qui se publie), `travail/<nom>/` (intermédiaires
   réutilisés), `essais/` (contrôles, essais), `scripts/`. Jamais d'essai dans les livrables.

## 4. Livrer

| Destination | Image | Son |
|---|---|---|
| YouTube | 1920 × 1080 (ou 1080 × 1920), H.264 CRF 17-18, étiqueté BT.709 | AAC 192k, **−14 LUFS**, crête vraie −1 dB |
| WhatsApp | 720 × 1280 (ou 1280 × 720), deux passes, ≤ 15 Mo | AAC 128k |
| Film personnel / réveil | maître 1080 × 1920 + version WhatsApp | **−15 à −16 LUFS** (plus doux) |

Toujours : sous-titres WebVTT à part quand il y a une voix, miniature en image fixe, texte de
publication (titre, description, chapitres tirés du plan). Envoyer les fichiers à l'utilisateur et
lui demander de **regarder et écouter** avant toute publication.

## 5. Les fiches

| Fiche | Contenu |
|---|---|
| [`atelier.md`](references/atelier.md) | installer l'atelier, les bibliothèques et leur usage |
| [`capture.md`](references/capture.md) | filmer une application (Playwright), annoter, voix par scène |
| [`remotion.md`](references/remotion.md) | compositions, polices, couleurs, 3D Three, rendu, pièges |
| [`blender.md`](references/blender.md) | scènes en script, Cycles et EEVEE, lumière, essais, pièges |
| [`musique.md`](references/musique.md) | composer pour LMMS, rôles par mesure, équilibre, pièges |
| [`sons.md`](references/sons.md) | la banque de bruitages et où les poser |
| [`montage-et-livraison.md`](references/montage-et-livraison.md) | MLT et melt, mixage ffmpeg, volume, formats |
| [`controle.md`](references/controle.md) | contrôler sans voir ni entendre ; ce qu'on dit à l'utilisateur |
| [`direction-artistique.md`](references/direction-artistique.md) | ton, palette, typographie, rythme, textes |
