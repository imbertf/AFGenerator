export const SECTIONS_DATA = [
  {
    id: "presentation",
    group: "Général",
    title: "Présentation du projet",
    level: 1,
    type: "static",
    required: true,
    enabled: true,
    content:
      "Ce document présente l'analyse fonctionnelle du WMS mis en place pour {{client_name}}. Il décrit les processus logistiques configurés dans le cadre du projet {{project_name}}, démarré le {{date}}.\n\nL'objectif est de formaliser les choix de paramétrage retenus afin de servir de référence tout au long du projet.",
  },
  {
    id: "reception_generale",
    group: "Réception",
    title: "Réception des marchandises",
    level: 1,
    type: "editable",
    required: false,
    enabled: true,
    content:
      "La réception des marchandises constitue le premier maillon de la chaîne logistique de {{client_name}}. Elle couvre l'ensemble des opérations depuis l'arrivée du transporteur jusqu'à la mise en stock des articles.\n\nChaque réception donne lieu à la création d'un Avis de Réception (AR) dans le WMS, permettant le suivi en temps réel des flux entrants.",
    table: {
      headers: ["Étape", "Action", "Responsable"],
      rows: [
        ["1", "Contrôle du bon de livraison", "Agent de réception"],
        ["2", "Déchargement et comptage", "Cariste"],
        ["3", "Contrôle qualité", "Responsable qualité"],
        ["4", "Mise en stock / affectation emplacement", "WMS automatique"],
      ],
    },
  },
  {
    id: "preparation_commandes",
    group: "Expédition",
    title: "Préparation des commandes",
    level: 1,
    type: "editable",
    required: false,
    enabled: true,
    content:
      "La préparation des commandes pour {{client_name}} est pilotée par le WMS selon une logique de vagues de préparation. Les préparateurs reçoivent leurs missions sur terminaux mobiles et sont guidés par le système jusqu'à chaque emplacement.\n\nLe mode de préparation retenu est la préparation par commande (pick to order), avec une option de préparation par vague activable selon les volumes.",
    table: {
      headers: ["Mode", "Description", "Activé"],
      rows: [
        ["Pick to order", "Préparation commande par commande", "Oui"],
        ["Pick to wave", "Regroupement par vagues", "Optionnel"],
        ["Pick to light", "Guidage lumineux en zone picking", "Non"],
      ],
    },
  },
  {
    id: "Stockage",
    group: "Stockage",
    title: "Gestion du stock",
    level: 1,
    type: "editable",
    required: false,
    enabled: true,
    content:
      "La gestion du stock pour {{client_name}} est pilotée par le WMS selon des stratégies de rangement. Les articles sont affectés à des emplacements en fonction de leur rotation et de leur typologie.\n\nLe WMS gère les règles de stockage, les inventaires et les mouvements de stock en temps réel pour garantir la disponibilité des produits.",
    table: {
      headers: ["Mode", "Description", "Activé"],
      rows: [
        ["Rotation ABC", "Optimisation du rangement en fonction de la rotation des articles", "Non"],
        ["Dangerosité", "Empêcher le rangement de produits dangereux dans les zones non autorisées", "A définir"],
      ],
    },
  },
];

export const DEFAULT_VARS = {
  client_name: " ",
  project_name: " ",
  date: new Date().toLocaleDateString("fr-FR"),
  version: "1.0",
  author: " ",
};
