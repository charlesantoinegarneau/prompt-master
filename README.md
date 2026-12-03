# Prompt Master

Un mod pour Claude qui réécrit ton prompt brouillon en un prompt plus clair, en un clic, avant que tu l'envoies.

## Ce qu'il fait

- Ajoute un bouton **✨ Prompt Master** dans la bande juste au-dessus de la zone de saisie.
- Au clic, il lit le brouillon, le réécrit (même langue, même intention, rien d'inventé) et remplace le texte de la zone de saisie. Rien n'est envoyé : tu relis, tu ajustes, puis tu envoies toi-même.
- Quand une information importante manque, il laisse un [espace entre crochets] à compléter plutôt que de deviner.
- Un bouton **Undo** remet ton texte d'origine.
- La commande `/prompt-master ton brouillon` fait la même chose au clavier.

La réécriture passe par un appel au modèle de ta session, qui compte dans ton utilisation.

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
- `types/index.d.ts` : les valeurs que le mod garde en mémoire
- `tests/` : les tests (`claude plugin test .`)
