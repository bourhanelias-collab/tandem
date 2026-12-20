// ─────────────────────────────────────────────────────────────
// PAS À PAS — contenu : profils, exercices, programme 12 semaines
// Tout est modifiable ici sans toucher au reste.
// ─────────────────────────────────────────────────────────────

export const PEOPLE = {
  // variable : jours libres différents chaque semaine (Alaoui, manager chez Aldi)
  alaoui: { name: 'Alaoui', color: '#A9B6FF', soft: '#E3E7FF', ink: '#2B3A8F',
    defaults: { age: 59, height: 165, weight: 85, knees: false, watch: true, variable: true, days: [7], time: '10:00', timeWe: '10:00' } },
  // Maria, prof : surtout le week-end, parfois un soir
  maria:  { name: 'Maria', color: '#FFB79C', soft: '#FFE6DB', ink: '#9A3D1C',
    defaults: { age: 59, height: 160, weight: 72, knees: true, watch: false, variable: false, days: [3, 6, 7], time: '19:00', timeWe: '10:30' } },
};
export const other = (who) => (who === 'alaoui' ? 'maria' : 'alaoui');

// unit : 'reps' (répétitions) ou 'sec' (secondes)
// knee : true = demande de plier les genoux en charge (évité si genoux sensibles)
export const EX = {
  march:        { name: 'Marche sur place', pose: 'march', unit: 'sec', how: 'Marchez sur place en balançant les bras. Respirez tranquillement.', tip: 'Levez les genoux juste un peu, sans forcer.' },
  seated_march: { name: 'Marche assise', pose: 'seated_march', unit: 'sec', how: 'Assise sur une chaise, levez un genou puis l’autre, comme si vous marchiez.', tip: 'Le dos reste droit, les mains sur la chaise.' },
  arm_circles:  { name: 'Moulinets de bras', pose: 'arm_circles', unit: 'sec', how: 'Bras tendus devant vous, montez-les au-dessus de la tête puis redescendez doucement.', tip: 'Gardez les épaules basses, loin des oreilles.' },
  ankles:       { name: 'Réveil des chevilles', pose: 'ankles', unit: 'sec', how: 'Assis, jambe tendue devant, pointez le pied puis ramenez-le vers vous.', tip: 'Changez de jambe à mi-temps.' },
  chair_stand:  { name: 'Lever de chaise', pose: 'chair_stand', unit: 'reps', knee: true, gear: 'Chaise', how: 'Assis au bord de la chaise, levez-vous bras tendus devant, puis rasseyez-vous lentement.', tip: 'Les genoux restent alignés avec les pieds. Rasseyez-vous en 3 secondes.' },
  chair_stand_hands: { name: 'Lever de chaise avec appui', pose: 'chair_stand_hands', unit: 'sec', knee: true, gear: 'Chaise', how: 'Mains sur les cuisses ou les accoudoirs, poussez pour vous lever, puis rasseyez-vous doucement.', tip: 'Ne descendez pas plus bas que ce qui est confortable pour vos genoux.' },
  goblet:       { name: 'Lever de chaise avec haltère', pose: 'goblet', unit: 'reps', knee: true, gear: 'Chaise · 1 haltère', how: 'Tenez un haltère contre la poitrine. Asseyez-vous à peine sur la chaise et relevez-vous.', tip: 'Poussez dans les talons, le dos bien droit.' },
  knee_ext:     { name: 'Extension de jambe assise', pose: 'knee_ext', unit: 'reps', gear: 'Chaise', how: 'Assise, tendez une jambe devant vous, tenez 2 secondes, puis reposez. Alternez.', tip: 'Excellent pour muscler l’avant de la cuisse sans abîmer le genou.' },
  calf_raise:   { name: 'Montées sur la pointe des pieds', pose: 'calf_raise', unit: 'reps', gear: 'Dossier de chaise', how: 'Une main sur le dossier, montez sur la pointe des pieds puis redescendez lentement.', tip: 'Aide la circulation et l’équilibre.' },
  hip_ext:      { name: 'Jambe tendue en arrière', pose: 'hip_ext', unit: 'reps', gear: 'Dossier de chaise', how: 'Tenez le dossier, poussez une jambe tendue vers l’arrière, puis ramenez-la. Alternez.', tip: 'Le buste reste droit, le mouvement est petit et contrôlé.' },
  knee_lift:    { name: 'Montées de genou', pose: 'knee_lift', unit: 'reps', gear: 'Dossier de chaise', how: 'Tenez le dossier et levez un genou devant vous, puis l’autre.', tip: 'Montez le genou à la hauteur qui est confortable.' },
  balance:      { name: 'Équilibre sur un pied', pose: 'balance', unit: 'sec', gear: 'Dossier de chaise', how: 'Une main sur le dossier, levez un pied et tenez. Changez de pied à mi-temps.', tip: 'Quand c’est facile, lâchez la chaise du bout des doigts.' },
  bridge:       { name: 'Pont des fesses', pose: 'bridge', unit: 'reps', gear: 'Lit ou tapis', how: 'Allongé sur le dos, genoux pliés, montez les fesses puis redescendez doucement.', tip: 'Ça se fait très bien sur le lit !' },
  wall_push:    { name: 'Pompes contre le mur', pose: 'wall_push', unit: 'reps', gear: 'Un mur', how: 'Mains sur le mur à hauteur d’épaules, pliez les bras pour approcher le visage du mur, puis poussez.', tip: 'Le corps reste droit comme une planche.' },
  incline_plank:{ name: 'Gainage sur la table', pose: 'incline_plank', unit: 'sec', gear: 'Table solide', how: 'Mains sur le bord d’une table, reculez les pieds, corps bien droit, et tenez en respirant.', tip: 'Rentrez légèrement le ventre. Ne bloquez pas la respiration.' },
  curl:         { name: 'Flexion des bras', pose: 'curl', unit: 'reps', gear: '2 haltères', how: 'Debout, haltères en main, pliez les coudes pour monter les poids, puis redescendez lentement.', tip: 'Les coudes restent collés au corps.' },
  press:        { name: 'Poussée au-dessus de la tête', pose: 'press', unit: 'reps', gear: 'Chaise · 2 haltères', how: 'Assis, haltères à hauteur d’épaules, poussez-les vers le plafond puis redescendez.', tip: 'Prenez des poids légers : le mouvement doit rester fluide.' },
  row:          { name: 'Tirage d’un bras', pose: 'row', unit: 'reps', gear: 'Chaise · 1 haltère', how: 'Une main sur la chaise, buste penché, tirez l’haltère vers la hanche puis redescendez. Changez de bras.', tip: 'Le dos reste plat. Très bon pour la posture.' },
  calf_stretch: { name: 'Étirement des mollets', pose: 'calf_stretch', unit: 'sec', gear: 'Un mur', how: 'Mains au mur, une jambe en arrière talon au sol. Tenez. Changez de jambe à mi-temps.', tip: 'Ça tire un peu, mais ça ne doit jamais faire mal.' },
  ham_stretch:  { name: 'Étirement de l’arrière des cuisses', pose: 'ham_stretch', unit: 'sec', gear: 'Chaise', how: 'Assis au bord de la chaise, une jambe tendue, penchez-vous doucement vers l’avant. Changez à mi-temps.', tip: 'Le dos reste droit, on bascule depuis les hanches.' },
  reach:        { name: 'Bras au ciel', pose: 'reach', unit: 'sec', how: 'Inspirez en montant les bras au ciel, soufflez en les redescendant.', tip: 'Lentement, en suivant votre respiration.' },
  breathe:      { name: 'Respiration calme', pose: 'breathe', unit: 'sec', gear: 'Chaise', how: 'Assis, inspirez par le nez en levant les bras, soufflez longuement par la bouche.', tip: 'Idéal aussi le soir pour mieux dormir.' },
};

// Phases du programme (12 semaines, puis on continue au niveau « Confiance »)
export const PHASES = [
  { from: 1, to: 4, name: 'Démarrage', text: 'On réveille le corps tout en douceur.' },
  { from: 5, to: 8, name: 'Progression', text: 'Un peu plus de répétitions, toujours sans douleur.' },
  { from: 9, to: 12, name: 'Confiance', text: 'Vous êtes plus fort·e : on garde le rythme.' },
];
export const phaseOf = (w) => PHASES.find((p) => w >= p.from && w <= p.to) || PHASES[2];

// Objectif santé (OMS, 60 ans et +) : 150 min d'activité modérée par semaine,
// atteint progressivement.
export const WEEK_GOAL = [60, 70, 80, 90, 100, 110, 120, 130, 140, 150, 150, 150];
export const weekGoal = (w) => WEEK_GOAL[Math.min(w, 12) - 1] || 150;

// Durée de marche conseillée (minutes) selon la semaine
const WALK = { alaoui: [20, 20, 25, 25, 30, 30, 35, 35, 40, 40, 45, 45], maria: [10, 10, 12, 15, 15, 20, 20, 25, 25, 30, 30, 30] };
export const walkMinutes = (who, w, knees) => (knees ? WALK.maria : WALK[who] || WALK.alaoui)[Math.min(w, 12) - 1];

// ── Construction d'une séance ─────────────────────────────────
// level : 1 (très doux) → 5 ; week : 1 → 12 ; knees : genoux sensibles
function volume(week, level) {
  const sets = week <= 2 ? 1 : week <= 6 ? 2 : 2 + (level >= 3 ? 1 : 0);
  const reps = Math.min(15, 6 + Math.floor(week / 2) + (level - 2));
  const hold = Math.min(45, 15 + week * 2 + (level - 2) * 3);
  return { sets, reps: Math.max(5, reps), hold: Math.max(15, hold) };
}
const warmup = (knees) => [
  { ex: knees ? 'seated_march' : 'march', sec: 60 },
  { ex: 'arm_circles', sec: 40 },
  { ex: 'ankles', sec: 40 },
];
const cooldown = (knees) => [
  { ex: 'calf_stretch', sec: 40 },
  { ex: 'ham_stretch', sec: 40 },
  { ex: knees ? 'breathe' : 'reach', sec: 40 },
];

export const KINDS = {
  legs:  { title: 'Jambes & équilibre', short: 'Jambes', icon: 'walk', color: '#DDF247' },
  upper: { title: 'Haut du corps', short: 'Bras & dos', icon: 'dumb', color: '#A9B6FF' },
  bike:  { title: 'Vélo d’intérieur', short: 'Vélo', icon: 'bike', color: '#8FCBEA' },
  walk:  { title: 'Marche dehors', short: 'Marche', icon: 'walk', color: '#FFB79C' },
  soft:  { title: 'Souplesse & détente', short: 'Souplesse', icon: 'leaf', color: '#D8EFD3' },
  homewalk: { title: 'Marche à la maison', short: 'Marche', icon: 'walk', color: '#FFB79C' },
  rest:  { title: 'Journée tranquille', short: 'Repos', icon: 'moon', color: '#E9ECFF' },
};

export function buildSession(kind, { who, week = 1, level = 2, knees = false, pain = false }) {
  const v = volume(week, level);
  const k = knees || pain;
  const blk = (ex, extra = {}) => EX[ex].unit === 'sec' ? { ex, sec: extra.sec || v.hold } : { ex, reps: extra.reps || v.reps };
  let main = [];
  if (kind === 'legs') {
    main = k
      ? [blk('knee_ext'), blk('calf_raise'), blk('hip_ext'), blk('bridge'), blk('balance', { sec: 20 + week * 2 })]
      : [blk(week >= 6 ? 'goblet' : 'chair_stand'), blk('calf_raise'), blk('hip_ext'), blk('bridge'), blk('balance', { sec: 20 + week * 2 })];
    if (k && week >= 5 && !pain && level >= 2) main.splice(1, 0, blk('chair_stand_hands', { sec: 30 }));
    if (!k && week >= 3) main.splice(3, 0, blk('knee_lift'));
  } else if (kind === 'upper') {
    main = [blk('wall_push'), blk('row'), blk('press'), blk('curl'), blk('incline_plank')];
  } else if (kind === 'soft') {
    return { kind, title: KINDS.soft.title, blocks: [
      { ex: 'reach', sec: 45 }, { ex: 'arm_circles', sec: 40 }, { ex: 'ankles', sec: 45 },
      { ex: k ? 'seated_march' : 'march', sec: 60 }, { ex: 'calf_stretch', sec: 50 }, { ex: 'ham_stretch', sec: 50 }, { ex: 'breathe', sec: 60 },
    ], rest: 10 };
  }
  // séries : on répète le bloc principal
  const blocks = [...warmup(k)];
  for (let s = 0; s < v.sets; s++) main.forEach((b) => blocks.push({ ...b, set: s + 1, sets: v.sets }));
  blocks.push(...cooldown(k));
  return { kind, title: KINDS[kind].title, blocks, rest: week <= 4 ? 30 : 25 };
}

// Vélo : segments guidés par « l'effort ressenti » (test de la parole)
export const EFFORT = {
  easy: { label: 'Facile', talk: 'Vous pouvez parler sans problème', res: 'Résistance basse', color: '#8FCBEA' },
  mod:  { label: 'Modéré', talk: 'Vous parlez, mais en phrases courtes', res: 'Résistance moyenne', color: '#DDF247' },
  hard: { label: 'Soutenu', talk: 'Parler devient difficile', res: 'Un peu plus de résistance', color: '#FFB79C' },
};
export function buildBike({ who, week = 1, level = 2, knees = false }) {
  const base = (knees ? 10 : 15) + Math.floor((week - 1) * (knees ? 1.8 : 1.8)) + (level - 2) * 2;
  const total = Math.max(8, Math.min(knees ? 30 : 40, base));
  const segs = [{ e: 'easy', min: 3, say: 'Échauffement : pédalez tranquillement.' }];
  let left = total - 5;
  if (week <= 3 || knees && week <= 6) segs.push({ e: 'mod', min: left, say: 'Effort modéré et régulier.' });
  else {
    const on = level >= 3 && !knees ? 'hard' : 'mod';
    while (left >= 3) { segs.push({ e: on, min: 1, say: on === 'hard' ? 'Un peu plus fort pendant une minute !' : 'Accélérez légèrement.' }); segs.push({ e: 'easy', min: 2, say: 'On récupère, tranquillement.' }); left -= 3; }
    if (left > 0) segs.push({ e: 'mod', min: left, say: 'Effort modéré.' });
  }
  segs.push({ e: 'easy', min: 2, say: 'Retour au calme, pédalez doucement.' });
  return { kind: 'bike', title: KINDS.bike.title, segs, minutes: segs.reduce((a, s) => a + s.min, 0),
    note: knees ? 'Réglez la selle assez haut : en bas du coup de pédale, le genou est presque tendu. C’est la clé pour des genoux sans douleur.' : 'Selle à hauteur de hanche quand vous êtes debout à côté du vélo.' };
}

// Une séance par jour libre ; les types tournent d'une semaine à l'autre
// pour que tout soit travaillé même avec un seul jour libre.
// Les autres jours : rien d'obligatoire (petite marche facultative).
const ROTA = ['legs', 'bike', 'upper', 'soft'];
export function planFor(dayNum, days = [6, 7], week = 1) {
  const i = days.indexOf(dayNum);
  if (i < 0) return 'rest';
  return ROTA[(i + (week - 1) * days.length) % (days.length >= 3 ? 3 : 4)];
}

// Durée estimée (minutes)
export function sessionMinutes(s) {
  if (s.segs) return s.minutes;
  let sec = 0;
  s.blocks.forEach((b) => { sec += (b.sec || b.reps * 4) + s.rest; });
  return Math.round(sec / 60);
}

export const TIPS = [
  { icon: 'drop', t: 'Buvez un verre d’eau en vous levant : après la nuit, le corps en a besoin.' },
  { icon: 'moon', t: 'Couchez-vous à heure fixe, même le week-end : c’est le meilleur secret d’un bon sommeil.' },
  { icon: 'knee', t: 'Bouger fait du bien aux genoux : le cartilage se nourrit du mouvement. Allez-y doucement, mais régulièrement.' },
  { icon: 'heart', t: '150 minutes de marche rapide par semaine réduisent nettement le risque de maladies du cœur.' },
  { icon: 'walk', t: 'Une marche de 10 minutes après le repas aide à faire baisser le sucre dans le sang.' },
  { icon: 'sun', t: 'Un peu de lumière du jour le matin aide à mieux dormir le soir.' },
  { icon: 'moon', t: 'Évitez les écrans 30 minutes avant de dormir. Un livre, une tisane… et au lit !' },
  { icon: 'dumb', t: 'Après 50 ans, on perd du muscle chaque année si on ne le travaille pas. Deux séances par semaine suffisent à inverser la tendance.' },
  { icon: 'knee', t: 'Douleur au genou ? Préférez le vélo à la marche ce jour-là : le genou travaille sans porter le poids du corps.' },
  { icon: 'heart', t: 'Une douleur dans la poitrine, un essoufflement inhabituel ou un vertige : on arrête et on consulte.' },
];

export const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
export const DAYS_S = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

// ── Séances vidéo avec un coach (YouTube, lecteur intégré à l'app) ──
// Trouvées via la recherche YouTube ; le nom du coach est complété
// automatiquement au lancement. Une vidéo supprimée ou non intégrable
// est retirée toute seule de la liste sur le téléphone.
// knees: true = convient aux genoux sensibles (assis / sans flexion forcée)
export const VIDEOS = {
  legs: [
    { id: 'ZG1DNvpZLdo', label: 'Gym douce senior : renforcement corps complet', coach: 'French And Fit', min: 20, level: 'Très doux', knees: true },
    { id: 'F7KqIU1Mzhs', label: 'Renforcement musculaire et équilibre', coach: 'Sandrine · Gym Seniors', min: 20, level: 'Doux' },
    { id: 'biuO2RGkjnw', label: 'Équilibre, réveil musculaire et souplesse', min: 20, level: 'Doux' },
    { id: '-6UxTufkFbA', label: 'Gym douce senior : corps complet, sans matériel', coach: 'French And Fit', min: 20, level: 'Très doux' },
    { id: 'ZMJfwEEyDJc', label: 'Gym douce sur chaise : corps complet', coach: 'French And Fit', min: 20, level: 'Très doux', knees: true, seated: true },
    { id: 'vbDVuI-rLEM', label: 'Gym douce sur chaise pour seniors', min: 20, level: 'Très doux', knees: true, seated: true },
    { id: 'lz2Mq-YzZ4c', label: 'Sur chaise : bouger les jambes et les bras', min: 20, level: 'Très doux', knees: true, seated: true },
    { id: '4YpwWPrAIvM', label: 'Genoux : 8 exercices contre l’arthrose', min: 12, level: 'Kiné', knees: true, seated: true },
    { id: '7cGymofaqHk', label: 'Genoux : 6 exercices à faire en même temps que le kiné', min: 12, level: 'Kiné', knees: true, seated: true },
  ],
  upper: [
    { id: 'u_pB_OkuKks', label: 'Haut du corps avec haltères, spécial 40 ans et +', min: 20, level: 'Modéré' },
    { id: 'J9M3Ry6F_KQ', label: 'Haut du corps avec haltères, 10 minutes', min: 10, level: 'Doux', knees: true },
    { id: 'PLhHFCYeV_8', label: 'Haut du corps avec haltères, débutant', min: 15, level: 'Modéré', knees: true },
    { id: 'tyYfIsMiXj8', label: 'Yoga sur chaise pour les 60 ans et +', min: 20, level: 'Très doux', knees: true, seated: true },
  ],
  bike: [
    { id: 'bdm7WDeY19s', label: 'Cardio vélo sur le rythme, débutant', coach: 'Corine Fortin', min: 20, level: 'Débutant', knees: true },
    { id: 'bdWq6xPK-eI', label: 'Vélo d’appartement : séance 1 sur 6', min: 30, level: 'Débutant' },
    { id: 'G_uoRu3ffaU', label: 'Vélo + renforcement, débutant', min: 20, level: 'Modéré' },
  ],
  soft: [
    { id: 'yeo3Qd-k0DU', label: 'Mobilité douce : 9 exercices pour débutants', min: 15, level: 'Très doux', knees: true },
    { id: 'FsIGRoDutuw', label: 'Gym douce du matin, 50-60 ans', min: 15, level: 'Très doux', knees: true },
    { id: 'HMCwVBYQ8Zs', label: 'Étirements de tout le corps', min: 15, level: 'Doux' },
  ],
  homewalk: [
    { id: '9EbtopBsdUk', label: 'Marche active à la maison', min: 20, level: 'Doux', knees: true },
    { id: 'rSU5-z4lBVY', label: 'Marche active sans sauter', min: 20, level: 'Modéré' },
  ],
};
