# Bruitages synthétisés (`lib/sons.mjs`)

Chaque fonction rend un tampon stéréo 48 kHz ; `ecrireSon(fichier, tampon)` l'écrit en WAV.
Reproductibles (graine fixe), fondus aux bords (jamais de clic), sans licence.

| Son | Fonction | Où le poser | Gain au mixage |
|---|---|---|---|
| Souffle (whoosh) qui traverse | `souffle({ duree: 0.75, sens: ±1 })` | entrée et sortie d'un carton, changement de photo | −12 à −15 dB |
| Pop | `pop({ hauteur })` | étiquette ou encadré qui apparaît | −5 dB (sur la piste à −6) |
| Clic | `clic()` | petite apparition d'interface | −6 à −10 dB |
| Montée (riser) | `montee({ duree })` | les 1 à 2,6 s avant une révélation | −2 à −15 dB |
| Impact | `impact()` | plongée dans un écran, logo final | −1 à −4 dB |
| Scintillement | `scintillement({ notes })` | révélation du logo, mot important | −2 à −16 dB |
| Carillon | `carillon()` | réussite (reçu prêt, document émis) | −2 dB |
| Oiseaux | `oiseaux({ duree, densite })` | aube, réveil, extérieur | −15 à −18 dB |
| Cœur | `coeur()` (« poum-poum ») | suspension avant une révélation | −3 à −5 dB |
| Déclencheur photo | `declencheur()` | une photo qui apparaît ou tombe | −10 dB |

- Un son par événement visible, pas plus : 50 sons dans 5 min de présentation, 20 dans 75 s d'émotion.
- Deux pistes de bruitages permettent qu'ils se chevauchent ; un son posé trop près d'un autre sur
  la même piste est écarté (le dire).
- Placer un son 0,05 à 0,1 s **avant** l'image (le son prépare l'œil).
