# Contrôler sans voir ni entendre

Claude ne voit que des images fixes qu'il extrait et n'entend rien. Une planche de quelques images
a déjà laissé passer un encadré resté sur la page suivante : **contrôler par mesure et densément**,
puis dire honnêtement ce qui n'a pas été vu.

## Avant les rendus longs

| Quoi | Comment |
|---|---|
| Essai 3D | 4 ou 5 images à 50 %, posées sur le fond prévu (ffmpeg `overlay` + `xstack`) |
| Habillage | `--images` : début, milieu et fin de **chaque** annotation ; chaque transition ; chaque texte |
| Annotations | stabilité mesurée de la zone **et** de la page (voir [`capture.md`](capture.md)) |
| Voix | silence de chaque scène (fin de voix → scène suivante) ≤ 5 s |
| Musique | RMS de chaque piste (`rendertracks`), spectrogramme |

Planches lisibles : 6 images à 960 × 540 (paysage) ou 360 × 640 (portrait) par feuille ; les
regarder une à une en cherchant : un texte sur un fond de même couleur, un texte coupé ou mal coupé
(« ma / maison »), un objet sous un titre, un encadré à côté de sa cible, un trou noir à un raccord.

## Après le rendu

- Images autour de chaque raccord (± 0,2 s) et à chaque section.
- Volume intégré, plage dynamique, crête vraie (résumé d'`ebur128`) ; RMS par section (ouverture,
  voix, carton, fin) pour vérifier la baisse de la musique.
- Couleurs : mesurer des pixels (`crop=2:2:x:y,format=rgb24`), pas à l'œil sur une extraction.
- Une reprise de rendu (Blender, Remotion) : regarder les deux images de part et d'autre de la reprise.

## Ce qu'on dit à l'utilisateur

Ce qui a été mesuré et vu (combien d'images), ce qui ne l'a pas été (le mouvement, le son, les
instruments choisis à leur nom), et lui demander de regarder et d'écouter avant d'envoyer ou de
publier. Une retouche se demande par instant (minutes:secondes) et par ce qui ne va pas.
