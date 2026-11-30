# OpenWorld Driver

Jeu de conduite en monde ouvert, vu du dessus. Une grande carte contient une
**grande ville découpée en quartiers spécialisés** (centre-ville avec tours,
quartier commerçant, quartier résidentiel, quartier industriel, port, stade,
parc), un **périphérique**, des **autoroutes**, la **banlieue**, la **campagne**
(champs, fermes, forêts) et la **mer** au sud.

Gameplay : conduisez, ramassez les colis `★`, puis livrez-les à la balise `◆`
apparaissant dans un autre quartier (+5 points). Voitures de circulation,
collisions, mini-carte, nom de la zone affichée à l'entrée, record local.

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html`, `style.css`, `game.js` | Version web (navigateur / mobile) |
| `driving_game.py` | Version terminal (curses) |
| `test_smoke.js` | Test headless de la logique web (`node test_smoke.js`) |

## Lancer la version web

Ouvrir `index.html` dans un navigateur, ou servir le dossier :

```bash
python3 -m http.server 8000
# puis ouvrir http://localhost:8000
```

Contrôles :

| Entrée | Action |
|---|---|
| `Z / ↑` (ou clic maintenu sur ▲) | accélérer |
| `S / ↓` (ou ▼) | freiner / reculer |
| `Q / ←` et `D / →` (ou ◀ ▶) | tourner |
| `Espace` (ou bouton FREIN) | frein à main (dérapage) |
| `Entrée` / **tap sur l'écran titre** / bouton manette | démarrer |
| `P` (ou Start manette) | pause |
| `R` | réinitialiser la voiture |
| `M` | son on/off |
| **Manette** (Gamepad API) | stick gauche = tourner (analogique), A / RT = accélérer, B / LT = freiner, gâchette/épaule = frein à main, Start = pause |
| **Souris** | clic pour démarrer, les boutons tactiles sont cliquables |

Sur mobile / écran tactile : **toucher l'écran titre démarre le jeu**,
des boutons tactiles ◀ ▶ ▲ ▼ FREIN apparaissent en bas (zones sûres
`env(safe-area-inset-*)` gérées), la mini-carte et le HUD se réduisent,
le canvas s'adapte à la taille et à la densité de l'écran
(`devicePixelRatio`), orientation paysage plein écran. Le jeu est aussi
installable en PWA (icône + plein écran via `manifest.webmanifest`).

Conduite : modèle arcade réaliste — inertie, freinage long, direction
moins vive à haute vitesse, dérapage au frein à main avec **traces de
pneus persistantes**, poussière hors-route, **son moteur** et crissement
de pneus (WebAudio), secousse à l'impact, cycle **jour/nuit** avec phares,
zoom arrière à haute vitesse.

## Lancer la version terminal

```bash
python3 driving_game.py            # Linux / macOS, dans un vrai terminal
python3 driving_game.py --selftest # test interne sans interface
```

Contrôles : `z/s/q/d` ou flèches, `espace` frein à main, `p` pause,
`r` réinitialiser, `x` quitter, `Entrée` démarrer.

## Test

```bash
node test_smoke.js
```

## APK prêt à télécharger (build automatique)

Un workflow GitHub Actions (`.github/workflows/build-apk.yml`) compile l'APK
à chaque push (il resynchronise d'abord `index.html` / `style.css` /
`game.js` / `logo.svg` dans les assets) et le publie en asset de la release
[`apk-latest`](https://github.com/happybug01/OpenWorld-Driver/releases/tag/apk-latest)
(APK debug-signé, installable directement sur un téléphone Android : autoriser
« Sources inconnues », puis ouvrir `OpenWorldDriver.apk`).

Le projet Android embarque la version web dans une WebView plein écran
paysage : `android-webview/`. L'**icône de l'app** est le logo volant
(`logo.svg` côté web ; PNG générés par `tools/make_icons.py` dans
`res/mipmap-*` + icône adaptative vectorielle dans `res/mipmap-anydpi-v26/`).

## Fabriquer un APK localement (machine avec Android Studio)

```bash
cd android-webview
gradle assembleDebug        # ou assembleRelease avec une clé de signature
# APK : app/build/outputs/apk/debug/app-debug.apk
```

Alternative Capacitor :

```bash
npm install @capacitor/core @capacitor/cli
npx cap init OpenWorldDriver com.exemple.openworlddriver --web-dir .
npx cap add android
npx cap sync
npx cap open android   # ouvre Android Studio
# puis menu Build > Build Bundle(s) / APK > Build APK
```

## Carte du monde

- Centre : **Centre-ville** (tours), **Quartier commerçant** (nord),
  **Quartier résidentiel** (ouest), **Parc** (nord-ouest),
  **Quartier industriel** (est), **Stade** (sud-est), **Port** (sud, quais
  et conteneurs)
- Autour : **périphérique** double, autoroutes en croix + route côtière,
  grille de rues en ville, routes de banlieue
- Extérieur : **banlieue** puis **campagne** (champs labourés ralentissants,
  fermes, forêts), **plage** et **mer** au sud (infranchissable)
