# desktop

Le bureau de Thibaut Lefrançois recréé en 3D dans le navigateur : une pièce flottante à 2 murs, vue isométrique du dessus, coins arrondis, rendu lisse. Le nom joue sur les deux sens de « desktop » : le meuble et l'écran d'ordinateur, puisque l'écran de la scène affiche son vrai portfolio, utilisable.

- Futur sous-domaine : `desktop.thibaut-lefrancois.com`. Dépôt GitHub public, pas encore créé.
- Public visé : la communauté dev d'abord, et le plaisir de Thibaut ; les recruteurs en second.
- Le site suit le vrai bureau : quand le setup change dans la vraie vie, il change ici.
- Ne jamais noter de budget de temps ni de planning en heures. On découpe en versions publiables.

## Références (dossier `refs/`, ignoré par git)

`refs/` contient des photos de la pièce et des captures de sites tiers : on ne les commite jamais, le dépôt est public.

- `refs/piece/` : les photos de la vraie pièce. `01-bureau.jpg` est la photo de référence du bureau.
- `refs/inspirations/` :
  - `threejs-journey.webp` ([threejs-journey.com](https://threejs-journey.com/)) : **la référence principale**. Low poly simple, surfaces très lisses, 2 murs, vue isométrique. Des formes rondes autorisées (les sphères du Rubik's cube) ; un animal peu détaillé (le chien) : c'est le niveau de détail visé pour son chat.
  - `hiba-room.webp` ([roomportfolio-gamma.vercel.app](https://roomportfolio-gamma.vercel.app/)) : une pièce interactive avec un écran qui affiche un site. Visiblement inspirée d'une pièce que Bruno Simon a construite en live : à ne pas reproduire.
  - `ronan-wojdyla.webp` ([ronan-wojdyla.dev](https://ronan-wojdyla.dev/)) : la qualité des lumières (lampe chaude, néon froid) et l'originalité du voxel. Thibaut ne veut pas forcément du voxel, mais garder cette originalité.

Ne copier aucune de ces scènes : elles donnent un niveau de qualité et une ambiance, pas un modèle.

## La pièce montrée : le mur du bureau + le mur de droite

Décidé le 2026-12-05. Vue isométrique sur le coin formé par ces deux murs. Murs blancs, parquet chêne clair à lames droites.

### Mur du bureau (priorité de la V0)

- **Le bureau** : 2 caissons IKEA Alex noirs à 5 tiroirs, un à chaque bout, et dessus un plan de travail de cuisine IKEA effet noyer.
- **Sur le bureau, de gauche à droite** :
  - la tour du PC fixe, noire, avec une petite webcam ronde posée dessus ;
  - une gourde noire dans un porte-gobelet fixé au bord gauche du plateau ;
  - la molette ronde qui commande la lightbar, et le casque Sony WH-1000XM5 noir, posé à plat ;
  - un bras d'écran avec un plateau qui tient le MacBook Pro M1 Pro en l'air, à gauche de l'écran ;
  - l'écran principal au centre, TCL 24G645 (24 pouces), avec la lightbar Xiaomi posée dessus ;
  - un grand tapis de souris Gentle Mates noir avec le logo en rose ;
  - le clavier Keychron K3 HE, aux rebords effet noyer, avec un repose-poignets noir ;
  - la souris Logitech MX Master 4.
  - Le MacBook est tourné vers la chaise ; seul l'écran principal fait face à la place de Thibaut.
  - Le dessous-de-verre en crochet n'est pas représenté (décidé le 2026-12-05).
- **Au mur, au-dessus du bureau** : des étagères flottantes en bois foncé sur équerres noires. Une au centre avec de petites voitures LEGO, une à droite avec des roses LEGO, une canette et une peluche. L'étagère des 8 canettes Pokémon (dans la vraie pièce sur le mur de gauche) passe sur ce mur.
- **La chaise** : chaise ergonomique en maille blanche et grise, appuie-tête, accoudoirs gris, piètement chromé (`02-chaise.jpg`).

### Mur de droite

- Un radiateur blanc en fonte, à lamelles.
- Au-dessus, trois cadres : des pochettes d'albums (tons sombres).
- Dans le coin, l'arbre à chat gris, **avec le chat de Thibaut dessus** : un souhait fort. C'est un chat de gouttière noir.
- L'étagère industrielle (métal noir et bois) est sur le mur suivant dans la vraie pièce (`03-…jpg`). Elle pourra servir aux collections plus tard.

## Direction retenue (2026-12-05)

- **La 3D est pop**, l'**interface est identity** (cellules blanches, filets gris, Stack Sans). Le style identity de la scène (pièce blanche à filets) est abandonné.
- Retenus pour l'instant (2026-12-05) : la palette **Shader** et le rendu doux, désormais **précalculé dans Blender** (`pnpm bake`, rendu par défaut). Les autres palettes et rendus restent dans le panneau.
- Le niveau de finition visé est celui de Three.js Journey. L'écart venait surtout de la lumière : d'où le précalcul. Il se relance à chaque changement d'objet, inutile d'attendre d'avoir tous les objets.
- Thibaut peut fournir (à lui redemander) : une photo du tapis Gentle Mates, des photos des voitures LEGO, la liste des Pokémon des canettes, les albums des trois cadres.

## Versions

- **V0 (maintenant)** : la pièce, le bureau et son setup, la chaise, le mur de droite en volumes simples. **En deux propositions de style**, pour que Thibaut choisisse sur pièce :
  1. **Identity** : la direction artistique de son portfolio, minimaliste. Charger le skill `identity` pour ses couleurs et typos.
  2. **Pop** : réinventée, colorée, fun, très cartoon. Pas de look IA : éviter les dégradés violet-bleu, les typos rondes par défaut, le tout-pastel.
  Une même scène, deux thèmes (couleurs, matériaux, lumière, typo), basculés par un réglage ou `?style=`.
  Le contraste entre une pièce pop et le portfolio minimaliste à l'écran plaît beaucoup à Thibaut : c'est un argument pour la version pop.
- **V1** : le style retenu, l'éclairage précalculé dans Blender, le clic sur l'écran qui place la caméra à la place de Thibaut, le portfolio en direct à l'écran.
- **V2** : les collections pilotées par des données : vinyles (albums préférés), films, jeux de plusieurs consoles (Wii, Switch, Xbox…). Un vinyle sorti de l'étagère joue un extrait de 30 s (API Deezer ; Spotify a coupé ses extraits). Données en direct (Last.fm, Steam), jour et nuit selon l'heure de La Rochelle.
- **Plus tard** : les objets déco (trophées, peluches, petits tableaux) et leurs histoires. Pas prioritaire : contrôler le vrai PC (risqué).

## Technique

- Pile : Vite + React + TypeScript + React Three Fiber + drei. Caméra orthographique pour l'isométrie, `RoundedBox` pour les arrondis.
- Thibaut a suivi Three.js Journey : voir `~/Documents/Github/r3f-journey` et `threejs-journey` pour ses habitudes.
- Gestionnaire de paquets : pnpm (installé).
- Blender 5.1.1 est installé : `/Applications/Blender.app/Contents/MacOS/Blender -b -P script.py` pour le lancer sans fenêtre (modélisation par script, précalcul de l'éclairage). Thibaut ne sait pas utiliser Blender.
- Précalcul (`pnpm bake`, voir le README) : sur cette machine, Metal fait planter Blender 5.1 quand il met ses noyaux en cache, d'où `CYCLES_METAL_DISABLE_BINARY_ARCHIVES=1` dans `scripts/bake.mjs`. Les pièces sont cuites sur une copie fusionnée : objet par objet, Cycles reprend toute l'image à chaque pièce (12 min au lieu de 30 s).
- Le portfolio (`thibaut-lefrancois.com`, servi par GitHub Pages) n'envoie ni `X-Frame-Options` ni `frame-ancestors` (vérifié le 2026-12-05) : on peut l'afficher en direct dans une iframe (drei `<Html transform>`).
- Hébergement : un VPS OVH en cours d'installation, pour un proxy d'APIs et les données en direct plus tard. Le site lui-même peut rester statique.

## Git

Messages de commit en anglais, en Conventional Commits (`feat:`, `fix:`, `docs:`…).
