# PROMPT — Jeu de conduite en monde ouvert 3D « style GTA » pour MOBILE (Android)

> Prompt à donner tel quel à un outil de génération de jeu (IA, générateur de projet) ou à un développeur.
> Rédigé à la première personne : c'est **ma** demande, pas une description de ce qui existe déjà.
> C'est la même vision que mon prompt PC, mais **pour mobile maintenant** : le jeu PC est mis de côté pour l'instant.

---

Je veux créer **mon propre jeu vidéo 3D en monde ouvert, centré sur la conduite, dans l'esprit de GTA**, **pour MOBILE (Android, APK installable)**, jouable sur smartphone et tablette. Voici exactement ce que je veux, point par point. Ne me fasse pas un jeu PC, ne me fasse pas un petit démo web : je veux un **vrai jeu mobile 3D complet**, installable via un fichier `.apk` (et prêt pour le Play Store en `.aab` plus tard).

## 1. Vision générale

- Un jeu **3D en monde ouvert**, à la **troisième personne** (personnage/véhicule visible) avec aussi une **vue cockpit** dans les voitures.
- Le cœur du jeu, c'est **la conduite à l'écran tactile** : le joueur roule, explore la carte, fait des missions, des courses, échappe à la police — **tout au doigt**.
- Ambiance « GTA » : grande ville vivante, trafic, piétons, police, missions, argent, voitures à acheter et tuner.
- Le jeu doit tourner **100 % hors-ligne**, en solo, sans compte en ligne obligatoire, **sans achats intégrés**.
- Interface, textes et tutoriels **en français**.
- Le jeu doit **s'adapter à tous les écrans tactiles** : petites et grandes tailles, portrait ou **paysage recommandé**, zones sûres (encoches), HUD qui se réduit proprement sur petit écran.

## 2. La carte : une grande map unique (très important)

Je veux **une seule grande carte continue**, pas des niveaux séparés. Elle doit contenir, organisés géographiquement :

- **Une grande ville au centre**, découpée en **quartiers qui ont chacun leur spécialité** :
  - **Centre-ville (CBD)** : gratte-ciel, banques, bureaux, hôtels, circulation dense.
  - **Quartier commerçant** : magasins, centre commercial, marché, restaurants, enseignes lumineuses.
  - **Quartier résidentiel** : maisons, immeubles, école, parcs de quartier.
  - **Quartier industriel** : usines, entrepôts, grues, conteneurs, camions.
  - **Le port** : quais, grues portuaires, bateaux, phare, entrepôts maritimes.
  - **Le stade** : grand stade avec pelouse et tribunes.
  - **Le parc central** : verdure, lac, allées.
- **Un périphérique** (rocade) autour de la ville.
- **Des autoroutes** dans les 4 directions qui traversent la banlieue.
- **La banlieue** : lotissements, stations-service, fast-foods, petites routes.
- **La campagne** : champs labourés, fermes avec granges, forêts, petites routes sinueuses, rivière avec pont, virages en épingle.
- **Un littoral** : plage, route côtière, falaises, et **la mer** infranchissable en voiture.
- **Ponts et tunnels** pour relier les zones et créer des raccourcis.
- Toute la carte doit être **explorable en voiture de bout en bout**, et se charger progressivement (streaming / LOD) pour tenir en mémoire sur un téléphone.

## 3. La conduite : réaliste, mais jouable au tactile

- Physique **réaliste** : poids, inertie, transfert de masse, freinage crédible.
- **Adhérence selon le revêtement** : asphalte sec/mouillé, terre, herbe, sable.
- **Frein à main = dérapage contrôlé** avec **traces de pneus persistantes**.
- Boîte **automatique** par défaut (obligatoire sur mobile), mode manuel optionnel ; limiteur/régulateur optionnels.
- **Dégâts visibles** : carrosserie qui se déforme, fumée, feu, maniabilité qui baisse ; **jauge d'essence** et stations-service.
- Sons : moteur selon le régime, crissements, collisions, pluie, klaxon.

## 4. Les commandes tactiles (LA BASE du jeu)

- **Tout doit être jouable au doigt**, sans clavier :
  - **Direction** : au choix selon les options — boutons ◀ ▶, **volant à l'écran** (glisser), ou **gyroscope/tilt** du téléphone.
  - **Accélérer / Freiner** : deux grandes pédales ▲ ▼ en bas à droite.
  - **Frein à main** : bouton dédié.
  - Boutons : caméra, klaxon, pause, mini-carte.
- **Manette Bluetooth supportée aussi** (stick gauche = direction, RT = accélérer, LT = freiner, A = frein à main, Start = pause).
- Touches **rebindables** et sensibilité du volant **réglable** dans les options.
- Le tactile doit être **confortable sur petit écran** : grosses zones tactiles, pas de texte illisible, bouton « pause » facile.

## 5. Les graphismes : le plus beau possible SUR MOBILE

- Moteur 3D adapté au mobile : je recommande **Godot 4** (export APK natif, très léger, ideal pour un monde ouvert mobile) ou **Unity** (URP optimisé) ; Unreal est trop lourd pour un téléphone.
- Style visuel **stylisé mais très joli** (low-poly soigné façon PS1/PS2 moderne, ou semi-réaliste optimisé) : le plus beau rendu possible **à 30 FPS stable** sur un téléphone moyen (ex : Snapdragon série 7) et 60 FPS sur un haut de gamme.
- **Cycle jour/nuit**, éclairage public et phares la nuit, enseignes lumineuses, météo de base (soleil, nuages, pluie avec flaques et essuie-glaces).
- Ombres allégées (baked + ombres dynamiques proches seulement), **LOD** (détails qui baissent avec la distance), brouillard de distance pour cacher le chargement.
- Textures compressées (ASTC), modèles de voitures/bâtiments optimisés (peu de polygones, matériaux simples).
- Post-traitement léger : bloom subtil, vignettage — désactivable dans les options.
- **Résolution dynamique** et option « économie de batterie » (30 FPS cap, luminosité réduite).

## 6. Le gameplay

- **Missions d'histoire + secondaires** : livraison de colis entre quartiers, courses contre la montre, taxi, cascades, tutos tactiles.
- **Système « wanted » façon GTA** : police 1 à 6 étoiles selon les délits, poursuites, perte des étoiles en se cachant.
- **PNJ** : piétons, trafic IA (feux, priorités), police en patrouille.
- **Sortir de la voiture** : marcher au joystick virtuel gauche, courir, rentrer dans une autre voiture.
- **100+ collectibles**, défis (sauts, drifts, vitesse max).
- **Garage** : acheter/customiser/tuner les voitures (couleurs, jantes, moteur, turbo, suspensions) avec effet réel sur les perfs.
- **Économie** : argent de missions, propriétés qui rapportent.
- **Sauvegarde locale**, succès, statistiques (km, top vitesse, records de drift), mini-carte avec repères, **nom du quartier affiché à l'entrée** (ex : « Quartier industriel »).

## 7. Les véhicules

- **15 à 30 véhicules** réalistes au lancement : citadines, sportives, supercars, SUV, 4x4, utilitaires, camions, motos.
- Modèles 3D propres (extérieur + intérieur simple avec compteur fonctionnel), phares/feux fonctionnels, roues qui tournent, portes ouvrables, perfs propres à chacun.

## 8. Technique et livrables attendus

- **Plateforme : Android (APK)**, minSdk raisonnable (Android 8+), puis iOS plus tard si possible.
- Livrables : **code source complet + APK debug/release installable + AAB prêt Play Store + icône d'app + écran de démarrage (splash) + README** (comment builder, signer, publier).
- **Taille de l'APK cible : < 300 Mo** (idéalement < 150 Mo) ; assets compressés, map streamée.
- **Perfs cibles** : 30 FPS stable sur téléphone moyen, 60 FPS sur haut de gamme ; options graphiques (Low/Medium/High) + mode économie batterie.
- Le jeu doit fonctionner **hors-ligne**, sauvegarder localement (et éventuellement cloud plus tard).
- Projet propre : code organisé/commenté, dossier `assets/` clair, Git, README en français.
- Livrables aussi : **captures d'écran + courte vidéo de gameplay** sur téléphone.

## 9. Priorités (dans cet ordre)

1. **La carte complète + la conduite réaliste au tactile + ~10 voitures + missions de base** — le cœur du jeu, jouable immédiatement sur mobile.
2. Graphismes/ambiance avancés : jour/nuit, météo, PNJ, trafic, police/wanted.
3. Contenu : 15-30 véhicules, garage/tuning, économie, collectibles, succès, sauvegardes.

## 10. Ce que je NE veux PAS

- Pas un jeu PC pour l'instant (mis de côté), pas un jeu navigateur, pas une démo de 5 minutes.
- Pas de multijoueur en ligne obligatoire, pas de compte requis, **pas d'achats intégrés / pub obligatoire**.
- Pas des commandes clavier obligatoires : **le tactile est la base**, la manette est un plus.

## 11. Questions que l'outil doit me poser avant de commencer

1. Moteur : Godot 4, Unity URP ou autre — lequel recommandes-tu pour un monde ouvert 3D sur mobile (perfs + APK léger) et pourquoi ?
2. Planning : quelles milestones pour la priorité 1 (carte + conduite tactile + missions de base jouables sur téléphone) ?
3. Direction tactile : boutons ◀ ▶, volant à glisser, ou gyroscope — lequel en priorité, et peut-on proposer les 3 en option ?
4. Quels assets libres de droits (voitures, bâtiments, sons) pour éviter tout problème juridique, et comment les intégrer proprement ?
5. Quelle taille d'APK et quelles configs Android min/max cibles ? Faut-il prévoir le 32-bit (armeabi-v7a) pour les vieux téléphones ?

---

*Fin du prompt. Le donner tel quel à l'outil choisi, puis répondre à ses questions (section 11) avant qu'il ne code.*
