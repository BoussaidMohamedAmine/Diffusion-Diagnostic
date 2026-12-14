# IND-3 expliqué simplement : défauts synthétiques par diffusion

Ce document explique tout le projet en langage simple, du début à la fin.
Lis-le dans l'ordre : chaque partie s'appuie sur la précédente.

---

## Le projet en une phrase

On veut savoir si des **images de défauts créées par une IA (Stable Diffusion)** aident vraiment
un programme à **repérer des défauts rares** sur des pièces industrielles, ou si elles ne font
que **recopier** les défauts qu'on a déjà.

---

## 1. Objectif

Dans une usine, une caméra contrôle des pièces (câbles, transistors, vis). Un programme doit dire :
**pièce normale** ou **pièce défectueuse**, et **où** est le défaut.

Le problème : on a des milliers de photos de pièces normales, mais **très peu de photos de
défauts**, car les défauts sont rares.

Une idée à la mode consiste à **fabriquer de fausses photos de défauts** avec une IA générative (la
diffusion), puis à les donner au programme pour qu'il apprenne mieux.

**Notre objectif : vérifier, de façon honnête et mesurée, si cette idée marche vraiment.**

---

## 2. Problématique

Beaucoup d'entreprises et d'articles utilisent ces images générées **sans vérifier deux choses** :

1. **Est-ce que ça aide vraiment ?** Il faut comparer avec une méthode simple et ancienne,
   l'augmentation classique (tourner, décaler ou éclaircir les vraies photos).
2. **Est-ce que l'IA crée du nouveau, ou est-ce qu'elle recopie ?** Si les images générées sont
   des quasi-copies des défauts qu'on a déjà, elles n'apportent rien de neuf : c'est le risque de
   **mémorisation**.

Et surtout : un programme doit reconnaître des défauts **qu'il n'a jamais vus**. Si l'IA ne fait
que recopier les défauts connus, elle ne l'aidera pas sur les nouveaux.

---

## 3. Questions de recherche

**Question principale (sujet IND-3) :**

> Ajouter des défauts générés par diffusion améliore-t-il la détection de défauts rares, ou ne
> fait-il que dupliquer les cas déjà présents ?

Elle se découpe en deux questions précises, auxquelles on peut répondre par oui ou non (c'est ce
qu'on appelle « falsifiable ») :

- **RQ1 (utilité) :** avec le même nombre d'images ajoutées, les défauts générés améliorent-ils la
  détection des défauts **jamais vus**, par rapport à (a) les vraies photos seules et (b)
  l'augmentation classique ?
- **RQ2 (risque) :** les défauts générés sont-ils des **quasi-copies** des défauts déjà connus ?

---

## 4. Contributions (ce que notre travail apporte)

1. **Une comparaison juste** des trois façons d'entraîner (réel seul, augmentation classique,
   synthétique), avec le même nombre d'images ajoutées, 3 répétitions et des tests statistiques.
2. **Une vraie simulation des défauts rares** : certains types de défauts sont volontairement
   cachés pendant l'entraînement, puis utilisés seulement pour le test.
3. **Une mesure de la copie qui fonctionne** : on vérifie qu'elle détecte bien les copies sur des
   images qu'on *sait* être des copies.
4. **Un contrôle original, le « témoin »** : on demande à l'IA de dessiner une surface **sans
   défaut** au même endroit, et on compare. C'est ce contrôle qui révèle le vrai problème.
5. **Une typologie des erreurs** : quels défauts sont ratés, et pourquoi.
6. **Un code reproductible** : une seule commande (`python run_all.py`) refait toute l'expérience.

---

## 5. Les métriques utilisées

### a) Pour mesurer la détection (la performance du programme)

**AUROC image**
- Question posée : *le programme donne-t-il un score plus élevé aux pièces défectueuses qu'aux
  pièces normales ?*
- 1,0 = parfait, toujours dans le bon ordre ; 0,5 = au hasard, comme pile ou face.
- Exemple : 0,97 veut dire que dans 97 % des paires (une pièce défectueuse, une normale), le
  programme classe la défectueuse plus haut.

**AUROC pixel**
- Même idée, mais **pixel par pixel** : le programme sait-il **où** est le défaut ?

**AUPRO**
- Mesure aussi la localisation, mais **chaque défaut compte autant**, qu'il soit petit ou grand.
- Pourquoi : avec l'AUROC pixel, un grand défaut pèse beaucoup et un petit presque rien. Or en
  usine, une petite rayure compte autant. C'est la métrique la plus parlante pour l'inspection.

Ces trois métriques sont calculées **séparément sur les défauts rares** (jamais vus), comme le
demande le sujet.

**Gain relatif vs augmentation classique**
- Par exemple « R3 fait 8 % de moins que R2 ». Le sujet IND-3 le demande explicitement.

### b) Pour mesurer la qualité des images générées (fidélité)

**FID et KID**
- Mesurent si les images générées « ressemblent globalement » aux vraies photos de défauts. Plus
  c'est bas, plus elles ressemblent.
- Le KID fonctionne mieux avec peu d'images, ce qui est notre cas ; le FID est donné à titre
  indicatif, car il a besoin de beaucoup d'images pour être fiable.

**Couverture**
- Question posée : *les images générées couvrent-elles toute la variété des vrais défauts, ou
  seulement une petite partie ?*
- 1,0 = toute la variété est couverte.

### c) Pour mesurer le risque de copie (mémorisation)

**Distance au plus proche voisin**
- Pour chaque image générée, on cherche le vrai défaut connu **le plus ressemblant** (avec DINOv2,
  un réseau qui transforme une image en « empreinte »).
- Si la distance est très petite, c'est une **quasi-copie**.

**Taux de quasi-duplication**
- Le pourcentage d'images générées qui sont des quasi-copies.
- Le seuil n'est pas inventé : il est calé sur la distance qui sépare normalement deux vrais
  défauts différents.
- **Vérification :** les copies augmentées de R2 sont des copies par construction ; la mesure doit
  donc les détecter, et elle les détecte (15 à 40 %).

### d) Pour décider si un écart est réel ou dû au hasard

- **3 graines** (42, 43, 44) : on refait tout 3 fois avec un hasard différent, et on donne la
  moyenne et l'écart-type.
- **Intervalle de confiance à 95 % (bootstrap)** : la fourchette dans laquelle se trouve
  probablement le vrai écart.
- **Règle fixée à l'avance :** on parle de « gain » ou de « perte » seulement si (1) la fourchette
  ne contient pas 0, et (2) l'écart est plus grand que la variation entre les 3 graines. Sinon :
  **non significatif**. C'est la directive « un écart inférieur au bruit n'est pas un gain ».

---

## 6. Les expériences (quoi, et pourquoi)

### Étape 1 : préparer les données

- **Données :** MVTec AD, la référence mondiale pour l'inspection visuelle, avec trois
  catégories : **cable, transistor, screw** (vis).
- **Pourquoi pas bottle ?** Le programme y obtient déjà 1,000, le score parfait. On ne peut pas
  mesurer une amélioration au-dessus de 100 %. On l'a remplacée par screw, plus difficile.
- **Fabriquer des « défauts rares » :** dans chaque catégorie, on sépare les types de défauts en
  deux groupes.
  - **Connus :** le programme en voit **3 exemples par type** pendant l'entraînement.
  - **Rares :** le programme **ne les voit jamais** ; ils servent uniquement au test.
- **Pourquoi :** c'est la situation réelle d'une usine. Un nouveau type de défaut apparaît, et le
  programme doit le détecter quand même.
- **Règle de choix des rares** (fixée avant les expériences) : la moitié des types qui ont le
  moins d'images.

| Catégorie | Types connus | Types rares (jamais vus) |
|---|---|---|
| cable | bent_wire, cable_swap, cut_inner_insulation, missing_cable | combined, cut_outer_insulation, missing_wire, poke_insulation |
| transistor | damaged_case, misplaced | bent_lead, cut_lead |
| screw | manipulated_front, scratch_head, scratch_neck | thread_side, thread_top |

### Étape 2 : le détecteur

Il a deux parties :
- **PatchCore** : il apprend à quoi ressemble une pièce **normale**, et signale ce qui s'en écarte.
- **Une petite tête supervisée** : elle apprend à partir des **exemples de défauts** (vrais,
  augmentés ou générés selon le régime).

Les deux avis sont additionnés. **Pourquoi deux parties ?** Pour que les images de défauts servent
vraiment *comme défauts*. Dans la première version (v3), elles étaient données à PatchCore comme
images « normales », ce qui n'avait pas de sens.

**Aucun réglage n'a été fait en regardant le test** : tous les paramètres ont été fixés à l'avance
dans `configs/protocol.yaml`.

### Étape 3 : les trois régimes (le cœur de l'expérience)

| Régime | Ce qu'on donne au programme | Pourquoi |
|---|---|---|
| **R1 : réel seul** | Pièces normales + 3 vrais défauts par type connu | La référence de base |
| **R2 : + augmentation classique** | R1 + **120** copies modifiées des vrais défauts (rotation, décalage, luminosité, flou) | La méthode simple et ancienne à battre |
| **R3 : + synthétique** | R1 + **120** défauts **générés par Stable Diffusion** | L'idée qu'on teste |

- **Pourquoi 120 dans les deux cas ?** Pour que la comparaison soit juste : même quantité d'images
  ajoutées.
- **Pourquoi pas de miroir dans R2 ?** Retourner une photo de câble inverse l'ordre des fils, ce
  qui crée artificiellement un défaut (`cable_swap`). C'était une erreur de la v3.

**Comment sont générés les défauts (R3) :** on prend une photo normale, on choisit une zone sur la
pièce, et on demande à Stable Diffusion « dessine une rayure / un fil coupé ici ». Le reste de
l'image est gardé intact. Les consignes ne citent **jamais** les types rares, pour ne pas tricher.

### Étape 4 : les ablations (retirer un élément pour comprendre d'où vient l'effet)

| Ablation | Ce qu'on fait | La question posée |
|---|---|---|
| **PatchCore seul** | Aucun exemple de défaut | Les exemples de défauts aident-ils tout court ? |
| **Tête seule** | Sans PatchCore | La combinaison des deux est-elle utile ? |
| **Synthétique seul** | Uniquement les images générées, sans vrais défauts | Les images générées suffisent-elles à elles seules ? |
| **Dose 30 / 60 / 120** | On fait varier le nombre d'images générées | Plus on en ajoute, mieux c'est, ou pire ? |
| **Sans quasi-copies** | On retire les images qui ressemblent trop aux vrais défauts | Les copies sont-elles la cause du problème ? |
| **Témoin « surface intacte »** | Mêmes photos, mêmes zones, mais on demande « surface propre, sans défaut » | **L'IA dessine-t-elle vraiment un défaut ?** |

Le **témoin** est l'expérience la plus importante :
- Si R3 (consigne « défaut ») donne **les mêmes résultats** que le témoin (consigne « intact »),
  alors le mot « défaut » n'a rien changé.
- Cela voudrait dire que l'IA n'a pas dessiné de défaut.

**Une analyse ajoutée après coup (déclarée honnêtement) :** en regardant les images, on a vu que
beaucoup ne changeaient presque rien. On a donc testé une version qui garde seulement les images
« visibles ». Elle est marquée **post hoc / exploratoire** dans l'article et dans l'amendement daté
du protocole, car elle n'était pas prévue au départ.

### Étape 5 : l'analyse des erreurs

On regarde **quels défauts sont ratés** et on les classe : petits ou grands, connus ou rares,
défauts locaux (rayure) ou défauts « logiques » (fils inversés), et fausses alarmes sur des pièces
normales.

**Pourquoi :** les directives disent qu'une typologie des erreurs vaut plus qu'un point de
performance.

---

## 7. Les résultats obtenus

### Résultat 1 : les images générées n'aident pas (RQ1 : NON)

AUPRO sur les défauts **rares** (moyenne sur 3 graines) :

| | R1 réel | R2 aug. classique | R3 synthétique |
|---|---|---|---|
| cable | 0,947 | 0,949 | **0,923** ↓ |
| transistor | 0,987 | 0,989 | 0,982 |
| screw | 0,934 | 0,918 | **0,850** ↓↓ |

- R3 **n'améliore jamais** la détection.
- Elle **l'empire nettement** sur screw (−0,086 d'AUROC image) et sur cable (−0,024 d'AUPRO).
- Elle fait **moins bien que l'augmentation classique** dans les 3 catégories (de −0,1 % à −8,3 %).

### Résultat 2 : ce ne sont pas des copies (RQ2 : NON)

- Images générées : **0 à 3 %** de quasi-copies.
- Copies augmentées (R2), qui *sont* des copies : **15 à 40 %**. La mesure fonctionne donc bien.
- Donc l'IA ne recopie pas les défauts connus.

### Résultat 3 : ce ne sont pas des défauts non plus (le résultat clé)

- Le **témoin « surface intacte »** donne **exactement les mêmes résultats** que R3, aucune
  différence significative. Même FID (par exemple 86,1 contre 86,2 sur screw) et même KID.
- Dans la zone demandée, l'image « défaut » est presque identique à l'image « intacte ». Sur
  transistor, 69 % des images générées ne changent presque rien.
- **Explication :** Stable Diffusion n'a jamais appris à quoi ressemble un défaut industriel. Quand
  on lui demande une rayure, il redessine simplement une surface **normale**.
- Comme on dit au programme « ici, c'est un défaut » alors que c'est une surface normale, on lui
  **apprend des erreurs** : c'est le **bruit d'étiquette**. Résultat : il rate plus de défauts et
  déclenche plus de fausses alarmes.

### Ce que confirment les ablations

- **Dose :** sur screw, 30 images générées suffisent déjà à faire chuter les résultats
  (0,969 → 0,896).
- **Synthétique seul :** moins bon que de ne rien ajouter du tout.
- **Retirer les quasi-copies :** ne change rien, donc la copie n'est pas le problème.
- **Tête seule :** nettement moins bonne que la combinaison avec PatchCore.

### L'analyse des erreurs

| Taux d'erreur | R1 | R2 | R3 |
|---|---|---|---|
| Défauts rares ratés | 7,2 % | 11,1 % | **14,5 %** |
| Défauts connus ratés | 0,7 % | 0,8 % | **7,8 %** |
| Fausses alarmes | 4,2 % | 1,7 % | **7,0 %** |

- Les **très petits défauts** sont ratés dans tous les régimes (20 à 26 %). C'est une limite du
  détecteur, pas de la diffusion.
- Sur screw, R3 déclenche des fausses alarmes sur **13,8 %** des vis normales.

---

## 8. Conclusion

> **Les défauts générés par Stable Diffusion, sans adaptation, ne sont ni utiles ni des copies :
> ce sont des surfaces normales étiquetées « défaut », ce qui trompe le détecteur.**

**Limite principale :** on a utilisé Stable Diffusion **sans l'entraîner** sur des défauts. Les
méthodes récentes qui l'adaptent d'abord avec quelques vrais défauts (par exemple avec LoRA)
pourraient mieux marcher. C'est la perspective naturelle du travail.

**La leçon de méthode :** les mesures de qualité d'image (FID, KID, couverture) donnaient des
scores corrects et **n'ont pas vu le problème**. Seul le **témoin** l'a révélé.

---

## 9. Pourquoi les résultats diffèrent de la première version (v3)

| Dans la v3 | Problème | Dans la refonte |
|---|---|---|
| R2 abîmé par un bruit fort et des miroirs | Baseline pas « correctement réglée » ; R3 la battait facilement | R2 honnête, qui égale ou bat R1 |
| Synthétiques donnés comme images **normales** à PatchCore | Ils n'avaient presque aucun effet, d'où R3 ≈ R1 | Synthétiques utilisés **comme défauts** |
| bottle à 1,000 | Aucune marge pour mesurer un gain | screw à la place |
| Duplication à 100 % pour tout le monde | Mesure inutilisable | Seuil calibré + témoin positif |
| Notebook ne reproduisant pas R3 | Pas reproductible | Une seule commande |

Le constat commun reste « R3 ne bat pas R1 ». Les deux conclusions positives de la v3 (« R3 bat
R2 », « la diffusion apporte une variation utile ») venaient de ces biais, pas de la diffusion.
