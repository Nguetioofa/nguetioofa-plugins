# Musique originale composée pour LMMS

Un script décrit les notes ; `lib/lmms.mjs` écrit le projet (`.mmp`, XML) et le rend en WAV sans
interface (60 s de musique ≈ 10 s de rendu ; 5 min ≈ 50 s). Le projet s'ouvre aussi dans LMMS
pour retoucher à la main. Aucune licence : la musique est à nous.

## Écrire

- Temps : 1 mesure 4/4 = 192 tics, 1 temps = 48, croche = 24, double croche = 12.
  Notes `"D3"`, `"F#4"`, `"Bb2"` (A4 = touche 57, soit MIDI − 12).
- **Le rôle de chaque mesure vient du plan du film** : ouverture qui monte, groove sous la voix,
  carton (batterie coupée + roulement sur la dernière mesure, cymbale sur le premier temps qui
  suit), suspendu (un accord tenu, presque rien), final, résolution. Deux variantes du groove qui
  alternent d'un chapitre à l'autre évitent la monotonie.
- Une grille simple et sûre : I–V–vi–IV (émouvant), vi–IV–I–V (corporate qui monte) ; un
  **thème** court (4 mesures) qui ouvre et revient au final, sur un autre instrument.
- Tempo : 120 BPM (1 mesure = 2 s) pour une présentation ; 80 BPM (3 s) pour l'émotion.

## Instruments (chemins relatifs à `LMMS\data`)

| Rôle | Préréglage qui marche |
|---|---|
| Nappe | `presets/ZynAddSubFX/Pads/0065-Soft Pad.xiz` |
| Cordes douces | `presets/ZynAddSubFX/the_mysterious_bank_3/0001-soft_strings.xiz` |
| Piano doux | `presets/ZynAddSubFX/SynthPiano/0001-Soft Piano 1.xiz` ; Rhodes : `Rhodes/0041-Soft Rhodes.xiz` |
| Boîte à musique | `presets/ZynAddSubFX/the_mysterious_bank_2/0017-musicbox.xiz` |
| Cloches | `presets/ZynAddSubFX/Collection/0004-Simple Chimes.xiz`, `0005-Silver Bell.xiz` |
| Arpège pincé | `presets/ZynAddSubFX/Plucked/0001-Plucked 1.xiz` (faible : volume 130 à 200) |
| Pizzicato | `presets/ZynAddSubFX/Collection/0026-Pizzicato Strings.xiz` |
| Basse | `presets/ZynAddSubFX/Bass/0001-Bass 1.xiz` |
| Grosse caisse | `presets/Kicker/KickPower.xpf` |
| Percussions | `samples/drums/clap01.ogg`, `hihat_closed01.ogg`, `shaker01.ogg`, `crash01.ogg`, `snare_short01.ogg` (touche `"A4"` = hauteur d'origine) |

Volume de piste 0 à 200 (100 = neutre, 200 = +6 dB) ; volume maître 70 pour garder de la marge.

## Équilibrer sans écouter

`lmms.exe rendertracks projet.mmp -o dossier -f wav` puis le RMS de chaque piste (`astats`).
Repères qui ont donné un bon équilibre :

| Présentation (fond sous voix) | dB RMS | Émotion (sans voix) | dB RMS |
|---|---|---|---|
| nappe, basse, grosse caisse | −26 à −28 | boîte à musique, piano | −21 à −22 |
| arpège, rhodes | −30 à −32 | nappe | −28 |
| cloches, clap | −30 à −37 | cloches, cordes | −30 à −33 |
| charleston, shaker | −41 à −43 | basse, pizzicato | −35 à −36 |

Le spectrogramme (`showspectrumpic`) montre une charleston trop forte (bande pleine jusqu'à 20 kHz).
L'utilisateur reste juge : lui faire écouter.

## Pièges

- Un `.xpf` commence par `<instrumenttracksettings …>` : viser la balise exacte `<instrumenttrack `.
- Un XML que LMMS ne comprend pas le fait planter **sans message** (code 3221225477) : tester les pistes une à une.
- ZynAddSubFX dans un projet veut tout le « maître » (16 parties) : gabarit `lmms-zyn-gabarit.xml`,
  on n'y remplace que `<INSTRUMENT>` (un `.xiz` est un XML compressé gzip).
- Le rendu ajoute la queue des sons après la dernière mesure (60 s écrites → ≈ 62 s).
- Sans égaliseur, les graves de synthèse dominent et disparaissent sur un téléphone : mesurer les
  bandes (< 150 Hz, 150 Hz-2 kHz, > 2 kHz).
