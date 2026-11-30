# Remotion — l'image 2D et l'assemblage

## Organisation

- Un point d'entrée par film (`habillage/<film>/index.jsx`, `registerRoot`), qui déclare ses
  compositions ; la durée vient des propriétés (`calculateMetadata`) quand elle dépend d'un plan.
- Pièces rendues à part quand un montage MLT suit (ouverture, écran habillé, cartons, fin) ;
  un seul rendu quand le film est fabriqué image par image (film personnel).
- Médias dans `public/` (`staticFile`) ; suites d'images Blender dans `public/<plan>/0001.png…`.
- Un rendu se lance par un script Node (`bundle` puis **`nettoyerApres(serveUrl)`**, `selectComposition`,
  `renderMedia` / `renderStill`) avec le Chromium de Playwright (`browserExecutable`). Mode `--images` (quelques
  instants en PNG) avant tout rendu complet.

## Temporaires : 40 Go en deux jours

Chaque `bundle()` **recopie tout le dossier `public`** (captures, suites d'images 3D) dans `%TEMP%`
et ne l'efface jamais ; les rendus laissent aussi des dossiers `remotion-v4…-assets…`. Deux jours
de vidéos ont rempli 40 Go sur C:. Règle : **juste après chaque `bundle()`, `nettoyerApres(serveUrl)`**
(`lib/nettoyage.mjs` : efface le bundle et les médias du rendu à la sortie du script, Ctrl+C
compris). Un processus tué de force ne nettoie pas : après un arrêt forcé, vider à la main les
dossiers `remotion-webpack-bundle-*` et `remotion-v4*-assets*` de `%TEMP%`. Garder `public`
léger (pas de copie inutile des suites d'images).

## Couleurs et formats

- **`colorSpace: "bt709"`** et `imageFormat: "png"` (ou JPEG qualité 95 pour un brouillon) : sans
  ça le MP4 est étiqueté pleine plage et le lecteur délave les noirs.
- Une capture **relue** par Remotion ne doit pas porter d'étiquettes BT.709 (« No frame found »).
- Maître intermédiaire pour un montage : H.264 CRF 12, muet.

## Polices et textes

- Polices locales par `@fontsource/*` (installées dans l'atelier) ; attendre `document.fonts.load`
  dans un `delayRender` avant toute image (sinon tailles fausses, retours à la ligne).
- Estimer une largeur de texte : ≈ 0,6 em par caractère en gras géométrique ; couper la ligne
  soi-même (un texte en cascade est plus large que ce que mesure `fitText`).
- Mots qui apparaissent un à un (flou → net, légère montée) : lisibles et doux ; sortie en flou.
- Texte clair sur photo : dégradé sombre sous les mots **et** ombre portée ; texte sur fond clair :
  encre foncée, sans ombre.

## Mouvement

- `spring` pour les entrées (dépassement ≤ 8 %), courbes de Bézier pour les caméras
  (`0.16, 1, 0.3, 1`), sorties en `Easing.in(cubic)`.
- Profondeur sans 3D : `perspective` CSS + `translateZ`, rotations lentes ; grain (SVG
  `feTurbulence` dont la graine change à chaque image), vignette, fuites de lumière en `screen`.
- Raccord entre deux photos : aligner un même repère (le visage) au même endroit de l'écran, puis fondre.
- `useCurrentFrame()` dans un enfant de `<Sequence>` est **relatif** à la séquence ; dans le
  composant qui pose la séquence, il est global.
- Une propriété `undefined` passée au rendu laisse gagner `defaultProps` : passer `null`.

## 3D dans Remotion (Three.js)

- `@remotion/three` à la version exacte de `remotion`, `chromiumOptions: { gl: "angle" }`.
- `useOffthreadVideoTexture` reste blanc : passer la vidéo en suite de JPEG, une seule `Texture`
  (`needsUpdate`), `advance()` de `useThree`, `delayRender` libéré à l'image suivante.
- Écran en `MeshBasicMaterial` `toneMapped={false}` (couleurs exactes) ; `ToneMapping` NEUTRAL
  (ACES et Bloom délavent) ; avec `EffectComposer` le fond va dans la scène.
- `renderMedia` avec effets : `concurrency: 1` (sinon « Shader Error 1282 ») ; ≈ 26 s de rendu par
  seconde. `ContactShadows` reste vide : sol en `shadowMaterial`.

## Rendu

Sur un i5 13e gén. + RTX 3050 : ni plus de fils ni la carte graphique ne gagnent ; ≈ 30 images/s
pour un habillage léger, 8 à 10 min pour 5 min de capture habillée. Lancer en arrière-plan sans
`| tail` (qui masque l'erreur).
