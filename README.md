# Optimiser autrement : CP, NeurOptimiser et HBO

Présentation interactive d'optimisation combinatoire (présentation 2) comparant **une méthode exacte** et **deux métaheuristiques récentes**, avec des simulations animées.

| Approche | Type | Idée clé |
|---|---|---|
| **Programmation par contraintes (CP)** | Méthode exacte | Décrire le problème par des variables, des domaines et des contraintes, puis propager (Forward Checking) pour anticiper l'échec. |
| **NeurOptimiser** | Métaheuristique | Agents autonomes inspirés des neurones, avec deux modèles de neurone. |
| **HBO (Hannibal Barca Optimizer)** | Métaheuristique | Deux armées et trois phases calquées sur la stratégie d'Hannibal : exploration, puis exploitation autour de l'optimum. |

## Auteurs

Mohamed Affes et Mayssa Ben M'rad

## Utilisation

Aucune installation n'est nécessaire. Il suffit d'ouvrir `index.html` dans un navigateur (connexion Internet utile pour charger les polices Google Fonts).

```bash
git clone https://github.com/MohamedAffes0/cp-neuroptimiser-hbo.git
cd cp-neuroptimiser-hbo
xdg-open index.html
```

### Raccourcis clavier

| Touche | Action |
|---|---|
| `→`, `Espace`, `Entrée`, `PageDown` | Étape ou diapositive suivante |
| `←`, `Retour arrière`, `PageUp` | Étape ou diapositive précédente |
| `N` | Afficher ou masquer les notes de l'orateur |

## Structure

```
.
├── index.html        # Les diapositives (32 slides)
└── assets/
    ├── deck.js       # Moteur de présentation (navigation, étapes, notes)
    ├── sims.js       # Simulations animées des algorithmes
    └── style.css     # Styles
```

## Contenu

1. **Programmation par contraintes** : variables, domaines, contraintes, propagation, Forward Checking sur une coloration de graphe, atouts et limites.
2. **NeurOptimiser** : inspiration neuronale, modèles de neurone, agents autonomes, performances et pistes d'amélioration.
3. **Hannibal Barca Optimizer** : principe, trois phases, convergence autour de l'optimum, résultats et limites.
4. **Synthèse** : trois approches, trois usages. Le bon outil dépend du problème.
