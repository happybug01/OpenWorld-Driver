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

Contrôles : `Z/↑` accélérer, `S/↓` freiner/reculer, `Q/←` `D/→` tourner,
`Espace` frein à main, `P` pause, `R` réinitialiser la voiture, `M` son,
`Entrée` démarrer. Sur écran tactile, des boutons tactiles apparaissent
(le jeu est donc prêt pour un habillage APK).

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

## Fabriquer un APK (à faire sur une machine avec Android Studio)

Le bac à sable où ce code a été écrit ne peut pas compiler d'APK ; le jeu est
conçu pour être embarqué tel quel. Le plus simple avec cette version web :

```bash
npm install @capacitor/core @capacitor/cli
npx cap init OpenWorldDriver com.exemple.openworlddriver --web-dir .
npx cap add android
npx cap sync
npx cap open android   # ouvre Android Studio
# puis menu Build > Build Bundle(s) / APK > Build APK
```

Alternative : transformer la page en PWA puis en APK via Bubblewrap
(`npx @bubblewrap/cli init --manifest https://...`) ou PWABuilder.

Autre piste avec un projet Android existant (WebView) : copier
`index.html`, `style.css`, `game.js` dans `app/src/main/assets/` et les
charger via `webView.loadUrl("file:///android_asset/index.html")`.

## Carte du monde

- Centre : **Centre-ville** (tours), **Quartier commerçant** (nord),
  **Quartier résidentiel** (ouest), **Parc** (nord-ouest),
  **Quartier industriel** (est), **Stade** (sud-est), **Port** (sud, quais
  et conteneurs)
- Autour : **périphérique** double, autoroutes en croix + route côtière,
  grille de rues en ville, routes de banlieue
- Extérieur : **banlieue** puis **campagne** (champs labourés ralentissants,
  fermes, forêts), **plage** et **mer** au sud (infranchissable)
