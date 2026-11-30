# Montage, mixage et livraison

## Le montage MLT (`lib/mlt.mjs`, rendu par melt)

À utiliser quand il y a des **plans à assembler** : tranches d'une capture, cartons, voix posées
une à une, musique qui baisse sous la parole. Le fichier `.mlt` se rend sans interface et
s'ouvre dans Kdenlive pour une retouche.

Règles éprouvées sur melt 7.43 :

- Une piste 0 de **fond** (noir, son muet) : les sons s'y additionnent (`mix`, `always_active`,
  `sum=1`), les images s'y posent ; `lib/mlt.mjs` l'ajoute seul.
- Sans transition, l'image est celle de la **piste la plus haute non vide**.
- Pistes vidéo **A/B** : un volet `luma` (a_track = A, b_track = B) fait entrer B ; avec
  `reverse = 1` il le fait sortir. Les plans de A passent 0,5 s sous chaque volet (le plan qui
  suit commence 0,5 s plus tôt dans sa source). Motifs : `lumas/HD/*.pgm` de Kdenlive
  (`linear_x`, `bi-linear_x`, `radial`, `linear_y`, `symmetric_clock`, `square2`…).
- Une piste audio porte `hide="video"`, une piste vidéo `hide="audio"`.
- Volume animé (filtre `volume`, clés `image=dB`) : la musique **baisse de 11 dB sous la parole**
  (rampes de 0,3 s, plages de parole fusionnées quand l'écart est < 1,4 s). Voix +9 dB (Azure).
- Rendu intermédiaire sans perte (H.264 CRF 10 + PCM, Matroska) : 5 min 26 en ≈ 130 s.

Un film fabriqué entièrement image par image (pas de rushes) se monte dans Remotion ; le son
se mixe dans ffmpeg : `adelay` par son, `volume`, `amix normalize=0`, fondu de la musique.

## Volume et encodage (ffmpeg)

- **Deux passes `loudnorm`** : mesurer (`print_format=json`), puis normaliser en `linear=true`
  avec les valeurs mesurées. YouTube −14 LUFS / −1 dBTP ; film doux −15 à −16 LUFS / −1,5 dBTP.
- Lire le volume final dans le **résumé** d'`ebur128` (la dernière ligne « I: » de la sortie, pas
  la première, qui vaut −70 au début du fichier).
- Image : `libx264 -crf 17-18 -preset slow -pix_fmt yuv420p` + étiquettes
  `-color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv`, `-movflags +faststart`.
- WhatsApp : 720 × 1280 (lanczos), deux passes à 1,4 Mb/s, AAC 128k → ≈ 14 Mo pour 75 s.

## Les livrables

`livrables/<nom>/` : la vidéo, la miniature (image fixe en aplats si la charte l'exige), les
sous-titres WebVTT (une phrase par repère, sans le silence d'Azure), le texte de publication avec
les **chapitres tirés du plan** (le premier à 0:00). Un lecteur qui trouve le `.vtt` à côté du MP4
l'affiche en plus des sous-titres incrustés : ce n'est pas un défaut de la vidéo.
