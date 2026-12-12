import {
  ChildLevel,
  GameChallenge,
  InteractiveStory,
  LanguageCategoryId,
  PronunciationCard,
  SubjectId,
} from '../types';

export interface SubjectMeta {
  id: SubjectId;
  title: string;
  subtitle: string;
  accentHex: string;
  softBg: string;
  badgeEmoji: string;
  category: 'languages' | 'core' | 'discovery';
}

export const SUBJECTS: SubjectMeta[] = [
  {
    id: 'english',
    title: 'Inglés del Cole',
    subtitle: 'Números, días, meses, colores y unidades escolares',
    accentHex: '#0EA5E9',
    softBg: '#F0F9FF',
    badgeEmoji: '🇬🇧',
    category: 'languages',
  },
  {
    id: 'french',
    title: 'Francés Mágico',
    subtitle: 'Números, días, meses, colores y animales',
    accentHex: '#EC4899',
    softBg: '#FDF2F8',
    badgeEmoji: '🇫🇷',
    category: 'languages',
  },
  {
    id: 'german',
    title: 'Alemán Aventurero',
    subtitle: 'Números, días, meses, naturaleza y animales',
    accentHex: '#F59E0B',
    softBg: '#FFFBEB',
    badgeEmoji: '🇩🇪',
    category: 'languages',
  },
  {
    id: 'chinese',
    title: 'Chino Mandarín',
    subtitle: 'Caracteres, pinyin, números, días y práctica oral',
    accentHex: '#EF4444',
    softBg: '#FEF2F2',
    badgeEmoji: '🇨🇳',
    category: 'languages',
  },
  {
    id: 'spanish_reading',
    title: 'Lectura y Cuentos',
    subtitle: 'Cuentos interactivos con humor y comprensión',
    accentHex: '#8B5CF6',
    softBg: '#F5F3FF',
    badgeEmoji: '📚',
    category: 'core',
  },
  {
    id: 'math',
    title: 'Matemáticas Visuales',
    subtitle: 'Conteo, sumas, restas, balanzas y cohetes',
    accentHex: '#10B981',
    softBg: '#ECFDF5',
    badgeEmoji: '🧮',
    category: 'core',
  },
  {
    id: 'logic',
    title: 'Laboratorio de Lógica',
    subtitle: 'Secuencias, intrusos, patrones y enigmas',
    accentHex: '#F97316',
    softBg: '#FFF7ED',
    badgeEmoji: '🧩',
    category: 'core',
  },
  {
    id: 'science_universe',
    title: 'Universo y Naturaleza',
    subtitle: 'Planetas, metamorfosis, clima y experimentos',
    accentHex: '#0284C7',
    softBg: '#F0F9FF',
    badgeEmoji: '🪐',
    category: 'discovery',
  },
  {
    id: 'money_kids',
    title: 'Mi Banco e Inversión',
    subtitle: 'Ahorra, invierte como pequeño inversor y compra bien',
    accentHex: '#D97706',
    softBg: '#FEF3C7',
    badgeEmoji: '🪙',
    category: 'discovery',
  },
];

export const LANGUAGE_CATEGORIES: { id: LanguageCategoryId; label: string; emoji: string }[] = [
  { id: 'all', label: 'Todo mezclado', emoji: '✨' },
  { id: 'numbers', label: 'Números', emoji: '🔢' },
  { id: 'days', label: 'Días de la semana', emoji: '📅' },
  { id: 'months', label: 'Meses y estaciones', emoji: '🗓️' },
  { id: 'colors', label: 'Colores', emoji: '🎨' },
  { id: 'animals', label: 'Animales', emoji: '🐻' },
  { id: 'food', label: 'Comida y frutas', emoji: '🍓' },
  { id: 'face_actions', label: 'Cara y acciones', emoji: '👀' },
  { id: 'space', label: 'Universo y naturaleza', emoji: '🚀' },
];

export interface SchoolUnitChecklistItem {
  id: string;
  unitLabel: string;
  topicEs: string;
  keyWords: string[];
  structures: string[];
}

export const ENGLISH_5YO_SCHOOL_UNITS: SchoolUnitChecklistItem[] = [
  {
    id: 'routines-songs',
    unitLabel: 'Rutinas y Canciones',
    topicEs: 'Saludos, días de la semana, meses, clima, emociones y números 1-20',
    keyWords: ['Hello', 'Monday', 'January', 'Sunny', 'Happy', 'Ten', 'Twenty'],
    structures: ["How's the weather?", 'If you are happy!'],
  },
  {
    id: 'story-1-bear',
    unitLabel: 'Unidad 1 · Colores y Animales',
    topicEs: '9 colores y 9 animales del cuento de observación',
    keyWords: ['brown', 'red', 'yellow', 'blue', 'green', 'purple', 'white', 'black', 'gold', 'bear', 'bird', 'duck', 'horse', 'frog', 'cat', 'dog', 'sheep', 'fish'],
    structures: ['What do you see?', 'I see a big brown bear.'],
  },
  {
    id: 'story-2-monster',
    unitLabel: 'Unidad 2 · Cara y Adjetivos',
    topicEs: 'Partes de la cara, tamaños y juego del monstruo verde',
    keyWords: ['eyes', 'nose', 'mouth', 'ears', 'hair', 'teeth', 'big', 'small', 'long'],
    structures: ['I have / It has', 'Go away!'],
  },
  {
    id: 'story-3-caterpillar',
    unitLabel: 'Unidad 3 · Días y Comida',
    topicEs: 'Días de la semana, frutas, dulces y contar cantidades',
    keyWords: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday', 'apple', 'pear', 'plum', 'strawberry', 'orange', 'watermelon', 'cupcake', 'ice cream', 'cheese'],
    structures: ['On Monday, the caterpillar ate...', 'I like / I don’t like', 'How many?'],
  },
  {
    id: 'story-4-stickman',
    unitLabel: 'Unidad 4 · Naturaleza y Acciones',
    topicEs: 'Río, árbol, nieve, familia y verbos de movimiento',
    keyWords: ['tree', 'stick', 'river', 'snow', 'fire', 'home', 'family', 'swan', 'run', 'fly', 'swim', 'fall', 'help', 'save'],
    structures: ["Where's Stick Man?", 'He is...', 'He goes...', 'I can see...'],
  },
];

interface VocabEntry {
  phrase: string;
  translationEs: string;
  phonetic: string;
  emoji: string;
  category: Exclude<LanguageCategoryId, 'all'>;
  topicTag: string;
  minAge: 5 | 7;
}

const ENGLISH_BANK: VocabEntry[] = [
  // Numbers
  { phrase: 'One, two, three', translationEs: 'Uno, dos, tres', phonetic: 'uan, tu, zri', emoji: '1️⃣', category: 'numbers', topicTag: 'Números 1-10', minAge: 5 },
  { phrase: 'Five', translationEs: 'Cinco', phonetic: 'fáiv', emoji: '5️⃣', category: 'numbers', topicTag: 'Números 1-10', minAge: 5 },
  { phrase: 'Ten', translationEs: 'Diez', phonetic: 'ten', emoji: '🔟', category: 'numbers', topicTag: 'Números 1-10', minAge: 5 },
  { phrase: 'Fifteen', translationEs: 'Quince', phonetic: 'fif-tín', emoji: '🔢', category: 'numbers', topicTag: 'Números 1-20', minAge: 5 },
  { phrase: 'Twenty', translationEs: 'Veinte', phonetic: 'tuén-ti', emoji: '🎯', category: 'numbers', topicTag: 'Números 1-20', minAge: 7 },
  // Days of the week
  { phrase: 'Monday', translationEs: 'Lunes', phonetic: 'mán-dei', emoji: '📅', category: 'days', topicTag: 'Días de la semana', minAge: 5 },
  { phrase: 'Tuesday', translationEs: 'Martes', phonetic: 'tiús-dei', emoji: '🌤️', category: 'days', topicTag: 'Días de la semana', minAge: 5 },
  { phrase: 'Wednesday', translationEs: 'Miércoles', phonetic: 'uéns-dei', emoji: '📚', category: 'days', topicTag: 'Días de la semana', minAge: 5 },
  { phrase: 'Friday', translationEs: 'Viernes', phonetic: 'frái-dei', emoji: '🎉', category: 'days', topicTag: 'Días de la semana', minAge: 5 },
  { phrase: 'Saturday and Sunday', translationEs: 'Sábado y Domingo', phonetic: 'sá-tur-dei and sán-dei', emoji: '🎈', category: 'days', topicTag: 'Fin de semana', minAge: 7 },
  // Months & Seasons
  { phrase: 'January', translationEs: 'Enero', phonetic: 'yá-niu-eri', emoji: '❄️', category: 'months', topicTag: 'Meses del año', minAge: 5 },
  { phrase: 'April', translationEs: 'Abril', phonetic: 'éi-pril', emoji: '🌸', category: 'months', topicTag: 'Meses del año', minAge: 5 },
  { phrase: 'August', translationEs: 'Agosto', phonetic: 'ó-gust', emoji: '🏖️', category: 'months', topicTag: 'Meses del año', minAge: 5 },
  { phrase: 'December', translationEs: 'Diciembre', phonetic: 'di-sém-ber', emoji: '🎄', category: 'months', topicTag: 'Meses del año', minAge: 7 },
  { phrase: 'Spring and Summer', translationEs: 'Primavera y Verano', phonetic: 'spring and sá-mer', emoji: '☀️', category: 'months', topicTag: 'Estaciones', minAge: 7 },
  // Colors
  { phrase: 'Red and yellow', translationEs: 'Rojo y amarillo', phonetic: 'red and yélou', emoji: '🔴', category: 'colors', topicTag: 'Colores', minAge: 5 },
  { phrase: 'Blue and green', translationEs: 'Azul y verde', phonetic: 'blu and grin', emoji: '🔵', category: 'colors', topicTag: 'Colores', minAge: 5 },
  { phrase: 'Purple and gold', translationEs: 'Morado y dorado', phonetic: 'pérpol and gold', emoji: '🟣', category: 'colors', topicTag: 'Colores', minAge: 5 },
  { phrase: 'Black and white', translationEs: 'Negro y blanco', phonetic: 'blak and uáit', emoji: '🐼', category: 'colors', topicTag: 'Colores', minAge: 5 },
  // Animals
  { phrase: 'Brown bear', translationEs: 'Oso marrón', phonetic: 'bráun ber', emoji: '🐻', category: 'animals', topicTag: 'Unidad 1 · Animales', minAge: 5 },
  { phrase: 'Yellow duck', translationEs: 'Pato amarillo', phonetic: 'yélou dak', emoji: '🦆', category: 'animals', topicTag: 'Unidad 1 · Animales', minAge: 5 },
  { phrase: 'Green frog', translationEs: 'Rana verde', phonetic: 'grin frog', emoji: '🐸', category: 'animals', topicTag: 'Unidad 1 · Animales', minAge: 5 },
  { phrase: 'Goldfish', translationEs: 'Pez dorado', phonetic: 'góld-fish', emoji: '🐠', category: 'animals', topicTag: 'Unidad 1 · Animales', minAge: 5 },
  { phrase: 'White sheep', translationEs: 'Oveja blanca', phonetic: 'uáit ship', emoji: '🐑', category: 'animals', topicTag: 'Unidad 1 · Animales', minAge: 5 },
  // Food
  { phrase: 'Strawberry', translationEs: 'Fresa', phonetic: 'stró-be-ri', emoji: '🍓', category: 'food', topicTag: 'Unidad 3 · Frutas', minAge: 5 },
  { phrase: 'Watermelon', translationEs: 'Sandía', phonetic: 'uó-ter-me-lon', emoji: '🍉', category: 'food', topicTag: 'Unidad 3 · Frutas', minAge: 5 },
  { phrase: 'Ice cream', translationEs: 'Helado', phonetic: 'áis krim', emoji: '🍦', category: 'food', topicTag: 'Unidad 3 · Comida', minAge: 5 },
  { phrase: 'Apple and pear', translationEs: 'Manzana y pera', phonetic: 'á-pol and per', emoji: '🍐', category: 'food', topicTag: 'Unidad 3 · Frutas', minAge: 5 },
  // Face & Actions
  { phrase: 'Big eyes', translationEs: 'Ojos grandes', phonetic: 'big áis', emoji: '👀', category: 'face_actions', topicTag: 'Unidad 2 · Cara', minAge: 5 },
  { phrase: 'Long nose', translationEs: 'Nariz larga', phonetic: 'long nóus', emoji: '👃', category: 'face_actions', topicTag: 'Unidad 2 · Cara', minAge: 5 },
  { phrase: 'Sharp teeth', translationEs: 'Dientes afilados', phonetic: 'sharp tiz', emoji: '🦷', category: 'face_actions', topicTag: 'Unidad 2 · Cara', minAge: 5 },
  { phrase: 'Swim and fly', translationEs: 'Nadar y volar', phonetic: 'suím and flái', emoji: '🏊', category: 'face_actions', topicTag: 'Unidad 4 · Acciones', minAge: 5 },
  // Space & Nature
  { phrase: 'Tree and river', translationEs: 'Árbol y río', phonetic: 'tri and rí-ver', emoji: '🌳', category: 'space', topicTag: 'Unidad 4 · Naturaleza', minAge: 5 },
  { phrase: 'Bright moon and stars', translationEs: 'Luna brillante y estrellas', phonetic: 'bráit mun and stars', emoji: '🌙', category: 'space', topicTag: 'Universo', minAge: 7 },
  { phrase: 'Red planet Mars', translationEs: 'Planeta rojo Marte', phonetic: 'red plá-net mars', emoji: '🪐', category: 'space', topicTag: 'Universo', minAge: 7 },
];

const FRENCH_BANK: VocabEntry[] = [
  { phrase: 'Un, deux, trois', translationEs: 'Uno, dos, tres', phonetic: 'an, dö, truá', emoji: '1️⃣', category: 'numbers', topicTag: 'Números', minAge: 5 },
  { phrase: 'Cinq et dix', translationEs: 'Cinco y diez', phonetic: 'sank e dis', emoji: '🔟', category: 'numbers', topicTag: 'Números', minAge: 5 },
  { phrase: 'Lundi', translationEs: 'Lunes', phonetic: 'lan-dí', emoji: '📅', category: 'days', topicTag: 'Días', minAge: 5 },
  { phrase: 'Vendredi', translationEs: 'Viernes', phonetic: 'van-dre-dí', emoji: '🎉', category: 'days', topicTag: 'Días', minAge: 5 },
  { phrase: 'Janvier', translationEs: 'Enero', phonetic: 'yan-vié', emoji: '❄️', category: 'months', topicTag: 'Meses', minAge: 5 },
  { phrase: 'Juillet', translationEs: 'Julio', phonetic: 'yui-yé', emoji: '☀️', category: 'months', topicTag: 'Meses', minAge: 7 },
  { phrase: 'Le soleil jaune', translationEs: 'El sol amarillo', phonetic: 'le so-léi yón', emoji: '💛', category: 'colors', topicTag: 'Colores', minAge: 5 },
  { phrase: 'Bleu et rouge', translationEs: 'Azul y rojo', phonetic: 'blö e ruy', emoji: '🔵', category: 'colors', topicTag: 'Colores', minAge: 5 },
  { phrase: 'Le chat noir', translationEs: 'El gato negro', phonetic: 'le sha nuár', emoji: '🐈‍⬛', category: 'animals', topicTag: 'Animales', minAge: 5 },
  { phrase: 'Un papillon bleu', translationEs: 'Una mariposa azul', phonetic: 'an pa-pi-yón blö', emoji: '🦋', category: 'animals', topicTag: 'Animales', minAge: 5 },
  { phrase: 'Une pomme rouge', translationEs: 'Una manzana roja', phonetic: 'un pom ruy', emoji: '🍎', category: 'food', topicTag: 'Frutas', minAge: 5 },
  { phrase: 'Les yeux et le nez', translationEs: 'Los ojos y la nariz', phonetic: 'les yö e le ne', emoji: '👀', category: 'face_actions', topicTag: 'Cara', minAge: 5 },
  { phrase: 'Les étoiles', translationEs: 'Las estrellas', phonetic: 'les e-tuál', emoji: '🌟', category: 'space', topicTag: 'Universo', minAge: 7 },
];

const GERMAN_BANK: VocabEntry[] = [
  { phrase: 'Eins, zwei, drei', translationEs: 'Uno, dos, tres', phonetic: 'ains, tsvai, drai', emoji: '1️⃣', category: 'numbers', topicTag: 'Números', minAge: 5 },
  { phrase: 'Fünf und zehn', translationEs: 'Cinco y diez', phonetic: 'fünf unt tsen', emoji: '🔟', category: 'numbers', topicTag: 'Números', minAge: 5 },
  { phrase: 'Montag', translationEs: 'Lunes', phonetic: 'món-tag', emoji: '📅', category: 'days', topicTag: 'Días', minAge: 5 },
  { phrase: 'Freitag', translationEs: 'Viernes', phonetic: 'frái-tag', emoji: '🎉', category: 'days', topicTag: 'Días', minAge: 5 },
  { phrase: 'Januar', translationEs: 'Enero', phonetic: 'yá-nu-ar', emoji: '❄️', category: 'months', topicTag: 'Meses', minAge: 5 },
  { phrase: 'Sommer', translationEs: 'Verano', phonetic: 'zó-mer', emoji: '☀️', category: 'months', topicTag: 'Estaciones', minAge: 7 },
  { phrase: 'Rot und blau', translationEs: 'Rojo y azul', phonetic: 'rot unt bláu', emoji: '🎨', category: 'colors', topicTag: 'Colores', minAge: 5 },
  { phrase: 'Der braune Bär', translationEs: 'El oso marrón', phonetic: 'der bráu-ne ber', emoji: '🐻', category: 'animals', topicTag: 'Animales', minAge: 5 },
  { phrase: 'Die grüne Raupe', translationEs: 'La oruga verde', phonetic: 'di grü-ne ráu-pe', emoji: '🐛', category: 'animals', topicTag: 'Animales', minAge: 5 },
  { phrase: 'Ein roter Apfel', translationEs: 'Una manzana roja', phonetic: 'ain ró-ter áp-fel', emoji: '🍎', category: 'food', topicTag: 'Frutas', minAge: 5 },
  { phrase: 'Augen und Nase', translationEs: 'Ojos y nariz', phonetic: 'áu-guen unt ná-ze', emoji: '👃', category: 'face_actions', topicTag: 'Cara', minAge: 5 },
  { phrase: 'Mond und Stern', translationEs: 'Luna y estrella', phonetic: 'mont unt shtern', emoji: '🌙', category: 'space', topicTag: 'Universo', minAge: 7 },
];

const CHINESE_BANK: VocabEntry[] = [
  { phrase: '一 二 三 (Yī, èr, sān)', translationEs: 'Uno, dos, tres', phonetic: 'Yī, èr, sān (i, ar, san)', emoji: '1️⃣', category: 'numbers', topicTag: 'Números', minAge: 5 },
  { phrase: '五 (Wǔ)', translationEs: 'Cinco', phonetic: 'Wǔ (u)', emoji: '5️⃣', category: 'numbers', topicTag: 'Números', minAge: 5 },
  { phrase: '十 (Shí)', translationEs: 'Diez', phonetic: 'Shí (shír)', emoji: '🔟', category: 'numbers', topicTag: 'Números', minAge: 5 },
  { phrase: '星期一 (Xīngqīyī)', translationEs: 'Lunes', phonetic: 'Xīngqīyī (shing-chi-i)', emoji: '📅', category: 'days', topicTag: 'Días', minAge: 5 },
  { phrase: '星期五 (Xīngqīwǔ)', translationEs: 'Viernes', phonetic: 'Xīngqīwǔ (shing-chi-u)', emoji: '🎉', category: 'days', topicTag: 'Días', minAge: 7 },
  { phrase: '一月 (Yīyuè)', translationEs: 'Enero', phonetic: 'Yīyuè (i-yué)', emoji: '❄️', category: 'months', topicTag: 'Meses', minAge: 5 },
  { phrase: '八月 (Bāyuè)', translationEs: 'Agosto', phonetic: 'Bāyuè (ba-yué)', emoji: '☀️', category: 'months', topicTag: 'Meses', minAge: 7 },
  { phrase: '红色 (Hóngsè)', translationEs: 'Color rojo', phonetic: 'Hóngsè (jong-se)', emoji: '🔴', category: 'colors', topicTag: 'Colores', minAge: 5 },
  { phrase: '蓝色 (Lánsè)', translationEs: 'Color azul', phonetic: 'Lánsè (lan-se)', emoji: '🔵', category: 'colors', topicTag: 'Colores', minAge: 5 },
  { phrase: '小猫 (Xiǎo māo)', translationEs: 'Gatito', phonetic: 'Xiǎo māo (shiáo mao)', emoji: '🐱', category: 'animals', topicTag: 'Animales', minAge: 5 },
  { phrase: '蝴蝶 (Húdié)', translationEs: 'Mariposa', phonetic: 'Húdié (jú-dié)', emoji: '🦋', category: 'animals', topicTag: 'Animales', minAge: 7 },
  { phrase: '苹果 (Píngguǒ)', translationEs: 'Manzana', phonetic: 'Píngguǒ (píng-guó)', emoji: '🍎', category: 'food', topicTag: 'Frutas', minAge: 5 },
  { phrase: '眼睛 (Yǎnjing)', translationEs: 'Ojos', phonetic: 'Yǎnjing (yan-ying)', emoji: '👀', category: 'face_actions', topicTag: 'Cara', minAge: 5 },
  { phrase: '太阳 (Tàiyáng)', translationEs: 'Sol', phonetic: 'Tàiyáng (tài-yáng)', emoji: '☀️', category: 'space', topicTag: 'Universo', minAge: 5 },
  { phrase: '月亮 (Yuèliang)', translationEs: 'Luna', phonetic: 'Yuèliang (yuè-liang)', emoji: '🌙', category: 'space', topicTag: 'Universo', minAge: 5 },
  { phrase: '星星 (Xīngxing)', translationEs: 'Estrellas', phonetic: 'Xīngxing (shing-shing)', emoji: '✨', category: 'space', topicTag: 'Universo', minAge: 7 },
];

const CARD_BG_BY_CATEGORY: Record<Exclude<LanguageCategoryId, 'all'>, string> = {
  numbers: '#FEF3C7',
  days: '#E0F2FE',
  months: '#FCE7F3',
  colors: '#F3E8FF',
  animals: '#DCFCE7',
  food: '#FFE4E6',
  face_actions: '#FFEDD5',
  space: '#E0E7FF',
};

function toPronunciationCards(
  lang: 'english' | 'french' | 'german' | 'chinese',
  langCode: 'en-US' | 'fr-FR' | 'de-DE' | 'zh-CN',
  bank: VocabEntry[],
): PronunciationCard[] {
  return bank.map((entry, idx) => ({
    id: `pron-${lang}-${idx}`,
    language: lang,
    langCode,
    category: entry.category,
    word: entry.phrase,
    spokenWord: entry.phrase.replace(/\s*\([^)]*\)/g, '').trim(),
    phonetic: entry.phonetic,
    translationEs: entry.translationEs,
    emoji: entry.emoji,
    visualBadgeBg: CARD_BG_BY_CATEGORY[entry.category],
    minAge: entry.minAge,
  }));
}

export const PRONUNCIATION_CARDS: PronunciationCard[] = [
  ...toPronunciationCards('english', 'en-US', ENGLISH_BANK),
  ...toPronunciationCards('french', 'fr-FR', FRENCH_BANK),
  ...toPronunciationCards('german', 'de-DE', GERMAN_BANK),
  ...toPronunciationCards('chinese', 'zh-CN', CHINESE_BANK),
];

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildLanguageChallenges(
  subject: 'english' | 'french' | 'german' | 'chinese',
  bank: VocabEntry[],
  level: ChildLevel,
  category: LanguageCategoryId = 'all',
  count = 5,
): GameChallenge[] {
  const ageCap = level === 'infantil-5' ? 5 : 7;
  let eligible = bank.filter((b) => b.minAge <= ageCap);
  if (category !== 'all') {
    const catFiltered = bank.filter((b) => b.category === category);
    if (catFiltered.length > 0) eligible = catFiltered;
  }
  const picked = shuffleArray(eligible).slice(0, Math.min(count, eligible.length));
  const langMap = {
    english: 'en-US',
    french: 'fr-FR',
    german: 'de-DE',
    chinese: 'zh-CN',
  } as const;

  return picked.map((entry, idx) => {
    const distractorPool = bank.filter((x) => x.phrase !== entry.phrase);
    const distractors = shuffleArray(distractorPool).slice(0, 2);
    const useListenPick = idx % 2 === 0;
    const rawOptions = shuffleArray([entry, ...distractors]).map((item, oIdx) => ({
      id: `opt-${idx}-${oIdx}`,
      label: useListenPick ? item.translationEs : item.phrase,
      emoji: item.emoji,
      spokenText: item.phrase.replace(/\s*\([^)]*\)/g, '').trim(),
    }));
    const correctOpt = rawOptions.find((o) => o.label === (useListenPick ? entry.translationEs : entry.phrase)) || rawOptions[0];
    const cleanSpoken = entry.phrase.replace(/\s*\([^)]*\)/g, '').trim();

    return {
      id: `${subject}-${Date.now()}-${idx}`,
      mechanic: useListenPick ? 'listen_pick' : 'picture_choice',
      subject,
      category: entry.category,
      topicTag: entry.topicTag,
      questionEs: useListenPick
        ? 'Pulsa el altavoz, escucha con atención y elige qué significa:'
        : `¿Cómo se dice "${entry.translationEs}"?`,
      targetPhrase: cleanSpoken,
      targetLang: langMap[subject],
      phoneticHint: entry.phonetic,
      translationEs: entry.translationEs,
      options: rawOptions,
      correctOptionId: correctOpt.id,
      funExplanation: `¡Muy bien! "${entry.phrase}" significa "${entry.translationEs}".`,
    };
  });
}

function buildMathChallenges(level: ChildLevel, count = 5): GameChallenge[] {
  const challenges: GameChallenge[] = [];
  const fruitPool = [
    { emoji: '🍓', name: 'fresas' },
    { emoji: '🍎', name: 'manzanas' },
    { emoji: '🍐', name: 'peras' },
    { emoji: '🪐', name: 'planetas' },
    { emoji: '⭐', name: 'estrellas' },
  ];

  for (let i = 0; i < count; i++) {
    const item = fruitPool[i % fruitPool.length];
    const mode = i % 3;

    if (level === 'infantil-5') {
      if (mode === 0) {
        const total = 3 + Math.floor(Math.random() * 7);
        const opts = shuffleArray([total, total + 1, Math.max(1, total - 1)]).map((n, idx) => ({
          id: `m-${i}-${idx}`,
          label: `${n} ${item.name}`,
          emoji: item.emoji,
        }));
        challenges.push({
          id: `math-5-${Date.now()}-${i}`,
          mechanic: 'math_visual',
          subject: 'math',
          topicTag: 'Conteo de la Oruga',
          questionEs: `La oruga glotona encontró estas ${item.name}. ¿Cuántas hay?`,
          visualItems: Array.from({ length: total }, () => ({ emoji: item.emoji, label: item.name })),
          options: opts,
          correctOptionId: opts.find((o) => o.label.startsWith(`${total} `))!.id,
          funExplanation: `¡Contaste ${total} ${item.name} perfectamente!`,
        });
      } else if (mode === 1) {
        const a = 1 + Math.floor(Math.random() * 5);
        const b = 1 + Math.floor(Math.random() * 4);
        const sum = a + b;
        const opts = shuffleArray([sum, sum + 2, Math.max(1, sum - 1)]).map((n, idx) => ({
          id: `m-${i}-${idx}`,
          label: String(n),
          emoji: '✨',
        }));
        challenges.push({
          id: `math-5-${Date.now()}-${i}`,
          mechanic: 'math_visual',
          subject: 'math',
          topicTag: 'Sumas en el Jardín',
          questionEs: `Tienes ${a} ${item.emoji} y encuentras ${b} ${item.emoji} más. ¿Cuántas tienes ahora?`,
          visualItems: [
            { emoji: item.emoji.repeat(a), label: `${a}` },
            { emoji: '➕', label: 'más' },
            { emoji: item.emoji.repeat(b), label: `${b}` },
          ],
          options: opts,
          correctOptionId: opts.find((o) => o.label === String(sum))!.id,
          funExplanation: `¡Genial! ${a} + ${b} = ${sum}.`,
        });
      } else {
        const start = 2 + Math.floor(Math.random() * 5);
        const ans = start + 2;
        const opts = shuffleArray([ans, ans + 1, ans - 1]).map((n, idx) => ({
          id: `m-${i}-${idx}`,
          label: String(n),
          emoji: '🚀',
        }));
        challenges.push({
          id: `math-5-${Date.now()}-${i}`,
          mechanic: 'logic_sequence',
          subject: 'math',
          topicTag: 'Cohete Numérico',
          questionEs: '¿Qué número falta para que despegue el cohete?',
          sequenceItems: [String(start), String(start + 1), '❓', String(start + 3)],
          options: opts,
          correctOptionId: opts.find((o) => o.label === String(ans))!.id,
          funExplanation: `¡Despegue! Después del ${start + 1} va el ${ans}.`,
        });
      }
    } else {
      if (mode === 0) {
        const a = 12 + Math.floor(Math.random() * 18);
        const b = 6 + Math.floor(Math.random() * 14);
        const sum = a + b;
        const opts = shuffleArray([sum, sum + 3, sum - 2]).map((n, idx) => ({
          id: `m7-${i}-${idx}`,
          label: String(n),
          emoji: '🛸',
        }));
        challenges.push({
          id: `math-7-${Date.now()}-${i}`,
          mechanic: 'math_visual',
          subject: 'math',
          topicTag: 'Cálculo Espacial',
          questionEs: `Un robot recogió ${a} cristales lunares y luego ${b} más. ¿Cuántos lleva en total?`,
          sequenceItems: [String(a), '+', String(b), '=', '❓'],
          options: opts,
          correctOptionId: opts.find((o) => o.label === String(sum))!.id,
          funExplanation: `¡Exacto! ${a} + ${b} = ${sum} cristales.`,
        });
      } else if (mode === 1) {
        const groups = 2 + Math.floor(Math.random() * 4);
        const perGroup = 3 + Math.floor(Math.random() * 4);
        const total = groups * perGroup;
        const opts = shuffleArray([total, total + perGroup, total - 2]).map((n, idx) => ({
          id: `m7-${i}-${idx}`,
          label: `${n} estrellas`,
          emoji: '⭐',
        }));
        challenges.push({
          id: `math-7-${Date.now()}-${i}`,
          mechanic: 'math_visual',
          subject: 'math',
          topicTag: 'Multiplicación Visual',
          questionEs: `Hay ${groups} cajas espaciales y cada caja guarda ${perGroup} estrellas. ¿Cuántas hay en total?`,
          visualItems: Array.from({ length: groups }, (_, g) => ({
            emoji: '⭐'.repeat(perGroup),
            label: `Caja ${g + 1}`,
          })),
          options: opts,
          correctOptionId: opts.find((o) => o.label.startsWith(`${total} `))!.id,
          funExplanation: `¡Brillante! ${groups} veces ${perGroup} (${groups} × ${perGroup}) son ${total}.`,
        });
      } else {
        const step = 2 + Math.floor(Math.random() * 3);
        const start = 4 + Math.floor(Math.random() * 6);
        const missing = start + step * 2;
        const opts = shuffleArray([missing, missing + step, missing - 1]).map((n, idx) => ({
          id: `m7-${i}-${idx}`,
          label: String(n),
          emoji: '🧩',
        }));
        challenges.push({
          id: `math-7-${Date.now()}-${i}`,
          mechanic: 'logic_sequence',
          subject: 'math',
          topicTag: 'Series Saltarinas',
          questionEs: `Descubre de cuánto en cuánto salta la rana y completa la serie:`,
          sequenceItems: [String(start), String(start + step), '❓', String(start + step * 3)],
          options: opts,
          correctOptionId: opts.find((o) => o.label === String(missing))!.id,
          funExplanation: `La serie suma +${step} en cada salto, así que falta el ${missing}.`,
        });
      }
    }
  }

  return challenges;
}

function buildLogicChallenges(level: ChildLevel): GameChallenge[] {
  const base5: GameChallenge[] = [
    {
      id: 'logic-5-1',
      mechanic: 'logic_sequence',
      subject: 'logic',
      topicTag: 'Patrones de Color',
      questionEs: '¿Qué fruta continúa la fila de la oruga?',
      sequenceItems: ['🍎', '🍐', '🍎', '🍐', '❓'],
      options: [
        { id: 'l1-a', label: 'Manzana', emoji: '🍎' },
        { id: 'l1-b', label: 'Sandía', emoji: '🍉' },
        { id: 'l1-c', label: 'Queso', emoji: '🧀' },
      ],
      correctOptionId: 'l1-a',
      funExplanation: 'El patrón alterna Manzana-Pera, ¡así que toca Manzana!',
    },
    {
      id: 'logic-5-2',
      mechanic: 'picture_choice',
      subject: 'logic',
      topicTag: 'Encuentra al Intruso',
      questionEs: 'Tres cosas viven en el río o nadan en el agua, pero una NO. ¿Cuál es la intrusa?',
      options: [
        { id: 'l2-a', label: 'Pato', emoji: '🦆' },
        { id: 'l2-b', label: 'Pez dorado', emoji: '🐠' },
        { id: 'l2-c', label: 'Cohete', emoji: '🚀' },
      ],
      correctOptionId: 'l2-c',
      funExplanation: '¡El cohete viaja al espacio, no nada en el río!',
    },
    {
      id: 'logic-5-3',
      mechanic: 'logic_sequence',
      subject: 'logic',
      topicTag: 'Secuencia Temporal',
      questionEs: '¿Qué pasa justo después de que la oruga duerme en su capullo?',
      sequenceItems: ['🥚', '🐛', '🫛', '❓'],
      options: [
        { id: 'l3-a', label: 'Sale una mariposa', emoji: '🦋' },
        { id: 'l3-b', label: 'Sale un dinosaurio', emoji: '🦖' },
        { id: 'l3-c', label: 'Nieve en verano', emoji: '☃️' },
      ],
      correctOptionId: 'l3-a',
      funExplanation: '¡Exacto! Huevo → Oruga → Capullo → Mariposa.',
    },
    {
      id: 'logic-5-4',
      mechanic: 'picture_choice',
      subject: 'logic',
      topicTag: 'Tamaños y Balanza',
      questionEs: 'Si un elefante pesa más que un perro, y el perro pesa más que una rana... ¿quién es el más ligero?',
      options: [
        { id: 'l4-a', label: 'La rana', emoji: '🐸' },
        { id: 'l4-b', label: 'El perro', emoji: '🐶' },
        { id: 'l4-c', label: 'El elefante', emoji: '🐘' },
      ],
      correctOptionId: 'l4-a',
      funExplanation: '¡Razonamiento perfecto! La rana es la más pequeñita y ligera.',
    },
  ];

  const base7: GameChallenge[] = [
    {
      id: 'logic-7-1',
      mechanic: 'logic_sequence',
      subject: 'logic',
      topicTag: 'Código Espacial',
      questionEs: 'Completa la secuencia secreta de la nave:',
      sequenceItems: ['🌑', '🌒', '🌓', '🌔', '❓'],
      options: [
        { id: 'l7-a', label: 'Luna llena', emoji: '🌕' },
        { id: 'l7-b', label: 'Cometa', emoji: '☄️' },
        { id: 'l7-c', label: 'Luna nueva', emoji: '🌑' },
      ],
      correctOptionId: 'l7-a',
      funExplanation: 'La luna va creciendo cada noche hasta volverse Luna llena.',
    },
    {
      id: 'logic-7-2',
      mechanic: 'picture_choice',
      subject: 'logic',
      topicTag: 'Acertijo de Puertas',
      questionEs: 'El tesoro NO está en la caja roja ni junto al cangrejo. ¿Dónde está?',
      visualItems: [
        { emoji: '🟥', label: 'Caja roja' },
        { emoji: '🦀', label: 'Caja con cangrejo' },
        { emoji: '🟦', label: 'Caja azul' },
      ],
      options: [
        { id: 'l7-2a', label: 'Caja azul', emoji: '🟦' },
        { id: 'l7-2b', label: 'Caja roja', emoji: '🟥' },
        { id: 'l7-2c', label: 'Caja del cangrejo', emoji: '🦀' },
      ],
      correctOptionId: 'l7-2a',
      funExplanation: 'Por eliminación lógica, ¡el tesoro solo puede estar en la caja azul!',
    },
    {
      id: 'logic-7-3',
      mechanic: 'logic_sequence',
      subject: 'logic',
      topicTag: 'Doble Patrón',
      questionEs: 'Observa el tamaño y la forma. ¿Qué ficha sigue?',
      sequenceItems: ['🔺', '🔵', '🔵', '🔺', '🔵', '❓'],
      options: [
        { id: 'l7-3a', label: 'Círculo azul', emoji: '🔵' },
        { id: 'l7-3b', label: 'Triángulo rojo', emoji: '🔺' },
        { id: 'l7-3c', label: 'Estrella', emoji: '⭐' },
      ],
      correctOptionId: 'l7-3a',
      funExplanation: 'Cada bloque es 1 triángulo y 2 círculos azules seguidos.',
    },
    {
      id: 'logic-7-4',
      mechanic: 'picture_choice',
      subject: 'logic',
      topicTag: 'Analogía Creativa',
      questionEs: 'Pez es a Río como Pájaro es a...',
      options: [
        { id: 'l7-4a', label: 'Cielo', emoji: '☁️' },
        { id: 'l7-4b', label: 'Zapato', emoji: '👟' },
        { id: 'l7-4c', label: 'Sartén', emoji: '🍳' },
      ],
      correctOptionId: 'l7-4a',
      funExplanation: 'El pez se mueve en el río y el pájaro vuela por el cielo.',
    },
  ];

  return shuffleArray(level === 'infantil-5' ? base5 : [...base7, ...base5.slice(1, 3)]).slice(0, 4);
}

function buildScienceUniverseChallenges(level: ChildLevel): GameChallenge[] {
  const bank: GameChallenge[] = [
    {
      id: 'sci-1',
      mechanic: 'curiosity_fact',
      subject: 'science_universe',
      topicTag: 'Sistema Solar',
      questionEs: '¿Qué planeta tiene unos anillos gigantes hechos de hielo y rocas espaciales?',
      options: [
        { id: 's1-a', label: 'Saturno', emoji: '🪐' },
        { id: 's1-b', label: 'La Luna', emoji: '🌙' },
        { id: 's1-c', label: 'Marte', emoji: '🔴' },
      ],
      correctOptionId: 's1-a',
      funExplanation: '¡Saturno! Sus anillos brillan como un collar gigante de cristales de hielo.',
    },
    {
      id: 'sci-2',
      mechanic: 'curiosity_fact',
      subject: 'science_universe',
      topicTag: 'Naturaleza Viva',
      questionEs: '¿Qué necesitan las plantas verdes para fabricar su propio alimento?',
      options: [
        { id: 's2-a', label: 'Luz del sol y agua', emoji: '☀️' },
        { id: 's2-b', label: 'Zapatos de deporte', emoji: '👟' },
        { id: 's2-c', label: 'Televisión', emoji: '📺' },
      ],
      correctOptionId: 's2-a',
      funExplanation: 'Con luz solar, agua y aire las hojas hacen fotosíntesis. ¡Magia verde!',
    },
    {
      id: 'sci-3',
      mechanic: 'curiosity_fact',
      subject: 'science_universe',
      topicTag: 'Planeta Rojo',
      questionEs: '¿Por qué llamamos a Marte el "Planeta Rojo"?',
      options: [
        { id: 's3-a', label: 'Su polvo tiene óxido de hierro', emoji: '🪨' },
        { id: 's3-b', label: 'Está cubierto de fresas', emoji: '🍓' },
        { id: 's3-c', label: 'Tiene semáforos gigantes', emoji: '🚦' },
      ],
      correctOptionId: 's3-a',
      funExplanation: 'Su suelo está lleno de polvo de hierro oxidado, ¡por eso se ve rojizo!',
    },
    {
      id: 'sci-4',
      mechanic: 'curiosity_fact',
      subject: 'science_universe',
      topicTag: 'Ciclo del Agua',
      questionEs: 'Cuando el sol calienta el río y el agua sube al cielo en forma de vapor, ¿qué forma?',
      options: [
        { id: 's4-a', label: 'Nubes esponjosas', emoji: '☁️' },
        { id: 's4-b', label: 'Piedras duras', emoji: '🪨' },
        { id: 's4-c', label: 'Hojas secas', emoji: '🍂' },
      ],
      correctOptionId: 's4-a',
      funExplanation: 'El vapor sube, se enfría y forma nubes que luego traen lluvia fresca.',
    },
  ];

  return shuffleArray(level === 'infantil-5' ? bank : [...bank]);
}

function buildMoneyChallenges(level: ChildLevel): GameChallenge[] {
  const bank5: GameChallenge[] = [
    {
      id: 'mon-5-1',
      mechanic: 'picture_choice',
      subject: 'money_kids',
      topicTag: 'Ahorrar y Comprar',
      questionEs: 'Hoy ganaste 4 monedas 🪙. Si quieres ahorrar para un cohete grande, ¿qué es más inteligente hacer?',
      options: [
        { id: 'm5-1a', label: 'Guardar una parte en la hucha y gastar solo un poquito', emoji: '🐷' },
        { id: 'm5-1b', label: 'Gastar todas corriendo en chicles', emoji: '🍬' },
        { id: 'm5-1c', label: 'Esconderlas debajo de la cama y olvidarlas', emoji: '🛏️' },
      ],
      correctOptionId: 'm5-1a',
      funExplanation: '¡Así piensan los ahorradores! Si guardas una parte cada vez, alcanzas cosas más grandes.',
    },
    {
      id: 'mon-5-2',
      mechanic: 'picture_choice',
      subject: 'money_kids',
      topicTag: 'Necesidad vs Capricho',
      questionEs: 'Tienes 5 monedas y hace frío fuera. ¿Qué es una NECESIDAD importante antes que un capricho?',
      options: [
        { id: 'm5-2a', label: 'Un gorro abrigado para no resfriarse', emoji: '🧶' },
        { id: 'm5-2b', label: 'Un silbato de plástico brillante', emoji: '📣' },
        { id: 'm5-2c', label: 'Tres globos gigantes', emoji: '🎈' },
      ],
      correctOptionId: 'm5-2a',
      funExplanation: '¡Exacto! Primero cubrimos lo que necesitamos para estar sanos y bien, y luego ahorramos para caprichos.',
    },
    {
      id: 'mon-5-3',
      mechanic: 'picture_choice',
      subject: 'money_kids',
      topicTag: 'Semilla Inversora',
      questionEs: 'Si inviertes 3 monedas en semillas para plantar fresas y luego vendes una cestita por 6 monedas, ¿qué pasó?',
      options: [
        { id: 'm5-3a', label: 'Tu dinero creció porque trabajaste con paciencia', emoji: '🌱' },
        { id: 'm5-3b', label: 'Perdiste todas las monedas', emoji: '🕳️' },
        { id: 'm5-3c', label: 'Las monedas se volvieron invisibles', emoji: '👻' },
      ],
      correctOptionId: 'm5-3a',
      funExplanation: '¡Invertir es usar monedas hoy para crear algo valioso que te dé más mañana!',
    },
  ];

  const bank7: GameChallenge[] = [
    {
      id: 'mon-7-1',
      mechanic: 'math_visual',
      subject: 'money_kids',
      topicTag: 'Puesto de Limonada',
      questionEs: 'Montaste un puesto de limonada: gastaste 4 monedas en limones 🍋 y vendiste vasos por 10 monedas 🪙. ¿Cuánto ganaste realmente (beneficio)?',
      sequenceItems: ['10 🪙', '-', '4 🍋', '=', '❓'],
      options: [
        { id: 'm7-1a', label: '6 monedas de ganancia', emoji: '🪙' },
        { id: 'm7-1b', label: '14 monedas', emoji: '💰' },
        { id: 'm7-1c', label: '2 monedas', emoji: '🍋' },
      ],
      correctOptionId: 'm7-1a',
      funExplanation: '¡Mentalidad emprendedora! Ingresos (10) menos gastos (4) = 6 monedas de beneficio.',
    },
    {
      id: 'mon-7-2',
      mechanic: 'picture_choice',
      subject: 'money_kids',
      topicTag: 'Regla de las 3 Huchas',
      questionEs: 'Ganaste 10 monedas ayudando en casa. Si sigues la regla de los pequeños inversores (Ahorrar, Invertir, Gastar), ¿cómo las repartes?',
      options: [
        { id: 'm7-2a', label: '4 ahorro · 3 inversión · 3 compras', emoji: '⚖️' },
        { id: 'm7-2b', label: '10 en cromos hoy mismo', emoji: '🃏' },
        { id: 'm7-2c', label: '0 ahorro · 10 en dulces', emoji: '🍭' },
      ],
      correctOptionId: 'm7-2a',
      funExplanation: 'Repartir en Ahorro, Inversión y Compras te da libertad hoy y un gran futuro mañana.',
    },
    {
      id: 'mon-7-3',
      mechanic: 'picture_choice',
      subject: 'money_kids',
      topicTag: 'No poner todo en una cesta',
      questionEs: 'Como inversor inteligente, ¿es mejor poner todas tus monedas en un solo proyecto o repartirlas en dos ideas distintas?',
      options: [
        { id: 'm7-3a', label: 'Repartirlas para estar más seguro si una falla', emoji: '🧺' },
        { id: 'm7-3b', label: 'Ponerlo todo en la idea más arriesgada', emoji: '🎲' },
        { id: 'm7-3c', label: 'No ahorrar nunca', emoji: '🚫' },
      ],
      correctOptionId: 'm7-3a',
      funExplanation: '¡Eso se llama diversificar! Si una idea tarda más, la otra te sigue ayudando.',
    },
  ];

  return shuffleArray(level === 'infantil-5' ? bank5 : [...bank7, ...bank5.slice(0, 1)]);
}

function buildSpanishReadingChallenges(level: ChildLevel): GameChallenge[] {
  const bank5: GameChallenge[] = [
    {
      id: 'read-5-1',
      mechanic: 'listen_pick',
      subject: 'spanish_reading',
      topicTag: 'Sílabas Divertidas',
      questionEs: 'Lee con calma o pulsa escuchar: ¿Cuál palabra empieza por "MA" como MARIPOSA?',
      targetPhrase: 'Mariposa',
      targetLang: 'es-ES',
      options: [
        { id: 'r5-1a', label: 'Manzana', emoji: '🍎' },
        { id: 'r5-1b', label: 'Perro', emoji: '🐶' },
        { id: 'r5-1c', label: 'Sol', emoji: '☀️' },
      ],
      correctOptionId: 'r5-1a',
      funExplanation: '¡MA-riposa y MA-nzana empiezan por la sílaba MA!',
    },
    {
      id: 'read-5-2',
      mechanic: 'story_choice',
      subject: 'spanish_reading',
      topicTag: 'Rimas con Humor',
      questionEs: 'El pato Renato se puso un zapato... ¿Qué palabra rima con ZAPA-TO?',
      options: [
        { id: 'r5-2a', label: 'Gato', emoji: '🐱' },
        { id: 'r5-2b', label: 'Nube', emoji: '☁️' },
        { id: 'r5-2c', label: 'Tren', emoji: '🚂' },
      ],
      correctOptionId: 'r5-2a',
      funExplanation: '¡Zapato rima con gato y con pato! Todos terminan en "-ato".',
    },
    {
      id: 'read-5-3',
      mechanic: 'picture_choice',
      subject: 'spanish_reading',
      topicTag: 'Lectura de Frase Corta',
      questionEs: 'Lee esta frase: "La rana salta sobre la hoja verde". ¿Qué hace la rana?',
      options: [
        { id: 'r5-3a', label: 'Salta en la hoja', emoji: '🐸' },
        { id: 'r5-3b', label: 'Conduce un autobús', emoji: '🚌' },
        { id: 'r5-3c', label: 'Duerme en la nieve', emoji: '❄️' },
      ],
      correctOptionId: 'r5-3a',
      funExplanation: '¡Leíste genial! La rana salta sobre la hoja verde.',
    },
    {
      id: 'read-5-4',
      mechanic: 'picture_choice',
      subject: 'spanish_reading',
      topicTag: 'Vocales Perdidas',
      questionEs: 'Completa la palabra del bosque: Á R B _ L',
      options: [
        { id: 'r5-4a', label: 'O (Árbol)', emoji: '🌳' },
        { id: 'r5-4b', label: 'I (Árbil)', emoji: '❌' },
        { id: 'r5-4c', label: 'U (Árbul)', emoji: '❌' },
      ],
      correctOptionId: 'r5-4a',
      funExplanation: '¡Árbol lleva la letra O!',
    },
  ];

  const bank7: GameChallenge[] = [
    {
      id: 'read-7-1',
      mechanic: 'story_choice',
      subject: 'spanish_reading',
      topicTag: 'Comprensión "Ley de Murphy"',
      questionEs: 'Lee: "Leo preparó su mochila perfecta para la excursión, pero al abrirla descubrió que su gato había cambiado los bocadillos por ovillos de lana". ¿Qué problema divertido ocurrió?',
      options: [
        { id: 'r7-1a', label: 'El gato cambió los bocadillos por lana', emoji: '🧶' },
        { id: 'r7-1b', label: 'Se olvidó los zapatos en la luna', emoji: '🌙' },
        { id: 'r7-1c', label: 'Llovió sopa de tomate', emoji: '🍅' },
      ],
      correctOptionId: 'r7-1a',
      funExplanation: '¡Lectura atenta! A veces hasta las mochilas mejor hechas tienen sorpresas felinas.',
    },
    {
      id: 'read-7-2',
      mechanic: 'picture_choice',
      subject: 'spanish_reading',
      topicTag: 'Sinónimos',
      questionEs: 'Si un cuento dice que el dragón estaba "entusiasmado", ¿qué significa?',
      options: [
        { id: 'r7-2a', label: 'Muy alegre y con ganas', emoji: '😄' },
        { id: 'r7-2b', label: 'Muy enfadado', emoji: '😠' },
        { id: 'r7-2c', label: 'Medio dormido', emoji: '😴' },
      ],
      correctOptionId: 'r7-2a',
      funExplanation: 'Estar entusiasmado significa sentir mucha alegría e ilusión.',
    },
    {
      id: 'read-7-3',
      mechanic: 'picture_choice',
      subject: 'spanish_reading',
      topicTag: 'Orden de Ideas',
      questionEs: '¿Qué frase está escrita con los signos y mayúsculas correctos?',
      options: [
        { id: 'r7-3a', label: '¡Qué estrella tan brillante veo hoy!', emoji: '🌟' },
        { id: 'r7-3b', label: 'qué estrella tan brillante veo hoy', emoji: '☁️' },
        { id: 'r7-3c', label: 'Brillante veo hoy qué estrella.', emoji: '🌀' },
      ],
      correctOptionId: 'r7-3a',
      funExplanation: '¡Exacto! Empieza con mayúscula y lleva signos de exclamación al principio y al final.',
    },
    {
      id: 'read-7-4',
      mechanic: 'story_choice',
      subject: 'spanish_reading',
      topicTag: 'Causa y Efecto',
      questionEs: 'Lee: "Como olvidaron cerrar la ventana del laboratorio, el viento voló todos los mapas de planetas". ¿Por qué volaron los mapas?',
      options: [
        { id: 'r7-4a', label: 'Porque dejaron la ventana abierta', emoji: '💨' },
        { id: 'r7-4b', label: 'Porque tenían alas', emoji: '🦋' },
        { id: 'r7-4c', label: 'Porque era de noche', emoji: '🌙' },
      ],
      correctOptionId: 'r7-4a',
      funExplanation: '¡Muy bien! Identificaste la causa exacta en la historia.',
    },
  ];

  return shuffleArray(level === 'infantil-5' ? bank5 : bank7);
}

export function generateChallengesForSubject(
  subject: SubjectId,
  level: ChildLevel,
  category: LanguageCategoryId = 'all',
): GameChallenge[] {
  switch (subject) {
    case 'english':
      return buildLanguageChallenges('english', ENGLISH_BANK, level, category, 5);
    case 'french':
      return buildLanguageChallenges('french', FRENCH_BANK, level, category, 5);
    case 'german':
      return buildLanguageChallenges('german', GERMAN_BANK, level, category, 5);
    case 'chinese':
      return buildLanguageChallenges('chinese', CHINESE_BANK, level, category, 5);
    case 'spanish_reading':
      return buildSpanishReadingChallenges(level);
    case 'math':
      return buildMathChallenges(level, 5);
    case 'logic':
      return buildLogicChallenges(level);
    case 'science_universe':
      return buildScienceUniverseChallenges(level);
    case 'money_kids':
      return buildMoneyChallenges(level);
  }
}

export const INTERACTIVE_STORIES: InteractiveStory[] = [
  {
    id: 'murphy-picnic',
    title: 'La Ley de Murphy en el Pícnic de la Oruga',
    subtitle: 'Cuando planeas un pícnic perfecto y todo da un giro cómico',
    minAge: 5,
    themeColor: '#F59E0B',
    coverEmoji: '🧺',
    schoolUnitTag: 'Inglés 5 años · Días y Frutas',
    pages: [
      {
        pageNumber: 1,
        illustrationScene: 'park',
        narrationEs:
          'Era lunes por la mañana. Sofía y la pequeña oruga verde prepararon una cesta preciosa con fresas rojas y queso para comer bajo el árbol.',
        murphyTwistEs:
          '¡Pero según la Ley de Murphy del pícnic, en cuanto extiendes el mantel… empieza a soplar un viento juguetón que hace volar las servilletas como mariposas!',
        englishHighlight: {
          phrase: 'On Monday I see strawberries',
          meaningEs: 'El lunes veo fresas',
        },
        questionEs: '¿Qué fruta roja llevaba Sofía en su cesta el lunes?',
        choices: [
          {
            id: 'p1-a',
            label: 'Fresas (Strawberries)',
            emoji: '🍓',
            isCorrect: true,
            reactionEs: '¡Sí! La oruga atrapó dos fresas justo antes de que rodaran cuesta abajo.',
          },
          {
            id: 'p1-b',
            label: 'Sopa caliente',
            emoji: '🥣',
            isCorrect: false,
            reactionEs: '¡Ups! Eso sería muy difícil de llevar en una cesta abierta.',
          },
        ],
      },
      {
        pageNumber: 2,
        illustrationScene: 'forest',
        narrationEs:
          'Al doblar la esquina del sendero, apareció un oso marrón enorme olfateando el aire con su gran nariz.',
        murphyTwistEs:
          'Todos pensaron que quería comerse las peras… ¡pero en realidad solo quería pedir un poco de música para bailar!',
        englishHighlight: {
          phrase: 'I see a big brown bear',
          meaningEs: 'Veo un gran oso marrón',
        },
        questionEs: '¿Qué decía la frase secreta en inglés para saludar al oso?',
        choices: [
          {
            id: 'p2-a',
            label: 'I see a big brown bear',
            emoji: '🐻',
            isCorrect: true,
            reactionEs: '¡Bravo! El oso dio tres saltos de alegría al escucharlo.',
          },
          {
            id: 'p2-b',
            label: 'Go away snow',
            emoji: '❄️',
            isCorrect: false,
            reactionEs: '¡Casi! Eso sería para decirle a la nieve que se vaya.',
          },
        ],
      },
      {
        pageNumber: 3,
        illustrationScene: 'kitchen',
        narrationEs:
          'Justo cuando iban a repartir el pastel de cierre, una rana verde saltó dentro del sombrero del papá y croó muy fuerte.',
        murphyTwistEs:
          '¡Si hay un charco cerca de tu merienda, una rana curiosa lo elegirá como trampolín! Por suerte todos rieron muchísimo.',
        englishHighlight: {
          phrase: 'One green frog and five pears',
          meaningEs: 'Una rana verde y cinco peras',
        },
        questionEs: '¿Cómo terminó este pícnic tan loco?',
        choices: [
          {
            id: 'p3-a',
            label: 'Riendo juntos y compartiendo peras',
            emoji: '🍐',
            isCorrect: true,
            reactionEs: '¡Final feliz! A veces los imprevistos hacen los mejores recuerdos.',
          },
          {
            id: 'p3-b',
            label: 'Escondidos bajo una piedra triste',
            emoji: '🪨',
            isCorrect: false,
            reactionEs: '¡No! Con humor todo se convierte en aventura.',
          },
        ],
      },
    ],
  },
  {
    id: 'murphy-space-tostada',
    title: 'La Tostada Espacial y la Ley de Murphy',
    subtitle: 'Un viaje a Marte donde las cosas caen… ¡o flotan al revés!',
    minAge: 7,
    themeColor: '#0EA5E9',
    coverEmoji: '🚀',
    schoolUnitTag: 'Universo y Lectura 7 años',
    pages: [
      {
        pageNumber: 1,
        illustrationScene: 'space',
        narrationEs:
          'El capitán Mateo despegó hacia Marte con su búho copiloto. Había calculado cada órbita, cada litro de combustible y hasta la hora del desayuno.',
        murphyTwistEs:
          'En la Tierra, si se te cae una tostada siempre cae del lado de la mermelada. Pero en el espacio sin gravedad… ¡la tostada se quedó flotando frente al radar girando como un platillo volante!',
        englishHighlight: {
          phrase: 'Look at the red planet Mars',
          meaningEs: 'Mira el planeta rojo Marte',
        },
        questionEs: '¿Por qué la tostada no cayó al suelo dentro de la nave?',
        choices: [
          {
            id: 'sp1-a',
            label: 'Porque en el espacio hay microgravedad',
            emoji: '🪐',
            isCorrect: true,
            reactionEs: '¡Científico brillante! Sin gravedad hacia abajo, todo flota en el aire.',
          },
          {
            id: 'sp1-b',
            label: 'Porque la mermelada tenía pegamento',
            emoji: '🍯',
            isCorrect: false,
            reactionEs: '¡Ja ja! Divertido, aunque la verdadera razón es la microgravedad.',
          },
        ],
      },
      {
        pageNumber: 2,
        illustrationScene: 'space',
        narrationEs:
          'Al aterrizar en un cráter de Marte, el ordenador de la nave pidió una contraseña matemática para abrir la compuerta del telescopio.',
        murphyTwistEs:
          'Justo cuando Mateo iba a pulsar el botón, su guante espacial tropezó y cambió el idioma de la pantalla al inglés.',
        englishHighlight: {
          phrase: 'How many stars? Twenty stars!',
          meaningEs: '¿Cuántas estrellas? ¡Veinte estrellas!',
        },
        questionEs: 'Si la compuerta pide 3 grupos de 4 estrellas, ¿cuántas estrellas son?',
        choices: [
          {
            id: 'sp2-a',
            label: '12 estrellas (3 × 4)',
            emoji: '⭐',
            isCorrect: true,
            reactionEs: '¡Compuerta abierta! El cielo de Marte brilló ante el telescopio.',
          },
          {
            id: 'sp2-b',
            label: '7 estrellas',
            emoji: '🌙',
            isCorrect: false,
            reactionEs: 'Eso sería sumar 3 + 4, pero aquí son 3 grupos de 4.',
          },
        ],
      },
      {
        pageNumber: 3,
        illustrationScene: 'castle',
        narrationEs:
          'Desde la ventana vieron pasar un cometa helado dejando una estela luminosa detrás de Saturno y sus anillos.',
        murphyTwistEs:
          '¡Ley de Murphy estelar! En cuanto guardas la cámara, aparece el cometa más bonito… por suerte Mateo lo dibujó al instante en su cuaderno de explorador.',
        englishHighlight: {
          phrase: 'The universe is full of wonders',
          meaningEs: 'El universo está lleno de maravillas',
        },
        questionEs: '¿De qué están hechos principalmente los anillos de Saturno?',
        choices: [
          {
            id: 'sp3-a',
            label: 'Hielo, polvo y rocas espaciales',
            emoji: '❄️',
            isCorrect: true,
            reactionEs: '¡Misión cumplida! Desbloqueaste una insignia espacial.',
          },
          {
            id: 'sp3-b',
            label: 'Cintas de papel de colores',
            emoji: '🎀',
            isCorrect: false,
            reactionEs: '¡Se volarían enseguida! Son millones de trozos de hielo y roca.',
          },
        ],
      },
    ],
  },
];
