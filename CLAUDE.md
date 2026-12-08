# desktop

Le bureau de Thibaut Lefrançois recréé en 3D dans le navigateur : une pièce flottante à 2 murs, vue isométrique du dessus, coins arrondis, rendu lisse. Le nom joue sur les deux sens de « desktop » : le meuble et l'écran d'ordinateur, puisque l'écran de la scène affiche son vrai portfolio, utilisable.

- En ligne sur [desktop.thibaut-lefrancois.com](https://desktop.thibaut-lefrancois.com) depuis le 2026-12-07 : GitHub Pages, publié à chaque push sur `main` (CNAME `desktop` → `thibautlfr.github.io` chez OVH). Dépôt GitHub public : [thibautlfr/desktop](https://github.com/thibautlfr/desktop), créé le 2026-12-07. Les commits sont signés de l'adresse masquée de GitHub, pas du gmail.
- Public visé : la communauté dev d'abord, et le plaisir de Thibaut ; les recruteurs en second.
- Le site suit le vrai bureau : quand le setup change dans la vraie vie, il change ici.
- Ne jamais noter de budget de temps ni de planning en heures. On découpe en versions publiables.

## Références (dossier `refs/`, ignoré par git)

`refs/` contient des photos de la pièce et des captures de sites tiers : on ne les commite jamais, le dépôt est public.

Seule exception (décidée le 2026-12-08) : les quelques visuels que la pièce affiche, les pochettes des vinyles (`public/covers`), les graphiques des planches de skate (`public/decks`) et l'impression du tapis (`public/mat.webp`, ajoutée à la main, pas par `pnpm images`), sont commités pour ne pas dépendre des CDN. `pnpm images` les télécharge depuis les sources notées dans `src/data/records.ts` et `src/data/decks.ts` ; le relancer après avoir ajouté un album ou une planche.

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
- **Sur le bureau, de gauche à droite** (photo de dessus : `06-bureau-dessus.jpg`) :
  - la tour du PC fixe, noire, façade en grille sur trois ventilateurs au-dessus d'un bandeau uni (`07-tour.jpg`), et une webcam ronde pincée à l'arrière du dessus. Les stickers de la Three.js Conf du bandeau ont été retirés le 2026-12-08, tout comme les disques des ventilateurs : Thibaut n'en veut plus pour l'instant (voir « Plus tard ») ;
  - une gourde isotherme noire (500 ml, bouchon acier) dans le porte-gobelet IKEA LÅNESPELARE noir, pincé au bord avant du plateau ;
  - un bras d'écran à un seul mât : un plateau qui tient le MacBook Pro M1 Pro en l'air, à gauche de l'écran, tourné vers la chaise (`08-ecrans.jpg`) ;
  - l'écran principal TCL 24G645 (24 pouces), avec la lightbar Xiaomi posée dessus ; seul lui fait face à la place de Thibaut ;
  - la molette ronde de la lightbar, derrière le tapis, sous l'écran ;
  - le tapis Gentle Mates (Razer Gigantus) : tissu noir, ornement gris foncé, le nom en grand en rose au milieu (`11-tapis.jpg`). Depuis le 2026-12-08 il porte sa vraie impression, `public/mat.webp` : le visuel à plat fourni par Thibaut, recadré sur le tapis, coins peints de la couleur du bord ; le tapis et l'impression ont des coins arrondis de 2 cm ;
  - dessus, le clavier Keychron K3 HE (rebords noyer, touche Échap orange) avec son repose-poignets noir, et la souris Logitech MX Master 4 ;
  - au bout à droite (décidé le 2026-12-08, V2) : **une platine vinyle et un bac de vinyles** (`src/scene/Vinyls.tsx`). Thibaut n'a pas de platine : elle est **générique**, aucun produit réel (socle crème, plateau chromé, bras), en primitives puisqu'elle est faite de boîtes et de cylindres. Le bac moutarde, assez large pour deux piles (les disques s'appuient sur ses bords, aucun ne le traverse), tient ses 10 albums préférés et ses morceaux préférés de chacun (choisis le 2026-12-08), listés dans `src/data/records.ts`, pochettes dans `public/covers` : Intense (Laylow) : SURF ; EXIT (Luther) : ALED ; M.A.N (Josman, la pochette de l'album, pas celle des singles) : Intro ; Deadbeat (Tame Impala) : Dracula ; Karma (Bigflo & Oli) : Le goût du sel ou tumemanques ; La fête est finie (Orelsan) : San ; Saison 00 (Luidji) : Monde ; SURVIVAL MODE (Rilès) : DEAD OR ALIVE ou SAVE MY MIND ; Adieu, au revoir (Columbine) : C'est pas grave ; NOVAE (Yvnnis) : HÉROS. Quand Thibaut hésite, un album garde plusieurs morceaux : l'un d'eux est tiré au hasard à chaque fois qu'on pose le disque, jamais deux fois de suite le même.
  - un ruban LED collé sur la tranche arrière du plateau, qui éclaire le mur derrière le bureau (rose du tapis, choisi faute de couleur réelle notée ; ajouté le 2026-12-08) ;
  - mis de côté le 2026-12-07 (`src/scene/SetAside.tsx`, pas affichés) : la manette Xbox Series noire (modélisée dans Blender, forme jugée encore bizarre), le casque Sony WH-1000XM5, une New 3DS noire et cyan, le cahier de travail lilas (thème Pokopia Métamorph du Nintendo Store) ; et le 2026-12-08 l'iPad sur son étui, qui était à droite du tapis, pour laisser la place aux vinyles.
  - Le dessous-de-verre en crochet n'est pas représenté (décidé le 2026-12-05).
- **Au mur, au-dessus du bureau** : trois étagères en bois foncé, tenues par des sangles en métal noir (une platine vissée au mur au-dessus, une bande qui descend jusqu'au bord avant et passe dessous).
  - À gauche, les 8 canettes QDOL Pokémon empilées sur deux rangs (`15-canettes.jpg`). En haut : Carapuce, Salamèche, Pikachu (canette verte), Carapuce. En bas : Psykokwak, Bulbizarre, Pikachu (canette rouge), Rondoudou. Dans la vraie pièce elles sont sur le mur de gauche.
  - Au centre, la LEGO Speed Champions Porsche 963 (24 h du Mans), nez à gauche (`09-porsche.jpg`).
  - À droite (`12-etagere-roses.jpg`) : une grande canette rose (Squid Game), deux roses LEGO dans un verre Coca-Cola fumé, Tiplouf en crochet (`18-tiplouf.jpg`), fait par sa copine pour ses 20 ans : il y tient énormément. Il remplace la peluche Lapin Crétin, abandonnée le 2026-12-07.
  - Les personnages des canettes sont évoqués (couleurs, formes simples), pas reproduits : le dépôt est public.
- **La chaise** : chaise ergonomique en maille blanche et grise, appuie-tête, accoudoirs gris, piètement chromé (`02-chaise.jpg`).

### Mur de droite

- Un radiateur blanc en fonte, à lamelles.
- Au-dessus, **deux planches de skate** côte à côte, debout, nez en haut, graphique vers la pièce (choisies le 2026-12-08, `src/data/decks.ts`) : près du coin, la Sand de Vincent Milou chez Element (8,25", photo grise d'un mur et petit tirage couleur de Milou avec sa planche de surf, dessus teinté bleu), puis Wilfried de la série « Wilfried Family » de Supraw (personnage jaune à bonnet rouge, les mains sur le visage, sur fond bleu ; [supraw.com](https://supraw.com/products/wilfried-family-skate-deck)). Modélisées dans Blender d'après les cotes publiées et le contour mesuré sur les visuels à plat (`scripts/models/deck-*.py`, `deck_builder.py` : concave, kicks à 20°, rails arrondis), posées sur deux tétons noirs à 6 cm du mur pour les kicks. Les graphiques sont dans `public/decks`, recadrés sur la planche depuis le visuel à plat du fabricant. Elles ont remplacé le 2026-12-08 les trois pochettes d'albums sur plexiglas (M.A.N de Josman, TRINITY de Laylow, MÖBIUS de Rounhaa). Les quatre autres planches Supraw (Walter, Willy, Wilson, William) pourraient s'ajouter plus tard.
- Entre le radiateur et l'arbre à chat, en applique : la lampe **IKEA VARMBLIXT** (Sabine Marcelis), un donut de verre orange de Ø 30 cm sur 11 cm, creusé d'une cuvette (`src/scene/Lamps.tsx`). Ajoutée le 2026-12-08 pour la nuit.
- Dans le coin, l'arbre à chat gris (`14-arbre-a-chat.jpg`) : une maisonnette à porte en arche sur pieds, des poteaux en sisal, une marche, un panier rond en haut, des pompons ; un coussin rond moelleux au sol devant. **Le chat de Thibaut est dessus** : un souhait fort. C'est un chat de gouttière noir, yeux ronds ambrés (`16-chat.jpg`).
- L'étagère industrielle (métal noir et bois) est sur le mur suivant dans la vraie pièce (`03-…jpg`). Elle pourra servir aux collections plus tard.

## Direction retenue (2026-12-05)

- **La 3D est pop**. Le style identity de la scène (pièce blanche à filets) est abandonné. L'interface identity est abandonnée aussi (2026-12-07) : Thibaut a choisi les **étiquettes scotchées**, des étiquettes de papier ivoire tenues par du scotch de masquage, un peu de travers, posées sur la scène. Titre en Rammetto One (teal), texte en Instrument Sans, accents corail, rose du tapis et scotch jaune. Assis, le titre s'efface et seul le bouton « Revenir à la pièce » reste. **Aucune consigne dans l'étiquette du titre** (décidé le 2026-12-08) : ni « clique sur l'écran », ni « fouille dans les vinyles » ; les visiteurs devinent ce qui s'utilise. Mieux signaler les objets interactifs dans la scène (sans texte) est à reprendre plus tard. Les deux autres pistes écartées : autocollants découpés, blocs arcade.
- En ligne, pas de panneau de réglages (palette, rendu) : il n'apparaît qu'en développement ou avec `?settings`.
- Caméra en perspective à focale longue (fov 12, presque isométrique) : le clic sur l'écran fait un travelling compensé (la focale s'ouvre en approchant). La chaise est tournée vers la droite et décalée pour que son appuie-tête reste hors du trajet de la caméra (décidé le 2026-12-07 : ni contourner la chaise, ni la dissoudre en points).
- Retenus pour l'instant (2026-12-05) : la palette **Shader** et le rendu doux, désormais **précalculé dans Blender** (`pnpm bake`, rendu par défaut). Les autres palettes et rendus restent dans le panneau.
- **Jour ou nuit** (décidé le 2026-12-08, `src/light/`) : plein jour ou pleine nuit, sans état intermédiaire. Par défaut, le thème système du visiteur (sombre = nuit) ; un bouton Jour / Nuit sur l'étiquette du titre le change ; `?light=day|night` le force. Le précalcul sort quatre couches de lumière sur les mêmes UV : soleil et ciel (fenêtre implicite à l'avant gauche), bureau (écran, ruban LED), lightbar, VARMBLIXT. La page les additionne : le jour, soleil plein et lampes faibles ; la nuit, une lune bleue faible et les lampes fortes. Un clic sur la molette de la lightbar ou sur la VARMBLIXT éteint ou rallume la lampe (fondu court). Écartés : la lumière qui suit l'heure de La Rochelle avec aube et crépuscule (essayée le même jour, Thibaut n'aimait pas les transitions), deux ou trois ambiances complètes. La lightbar a un faisceau étroit qui n'éclaire que le plateau : fine, elle traçait une ombre dure sur le sol. Le fond de page ne change pas.
- Le niveau de finition visé est celui de Three.js Journey. L'écart venait surtout de la lumière : d'où le précalcul. Il se relance à chaque changement d'objet, inutile d'attendre d'avoir tous les objets.

## Versions

- **V0 (maintenant)** : la pièce, le bureau et son setup, la chaise, le mur de droite en volumes simples. **En deux propositions de style**, pour que Thibaut choisisse sur pièce :
  1. **Identity** : la direction artistique de son portfolio, minimaliste. Charger le skill `identity` pour ses couleurs et typos.
  2. **Pop** : réinventée, colorée, fun, très cartoon. Pas de look IA : éviter les dégradés violet-bleu, les typos rondes par défaut, le tout-pastel.
  Une même scène, deux thèmes (couleurs, matériaux, lumière, typo), basculés par un réglage ou `?style=`.
  Le contraste entre une pièce pop et le portfolio minimaliste à l'écran plaît beaucoup à Thibaut : c'est un argument pour la version pop.
- **V1** : le style retenu, l'éclairage précalculé dans Blender, le clic sur l'écran qui place la caméra à la place de Thibaut (fait le 2026-12-07 : la caméra glisse face à l'écran, le portfolio prend la souris, Échap ou le bouton « Revenir à la pièce » ramènent à la vue d'ensemble ; `src/scene/view.tsx`), le portfolio en direct à l'écran.
- **V2** : les collections pilotées par des données : vinyles (albums préférés), films, jeux de plusieurs consoles (Wii, Switch, Xbox…). Les vinyles sont faits (2026-12-08). Choisir un disque (décidé le 2026-12-08, après des maquettes de trois pistes : liste, zoom, éventail) : **à la souris**, survoler le bac fait défiler les disques et un clic en pose un ; **au doigt** (téléphone, tablette), un tap sur le bac rapproche la caméra (`focus: 'crate'` dans `src/scene/view.tsx`), une étiquette simple montre le disque avec deux flèches pour changer et « Le poser sur la platine », qui le pose et ramène à la pièce. Partout, un clic sur le disque qui tourne le range, sans zoom. Posé, la pochette s'appuie au mur derrière, le bras se pose et un extrait de 30 s joue (API Deezer ; Spotify a coupé ses extraits). La fin de l'extrait ou quitter l'onglet le range aussi ; si Deezer ne répond pas, le disque tourne quand même 30 s sans le son et l'étiquette dit que Deezer ne répond pas (décidé le 2026-12-08) ; assis au bureau, la musique continue. Données en direct (Last.fm, Steam). Le jour et la nuit sont faits (2026-12-08, voir « Direction retenue ») : au choix du visiteur, pas à l'heure de La Rochelle.
- **Plus tard** : les objets déco (trophées, peluches, petits tableaux) et leurs histoires. Pas prioritaire : contrôler le vrai PC (risqué).
- **Plus tard, la Three.js Conf** (demandé le 2026-12-08) : Thibaut voudra réintégrer des références à la conférence Three.js de Paris à laquelle il a participé, dont **son badge de conférence**, inspiré de `refs/inspirations/threejs-conf-badge.webp` (badge sous pochette transparente sur un tour de cou violet : « THREE CONF .JS », une boule irisée à visage d’ourson, le pseudo du participant, les dates). Les stickers du boîtier (`refs/piece/19-stickers-threejs-conf.webp`, [herve.paris](https://herve.paris/our-work/three-js-conference) : le « hv » de l'agence, « Born to code », un petit écusson noir, la boule à facettes à lunettes de soleil) avaient une texture dessinée, retirée dans le commit qui les enlève (`stickersTexture`, à retrouver dans l'historique de `src/scene/textures.ts`). Évoquer, ne pas copier les visuels.
- **Idée, le code sur le MacBook** (2026-12-08, Thibaut y tient beaucoup) : un clic sur le MacBook fait le même travelling que l'écran principal, vers le portable sur son bras. À l'écran, un éditeur de code très léger (arborescence, onglets, coloration) qui montre le code source de ce projet : la scène qui se montre elle-même.

## Technique

- Pile : Vite + React + TypeScript + React Three Fiber + drei. Caméra orthographique pour l'isométrie, `RoundedBox` pour les arrondis.
- Thibaut a suivi Three.js Journey : voir `~/Documents/Github/r3f-journey` et `threejs-journey` pour ses habitudes.
- Gestionnaire de paquets : pnpm (installé).
- Les objets trop courbes pour des primitives sont modélisés dans Blender par script (`pnpm model <nom>`) : cage + surface de subdivision, ou profil tourné au tour pour les objets ronds. Thibaut trouvait les objets en primitives trop « cheap » (3DS, manette, casque, gourde, Lapin Crétin, stickers, pochettes). Suivre « Modéliser un objet » ci-dessous.
- Le précalcul n'est plus relancé à chaque objet (décidé le 2026-12-07, il est long et ralentissait tout le Mac) : vérifier en rendu doux (`?finish=soft`), et précalculer de temps en temps, quand beaucoup de choses ont changé. `pnpm bake --draft` (2048 px, 128 échantillons, un peu plus d'une minute pour les quatre couches) suffit pour vérifier, Thibaut est d'accord pour le brouillon ; `pnpm bake` (pleine qualité, environ 4 min) avant une mise en ligne. Le précalcul tourne sur la carte graphique seule : avec le processeur en plus, il prenait les 10 cœurs et durait plus longtemps (349 s contre 224 s).
- Blender 5.1.1 est installé : `/Applications/Blender.app/Contents/MacOS/Blender -b -P script.py` pour le lancer sans fenêtre (modélisation par script, précalcul de l'éclairage). Thibaut ne sait pas utiliser Blender.
- Précalcul (`pnpm bake`, voir le README) : sur cette machine, Metal fait planter Blender 5.1 quand il met ses noyaux en cache, d'où `CYCLES_METAL_DISABLE_BINARY_ARCHIVES=1` dans `scripts/bake.mjs`. Les pièces sont cuites sur une copie fusionnée : objet par objet, Cycles reprend toute l'image à chaque pièce (12 min au lieu de 30 s).
- Le portfolio (`thibaut-lefrancois.com`, servi par GitHub Pages) n'envoie ni `X-Frame-Options` ni `frame-ancestors` (vérifié le 2026-12-05) : on peut l'afficher en direct dans une iframe (drei `<Html transform>`).
- Deezer depuis une page statique (vérifié le 2026-12-08) : l'API (`api.deezer.com`) n'envoie pas `Access-Control-Allow-Origin`, donc pas de `fetch` ; elle répond en JSONP (`output=jsonp`), sans proxy (`src/data/deezer.ts`). Les URL d'extraits sont signées et expirent : on les demande au clic, jamais stockées. Le MP3 se lit dans un `<audio>`, sans CORS.
- Un modèle Blender peut porter une image sur ses propres UV : `finish()` garde les UV posées par le script, et `<Model maps={{ graphic: 'deck0' }}>` habille le matériau nommé.
- Hébergement : un VPS OVH en cours d'installation, pour un proxy d'APIs et les données en direct plus tard. Le site lui-même peut rester statique.

## Modéliser un objet

Règles posées le 2026-12-07 : chaque objet demandait trop d'allers-retours, et à chaque fois il allait « moyen ». Avant de montrer un objet à Thibaut :

1. **Identifier le produit exact** (marque, modèle). S'il n'est pas noté ici, le demander à Thibaut. Trouver les photos officielles sous plusieurs angles et les dimensions publiées, et les noter en tête du script avec leur source. Ne jamais inventer une forme.
2. **Ranger les références** dans `refs/models/<nom>/<vue>.png|jpg` (ignoré par git) : une image par vue de prévisualisation, prise sous le même angle que la vue.
3. **Un produit = un modèle.** Ce qui est posé dedans ou dessus est un autre modèle (le porte-gobelet IKEA et la gourde).
4. **Modéliser d'après les cotes** : la silhouette d'abord, puis les détails qui rendent l'objet reconnaissable (la fente pour l'anse, la pince en acier). Respecter les épaisseurs, les jeux entre objets (la gourde flotte dans son support), les couleurs et matières (acier brossé, bois noir).
5. **Comparer soi-même** : `pnpm model <nom> --preview` produit `<nom>-<vue>-vs-ref.png`, le rendu à côté de la référence. Lister les écarts (proportions, rayons, épaisseurs, couleurs), corriger, recommencer tant qu'un écart se voit.
6. **Vérifier dans la pièce** au zoom de la caméra (`?finish=soft`). Seulement ensuite, montrer à Thibaut, avec la comparaison.

## Git

Messages de commit en anglais, en Conventional Commits (`feat:`, `fix:`, `docs:`…).

### Branches et mises en prod (décidé le 2026-12-07)

- **`develop`** est la branche de travail : les commits et les PR vont là, jamais directement sur `main`. Claude fusionne lui-même ses PR vers `develop` (merge commit), sans attendre Thibaut (décidé le 2026-12-08).
- **`main` est la prod** : chaque push la déploie. On n'y envoie que des groupes de changements, quand Thibaut le décide, et seul Thibaut valide ces PR : une PR `develop` → `main`, fusionnée par un merge commit (pas de squash, pour que les deux branches ne divergent pas).
- **Avant chaque mise en prod, ou quand Thibaut le demande**, refaire ce qui décrit la pièce, puisqu'elle change encore :
  1. `pnpm bake` en pleine qualité ;
  2. `pnpm og`, puis regarder `public/og.jpg` (l'image d'aperçu des liens) ;
  3. relire dans `index.html` le texte caché (section `.about`) et `og:image:alt` : ils doivent toujours décrire la pièce et le setup tels qu'ils sont.
