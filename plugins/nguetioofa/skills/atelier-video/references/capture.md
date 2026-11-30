# Filmer une application (tutoriel, présentation)

```
scénario (scènes : une phrase + les gestes qui l'illustrent)
  → voix par scène (durée connue avant de filmer)
  → tournage Playwright 1920 × 1080 (curseur et halo de clic visibles, annotations relevées)
  → montage ffmpeg (chaque phrase au début de sa scène) → chronologie.json
  → habillage (Remotion)
```

## Le scénario

- 8 à 12 scènes ; une scène = une phrase (1 à 3 propositions, vouvoiement, les mots de l'écran
  entre « ») + ses gestes. La scène dure au moins sa phrase ; si les gestes durent bien plus, la
  couper en deux phrases (viser 5 s de silence au plus, mesuré dans la chronologie).
- N'affirmer que ce qui est vérifié dans l'application ou son code.
- 4 à 6 annotations (encadré + étiquette de 2 à 4 mots) sur ce qui fait comprendre.
- Une préparation **hors caméra** rend les données utiles (un élève en retard, une feuille vide)
  et défait l'essai précédent ; une base dédiée aux vidéos, remise en l'état avant chaque prise.
- Une longue saisie : une fonction réelle plus rapide (coller une colonne) plutôt que 30 s de frappe.

## Le tournage (Playwright)

- Curseur et halo : `page.screencast.showActions` (Playwright ≥ 1.65), titre d'action masqué.
- Gestes lisibles : amener l'élément au centre en douceur avant d'agir (`scrollIntoView` smooth),
  glisser en 30 à 45 pas après un petit pas de 5 px.
- **Filmer net à 2×** : `chromium.launch({ args: ["--force-device-scale-factor=2", "--window-size=1280,720"] })`
  et `newContext({ viewport: null })` (téléphone : 3 et 390,844, `hasTouch`). Ni `deviceScaleFactor`
  ni un zoom CSS ne marchent. `boundingBox() × facteur` = pixels de la capture.
- Un extrait accéléré : `fps=30,setpts=N/30/TB` (dans cet ordre).
- Régulariser une longue capture (`setpts=N/30/TB,fps=30`, une image clé par seconde) : sinon
  Remotion dit « No frame found ». La capture intermédiaire **n'est pas** étiquetée BT.709.
- Un bouton qui imprime ou télécharge ouvre une fenêtre hors capture : le survoler, ne pas compter dessus.
- Un élément absent fait attendre 30 s : tester `count()` ou `isVisible()` d'abord.
- Changer d'utilisateur à l'écran : changer les cookies du contexte, pas se reconnecter devant la caméra.

## Les annotations — à vérifier par mesure

La position relevée au tournage est fausse si l'élément **bouge encore** (panneau qui glisse,
page qui défile, changement de page pendant l'affichage). Avant tout habillage :

1. Extraire la zone encadrée à 10 images/s (gris 96 × 54) **et la page entière** ; écart moyen à
   l'image de l'instant noté : zone < 4, page < 2,5.
2. Placer l'annotation dans la fenêtre stable, **zoom compris** (0,45 s avant, 0,95 s après), sans
   déborder sur un autre chapitre. Fenêtre ≥ 1,4 s : zoom ; ≥ 1,2 s : encadré seul ; sinon retirer.
3. Une position fausse dès le départ (relevée pendant une animation) : la mesurer sur la capture
   (image avec grille) et la corriger à la main. Au tournage, attendre la fin des animations avant
   de relever.

Ce contrôle s'écrit une fois par projet, en script, et tourne avant chaque rendu d'habillage.
