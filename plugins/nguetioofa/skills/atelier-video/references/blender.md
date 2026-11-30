# Blender — la 3D réaliste par script

`blender.exe -b -P scene.py -- <entrées> <sortie> [--essai] [options]` (lancer depuis PowerShell).
Le script construit tout (scène vide, objets, matériaux, lumières, caméra, une clé par image) et
rend une suite de PNG que Remotion assemble.

## Cycles ou EEVEE

| | Cycles | EEVEE (`BLENDER_EEVEE` en 5.x, `BLENDER_EEVEE_NEXT` en 4.2+) |
|---|---|---|
| Pour | un objet photoréaliste (ordinateur, téléphone), reflets du métal, ombres exactes | une ambiance (chambre, lumière du matin, objets posés), quand le temps presse |
| Réglages | OptiX sur la carte (avertissement « HIPEW » sans effet), 48 à 96 échantillons, débruitage OptiX | 32 échantillons ; **pas de flou de mouvement** si la caméra est lente (il triple le temps) |
| Coût mesuré (RTX 3050) | ≈ 8 s par image 1080p (ordinateur, 96 éch.) | ≈ 1,2 s (objets posés) à 1,5 s (volume de lumière) par image 1080 × 1920 |

Toujours un **essai** (`--essai` : 4 ou 5 images, 50 %, 16 échantillons, quelques secondes)
regardé avant le rendu complet. `render.use_overwrite = False` : un rendu interrompu reprend où
il s'est arrêté (retirer la dernière image, peut-être incomplète).

## Recettes

- **Fond transparent** (Remotion pose le fond de marque dessous) : `film_transparent`, sol
  « attrape-ombre » (`is_shadow_catcher`), sortie RGBA.
- **Écran qui affiche une capture** : émission pure de la texture (suite d'images), gestion des
  couleurs « Standard » ; raccord plein écran : caméra à `(H/2)/tan(fov/2)` du **plan de l'écran**.
- **Métal sans HDR** : bandes émissives invisibles à la caméra (`visible_camera = False`).
- **Rayons de soleil** (EEVEE) : un volume (`Principled Volume`, densité 0,1 à 0,15, anisotropie
  0,6) qui remplit la pièce, un soleil qui passe par une fenêtre ; poussière = petites sphères
  **diffuses** (une poussière émissive devient un ciel étoilé), dérive par modificateurs de bruit
  sur les courbes.
- **Polaroïds, cartes, documents posés** : texture PNG fabriquée par Remotion (même rendu qu'en
  2D), plan + `SOLIDIFY`, rugosité 0,3 ; drap froissé = plan subdivisé + `DISPLACE` (nuages).
- **Ombre de fenêtre sur une surface** : des barres invisibles à la caméra entre le soleil et la scène.
- Repère : Three.js (y en haut) → Blender `(x, −z, y)` ; caméra en `angle_y` comme Three.

## Pièges payés

- Un plan de ciel **derrière** une fenêtre fait de l'ombre au soleil : rien n'entre →
  `ciel.visible_shadow = False`.
- Soleil rasant dans l'axe de la caméra : l'image entière devient brume. Garder 15° au moins.
- `SUBSURF` sur un simple quad l'arrondit en ovale → `subdivision_type = "SIMPLE"` (ou subdiviser le maillage).
- `transform_apply(scale=True)` applique aussi position et rotation par défaut : écrire
  `transform_apply(location=False, rotation=False, scale=True)`.
- Corps rigides : un plan n'a pas d'épaisseur de collision (sol en pavé de 0,2) ; un élan par objet
  (cinématique images 1-3) ; le flou de mouvement de Cycles casse le cache de simulation → cuire à
  la main (relever `matrix_world`, poser des clés en quaternions) ; `bake_to_keyframes` échoue sans interface.
- Un commentaire ajouté en fin de ligne par un remplacement de texte peut avaler la suite de la
  ligne (`a = 1  # …; b = 2`) : vérifier le script après une retouche automatique.
