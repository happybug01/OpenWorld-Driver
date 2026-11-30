# PROMPT — Jeu de conduite en monde ouvert 3D « style GTA » pour PC

> Prompt à donner tel quel à un outil de génération de jeu (IA, générateur de projet) ou à un développeur.
> Rédigé à la première personne : c'est **ma** demande, pas une description de ce qui existe déjà.

---

Je veux créer **mon propre jeu vidéo 3D en monde ouvert, centré sur la conduite, dans l'esprit de GTA**, **pour PC (Windows 10/11)**, avec un vrai build `.exe` installable. Voici exactement ce que je veux, point par point. Ne me fasse pas un jeu mobile, ne me fasse pas un petit démo : je veux un **vrai jeu PC complet et ambitieux**.

## 1. Vision générale

- Un jeu **3D en monde ouvert**, jouable à la **troisième personne** (personnage visible) et **à l'intérieur des voitures** (vue cockpit), avec caméra libre.
- Le cœur du jeu, c'est **la conduite** : le joueur passe son temps à rouler, explorer, faire des missions, des courses, échapper à la police.
- Ambiance « GTA » : une grande ville vivante, du trafic, des piétons, la police, des missions, de l'argent à gagner, des voitures à acheter et tuner.
- Le jeu doit tourner **hors-ligne**, en solo, sans compte en ligne obligatoire.
- Interface et textes **en français**.

## 2. La carte : une grande map unique (très important)

Je veux **une seule grande carte continue** (plusieurs km²), pas des niveaux séparés. La carte doit contenir, organisés géographiquement :

- **Une grande ville au centre**, découpée en **quartiers qui ont chacun leur spécialité** :
  - **Centre-ville (CBD)** : gratte-ciel, banques, bureaux, hôtels de luxe, circulation dense.
  - **Quartier commerçant** : magasins, centre commercial, marché, restaurants, enseignes lumineuses.
  - **Quartier résidentiel** : maisons individuelles, immeubles d'habitation, école, parcs de quartier.
  - **Quartier industriel** : usines, entrepôts, grues, zones de stockage, fumée, camions.
  - **Le port** : quais, conteneurs colorés, grues portuaires, bateaux amarrés, phare, entrepôts maritimes.
  - **Le stade** : grand stade avec pelouse, tribunes, parkings, capable d'accueillir des événements.
  - **Le parc central** : verdure, lac, allées, bancs, arbres.
- **Un périphérique** (rocade) à 2x2 voies tout autour de la ville.
- **Des autoroutes** qui partent de la ville dans les 4 directions (nord, sud, est, ouest) et traversent la banlieue.
- **La banlieue** autour de la ville : lotissements, maisons, stations-service, fast-foods, petites zones commerciales, routes de campagne qui bifurquent.
- **La campagne** plus loin : **champs labourés, fermes avec granges, forêts denses, petites routes sinueuses, un lac ou une rivière avec un pont, des virages en épingle**.
- **Un littoral** : plage de sable, route côtière, falaises, et **la mer** (ou un grand lac) — la mer doit être infranchissable en voiture (mur invisible propre, pas un écran de chargement).
- Des **ponts, tunnels et passages souterrains** pour relier les zones et créer des raccourcis.
- La carte doit être **entièrement explorable en voiture** de bout en bout.

## 3. La conduite : je veux du RÉALISTE

- Physique de voiture **réaliste** : poids, inertie, transfert de masse en virage, accélération et freinage progressifs, distances de freinage crédibles.
- **Adhérence variable selon le revêtement** : asphalte sec (bon grip), asphalte mouillé (glissant), terre, herbe, sable (très lent/glissant).
- **Frein à main = dérapage contrôlé**, avec **traces de pneus noires persistantes** sur la route.
- Boîte de vitesses **manuelle et automatique**, limiteur de vitesse, régulateur de vitesse.
- **Modèle de dégâts** : la voiture se déforme visuellement (carrosserie cabossée, roues tordues, vitres cassées), fume quand le moteur est endommagé, peut prendre feu, et la maniabilité baisse avec les dégâts.
- **Jauge d'essence** à surveiller, stations-service sur la carte.
- Sons réalistes : **moteur qui monte dans les tours selon le régime**, boîte, crissements de pneus en drift/freinage, bruit de collision, pluie sur le toit, klaxon.
- Effets visuels de conduite : poussière sur la terre, gerbes d'eau sous la pluie, fumée d'échappement, phares la nuit.

## 4. Les graphismes : je veux TRÈS BEAU

- Moteur 3D moderne avec rendu **haute qualité** : je recommande **Unreal Engine 5** (Lumen + Nanite pour le meilleur rendu) ou **Unity 6 avec HDRP** ; Godot uniquement en option légère.
- **Éclairage réaliste** : soleil dynamique, ombres douces et haute résolution, réflexions sur les carrosseries, les vitres des buildings et l'eau.
- **Cycle jour/nuit complet** : aube, journée, coucher de soleil, nuit avec éclairage public qui s'allume, enseignes, phares des voitures.
- **Météo dynamique** : soleil, nuages, pluie (gouttes, flaques, reflets mouillés sur la route, essuie-glaces), brouillard le matin, éventuellement orage avec éclairs.
- **Textures haute définition** : bâtiments détaillés avec vraies fenêtres éclairées la nuit, routes avec marquages au sol usés, trottoirs, panneaux de signalisation réalistes (limitations de vitesse, noms de rues).
- **Végétation dense** : arbres, buissons, herbe qui bouge au vent, champs avec rangées de cultures.
- **Eau réaliste** : mer avec vagues, reflets du soleil, bateaux qui bougent.
- Post-traitement : bloom, profondeur de champ, grain de film, vignettage.
- Personnages et voitures avec **animations réalistes** (portes qui s'ouvrent, roues qui tournent, volant qui tourne, clignotants).

## 5. Le gameplay

- **Missions d'histoire** (scénario avec des personnages) + **missions secondaires** : livraison de colis entre quartiers, courses contre la montre, taxi, braquages, cascades, tutos de conduite.
- **Système de « wanted » façon GTA** : la police intervient selon les délits commis (excès de vitesse filmé, collision, conduite dangereuse, délits plus graves) : 1 à 6 étoiles, hélicoptère à haut niveau, perte des étoiles en échappant à la police.
- **PNJ** : piétons qui traversent et réagissent, automobilistes avec IA de trafic réaliste (feux tricolores, priorités, dépassements), police en patrouille.
- **Le joueur peut sortir de la voiture** (marcher, courir, entrer dans d'autres voitures — carjacking), comme dans GTA.
- **Collectibles cachés** sur toute la carte (100+ : paquets secrets, sauts uniques, défis de drift).
- **Garage** : acheter des voitures avec de l'argent gagné, les **customiser et tuner** (couleurs/peinture, jantes, vitres teintées, moteur, turbo, suspensions, échappement, freins) avec effet réel sur les performances.
- **Économie** : argent gagné en missions/courses, achat de propriétés (appartements, garages) qui rapporte.
- **Sauvegarde** de la partie, **succès** (ex : « parcourir 100 km », « top vitesse 300 km/h », « drift de 500 m »), **statistiques** (km parcourus, nombre de voitures, missions réussies).
- **Mini-carte** en jeu avec repères de mission, et **nom du quartier affiché à l'écran** quand on y entre (ex : « Quartier industriel »).

## 6. Les véhicules

- Au moins **30 véhicules** réalistes au lancement : citadines, berlines, sportives, supercars, SUV, 4x4, utilitaires, camions, motos.
- Chaque véhicule : modèle 3D détaillé extérieur **et intérieur** (volant, sièges, tableau de bord avec compteur de vitesse fonctionnel), phares et feux arrière fonctionnels (clignotants, freinage, marche arrière), portes ouvrables, performances propres (vitesse max, accélération, tenue de route, freinage).

## 7. Les contrôles (PC)

- **Clavier/souris ET manette (XInput) obligatoires**, toutes les touches **rebindables** dans les options.
- Clavier : ZQSD/flèches pour conduire, Espace frein à main, C changement de caméra, H klaxon, etc.
- Manette : stick gauche = direction, gâchette droite (RT) = accélérer, gâchette gauche (LT) = freiner, A = frein à main, B = changement de vitesse manuel, Start = pause, etc.
- **Plusieurs caméras** : poursuite (chase), capot, cockpit/intérieur, caméra libre.
- **HUD complet** : mini-carte, compteur de vitesse, régime moteur, jauge d'essence, jauge de dégâts, nom de la zone/quartier, objectif de mission en cours, étoiles de police.
- Menus complets en français : jouer, options (graphismes Low→Ultra, résolution, plein écran, audio, contrôles avec rebind, langue), sauvegardes, crédits, quitter.

## 8. Technique et livrables attendus

- **Plateforme : PC Windows 10/11**, build `.exe` installable (installeur ou exécutable autonome, idéalement aussi packagé Steam).
- Moteur recommandé : **Unreal Engine 5** (pour les meilleurs graphismes : Lumen, Nanite, météo) — ou Unity HDRP en alternative.
- **Performances cibles** : 60 FPS en 1080p sur une RTX 3060, avec options graphiques réglables de Low à Ultra.
- Projet propre : code organisé et commenté, assets nommés clairement, README expliquant comment ouvrir le projet et builder, dépôt Git.
- Livrables : **code source complet + build PC jouable + README + captures d'écran/vidéo de démo**.

## 9. Priorités (dans cet ordre)

1. **La carte complète** (ville + quartiers + périphérique + autoroutes + banlieue + campagne + port + mer) et **la conduite réaliste** avec ~10 voitures et les missions de base — c'est le cœur du jeu.
2. Les graphismes avancés : cycle jour/nuit, météo (pluie), éclairage public, réflexions, PNJ, trafic, police avec étoiles wanted.
3. Le contenu avancé : 30+ véhicules, garage/customisation, économie, propriétés, collectibles, succès, sauvegardes.

## 10. Ce que je NE veux PAS

- Pas un jeu mobile, pas un jeu navigateur, pas un mini-jeu : un **vrai jeu PC 3D**.
- Pas de multijoueur en ligne obligatoire, pas de compte requis, pas d'achats intégrés.
- Pas une démo de 5 minutes : un jeu avec une vraie durée de vie (missions, exploration, collection).

## 11. Questions que l'outil doit me poser avant de commencer (pour ne pas se tromper)

1. Moteur choisi : Unreal Engine 5, Unity HDRP, ou Godot — lequel recommandes-tu pour mes priorités (beau + monde ouvert) et pourquoi ?
2. Combien de temps de développement et quelles étapes (milestones) prévois-tu pour la priorité 1 (carte + conduite + missions de base) ?
3. Faut-il que le personnage puisse sortir de la voiture et se déplacer à pied dès la v1, ou c'est la priorité 2 ?
4. Quelles licences/assets libres de droits utilises-tu pour les voitures, bâtiments, sons (pour éviter tout problème juridique) ?
5. Quelle taille de build vises-tu et quelles sont les configurations PC min/max cibles ?

---

*Fin du prompt. Le donner tel quel à l'outil choisi, puis répondre à ses questions en section 11 avant qu'il ne code.*
