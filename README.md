# Prompt Master

Un mod pour Claude qui réécrit ton prompt brouillon en un prompt plus clair, en un clic, avant que tu l'envoies.

## Ce qu'il fait

1. **Un bouton « ✦ Prompt Master »** dans la bande juste au-dessus de la zone de saisie. La commande `/prompt-master ton brouillon` fait la même chose au clavier.
2. **Il pose des questions seulement si ça compte.** S'il manque une information importante (pour qui, quel résultat, quel format), il pose jusqu'à 3 questions courtes, une à la fois, avec des réponses à cliquer, un choix « Skip » et une réponse libre. Si ton brouillon est déjà clair, il n'en pose aucune.
3. **Il réécrit sans rien inventer.** Même langue, même intention, tes propres mots quand ils fonctionnent. Une grosse demande est structurée (rôle, tâche, contexte, format, contrôle qualité), une petite reste courte. Ce qui est encore inconnu apparaît comme `[fill this in: ...]`.
4. **Tu décides avant que ton texte soit touché.** Le nouveau prompt s'affiche dans un panneau, au-dessus de ton original, avec une ligne qui dit ce qui a changé et pourquoi.
   - **Use this** : le met dans la zone de saisie. Tu peux encore le modifier, puis tu envoies toi-même.
   - **Edit** : écris ce qu'il faut changer (« plus court », « ton plus formel ») et il réécrit.
   - **Keep mine** : ferme le panneau, ton brouillon reste tel quel.
5. **Undo** remet ton texte d'origine après un « Use this ».

Rien n'est jamais envoyé automatiquement. La réécriture passe par des appels au modèle de ta session, qui comptent dans ton utilisation. Là où aucun panneau ne peut s'afficher, le nouveau prompt va directement dans la zone de saisie, avec Undo.

## Dans un fil de projet

Un fil de projet n'a ni le bouton ni le panneau, et Claude n'y exécute aucune commande de mod (un message écrit dans un projet est refusé avec « isn't available to a relay participant », avant même que Claude le lise). Depuis la version 0.3.0, le mod s'y prend autrement :

1. Tu écris `/prompt-master ton brouillon` dans le fil.
2. Claude lit ton brouillon avec ce qu'il sait déjà du projet, et te pose jusqu'à 3 questions seulement si ça compte.
3. Il répond dans le fil avec le prompt amélioré et une ligne sur ce qui a changé.
4. Tu choisis : **Use this**, **Edit** ou **Keep mine**. Le travail commence seulement après ton choix.

Le mod remplace le message `/prompt-master ...` qui ouvre un fil par ton brouillon et la méthode à suivre (`session.receive`). Le skill `prompt-master:prompt-master` (`skills/prompt-master/SKILL.md`) décrit la même méthode pour un `/prompt-master` écrit plus loin dans un fil.

## Installation

Dans l'application de bureau : clique sur **+** à côté de la zone de saisie, puis **Plugins**, **Add marketplace** avec `charlesantoinegarneau/prompt-master`, puis **Add plugin**.

Dans une session terminal :

```
/plugin install prompt-master --marketplace charlesantoinegarneau/prompt-master
```

Depuis un shell :

```
claude plugin install prompt-master --marketplace charlesantoinegarneau/prompt-master
```

Réponds `y` pour ajouter le marketplace, puis choisis la portée (utilisateur, pour l'avoir dans toutes tes sessions).

## Fichiers

- `.claude-plugin/plugin.json` : la fiche du mod
- `.claude-plugin/marketplace.json` : rend ce dépôt installable
- `hooks/register.tsx` : le code
- `skills/prompt-master/SKILL.md` : la méthode que Claude suit dans un fil de projet
- `types/index.d.ts` : les valeurs que le mod garde en mémoire
- `tests/` : les tests (`claude plugin test .`)
