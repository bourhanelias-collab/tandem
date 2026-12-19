// ─────────────────────────────────────────────────────────────
// TANDEM — contenu du jeu : joueurs, parcours, quêtes, saison, badges
// Coordonnées des parcours : kilomètres depuis la Grand-Place
// (x = est, z = sud). Parcours calculés sur les vrais chemins piétons
// d'OpenStreetMap (© contributeurs OpenStreetMap, ODbL).
// ─────────────────────────────────────────────────────────────

export const PLAYERS = {
  isaac:   { id: 'isaac',   name: 'Isaac',   color: '#2D3BFF', soft: '#DCE0FF', blob: '#4B5BFF' },
  justine: { id: 'justine', name: 'Justine', color: '#FF5B2E', soft: '#FFE1D6', blob: '#FF7A45' },
};

export const other = (id) => (id === 'isaac' ? 'justine' : 'isaac');

// Repère : Grand-Place (50.8467 N, 4.3525 E)
export const ORIGIN = { lat: 50.8467, lng: 4.3525 };
export const toKm = (lat, lng) => ({
  x: (lng - ORIGIN.lng) * 70.1,
  z: (ORIGIN.lat - lat) * 111.2,
});

const ellipse = (cx, cz, rx, rz, n = 28, rot = 0) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const x = Math.cos(a) * rx, z = Math.sin(a) * rz;
    return [cx + x * Math.cos(rot) - z * Math.sin(rot), cz + x * Math.sin(rot) + z * Math.cos(rot)];
  });

// Parcs (pour la carte 3D) — formes simplifiées, calées sur les vrais tracés
export const PARKS = [
  { name: 'Parc de Bruxelles', shape: [[0.62, 0.1], [1.0, 0.1], [1.0, 0.42], [0.62, 0.42]] },
  { name: 'Cinquantenaire',    shape: [[2.45, 0.55], [3.25, 0.45], [3.3, 0.95], [2.5, 1.05]] },
  { name: 'Parc Léopold',      shape: [[1.75, 0.85], [2.15, 0.8], [2.2, 1.15], [1.8, 1.2]] },
  { name: 'Square Ambiorix',   shape: ellipse(2.0, 0.05, 0.16, 0.12, 12) },
  { name: "Étangs d'Ixelles",  shape: [[1.3, 2.12], [1.53, 2.12], [1.55, 2.92], [1.3, 2.92]] },
  { name: 'Bois de la Cambre', shape: ellipse(1.85, 4.45, 0.72, 1.12, 24, 0.2) },
  { name: 'Forêt de Soignes',  shape: [[2.2, 4.95], [3.6, 4.45], [5.0, 4.5], [6.2, 4.1], [7.0, 4.6], [7.0, 7.7], [2.1, 7.7]], forest: true },
  { name: 'Rouge-Cloître',     shape: ellipse(5.6, 4.05, 0.42, 0.45, 18), forest: true },
  { name: 'Parc de Woluwe',    shape: ellipse(6.19, 2.46, 0.36, 0.4, 18) },
  { name: 'Parc Josaphat',     shape: ellipse(2.07, -1.71, 0.36, 0.4, 18) },
  { name: 'Parc de Laeken',    shape: [[-0.6, -4.2], [0.6, -4.4], [0.7, -5.4], [-0.5, -5.6]] },
  { name: 'Parc de Forest',    shape: ellipse(-1.55, 3.12, 0.42, 0.33, 16) },
  { name: 'Parc Duden',        shape: ellipse(-2.0, 3.5, 0.3, 0.38, 16) },
  { name: 'Parc Elisabeth',    shape: [[-2.4, -2.25], [-1.37, -2.07], [-1.37, -1.87], [-2.4, -2.02]] },
  { name: 'Campus de la Plaine', shape: ellipse(2.85, 2.85, 0.28, 0.25, 14) },
];

// Lacs / eau
export const WATER = [
  { name: 'Lac du Bois de la Cambre', shape: ellipse(1.78, 4.06, 0.14, 0.3, 18, 0.15) },
  { name: "Étang d'Ixelles (haut)", shape: ellipse(1.42, 2.36, 0.055, 0.15, 12) },
  { name: "Étang d'Ixelles (bas)", shape: ellipse(1.45, 2.72, 0.06, 0.16, 12) },
  { name: 'Étang de Woluwe', shape: ellipse(6.2, 2.5, 0.09, 0.2, 12, 0.3) },
  { name: 'Étangs de Rouge-Cloître', shape: ellipse(5.55, 3.95, 0.12, 0.07, 12) },
];
// Canal (polyligne, largeur ~ 60 m)
export const CANAL = [[-3.7, 4.1], [-2.7, 2.3], [-1.8, 0.8], [-1.22, -0.25], [-0.56, -1.36], [-0.18, -2.03], [0.81, -3.8], [1.4, -5.0], [1.95, -6.4]];

// ─── Parcours de course ──────────────────────────────────────
// level : niveau requis pour débloquer ; boss / legend = parcours spéciaux
// km = distance réelle du tracé ; loop = revient au point de départ ; start = [lat, lng]
export const ROUTES = [
  {
    id: 'cambre', name: "Le Tour du Lac", area: "Bois de la Cambre", km: 2.0, loop: true,
    diff: 1, xp: 100, level: 1, tag: "Classique",
    start: [50.81285, 4.37701],
    desc: "Le tour du grand lac du Bois de la Cambre par le chemin des Patineurs. Plat et ombragé : le footing idéal pour courir à deux en parlant.",
    path: [[1.718,3.764],[1.729,3.734],[1.754,3.712],[1.789,3.889],[1.81,3.943],[1.841,3.99],[2.049,4.214],[1.996,4.251],[1.971,4.256],[1.979,4.286],[1.975,4.31],[1.924,4.389],[1.833,4.433],[1.786,4.444],[1.765,4.435],[1.703,4.427],[1.644,4.39],[1.562,4.323],[1.533,4.279],[1.511,4.225],[1.498,4.162],[1.499,4.102],[1.504,4.058],[1.511,4.05],[1.587,4.012],[1.653,4.002],[1.662,3.995],[1.665,3.954],[1.678,3.928],[1.718,3.883],[1.715,3.854],[1.741,3.816],[1.718,3.764]],
  },
  {
    id: 'campus', name: "Campus Run", area: "ULB Solbosch · Plaine", km: 4.5, loop: true,
    diff: 1, xp: 150, level: 1, tag: "Entre deux cours",
    start: [50.81268, 4.38154],
    desc: "Du Solbosch à la Plaine par les allées des campus, retour par l'avenue Depage. Pratique pour caser un footing entre deux cours.",
    path: [[2.036,3.783],[2.023,3.757],[2.148,3.697],[2.168,3.74],[2.207,3.722],[2.204,3.702],[2.223,3.692],[2.201,3.566],[2.162,3.469],[2.176,3.462],[2.168,3.443],[2.351,3.337],[2.288,3.229],[2.328,3.189],[2.338,3.189],[2.437,3.099],[2.51,3.052],[2.458,2.969],[2.431,2.907],[2.396,2.861],[2.402,2.852],[2.541,2.756],[2.682,2.646],[2.702,2.672],[2.794,2.684],[2.808,2.68],[2.824,2.69],[2.876,2.702],[2.951,2.758],[2.963,2.775],[2.985,2.781],[2.987,2.792],[3.026,2.802],[3.025,2.807],[3.033,2.808],[3.088,2.782],[3.106,2.82],[3.095,2.842],[3.104,2.854],[3.119,2.857],[3.122,2.891],[3.111,2.913],[3.063,2.966],[3.062,2.995],[3.107,3.056],[3.11,3.101],[3.122,3.093],[3.131,3.099],[3.133,3.123],[3.142,3.131],[3.144,3.16],[3.163,3.209],[3.142,3.182],[3.119,3.173],[3.067,3.172],[3.024,3.19],[3.011,3.188],[2.999,3.207],[2.799,3.336],[2.741,3.362],[2.638,3.429],[2.619,3.421],[2.603,3.431],[2.595,3.455],[2.604,3.467],[2.494,3.534],[2.492,3.541],[2.419,3.58],[2.466,3.679],[2.462,3.7],[2.498,3.78],[2.424,3.804],[2.417,3.801],[2.413,3.808],[2.115,3.95],[2.036,3.783]],
  },
  {
    id: 'etangs', name: "Les Étangs", area: "Ixelles · Flagey", km: 2.0, loop: true,
    diff: 1, xp: 90, level: 1, tag: "Récup",
    start: [50.82709, 4.37198],
    desc: "La boucle des étangs d'Ixelles, de Flagey au square du Souvenir et retour par l'autre rive. Court et doux, parfait en récup.",
    path: [[1.365,2.18],[1.345,2.147],[1.309,2.218],[1.301,2.256],[1.298,2.294],[1.309,2.364],[1.297,2.377],[1.304,2.398],[1.304,2.489],[1.297,2.581],[1.28,2.702],[1.286,2.704],[1.285,2.711],[1.42,2.756],[1.426,2.749],[1.476,2.769],[1.479,2.862],[1.453,2.914],[1.509,2.929],[1.539,2.918],[1.545,2.922],[1.555,2.909],[1.554,2.683],[1.55,2.683],[1.547,2.634],[1.513,2.58],[1.492,2.567],[1.507,2.555],[1.503,2.545],[1.53,2.527],[1.519,2.508],[1.53,2.444],[1.535,2.441],[1.434,2.255],[1.436,2.248],[1.407,2.239],[1.394,2.193],[1.377,2.196],[1.365,2.18]],
  },
  {
    id: 'grandplace', name: "Sunrise Grand-Place", area: "Centre", km: 3.9, loop: true,
    diff: 2, xp: 160, level: 2, tag: "Lever de soleil",
    start: [50.8467, 4.35251],
    desc: "Grand-Place, Mont des Arts, parc de Bruxelles et Sablon. Encore plus beau très tôt le matin, quand la ville dort. Quelques pavés : attention aux chevilles.",
    path: [[0.0,-0.0],[0.022,0.025],[0.059,0.018],[0.072,0.009],[0.095,0.031],[0.094,0.043],[0.127,0.073],[0.146,0.054],[0.231,0.149],[0.29,0.229],[0.272,0.249],[0.292,0.272],[0.317,0.245],[0.33,0.257],[0.336,0.25],[0.437,0.335],[0.487,0.266],[0.552,0.284],[0.586,0.28],[0.603,0.286],[0.651,0.146],[0.666,0.151],[0.672,0.128],[0.714,0.116],[0.716,0.109],[0.807,0.061],[0.835,0.054],[0.845,0.041],[0.99,0.089],[0.894,0.381],[0.879,0.379],[0.876,0.389],[0.886,0.395],[0.863,0.475],[0.842,0.477],[0.597,0.396],[0.586,0.429],[0.554,0.43],[0.53,0.457],[0.548,0.473],[0.503,0.518],[0.505,0.523],[0.483,0.551],[0.46,0.536],[0.342,0.671],[0.328,0.659],[0.228,0.769],[0.109,0.596],[0.115,0.592],[0.11,0.586],[0.1,0.584],[0.054,0.541],[-0.004,0.506],[-0.096,0.429],[-0.069,0.391],[-0.108,0.36],[-0.111,0.351],[-0.073,0.289],[-0.075,0.283],[-0.109,0.268],[-0.179,0.191],[-0.115,0.119],[-0.059,0.067],[-0.011,0.033],[-0.005,-0.006],[0.0,-0.0]],
  },
  {
    id: 'josaphat', name: "Josaphat Hills", area: "Schaerbeek", km: 2.6, loop: true,
    diff: 2, xp: 120, level: 2, tag: "Côtes",
    start: [50.863, 4.378],
    desc: "La boucle du parc Josaphat et ses petites bosses. Ça pique gentiment les mollets.",
    path: [[1.787,-1.813],[1.852,-1.821],[1.923,-1.818],[1.923,-1.828],[1.961,-1.804],[1.97,-1.817],[2.007,-1.812],[2.013,-1.956],[2.018,-1.958],[2.023,-1.995],[2.061,-2.027],[2.095,-2.039],[2.088,-2.047],[2.134,-2.074],[2.171,-2.06],[2.177,-2.067],[2.188,-2.057],[2.211,-2.067],[2.23,-2.061],[2.24,-2.046],[2.241,-2.016],[2.284,-1.983],[2.313,-1.889],[2.338,-1.841],[2.377,-1.789],[2.377,-1.757],[2.363,-1.733],[2.34,-1.723],[2.322,-1.732],[2.329,-1.709],[2.34,-1.698],[2.318,-1.68],[2.308,-1.689],[2.304,-1.659],[2.287,-1.636],[2.313,-1.63],[2.31,-1.611],[2.29,-1.6],[2.251,-1.601],[2.181,-1.558],[2.264,-1.446],[2.008,-1.374],[1.972,-1.354],[1.863,-1.389],[1.883,-1.453],[1.925,-1.541],[1.831,-1.58],[1.832,-1.594],[1.82,-1.609],[1.761,-1.804],[1.764,-1.81],[1.787,-1.813]],
  },
  {
    id: 'cinquante', name: "Parcs & Arcades", area: "Léopold · Cinquantenaire", km: 3.9, loop: true,
    diff: 2, xp: 170, level: 3, tag: "Urbain",
    start: [50.8379, 4.37969],
    desc: "Parc Léopold, les arcades du Cinquantenaire, puis les squares Ambiorix et Marie-Louise. Les plus beaux parcs du quartier européen.",
    path: [[1.906,0.978],[1.952,0.965],[1.97,0.983],[1.984,0.985],[1.986,1.0],[1.994,1.007],[2.031,1.006],[2.035,1.0],[2.05,1.005],[2.254,0.993],[2.264,0.985],[2.268,0.992],[2.36,0.986],[2.378,0.979],[2.38,0.983],[2.529,0.953],[2.632,0.954],[2.646,0.898],[2.653,0.897],[2.656,0.888],[2.62,0.876],[2.641,0.858],[2.652,0.827],[2.647,0.809],[2.64,0.807],[2.693,0.659],[2.735,0.519],[2.809,0.543],[2.815,0.526],[2.831,0.531],[2.857,0.441],[2.476,0.314],[2.458,0.29],[2.426,0.313],[2.352,0.197],[2.336,0.203],[2.24,0.051],[2.194,0.053],[2.194,0.042],[2.107,0.041],[2.093,0.029],[2.101,0.025],[2.086,0.009],[2.078,-0.014],[2.059,-0.013],[2.06,-0.001],[1.953,0.004],[1.869,0.098],[1.796,0.102],[1.769,0.097],[1.749,0.231],[1.756,0.235],[1.786,0.326],[1.793,0.374],[1.784,0.447],[1.791,0.48],[1.851,0.601],[1.89,0.653],[1.875,0.7],[1.883,0.705],[1.877,0.723],[1.831,0.79],[1.843,0.796],[1.89,0.865],[1.88,0.899],[1.881,0.926],[1.892,0.952],[1.893,0.979],[1.906,0.978]],
  },
  {
    id: 'woluwe', name: "Parc de Woluwe", area: "Woluwe-Saint-Pierre", km: 2.4, loop: true,
    diff: 1, xp: 120, level: 3, tag: "Nature",
    start: [50.82782, 4.44193],
    desc: "Les allées et l'étang du parc de Woluwe, au bout de l'avenue de Tervueren. Calme, vert, presque la campagne. Tram 44 ou 39 jusqu'à Montgomery puis Musée du Tram.",
    path: [[6.269,2.1],[6.31,2.103],[6.369,2.121],[6.445,2.169],[6.472,2.177],[6.498,2.206],[6.475,2.223],[6.479,2.233],[6.374,2.308],[6.381,2.448],[6.336,2.513],[6.317,2.56],[6.311,2.603],[6.315,2.711],[6.267,2.808],[6.227,2.812],[6.126,2.727],[5.958,2.676],[5.955,2.681],[5.945,2.677],[5.98,2.576],[6.069,2.406],[5.872,2.321],[5.94,2.153],[6.0,2.133],[6.075,2.127],[6.074,2.117],[6.269,2.1]],
  },
  {
    id: 'canal', name: "Le Fil du Canal", area: "Canal · Molenbeek", km: 4.5, loop: true,
    diff: 2, xp: 190, level: 4, tag: "Tempo",
    start: [50.85004, 4.3359],
    desc: "Les quais du canal, de la porte de Ninove à Tour & Taxis : aller par une rive, retour par l'autre. Tout plat, parfait pour le chrono.",
    path: [[-1.164,-0.371],[-1.186,-0.388],[-1.18,-0.426],[-1.161,-0.439],[-1.143,-0.473],[-1.108,-0.459],[-1.094,-0.489],[-1.068,-0.506],[-0.984,-0.606],[-0.967,-0.74],[-0.974,-0.743],[-0.975,-0.755],[-0.964,-0.832],[-0.942,-0.95],[-0.908,-1.067],[-0.865,-1.09],[-0.81,-1.184],[-0.602,-1.325],[-0.546,-1.31],[-0.543,-1.32],[-0.533,-1.319],[-0.49,-1.424],[-0.431,-1.513],[-0.428,-1.522],[-0.62,-1.734],[-0.538,-1.896],[-0.534,-1.894],[-0.525,-1.913],[-0.516,-1.908],[-0.502,-1.937],[-0.516,-1.944],[-0.472,-2.03],[-0.433,-2.01],[-0.455,-1.967],[-0.446,-1.963],[-0.442,-1.929],[-0.434,-1.92],[-0.432,-1.887],[-0.438,-1.87],[-0.352,-1.826],[-0.375,-1.764],[-0.43,-1.66],[-0.366,-1.592],[-0.368,-1.57],[-0.361,-1.557],[-0.372,-1.537],[-0.367,-1.53],[-0.395,-1.485],[-0.414,-1.497],[-0.461,-1.416],[-0.487,-1.428],[-0.49,-1.424],[-0.532,-1.323],[-0.53,-1.311],[-0.551,-1.281],[-0.511,-1.25],[-0.674,-0.976],[-0.666,-0.965],[-0.672,-0.956],[-0.654,-0.937],[-0.725,-0.825],[-0.752,-0.84],[-0.786,-0.784],[-0.795,-0.781],[-0.939,-0.534],[-1.006,-0.471],[-1.062,-0.445],[-1.057,-0.436],[-1.155,-0.39],[-1.164,-0.371]],
  },
  {
    id: 'rouge', name: "Rouge-Cloître", area: "Auderghem", km: 3.2, loop: true,
    diff: 2, xp: 160, level: 4, tag: "Sous-bois",
    start: [50.81405, 4.4297],
    desc: "Les étangs et le vieux prieuré de Rouge-Cloître, à l'orée de la forêt de Soignes. Chemins de terre, prévoir des chaussures qui ne craignent rien.",
    path: [[5.412,3.631],[5.357,3.601],[5.318,3.594],[5.385,3.817],[5.315,3.834],[5.314,3.845],[5.292,3.85],[5.298,3.983],[5.255,3.983],[5.198,3.972],[5.196,3.981],[5.258,3.996],[5.229,4.214],[5.267,4.22],[5.311,4.235],[5.34,4.252],[5.382,4.291],[5.406,4.357],[5.398,4.466],[5.608,4.54],[5.608,4.53],[5.634,4.518],[5.651,4.518],[5.669,4.471],[5.676,4.474],[5.684,4.452],[5.757,4.479],[5.789,4.386],[5.839,4.404],[5.991,4.306],[5.984,4.285],[5.896,4.149],[5.906,4.142],[5.889,4.12],[5.893,4.112],[5.88,4.105],[5.862,4.032],[5.866,4.008],[5.854,4.003],[5.778,3.746],[5.765,3.747],[5.759,3.738],[5.764,3.703],[5.76,3.686],[5.742,3.683],[5.647,3.703],[5.642,3.655],[5.61,3.658],[5.569,3.651],[5.516,3.658],[5.436,3.642],[5.412,3.631]],
  },
  {
    id: 'forest', name: "Duden Trail", area: "Saint-Gilles · Forest", km: 5.4, loop: true,
    diff: 3, xp: 240, level: 5, tag: "Trail",
    start: [50.82681, 4.34441],
    desc: "De la Barrière de Saint-Gilles aux parcs de Forest et Duden : sentiers, racines et une belle côte pour finir.",
    path: [[-0.567,2.211],[-0.57,2.205],[-0.58,2.207],[-0.583,2.192],[-0.598,2.198],[-0.829,2.301],[-1.202,2.478],[-1.19,2.503],[-1.216,2.537],[-1.257,2.546],[-1.399,2.642],[-1.394,2.662],[-1.422,2.739],[-1.565,3.021],[-1.619,3.103],[-1.614,3.107],[-1.713,3.251],[-1.718,3.248],[-1.722,3.256],[-1.892,3.241],[-1.948,3.248],[-1.985,3.275],[-2.002,3.303],[-2.014,3.351],[-2.033,3.36],[-2.022,3.385],[-2.012,3.387],[-2.018,3.422],[-2.005,3.46],[-1.985,3.473],[-1.937,3.483],[-1.953,3.691],[-1.965,3.713],[-1.942,3.725],[-1.949,3.823],[-1.931,3.83],[-1.836,3.955],[-1.838,3.965],[-1.83,3.967],[-1.833,4.012],[-1.817,4.005],[-1.813,4.011],[-1.804,4.005],[-1.77,3.964],[-1.7,3.836],[-1.639,3.759],[-1.646,3.752],[-1.568,3.682],[-1.339,3.509],[-1.341,3.495],[-1.328,3.472],[-1.323,3.437],[-1.313,3.316],[-1.314,3.297],[-1.334,3.282],[-1.348,3.255],[-1.35,3.212],[-1.337,3.152],[-1.293,3.059],[-1.277,3.062],[-1.213,3.013],[-0.991,2.894],[-0.987,2.902],[-0.97,2.904],[-0.957,2.887],[-0.845,2.827],[-0.79,2.812],[-0.737,2.816],[-0.73,2.784],[-0.725,2.785],[-0.58,2.226],[-0.573,2.227],[-0.568,2.215]],
  },
  {
    id: 'pentagone', name: "Le Pentagone", area: "Petite ceinture", km: 8.9, loop: true,
    diff: 3, xp: 330, level: 5, tag: "Tour de ville",
    start: [50.83852, 4.36248],
    desc: "Le tour complet du centre-ville par la petite ceinture. Bruxelles en un seul footing. Prends bien les passages piétons aux grands carrefours.",
    path: [[0.7,0.91],[0.675,0.927],[0.667,0.942],[0.647,0.942],[0.226,1.224],[0.225,1.245],[0.189,1.263],[0.175,1.261],[-0.266,1.555],[-0.475,1.574],[-0.477,1.56],[-0.5,1.56],[-0.498,1.544],[-0.513,1.527],[-0.515,1.51],[-0.539,1.503],[-0.538,1.491],[-0.617,1.472],[-0.692,1.42],[-0.695,1.411],[-0.73,1.391],[-0.725,1.366],[-0.837,0.894],[-0.864,0.888],[-0.883,0.858],[-0.871,0.82],[-0.855,0.795],[-0.992,0.215],[-1.035,-0.037],[-1.066,-0.181],[-1.189,-0.223],[-1.211,-0.24],[-1.223,-0.263],[-1.219,-0.288],[-1.185,-0.312],[-1.171,-0.336],[-1.157,-0.367],[-1.164,-0.371],[-1.155,-0.39],[-1.057,-0.436],[-1.06,-0.442],[-1.006,-0.471],[-0.939,-0.534],[-0.828,-0.72],[-0.82,-0.716],[-0.813,-0.721],[-0.793,-0.708],[-0.781,-0.726],[-0.774,-0.722],[-0.717,-0.816],[-0.705,-0.812],[-0.562,-1.051],[-0.548,-1.044],[-0.541,-1.054],[-0.45,-0.999],[-0.409,-0.986],[-0.392,-0.988],[-0.391,-1.001],[-0.334,-1.003],[-0.247,-1.177],[-0.125,-1.123],[-0.105,-1.162],[-0.096,-1.159],[0.372,-0.947],[0.444,-0.92],[0.463,-0.962],[0.476,-0.965],[0.452,-0.973],[0.462,-0.995],[0.463,-0.944],[0.471,-0.948],[0.547,-0.913],[0.551,-0.917],[0.567,-0.911],[0.566,-0.892],[0.906,-0.737],[0.93,-0.733],[0.95,-0.738],[0.955,-0.73],[1.087,-0.673],[1.078,-0.654],[1.107,-0.629],[1.115,-0.629],[1.124,-0.56],[1.134,-0.562],[1.149,-0.549],[1.147,-0.522],[1.172,-0.508],[1.167,-0.489],[1.185,-0.481],[1.227,-0.479],[1.229,-0.467],[1.234,-0.468],[1.247,-0.371],[1.22,-0.35],[1.178,-0.333],[1.217,-0.079],[1.154,0.117],[1.232,0.15],[1.185,0.304],[1.103,0.277],[0.969,0.681],[0.959,0.678],[0.943,0.706],[0.946,0.714],[0.746,0.88],[0.7,0.91]],
  },
  {
    id: 'atomium', name: "Run to the Atomium", area: "Tour & Taxis → Heysel", km: 4.4, loop: false,
    diff: 3, xp: 260, level: 6, tag: "Mythique",
    start: [50.86601, 4.34701],
    desc: "De Tour & Taxis jusqu'à l'Atomium par l'église de Laeken et le parc. Aller simple : retour en métro ligne 6 depuis Heysel. Photo obligatoire au pied des boules.",
    path: [[-0.385,-2.147],[-0.433,-2.172],[-0.428,-2.182],[-0.455,-2.196],[-0.449,-2.213],[-0.451,-2.265],[-0.47,-2.316],[-0.493,-2.328],[-0.461,-2.375],[-0.462,-2.404],[-0.452,-2.43],[-0.401,-2.532],[-0.391,-2.535],[-0.364,-2.577],[-0.298,-2.612],[-0.298,-2.638],[-0.258,-2.677],[-0.244,-2.7],[-0.235,-2.695],[-0.228,-2.708],[-0.042,-2.826],[-0.038,-2.859],[-0.033,-2.856],[0.01,-2.964],[0.053,-2.993],[0.064,-3.013],[0.061,-3.029],[0.099,-3.212],[0.132,-3.368],[0.137,-3.381],[0.142,-3.38],[0.164,-3.48],[0.213,-3.509],[0.247,-3.507],[0.269,-3.533],[0.274,-3.561],[0.183,-3.763],[0.172,-3.774],[0.12,-4.057],[0.109,-4.191],[0.111,-4.315],[0.124,-4.434],[0.142,-4.514],[0.154,-4.541],[0.046,-4.507],[-0.021,-4.5],[-0.09,-4.518],[-0.14,-4.553],[-0.171,-4.591],[-0.204,-4.654],[-0.243,-4.775],[-0.255,-4.875],[-0.231,-4.866],[-0.233,-4.949],[-0.221,-4.993],[-0.303,-5.057],[-0.473,-5.097],[-0.502,-5.123],[-0.512,-5.162],[-0.591,-5.153],[-0.592,-5.161],[-0.614,-5.171],[-0.623,-5.166],[-0.645,-5.175],[-0.728,-5.313],[-0.733,-5.345],[-0.753,-5.353],[-0.756,-5.346],[-0.763,-5.352]],
  },
  {
    id: 'soignes', name: "La Forêt Interdite", area: "Forêt de Soignes", km: 9.3, loop: true,
    diff: 4, xp: 520, level: 7, tag: "BOSS", boss: true,
    start: [50.80163, 4.38417],
    desc: "Le boss de la saison : les grandes drèves de la forêt de Soignes depuis le Bois de la Cambre. À faire ensemble, de jour, téléphone chargé.",
    path: [[2.22,5.011],[2.228,5.056],[2.249,5.099],[2.267,5.122],[2.308,5.14],[2.395,5.134],[2.478,5.139],[2.547,5.121],[2.573,5.209],[2.626,5.578],[2.822,5.479],[2.977,5.512],[2.997,5.507],[3.003,5.499],[3.08,5.539],[3.137,5.556],[3.387,5.612],[3.425,6.099],[3.456,6.135],[3.524,6.164],[3.568,6.169],[3.635,6.152],[3.662,6.164],[3.703,6.287],[3.704,6.371],[3.717,6.439],[3.747,6.503],[3.763,6.564],[4.013,6.377],[4.22,6.205],[4.191,6.154],[4.21,6.138],[4.207,6.114],[4.193,6.096],[4.168,6.084],[4.204,6.069],[4.204,6.014],[4.199,5.993],[4.214,5.987],[4.213,5.978],[4.277,5.985],[4.347,5.953],[4.459,5.938],[4.52,5.919],[4.58,5.877],[4.613,5.91],[4.642,5.878],[4.695,5.925],[4.726,5.97],[4.794,5.958],[4.921,5.813],[4.952,5.787],[5.024,5.686],[4.891,5.615],[4.875,5.623],[4.849,5.62],[4.841,5.625],[4.826,5.645],[4.822,5.661],[4.8,5.673],[4.77,5.668],[4.748,5.65],[4.738,5.634],[4.717,5.551],[4.727,5.455],[4.703,5.394],[4.714,5.387],[4.696,5.351],[4.684,5.352],[4.678,5.329],[4.658,5.323],[4.616,5.296],[4.545,5.234],[4.489,5.201],[4.434,5.083],[4.34,4.961],[4.301,4.88],[4.305,4.858],[4.29,4.846],[4.291,4.772],[4.272,4.623],[4.27,4.505],[4.26,4.501],[4.089,4.752],[4.069,4.752],[4.064,4.762],[4.008,4.734],[3.969,4.704],[3.962,4.708],[3.947,4.835],[3.929,4.839],[3.902,4.833],[3.888,4.839],[3.821,4.83],[3.738,4.77],[3.718,4.782],[3.709,4.774],[3.666,4.808],[3.604,4.843],[3.478,4.863],[3.383,4.851],[3.281,4.859],[3.25,4.844],[3.239,4.857],[3.229,4.853],[3.206,4.903],[3.106,4.991],[3.104,4.986],[3.087,4.996],[3.073,4.975],[2.999,5.009],[3.001,5.015],[2.975,5.02],[2.935,5.041],[2.928,5.08],[2.911,5.087],[2.882,5.057],[2.841,5.032],[2.83,5.039],[2.727,4.968],[2.665,4.906],[2.625,4.847],[2.555,4.889],[2.541,4.892],[2.491,4.927],[2.455,4.937],[2.406,4.94],[2.405,4.945],[2.339,4.928],[2.291,4.877],[2.291,4.928],[2.275,4.977],[2.258,4.996],[2.22,5.011]],
  },
  {
    id: 'grandtour', name: "Le Grand Tour", area: "Tout Bruxelles", km: 18.3, loop: true,
    diff: 4, xp: 900, level: 9, tag: "LÉGENDAIRE", legend: true,
    start: [50.84013, 4.39239],
    desc: "La légende : Cinquantenaire, avenue de Tervueren, Woluwe, Rouge-Cloître, la forêt, le Bois, l'ULB et les étangs. Bruxelles en une seule sortie, à faire en duo avec ravito.",
    path: [[2.796,0.731],[2.809,0.721],[2.816,0.7],[2.94,0.74],[2.965,0.791],[2.987,0.812],[3.005,0.82],[3.043,0.818],[3.079,0.792],[3.145,0.813],[3.157,0.835],[3.179,0.829],[3.218,0.842],[3.239,0.857],[3.247,0.853],[3.361,0.891],[3.401,1.049],[3.412,1.049],[3.447,1.203],[3.453,1.199],[3.792,1.314],[3.758,1.416],[3.928,1.473],[3.925,1.48],[3.93,1.484],[4.233,1.584],[4.253,1.605],[4.28,1.602],[4.285,1.584],[4.339,1.589],[4.384,1.574],[4.62,1.432],[4.666,1.382],[4.684,1.331],[4.774,1.36],[4.787,1.374],[4.793,1.37],[4.824,1.386],[4.836,1.376],[4.901,1.383],[4.973,1.378],[5.197,1.337],[5.239,1.337],[5.246,1.347],[5.279,1.34],[5.32,1.35],[5.318,1.356],[5.37,1.379],[5.419,1.419],[5.453,1.425],[5.517,1.5],[5.566,1.602],[5.591,1.591],[5.642,1.714],[5.659,1.715],[5.704,1.823],[5.717,1.828],[5.723,1.855],[5.797,1.954],[5.832,2.026],[5.906,2.064],[5.957,2.077],[5.955,2.086],[5.995,2.086],[6.004,2.097],[6.072,2.092],[6.075,2.127],[6.081,2.126],[6.166,2.3],[6.217,2.356],[6.253,2.375],[6.255,2.393],[6.17,2.422],[6.126,2.422],[6.069,2.406],[5.992,2.551],[5.954,2.644],[5.906,2.836],[5.89,3.031],[5.888,3.107],[5.899,3.113],[5.896,3.126],[5.905,3.135],[5.896,3.14],[5.899,3.179],[5.931,3.329],[5.924,3.331],[5.923,3.348],[5.918,3.349],[5.906,3.383],[5.727,3.544],[5.719,3.543],[5.711,3.614],[5.702,3.616],[5.702,3.624],[5.666,3.654],[5.61,3.658],[5.569,3.651],[5.516,3.658],[5.436,3.642],[5.377,3.608],[5.333,3.593],[5.318,3.594],[5.385,3.817],[5.315,3.834],[5.314,3.845],[5.295,3.848],[5.29,3.854],[5.3,3.987],[5.295,4.002],[5.258,3.999],[5.227,4.228],[5.194,4.226],[5.15,4.233],[5.096,4.265],[5.044,4.336],[5.005,4.362],[4.971,4.376],[4.97,4.395],[4.958,4.394],[4.946,4.442],[4.922,4.442],[4.931,4.46],[4.929,4.486],[4.92,4.505],[4.899,4.522],[4.895,4.518],[4.712,4.553],[4.692,4.552],[4.629,4.635],[4.621,4.631],[4.293,4.813],[4.289,4.843],[4.262,4.85],[4.26,4.873],[4.266,4.882],[3.997,5.059],[3.989,5.074],[3.968,5.078],[3.964,5.072],[3.89,5.123],[3.873,5.116],[3.868,5.12],[3.778,4.992],[3.705,4.914],[3.666,4.884],[3.611,4.857],[3.589,4.864],[3.578,4.859],[3.507,4.863],[3.464,4.874],[3.386,4.865],[3.375,4.87],[3.373,4.865],[3.288,4.873],[3.229,4.853],[3.206,4.903],[3.106,4.991],[3.104,4.986],[3.087,4.996],[3.073,4.975],[2.999,5.009],[3.001,5.015],[2.975,5.02],[2.935,5.041],[2.928,5.08],[2.911,5.087],[2.882,5.057],[2.841,5.032],[2.83,5.039],[2.727,4.968],[2.665,4.906],[2.625,4.847],[2.555,4.889],[2.541,4.892],[2.491,4.927],[2.455,4.937],[2.406,4.94],[2.405,4.945],[2.339,4.928],[2.291,4.877],[2.287,4.951],[2.275,4.977],[2.258,4.996],[2.196,5.017],[2.148,5.018],[2.108,5.007],[2.071,4.983],[2.054,4.955],[2.018,4.851],[1.982,4.832],[1.893,4.822],[1.832,4.796],[1.78,4.757],[1.745,4.695],[1.741,4.66],[1.745,4.625],[1.789,4.541],[1.797,4.508],[1.833,4.433],[1.924,4.389],[1.975,4.31],[1.979,4.286],[1.971,4.256],[1.996,4.251],[2.049,4.214],[2.141,4.138],[2.137,4.131],[2.16,4.114],[2.138,4.078],[2.056,3.982],[2.115,3.95],[2.023,3.757],[2.012,3.762],[1.986,3.7],[1.942,3.721],[1.91,3.66],[1.91,3.667],[1.811,3.716],[1.729,3.534],[1.697,3.475],[1.7,3.462],[1.672,3.412],[1.66,3.368],[1.664,3.302],[1.702,3.179],[1.7,3.14],[1.689,3.096],[1.662,3.052],[1.61,2.992],[1.597,2.948],[1.576,2.942],[1.566,2.928],[1.539,2.918],[1.528,2.921],[1.502,2.897],[1.479,2.862],[1.47,2.723],[1.416,2.589],[1.297,2.587],[1.304,2.398],[1.297,2.377],[1.309,2.364],[1.299,2.272],[1.309,2.218],[1.345,2.147],[1.329,2.116],[1.346,2.098],[1.332,2.084],[1.375,2.012],[1.37,2.002],[1.383,1.993],[1.396,1.996],[1.557,1.574],[1.785,1.393],[1.787,1.375],[1.899,1.302],[1.875,1.189],[1.885,1.178],[1.907,1.092],[1.892,1.061],[1.874,1.042],[1.888,1.016],[1.885,1.004],[1.893,0.979],[1.952,0.965],[1.97,0.983],[1.984,0.985],[1.986,1.0],[1.994,1.007],[2.031,1.006],[2.035,1.0],[2.05,1.005],[2.254,0.993],[2.264,0.985],[2.268,0.992],[2.36,0.986],[2.378,0.979],[2.38,0.983],[2.529,0.953],[2.627,0.956],[2.646,0.898],[2.653,0.897],[2.656,0.888],[2.62,0.876],[2.641,0.858],[2.652,0.827],[2.647,0.809],[2.64,0.807],[2.677,0.699],[2.773,0.73],[2.796,0.731]],
  },
];

export const DIFF_LABEL = ['', 'Facile', 'Moyen', 'Costaud', 'Boss'];
// Petite ceinture (le « pentagone ») = le vrai tracé du parcours
export const PENTAGON = ROUTES.find((r) => r.id === 'pentagone').path;

// ─── Quêtes du jour (évaluées à partir des données) ─────────
export const QUEST_POOL = [
  { id: 'steps',   label: 'Faire 9 000 pas',              metric: 'steps',   goal: 9000,  xp: 40,  icon: 'foot' },
  { id: 'sleep',   label: 'Dormir 7 h 30',                metric: 'sleepMin', goal: 450,  xp: 40,  icon: 'moon' },
  { id: 'azm',     label: '30 min en zone active',        metric: 'azm',     goal: 30,    xp: 40,  icon: 'bolt' },
  { id: 'bed',     label: 'Au lit avant minuit',          metric: 'bedOk',   goal: 1,     xp: 30,  icon: 'bed' },
  { id: 'run',     label: 'Courir au moins 3 km',         metric: 'runKm',   goal: 3,     xp: 60,  icon: 'run' },
  { id: 'rhr',     label: 'Fréquence au repos sous 60',   metric: 'rhrOk',   goal: 1,     xp: 30,  icon: 'heart' },
];

// ─── Saison 1 : le parcours gamifié (Journey) ───────────────
// type : xp | chest | route | boss | gift | finale
export const SEASON = {
  name: 'Saison 1 — Bruxelles',
  subtitle: 'Conquérir la ville avant le grand départ pour Paris',
  nodes: [
    { type: 'start', label: 'Départ' },
    { type: 'xp', xp: 50 },
    { type: 'route', route: 'campus' },
    { type: 'route', route: 'etangs' },
    { type: 'chest', reward: 'skin:lime', label: 'Coffre' },
    { type: 'route', route: 'cambre' },
    { type: 'xp', xp: 75 },
    { type: 'route', route: 'josaphat' },
    { type: 'route', route: 'grandplace' },
    { type: 'gift', reward: 'duo', label: 'Mission duo' },
    { type: 'route', route: 'cinquante' },
    { type: 'route', route: 'woluwe' },
    { type: 'chest', reward: 'skin:violet', label: 'Coffre' },
    { type: 'route', route: 'canal' },
    { type: 'route', route: 'rouge' },
    { type: 'xp', xp: 100 },
    { type: 'route', route: 'forest' },
    { type: 'route', route: 'pentagone' },
    { type: 'chest', reward: 'skin:gold', label: 'Coffre' },
    { type: 'route', route: 'atomium' },
    { type: 'boss', route: 'soignes', label: 'Boss' },
    { type: 'chest', reward: 'skin:diamond', label: 'Coffre rare' },
    { type: 'boss', route: 'grandtour', label: 'Légende' },
    { type: 'finale', label: 'Direction Paris' },
  ],
};

// ─── Badges ─────────────────────────────────────────────────
// tier : bronze | argent | or | légende (pour l'affichage)
export const BADGES = [
  { id: 'first',    name: 'Premier pas',       desc: 'Enregistrer une première course',              color: '#D7F542', tier: 'bronze' },
  { id: 'k5',       name: 'Cinq bornes',       desc: 'Une course de 5 km ou plus',                   color: '#7FD8FF', tier: 'bronze' },
  { id: 'early',    name: 'Lève-tôt',          desc: 'Une course avant 7 h',                         color: '#FFC83D', tier: 'bronze' },
  { id: 'steps15',  name: 'Mille-pattes',      desc: '15 000 pas en une journée',                    color: '#3EF2A8', tier: 'bronze' },
  { id: 'cheer',    name: 'Supporter',         desc: 'Envoyer 10 encouragements',                    color: '#FF5B2E', tier: 'bronze' },
  { id: 'duo',      name: 'Tandem',            desc: 'Courir le même parcours le même jour',         color: '#FF8FC8', tier: 'argent' },
  { id: 'k10',      name: 'Dix bornes',        desc: 'Une course de 10 km ou plus',                  color: '#2D3BFF', tier: 'argent' },
  { id: 'km50',     name: 'Cinquantaine',      desc: '50 km courus au total',                        color: '#FF9F43', tier: 'argent' },
  { id: 'streak7',  name: 'Inarrêtable',       desc: '7 jours de série',                             color: '#FF5B2E', tier: 'argent' },
  { id: 'sleep7',   name: 'Marmotte',          desc: '7 nuits à 7 h 30 ou plus',                     color: '#9B7BFF', tier: 'argent' },
  { id: 'deep',     name: 'Sommeil de plomb',  desc: 'Une nuit avec 1 h 30 de sommeil profond',      color: '#4B3BD6', tier: 'argent' },
  { id: 'goals3',   name: 'Parole tenue',      desc: 'Relever 3 coups de pouce',                     color: '#FF8FC8', tier: 'argent' },
  { id: 'conquer',  name: 'Conquérant',        desc: 'Terminer 5 parcours différents',               color: '#2D3BFF', tier: 'argent' },
  { id: 'team',     name: 'Équipe de choc',    desc: "Réussir toutes les missions duo d'une semaine", color: '#C8EE2C', tier: 'or' },
  { id: 'atomium',  name: 'Atomique',          desc: 'Terminer « Run to the Atomium »',              color: '#3EF2A8', tier: 'or' },
  { id: 'k15',      name: 'Quinze bornes',     desc: 'Une course de 15 km ou plus',                  color: '#0E0E12', tier: 'or' },
  { id: 'km100',    name: 'Centurion',         desc: '100 km courus au total',                       color: '#FFC83D', tier: 'or' },
  { id: 'streak21', name: 'Habitude d\'acier', desc: '21 jours de série',                            color: '#FF3B30', tier: 'or' },
  { id: 'lvl5',     name: 'Mi-parcours',       desc: 'Atteindre le niveau 5',                        color: '#2D3BFF', tier: 'or' },
  { id: 'boss',     name: 'Roi de la forêt',   desc: 'Battre le boss de la forêt de Soignes',        color: '#1F7A4D', tier: 'or' },
  { id: 'explorer', name: 'Explorateur',       desc: 'Terminer 10 parcours différents',              color: '#00B3A4', tier: 'légende' },
  { id: 'km250',    name: 'Globe-trotter',     desc: '250 km courus au total',                       color: '#B44BFF', tier: 'légende' },
  { id: 'lvl10',    name: 'Légende vivante',   desc: 'Atteindre le niveau 10',                       color: '#FF2D87', tier: 'légende' },
  { id: 'grandtour', name: 'Le Grand Tour',    desc: 'Boucler le parcours légendaire',               color: '#FFB800', tier: 'légende' },
  { id: 'allroutes', name: 'Bruxelles conquise', desc: 'Terminer tous les parcours de Bruxelles',    color: '#0E0E12', tier: 'légende' },
];

// ─── Looks de Bloop ─────────────────────────────────────────
// rarity : commun → rare → épique → shiny → légendaire
// unlock : { chest } (coffre de saison) · { level: n } · { badge: id }
// grad = dégradé · fx : waffle (gaufre) · stars · shine · holo · aura · acc : accessoire
export const RARITY = {
  commun:     { label: 'Commun',     color: '#9A9B9F' },
  rare:       { label: 'Rare',       color: '#2D7BFF' },
  'épique':   { label: 'Épique',     color: '#9B3BFF' },
  shiny:      { label: 'Shiny',      color: '#FFB800' },
  'légendaire': { label: 'Légendaire', color: '#FF2D87' },
};
export const SKINS = {
  base:     { name: 'Classique',        rarity: 'commun', unlock: {} },
  lime:     { name: 'Citron',           rarity: 'commun', color: '#C8EE2C', unlock: { chest: true } },
  mint:     { name: 'Menthe',           rarity: 'commun', color: '#5FE3B5', unlock: { level: 2 } },
  peach:    { name: 'Pêche',            rarity: 'commun', color: '#FFA98A', unlock: { level: 3 } },
  violet:   { name: 'Lavande',          rarity: 'rare', color: '#9B7BFF', grad: ['#B9A3FF', '#7A55F0'], unlock: { chest: true } },
  ocean:    { name: 'Océan',            rarity: 'rare', color: '#2FA8FF', grad: ['#7FE1FF', '#1E5BFF'], unlock: { level: 4 } },
  sunset:   { name: 'Coucher de soleil', rarity: 'rare', color: '#FF7A45', grad: ['#FFD25E', '#FF4D6D'], unlock: { badge: 'streak7' } },
  sprinter: { name: 'Sprinteur',        rarity: 'épique', color: '#FF5B2E', grad: ['#FF8A5B', '#E8341C'], acc: 'band', unlock: { badge: 'k10' } },
  waffle:   { name: 'Gaufre de Bruxelles', rarity: 'épique', color: '#E9B25B', grad: ['#F7D08A', '#D9963F'], fx: 'waffle', unlock: { level: 6 } },
  night:    { name: 'Nuit étoilée',     rarity: 'épique', color: '#24246B', grad: ['#3B3BA8', '#0E0E3A'], fx: 'stars', unlock: { badge: 'sleep7' } },
  gold:     { name: 'Or',               rarity: 'shiny', color: '#FFC83D', grad: ['#FFF1A8', '#E9A100'], fx: 'shine', unlock: { chest: true } },
  chrome:   { name: 'Chrome',           rarity: 'shiny', color: '#C9D3DD', grad: ['#FFFFFF', '#8C99A8'], fx: 'shine', unlock: { badge: 'conquer' } },
  rose:     { name: 'Quartz rose',      rarity: 'shiny', color: '#FF9FC8', grad: ['#FFE0EE', '#FF5FA2'], fx: 'shine', unlock: { badge: 'duo' } },
  diamond:  { name: 'Diamant',          rarity: 'shiny', color: '#9FF3FF', grad: ['#FFFFFF', '#5ED8FF'], fx: 'shine', acc: 'sparkle', unlock: { chest: true } },
  forest:   { name: 'Esprit de la forêt', rarity: 'légendaire', color: '#2FBF71', grad: ['#9BFF6A', '#0F7A45'], fx: 'aura', acc: 'leaves', unlock: { badge: 'boss' } },
  holo:     { name: 'Holographique',    rarity: 'légendaire', color: '#B48CFF', grad: ['#7FF3FF', '#FF7AD9'], fx: 'holo', unlock: { level: 8 } },
  king:     { name: 'Roi de Bruxelles', rarity: 'légendaire', color: '#FFC83D', grad: ['#FFF1A8', '#E9A100'], fx: 'aura', acc: 'crown', unlock: { badge: 'grandtour' } },
};
export const unlockText = (u) => u.chest ? 'Dans un coffre de la saison' : u.level ? `Niveau ${u.level}` : u.badge ? `Badge « ${BADGES.find((b) => b.id === u.badge)?.name} »` : '';

// ─── Esprit d'équipe ────────────────────────────────────────
// Tout ce qui est « à deux » se gagne ensemble.

// Missions duo de la semaine (progression commune, XP pour les deux)
export const MISSIONS = [
  { id: 'together', text: 'Courir ensemble 2 fois',                 kind: 'together',  goal: 2,      xp: 150, icon: 'duo' },
  { id: 'km',       text: '25 km à deux',                           kind: 'kmSum',     goal: 25,     xp: 120, icon: 'run' },
  { id: 'sleep',    text: '3 nuits de 7 h+ pour tous les deux',     kind: 'sleepBoth', goal: 3,      xp: 100, icon: 'moon' },
  { id: 'steps',    text: '120 000 pas à deux',                     kind: 'stepsSum',  goal: 120000, xp: 80,  icon: 'foot' },
];

// Objectifs qu'on peut proposer à l'autre
export const CHALLENGE_IDEAS = [
  { text: 'Un footing de 5 km cette semaine',      kind: 'runKm', goal: 5,     days: 7 },
  { text: '10 000 pas sur 3 jours',                kind: 'steps', goal: 10000, days: 5 },
  { text: 'Au lit avant 23 h 30 trois soirs',      kind: 'bed',   goal: 3,     days: 5 },
  { text: 'Un footing au lever du soleil',         kind: 'early', goal: 1,     days: 7 },
  { text: 'Une vraie nuit de 8 h',                 kind: 'sleep8', goal: 1,    days: 4 },
];

// Ce que celui qui propose offre si l'autre réussit
export const REWARDS = [
  'je prépare le brunch',
  'massage de 15 minutes',
  "je t'offre des gaufres",
  'tu choisis le film',
  'je fais la vaisselle 3 jours',
];

// Encouragements rapides (le texte dépend de qui l'envoie)
export const CHEERS = (from) => [
  'Bravo ! 👏',
  'Tu gères 🔥',
  from === 'justine' ? 'Fière de toi 💛' : 'Fier de toi 💛',
  'On court ensemble demain ? 🏃',
  'Repose-toi bien 😴',
];

export const LEVEL_NAMES = ['Échauffement', 'Premières foulées', 'Petit trot', 'Bon rythme', 'Tempo', 'Fractionné', 'Endurance', 'Semi-pro', 'Machine', 'Marathon', 'Légende de Bruxelles', 'Mythe vivant'];
export const levelName = (n) => LEVEL_NAMES[Math.min(n - 1, LEVEL_NAMES.length - 1)];
