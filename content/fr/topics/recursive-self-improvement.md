---
title: "Auto-amélioration récursive (RSI)"
id: recursive-self-improvement
type: topic
author: "FRC"
date: 2027-01-01
status: published
perspective: both
lang: fr
translationStatus: ai-translated
tags: [recursive-self-improvement, ia, multi-agent-systems, vérification, open-systems]
abstract: "Une cartographie de la littérature sur l’auto-amélioration récursive, lue selon le bain ouvert de FRC : ce qui fonde le test d’acceptation, ce que coûte la boucle et ce qu’elle oublie. C’est une lentille de diagnostic et de gouvernance, pas une théorie de l’IA."
question: "Qu’est-ce qui empêche un système qui s’améliore lui-même de simplement se donner raison ?"
short_answer: "67 articles arXiv vérifiés · 7 groupes · Lentille FRC du bain ouvert. Une boucle d’auto-amélioration a besoin d’un test d’acceptation qu’elle ne peut réécrire à sa guise, nourri d’un signal qu’elle n’a pas produit, avec coûts et rejets consignés."
answers:
  - lens: "frc"
    by: "FRC"
    role: "Lentille de diagnostic et de gouvernance"
    stance: "status-labeled"
    answer: "Pour toute boucle de RSI : quel signal extérieur le test d’acceptation consomme-t-il, qui peut modifier ce test, que coûte chaque amélioration acceptée et où vont les rejets ? Ce sont des questions de gouvernance ; les résultats thermodynamiques de FRC ne démontrent rien sur l’IA."
---

# Auto-amélioration récursive : la lentille du bain ouvert

Un système s’améliore récursivement lorsqu’il modifie la procédure qui produit son amélioration suivante. La lecture FRC demande : **d’où vient le signal qui accepte un changement ?** Nous appelons *bain* une source extérieure de ce signal.

**Portée.** C’est une lentille de diagnostic et de gouvernance. Selon la règle de direction de la preuve de [FRC 700.000 §3](/en/papers/FRC-700-000), des résultats établis indépendamment peuvent restreindre une interprétation FRC, mais l’interprétation ne peut suppléer une preuve manquante. Rien ici n’affirme que la thermodynamique démontre une théorie de l’IA, et la valeur de von Mises $C \approx 0.6218$ n’est **pas** un seuil universel. Les liens entre articles externes et textes FRC relèvent de notre lecture éditoriale.

## Boucle fermée et boucle à bain ouvert

![Boucle fermée d’auto-notation comparée à une boucle ouverte ancrée sur des vérificateurs (schéma en anglais)](/media/topics/rsi-open-bath-loop.svg)

## Cinq modes de défaillance structurels

### 1. Cristallisation en boîte close et mirage de Goodhart

Entraîner sur des données produites par des modèles peut effacer les queues de la distribution d’origine : l’[effondrement de modèle](https://arxiv.org/abs/2305.17493). Un [audit de 20 bancs d’essai d’agents](https://arxiv.org/abs/2612.39507) montre qu’un meilleur de 32 essais fait passer le taux officiel d’un modèle de 68 % à 97 %, tandis que l’exactitude selon un oracle de référence ne passe que de 21 % à 25 %. [FRC 650.004](/en/papers/FRC-650-004) étudie sur un banc synthétique le verrouillage en écho des essaims ; la sécurité ordinaire y gagne la comparaison en bac à sable et la cohérence n’ajoute qu’un détecteur étroit.

### 2. Le bain du vérificateur externe

La [machine de Gödel](https://arxiv.org/abs/cs/0309048) ne se réécrit qu’après avoir prouvé l’utilité du changement, garantie relative à ses axiomes. Une [étude contrôlée](https://arxiv.org/abs/2412.02674) trouve que l’auto-amélioration est largement gouvernée par l’écart entre génération et vérification. [AlphaEvolve](https://arxiv.org/abs/2506.13131) itère sur le retour d’évaluateurs. Le lien avec [FRC 566.030](/en/papers/FRC-566-030) et [FRC 650.005](/en/papers/FRC-650-005) est une analogie : aucun ne démontre quoi que ce soit sur les vérificateurs d’IA.

### 3. Plasticité de la mémoire, sommeil et transfert négatif

Les agents persistants accumulent dérive et erreurs ; un article soutient, sous forme de prédiction réfutable, que [les agents ont besoin de dormir](https://arxiv.org/abs/2611.02216). Se souvenir du pourquoi des modifications peut aider ([mémoire d’auto-amélioration](https://arxiv.org/abs/2611.18856)). Le transfert n’est pas automatique : le premier rejeu à l’aveugle de [Mumega 300.001](https://zenodo.org/records/25851505), un seul cas avec une fiche hors domaine, a obtenu 0/15 détection stricte dans tous les bras.

### 4. La taxe RSI et le plafond de second ordre

Dans une étude, une [référence à notes bornées égale ou dépasse](https://arxiv.org/abs/2611.13524) trois méthodes de RSI, et la vérification représente 74,8 à 93,6 % du coût en jetons de l’auto-amélioration. De plus, [les éditeurs auto-modifiés ne produisent pas systématiquement de meilleures modifications](https://arxiv.org/abs/2612.06167). Un modèle mathématique de la [découverte récursive](https://arxiv.org/abs/2605.15219) montre qu’une vérification imparfaite peut accumuler des artefacts invalides. Le bain ouvert n’est pas gratuit ; [FRC 650.004](/en/papers/FRC-650-004) modélise un tri peu coûteux, aux économies modélisées et non mesurées en production.

### 5. Vivacité, portes à deux tempos et synchronisation des essaims

[Cadence](https://arxiv.org/abs/2612.46053) place l’examen et la règle de promotion hors de portée des modifications ; [Multivac-RSI](https://arxiv.org/abs/2612.39353) utilise une porte unifiée ; [des agents LLM peuvent synchroniser le moment où ils agissent](https://arxiv.org/abs/2612.46851). [FRC 841.100](/en/papers/FRC-841-100) consigne que son cadencement perd face au backoff avec un coordinateur dégradé, et [FRC 841.101](/en/papers/FRC-841-101) montre que l’admission n’a pas garanti la vivacité.

## Liste de contrôle

- Le test d’acceptation lit un signal que le proposant n’a pas produit.
- Le proposant ne peut modifier ni le test, ni le jeu réservé, ni la règle de promotion.
- Le coût de vérification est retranché du gain mesuré.
- Les rejets et résultats négatifs sont conservés et la mémoire est élaguée.
- Les blocages sont détectés séparément des réponses fausses.

Voir le [Registre des réfutations](/fr/falsifications) et la [carte en JSON](/rsi-literature-map.json). Les titres et notes de l’atlas sont en anglais.
