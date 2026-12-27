import { ReactionModel, BacQuestion } from '../types/chemistry';

export const REAL_REACTIONS: ReactionModel[] = [
  // --- TRANSFORMATIONS LENTES ---
  {
    id: 'h2o2_i_minus',
    name: "Oxydation des ions iodure par l'eau oxygénée",
    type: 'lente',
    equation: 'H₂O₂(aq) + 2I⁻(aq) + 2H₃O⁺(aq) ⟶ I₂(aq) + 4H₂O(l)',
    description: "C'est la réaction phare du programme de 2ème BAC. En milieu acide, le peroxyde d'hydrogène oxyde lentement les ions iodure incolores pour former du diiode (I₂) en solution aqueuse.",
    observation: "Le mélange réactionnel initialement incolore prend progressivement une teinte jaune pâle, puis ambrée, et enfin brun foncé intense due à la formation du diiode I₂.",
    durationRange: "Quelques minutes (3 à 25 min selon T et C)",
    durationSeconds: 180,
    reactants: ['H₂O₂', 'I⁻', 'H₃O⁺'],
    products: ['I₂', 'H₂O'],
    spectatorIons: ['K⁺', 'SO₄²⁻'],
    colorStart: '#f8fafc',
    colorEnd: '#78350f',
    particleEffect: 'color_shift',
    bacContext: "Réaction classique étudiée par spectrophotométrie (mesure de l'absorbance A de I₂ à λ = 460 nm) ou par dosage volumétrique direct avec le thiosulfate de sodium (S₂O₃²⁻).",
    methodSuivi: "Spectrophotométrie (Absorbance A = k·[I₂]) ou Dosage par S₂O₃²⁻"
  },
  {
    id: 's2o8_i_minus',
    name: "Oxydation des ions iodure par les ions peroxodisulfate",
    type: 'lente',
    equation: 'S₂O₈²⁻(aq) + 2I⁻(aq) ⟶ 2SO₄²⁻(aq) + I₂(aq)',
    description: "Les ions peroxodisulfate S₂O₈²⁻ oxydent très lentement les ions I⁻ à température ambiante car deux anions de même signe se repoussent électrostatiquement (barrière coulombienne).",
    observation: "Coloration jaune puis brune graduelle du diiode I₂. Accélérée de façon spectaculaire par l'ajout d'ions fer (II) Fe²⁺ ou fer (III) Fe³⁺ comme catalyseur.",
    durationRange: "10 à 40 minutes à 20°C",
    durationSeconds: 300,
    reactants: ['S₂O₈²⁻', 'I⁻'],
    products: ['SO₄²⁻', 'I₂'],
    spectatorIons: ['Na⁺', 'K⁺'],
    colorStart: '#f8fafc',
    colorEnd: '#854d0e',
    particleEffect: 'color_shift',
    bacContext: "Souvent rencontrée dans les épreuves du Bac National pour illustrer la catalyse homogène par les ions Fe²⁺/Fe³⁺ (catalyse redox à deux étapes).",
    methodSuivi: "Conductimétrie (variation de conductivité σ due au remplacement de S₂O₈²⁻ et I⁻ par SO₄²⁻) ou Spectrophotométrie"
  },
  {
    id: 'thiosulfate_acid',
    name: "Dismutation des ions thiosulfate en milieu acide",
    type: 'lente',
    equation: 'S₂O₃²⁻(aq) + 2H₃O⁺(aq) ⟶ S(s) + SO₂(aq) + 3H₂O(l)',
    description: "En milieu acide, l'ion thiosulfate se dismute lentement pour donner du soufre élémentaire solide colloïdal S(s) et du dioxyde de soufre dissous SO₂.",
    observation: "La solution limpide devient progressivement opaque et laiteuse (jaune-blanchâtre). Lors du TP officiel, on mesure le temps nécessaire pour que la croix noire tracée sur du papier sous le bécher devienne invisible !",
    durationRange: "30 secondes à 5 minutes selon [H₃O⁺] et T",
    durationSeconds: 120,
    reactants: ['S₂O₃²⁻', 'H₃O⁺'],
    products: ['S (solide colloïdal)', 'SO₂', 'H₂O'],
    spectatorIons: ['Na⁺', 'Cl⁻'],
    colorStart: '#f1f5f9',
    colorEnd: '#fef08a',
    particleEffect: 'precipitate',
    bacContext: "Expérience culte de TP de Terminale BIOF : méthode de la croix cachée pour comparer visuellement l'influence de la température et de la concentration.",
    methodSuivi: "Turbidimétrie / Chronométrage de la disparition de la mire noire"
  },
  {
    id: 'caco3_hcl',
    name: "Attaque de la craie / marbre (CaCO₃) par l'acide chlorhydrique",
    type: 'lente',
    equation: 'CaCO₃(s) + 2H₃O⁺(aq) ⟶ Ca²⁺(aq) + CO₂(g) + 3H₂O(l)',
    description: "Réaction hétérogène (solide-liquide). L'attaque acide produit un dégagement gazeux de dioxyde de carbone CO₂. La cinétique dépend fortement de l'état de division (surface de contact) du calcaire.",
    observation: "Effervescence continue de bulles de gaz CO₂. Avec de la poudre fine, le dégagement est intense et rapide ; avec un gros bloc de marbre, la réaction prend des dizaines de minutes.",
    durationRange: "1 min (poudre) à 30 min (gros bloc)",
    durationSeconds: 150,
    reactants: ['CaCO₃(s)', 'H₃O⁺(aq)'],
    products: ['Ca²⁺', 'CO₂(g)', 'H₂O'],
    spectatorIons: ['Cl⁻'],
    colorStart: '#e2e8f0',
    colorEnd: '#cbd5e1',
    particleEffect: 'bubbles',
    bacContext: "Exercice type Bac pour le suivi temporel par pressiométrie (mesure de la surpression ΔP de CO₂ dans un flacon fermé) ou par mesure du volume de gaz V(CO₂) dégagé.",
    methodSuivi: "Pressiométrie (loi des gaz parfaits ΔP·V = n(CO₂)·R·T) ou Pesée (perte de masse)"
  },
  {
    id: 'corrosion_iron',
    name: "Corrosion du fer métallique (Formation de la rouille)",
    type: 'lente',
    equation: '4Fe(s) + 3O₂(g) + 6H₂O(l) ⟶ 4Fe(OH)₃(s) ⟶ 2Fe₂O₃·3H₂O',
    description: "Transformation chimique naturelle très lente. En présence d'air humide et d'électrolytes (ions Na⁺, Cl⁻ dans l'eau de mer), le fer s'oxyde lentement pour former un dépôt poreux d'oxyde de fer hydraté.",
    observation: "Apparition graduelle de flocons brun-rouille à la surface du métal après plusieurs jours ou semaines. Accélérée par la température et la salinité.",
    durationRange: "Plusieurs jours à plusieurs mois",
    durationSeconds: 600,
    reactants: ['Fe(s)', 'O₂', 'H₂O'],
    products: ['Fe₂O₃·3H₂O (Rouille)'],
    spectatorIons: ['Na⁺', 'Cl⁻'],
    colorStart: '#94a3b8',
    colorEnd: '#b45309',
    particleEffect: 'precipitate',
    bacContext: "Exemple parfait d'une transformation très lente non souhaitée qu'on cherche à ralentir (peintures antirouille, galvanisation, protection cathodique par anode sacrificielle).",
    methodSuivi: "Gravimétrie (mesure de la prise de masse) ou Perte d'épaisseur"
  },

  // --- TRANSFORMATIONS RAPIDES ---
  {
    id: 'ag_cl_precipitate',
    name: "Précipitation du chlorure d'argent",
    type: 'rapide',
    equation: 'Ag⁺(aq) + Cl⁻(aq) ⟶ AgCl(s)',
    description: "Dès que l'on verse quelques gouttes d'une solution de nitrate d'argent (Ag⁺ + NO₃⁻) dans une solution de chlorure de sodium (Na⁺ + Cl⁻), un précipité blanc apparaît instantanément.",
    observation: "Formation quasi-instantanée (en quelques millisecondes) d'un précipité blanc floconneux qui noircit lentement à la lumière ultraviolette.",
    durationRange: "< 0,05 seconde (Quasi-instantanée)",
    durationSeconds: 1,
    reactants: ['Ag⁺', 'Cl⁻'],
    products: ['AgCl(s) (Précipité blanc)'],
    spectatorIons: ['Na⁺', 'NO₃⁻'],
    colorStart: '#f8fafc',
    colorEnd: '#ffffff',
    particleEffect: 'precipitate',
    bacContext: "Définition stricte du Bac : la transformation s'effectue en une durée trop courte pour qu'on puisse suivre son évolution à l'œil nu ou avec les instruments de mesure usuels.",
    methodSuivi: "Non mesurable en TP usuel (méthode du flux bloqué en laboratoire de recherche)"
  },
  {
    id: 'acid_base_neutralization',
    name: "Neutralisation acido-basique avec indicateur coloré",
    type: 'rapide',
    equation: 'H₃O⁺(aq) + HO⁻(aq) ⟶ 2H₂O(l)',
    description: "Le transfert de proton entre l'ion oxonium H₃O⁺ et l'ion hydroxyde HO⁻ est extrêmement rapide en solution aqueuse (vitesse limitée uniquement par la diffusion des ions).",
    observation: "Dès qu'une goutte de soude (HO⁻) tombe dans une solution acide en présence de phénolphtaléine, la coloration passe instantanément de l'incolore au rose fuchsia dès que le pH dépasse 8,2.",
    durationRange: "< 1 milliseconde à l'échelle moléculaire",
    durationSeconds: 1,
    reactants: ['H₃O⁺', 'HO⁻'],
    products: ['2 H₂O'],
    spectatorIons: ['Na⁺', 'Cl⁻'],
    colorStart: '#f43f5e',
    colorEnd: '#f8fafc',
    particleEffect: 'color_shift',
    bacContext: "Condition indispensable pour tout titrage acido-basique : la réaction support du dosage doit être TOTALE et RAPIDE.",
    methodSuivi: "pH-métrie instantanée"
  },
  {
    id: 'pbi2_golden_rain',
    name: "Précipitation de l'iodure de plomb (« Pluie d'or »)",
    type: 'rapide',
    equation: 'Pb²⁺(aq) + 2I⁻(aq) ⟶ PbI₂(s)',
    description: "La réaction entre les ions plomb Pb²⁺ et les ions iodure I⁻ produit instantanément un précipité jaune doré très dense et éclatant.",
    observation: "Dès la mise en contact des deux solutions incolores, une nuée de paillettes or jaune étincelantes emplit le récipient en un clin d'œil.",
    durationRange: "< 0,1 seconde",
    durationSeconds: 1,
    reactants: ['Pb²⁺', 'I⁻'],
    products: ['PbI₂(s) (Jaune d\'or)'],
    spectatorIons: ['K⁺', 'NO₃⁻'],
    colorStart: '#f8fafc',
    colorEnd: '#facc15',
    particleEffect: 'precipitate',
    bacContext: "Exemple visuel spectaculaire souvent utilisé pour illustrer la notion de transformation rapide par formation de précipité.",
    methodSuivi: "Instantané"
  },
  {
    id: 'mg_o2_combustion',
    name: "Combustion vive du ruban de magnésium",
    type: 'rapide',
    equation: '2Mg(s) + O₂(g) ⟶ 2MgO(s)',
    description: "Dès que l'on amorce la réaction avec une flamme, le magnésium brûle vivement dans l'air avec une flamme blanche éblouissante en produisant de l'oxyde de magnésium.",
    observation: "Émission instantanée d'une lumière blanche intense quasi-aveuglante et d'une fumée blanche d'oxyde de magnésium MgO en quelques secondes.",
    durationRange: "1 à 3 secondes",
    durationSeconds: 2,
    reactants: ['Mg(s)', 'O₂(g)'],
    products: ['MgO(s) (Poudre blanche)'],
    colorStart: '#94a3b8',
    colorEnd: '#ffffff',
    particleEffect: 'flash',
    bacContext: "Illustration des combustions vives : réactions d'oxydoréduction explosives ou ultrarapides avec fort dégagement thermique et lumineux.",
    methodSuivi: "Pyrométrie optique ultra-rapide"
  }
];

export const BAC_QUIZ_QUESTIONS: BacQuestion[] = [
  {
    id: 1,
    category: 'définition',
    question: "Quelle est la définition exacte d'une transformation chimique rapide au programme de 2ème BAC ?",
    options: [
      "Une réaction dont l'avancement final xf est atteint en moins d'une heure.",
      "Une transformation dont l'évolution s'effectue en une durée trop courte pour qu'on puisse la suivre à l'œil nu ou avec les instruments usuels de laboratoire.",
      "Une réaction dont le taux d'avancement final τ = 1.",
      "Une réaction qui libère une grande quantité de chaleur."
    ],
    correctIndex: 1,
    explanation: "Conforme à la définition officielle du programme 2ème BAC BIOF : Une transformation est dite rapide si elle semble instantanée, sa durée étant inférieure au temps de réponse de l'œil ou des capteurs classiques (fraction de seconde).",
    bacYearReference: "Conforme aux Recommandations Pédagogiques Officielles 2022-2024"
  },
  {
    id: 2,
    category: 'facteurs_cinétiques',
    question: "Comment interprète-t-on l'influence de la température sur la vitesse d'une réaction à l'échelle microscopique ?",
    options: [
      "La température modifie les coefficients stœchiométriques de l'équation bilan.",
      "L'augmentation de la température augmente l'agitation thermique, la fréquence des collisions et la proportion de chocs efficaces ayant une énergie supérieure à l'énergie d'activation.",
      "La température augmente la valeur de l'avancement maximal xmax.",
      "La température détruit les réactifs limitants."
    ],
    correctIndex: 1,
    explanation: "Au niveau microscopique, élever la température T augmente l'énergie cinétique moyenne des molécules (Ec = 3/2 kT). Les chocs entre molécules sont donc plus fréquents et plus violents, augmentant le nombre de chocs efficaces par seconde.",
    bacYearReference: "Bac National SM/PC - Question Récurrente"
  },
  {
    id: 3,
    category: 'exploitation_graphe',
    question: "Par définition, le temps de demi-réaction t₁/₂ est :",
    options: [
      "La moitié de la durée totale de la réaction : t₁/₂ = t_final / 2.",
      "Le temps nécessaire pour que la vitesse volumique de la réaction soit divisée par deux.",
      "La durée au bout de laquelle l'avancement de la réaction est égal à la moitié de sa valeur finale : x(t₁/₂) = x_f / 2.",
      "Le temps pour que la moitié des réactifs soient ajoutés dans le bécher."
    ],
    correctIndex: 2,
    explanation: "Attention au piège classique ! t₁/₂ n'est JAMAIS égal à la moitié du temps total (car la réaction ralentit continuellement). Par définition rigoureuse : x(t₁/₂) = x_f / 2.",
    bacYearReference: "Bac Session Normale 2021 & 2023 - Filière PC"
  },
  {
    id: 4,
    category: 'facteurs_cinétiques',
    question: "Quel est l'effet de l'ajout d'un catalyseur sur une transformation lente ?",
    options: [
      "Il augmente l'avancement maximal xmax et rend la réaction totale.",
      "Il accélère la réaction en diminuant la durée d'évolution, sans modifier ni xf ni la composition du système à l'état final.",
      "Il augmente la température du milieu de manière permanente.",
      "Il participe à l'équation bilan globale comme produit final."
    ],
    correctIndex: 1,
    explanation: "Un catalyseur est une substance qui augmente la vitesse d'une transformation sans être consommée dans le bilan global. Il ne change JAMAIS la valeur de xf ou xmax !",
    bacYearReference: "Bac Session Rattrapage 2022 - Filière SVT"
  },
  {
    id: 5,
    category: 'facteurs_cinétiques',
    question: "Dans un dosage volumétrique suivi au cours du temps, pourquoi réalise-t-on une 'trempe thermique' ?",
    options: [
      "Pour chauffer le milieu afin d'accélérer le virage de couleur.",
      "Pour détruire les impuretés dans le bécher.",
      "Pour refroidir brutalement le mélange dans de l'eau glacée afin de figer (bloquer) instantanément la réaction chimique.",
      "Pour augmenter le volume équivalent VE de la burette."
    ],
    correctIndex: 2,
    explanation: "La trempe thermique consiste à plonger l'échantillon prélevé dans un bain d'eau glacée (0°C) ou à ajouter de l'eau glacée. La température étant un facteur cinétique, ce refroidissement brutal bloque la réaction pour mesurer la composition à l'instant t précis du prélèvement.",
    bacYearReference: "Bac Session Normale 2020 - Filière PC/SVT"
  },
  {
    id: 6,
    category: 'exploitation_graphe',
    question: "Pourquoi la vitesse volumique de réaction v = (1/V)·(dx/dt) diminue-t-elle au cours du temps ?",
    options: [
      "Parce que la température du milieu diminue continuellement.",
      "Parce que les concentrations des réactifs diminuent au fur et à mesure de leur consommation, ce qui réduit la fréquence des chocs efficaces.",
      "Parce que le volume V augmente considérablement.",
      "Parce que les produits empoisonnent la réaction."
    ],
    correctIndex: 1,
    explanation: "Au cours de la transformation, les réactifs sont consommés, donc leurs concentrations [A] et [B] diminuent. Or la concentration est un facteur cinétique : moins il y a de réactifs par unité de volume, moins il y a de chocs entre eux par seconde. La vitesse tend donc vers 0.",
    bacYearReference: "Bac Session Normale 2023 - Filière SM"
  },
  {
    id: 7,
    category: 'facteurs_cinétiques',
    question: "Pour la réaction hétérogène CaCO₃(s) + 2H₃O⁺ ⟶ Ca²⁺ + CO₂(g) + 3H₂O, comment l'état de division de la craie agit-il ?",
    options: [
      "Un gros bloc de marbre réagit plus vite qu'une poudre fine.",
      "Une poudre fine offre une surface de contact solide-liquide beaucoup plus grande, augmentant drastiquement le nombre de sites réactifs accessibles.",
      "L'état de division n'a aucun impact sur les réactions hétérogènes.",
      "La poudre empêche le gaz CO₂ de s'échapper."
    ],
    correctIndex: 1,
    explanation: "Pour tout système hétérogène (solide-liquide ou solide-gaz), la surface de contact est un facteur cinétique déterminant. Plus le solide est divisé (poudre fine), plus la surface de contact avec les ions H₃O⁺ est grande, d'où une réaction beaucoup plus vive.",
    bacYearReference: "TP Type Bac - Pressiométrie & Cinétique"
  },
  {
    id: 8,
    category: 'exploitation_graphe',
    question: "Graphiquement sur la courbe x = f(t), comment détermine-t-on la vitesse volumique à un instant t₁ ?",
    options: [
      "En divisant directement l'ordonnée x(t₁) par l'abscisse t₁.",
      "En traçant la tangente à la courbe au point t₁, en calculant son coefficient directeur (dx/dt)t₁, puis en divisant par le volume total V du mélange.",
      "En mesurant l'aire sous la courbe entre 0 et t₁.",
      "En prenant l'intersection de la courbe avec l'axe horizontal."
    ],
    correctIndex: 1,
    explanation: "La dérivée dx/dt représente la pente (coefficient directeur) de la tangente à la courbe x(t) au point considéré. On a donc : v(t₁) = (1/V) × (Δx / Δt)_tangente.",
    bacYearReference: "Bac Session Normale 2019 - Filière PC"
  }
];

export const COURSE_MEMO = {
  title: "Fiche de Synthèse : Cinétique Chimique (2ème BAC BIOF)",
  sections: [
    {
      title: "1. Transformations Lentes vs Transformations Rapides",
      points: [
        "**Transformation rapide** : Évolution quasi-instantanée (durée < 0,1 s). Impossible à suivre à l'œil nu. Exemples : réactions de précipitation (AgCl, PbI₂), réactions acido-basiques, combustions explosives.",
        "**Transformation lente** : Évolution mesurable s'étalant de quelques secondes à plusieurs minutes, heures ou jours. Permet un suivi temporel (ex: I₂ formé par H₂O₂ + I⁻, saponification, estérification, rouille)."
      ]
    },
    {
      title: "2. Les Facteurs Cinétiques Majeurs",
      points: [
        "**La Température (T)** : L'élévation de T accélère la réaction (augmentation de l'énergie cinétique microscopique et des chocs efficaces). Application : la trempe thermique pour figer un système à 0°C.",
        "**La Concentration des réactifs** : Des concentrations initiales plus élevées multiplient les chances de rencontre entre réactifs, d'où une vitesse volumique initiale plus grande.",
        "**Le Catalyseur** : Espèce qui accélère la réaction sans figurer dans le bilan global. Elle n'altère ni l'avancement final xf, ni le taux d'avancement τ, ni la constante d'équilibre K.",
        "**La Surface de contact** : Pour les réactifs solides, plus le solide est finement broyé (poudre), plus la surface d'attaque est grande et plus la vitesse est élevée."
      ]
    },
    {
      title: "3. Grandeurs Fondamentales & Exploitation Graphique",
      points: [
        "**Vitesse volumique** : $v(t) = \\frac{1}{V} \\cdot \\frac{dx}{dt}$ (en $\\text{mol} \\cdot \\text{L}^{-1} \\cdot \\text{s}^{-1}$). Elle est maximale à $t=0$ puis décroît continuellement jusqu'à s'annuler.",
        "**Temps de demi-réaction ($t_{1/2}$)** : Durée au bout de laquelle l'avancement atteint la moitié de sa valeur finale : $x(t_{1/2}) = \\frac{x_f}{2}$.",
        "**Règle d'or BAC** : Si on augmente la température ou qu'on ajoute un catalyseur, la courbe $x(t)$ monte plus vite ($t_{1/2}$ est plus court), mais le plateau final $x_f$ reste le même !"
      ]
    }
  ]
};
