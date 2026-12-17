// Curated Muggu & Rangoli Contests + Daily Streak Arena Data

export const CONTEST_TYPES = [
  { id: 'all', labelKey: 'typeAll' },
  { id: 'daily', labelKey: 'typeDaily' },
  { id: 'festival', labelKey: 'typeFestival' },
  { id: 'knot', labelKey: 'typeKnot' },
  { id: 'digital', labelKey: 'typeDigital' },
  { id: 'theme', labelKey: 'typeTheme' }
];

export const INITIAL_CONTESTS = [
  {
    id: 'daily-streak',
    type: 'daily',
    isDailyStreak: true,
    title: 'Daily Streak — Morning Muggu',
    titleTelugu: 'రోజువారీ ముగ్గు స్ట్రీక్',
    edition: 'Everyday Ritual & Feed',
    theme: 'Share your daily doorstep or digital muggu and keep your streak alive',
    description: 'Post your everyday muggu to the community feed without formal contest rules and build your daily streak.',
    status: 'Active',
    deadline: null,
    totalPrize: 'Streak Badge',
    prizeDetails: 'Build 7, 14 & 30-day streaks to earn featured Weekly Streak Star recognition.',
    organizer: 'muggu Community',
    categories: ['Daily Streak', 'Chukkala Muggu', 'Sikku / Melikalu', 'Freehand Color Rangoli', 'Digital Studio Art'],
    rules: [
      'Share any daily courtyard photo or digital muggu drawing.',
      'One post per day keeps your Daily Streak flame alive.',
      'Appears in the community Feed under Daily Streak.'
    ],
    coverGradient: 'from-amber-500 via-yellow-500 to-orange-500',
    icon: 'Flame',
    entriesCount: 64
  },
  {
    id: 'sankranti-2026',
    type: 'festival',
    title: 'Sankranti Maha Muggu Poteelu',
    titleTelugu: 'సంక్రాంతి మహా ముగ్గుల పోటీలు',
    edition: 'Annual State Festival',
    theme: 'Harvest, Sun God (Surya Bhagavan) & Gobbemmalu',
    description: 'The premier festive contest celebrating Dhanurmasam and Makara Sankranti traditions in Chukkalu, Ratham, and Gobbemma.',
    status: 'Active',
    deadline: '2027-01-16T23:59:59',
    totalPrize: '₹50,000',
    prizeDetails: '1st: ₹25,000 + Gold Medal | 2nd: ₹15,000 | 3rd: ₹10,000',
    organizer: 'Andhra-Telangana Heritage Arts Council',
    categories: ['Chukkala Muggu', 'Sikku / Melikalu', 'Ratham / Chariot', 'Freehand Color Rangoli'],
    rules: [
      'Must use traditional rice flour (Biyyapu pindi) for baseline contours.',
      'Sikku/knot entries must demonstrate continuous loops around dots.',
      'Photo submission includes WIP and final decorated view.',
      'Digital studio entries are accepted.'
    ],
    coverGradient: 'from-amber-600 via-orange-600 to-red-700',
    icon: 'Sun',
    entriesCount: 38
  },
  {
    id: 'sikku-knot-masters',
    type: 'knot',
    title: 'Brahma Mudi & Sikku Kolam',
    titleTelugu: 'బ్రహ్మముడి - మెలికల ముగ్గులు',
    edition: 'Geometry & Knot Craft',
    theme: 'Single Endless Line & Complex Knot Theory',
    description: 'Dedicated to the mathematical art of twisted loops (Melikalu), continuous single-line knots, and interlaced Sandhu Chukkalu.',
    status: 'Active',
    deadline: '2027-01-05T18:00:00',
    totalPrize: '₹35,000',
    prizeDetails: '1st: ₹20,000 + Brahma Mudi Trophy | 2nd: ₹10,000 | 3rd: ₹5,000',
    organizer: 'South Indian Folk Art & Mathematics Society',
    categories: ['Sikku / Melikalu', 'Mathematical Single-Line', 'Interlaced Sandhu Chukkalu'],
    rules: [
      'Focus is strictly on geometry, dot alignment, and symmetry.',
      'Continuous lines that weave seamlessly without dead-ends score higher.',
      'Kaavi (red terracotta outline) is recommended for contrast.'
    ],
    coverGradient: 'from-rose-700 via-red-800 to-stone-900',
    icon: 'Compass',
    entriesCount: 24
  },
  {
    id: 'digital-symmetry-open',
    type: 'digital',
    title: 'Digital Kaleido & Beginner Open',
    titleTelugu: 'డిజిటల్ కలైడో ఓపెన్ పోటీ',
    edition: 'In-App Draw Studio Challenge',
    theme: 'Symmetrical Kaleidoscope & Dot-Grid Art',
    description: 'Create directly on the in-app Draw canvas using 8-way Kaleidoscope, rice-flour texture, and custom dot grids.',
    status: 'Active',
    deadline: '2026-12-31T23:59:59',
    totalPrize: '₹15,000',
    prizeDetails: 'Top 5 Digital Creators featured on the home feed & awarded cash honors.',
    organizer: 'muggu Studio Guild',
    categories: ['Digital Studio Art', 'Chukkala Muggu', 'Sikku / Melikalu'],
    rules: [
      'Drawn right inside the app canvas — no courtyard photo needed.',
      'Kaleidoscope and Symmetry guides are encouraged.',
      'Beginner friendly with any dot count from 3 to 19.'
    ],
    coverGradient: 'from-yellow-600 via-amber-700 to-zinc-900',
    icon: 'Sparkles',
    entriesCount: 29
  },
  {
    id: 'dhanurmasam-ratham',
    type: 'theme',
    title: 'Ratham (Chariot) Muggu Fest',
    titleTelugu: 'ధనుర్మాసం రథం ముగ్గుల పండుగ',
    edition: 'Temple Town Special',
    theme: 'Chariots of Surya & Venkateswara',
    description: 'Celebrate the solar transition with towering Ratham (Chariot) designs, linked ropes, and festive flag finials.',
    status: 'Judging',
    deadline: '2026-12-10T23:59:59',
    totalPrize: '₹20,000',
    prizeDetails: 'Top 3 Chariot Masters awarded temple mementos & cash honors.',
    organizer: 'Godavari Cultural Trust',
    categories: ['Ratham / Chariot', 'Chukkala Muggu'],
    rules: [
      'Ratham design must depict wheels, chariot flags, and rope cords.',
      'Both dotted framework and geometric alignment are evaluated.'
    ],
    coverGradient: 'from-orange-500 via-amber-600 to-yellow-600',
    icon: 'Sparkles',
    entriesCount: 19
  },
  {
    id: 'diwali-colors-2026',
    type: 'festival',
    title: 'Deepavali Jyothi Rangoli Gala',
    titleTelugu: 'దీపావళి జ్యోతి రంగవల్లికల పోటీ',
    edition: 'Completed Edition',
    theme: 'Diyas, Floral Mandalas & Vibrant Powders',
    description: 'The festival of lights celebrated with luminous deepams and floral concentric mandalas.',
    status: 'Completed',
    deadline: '2026-11-01T20:00:00',
    totalPrize: '₹30,000',
    prizeDetails: 'Winners awarded Gold & Silver Diya mementos.',
    organizer: 'Vasavi Arts Club',
    categories: ['Freehand Color Rangoli', 'Floral / Sanskar Bharati'],
    rules: ['At least 5 distinct natural shades to be utilized.'],
    coverGradient: 'from-purple-800 via-indigo-700 to-amber-600',
    icon: 'Flame',
    entriesCount: 42
  }
];

export const ENTRY_IMAGE_MAP = {
  'entry-0': '/src/assets/images/muggu_daily_morning_1797315567830.jpg',
  'entry-1': '/assets/aistudio/Gemini_Generated_Image_ajf1zjajf1zjajf1_3d7bdbc2.png',
  'entry-2': '/src/assets/images/muggu_lotus_courtyard_1797315566025.jpg',
  'entry-3': '/src/assets/images/muggu_sankranti_ratham_1797315565042.jpg',
  'entry-4': '/src/assets/images/muggu_sikku_knot_1797315570498.jpg',
  'entry-5': '/src/assets/images/muggu_sankranti_ratham_1797315565042.jpg'
};

export const INITIAL_ENTRIES = [
  {
    id: 'entry-0',
    contestId: 'daily-streak',
    isDailyStreak: true,
    streakDay: 14,
    title: 'Morning Doorstep 5-Dot Star Muggu',
    titleTelugu: 'ఉదయపు వాకిలి చుక్కల ముగ్గు',
    artistName: 'Lakshmi Narasimhan',
    location: 'Guntur, AP',
    category: 'Daily Streak',
    dotSpec: '5 to 1 Diamond',
    imageUrl: ENTRY_IMAGE_MAP['entry-0'],
    description: 'Drawn right after sunrise with fine rice flour, turmeric, and kumkum at the main threshold to keep a 14-day morning streak alive.',
    materialsUsed: 'Rice flour, turmeric, kumkum, clay diya',
    votes: 63,
    isWinner: null,
    createdAt: '2026-12-14T06:25:00'
  },
  {
    id: 'entry-1',
    contestId: 'sikku-knot-masters',
    title: "Amma's Vintage Brahma Mudi - 5 to 1 Sikku",
    titleTelugu: 'అమ్మ దాచిన బ్రహ్మముడి మెలిక ముగ్గు',
    artistName: 'Smt. Sarada Devi & Sai Krishna',
    location: 'Rajahmundry, Andhra Pradesh',
    category: 'Sikku / Melikalu',
    dotSpec: '5 to 1 Interlaced (Sandhu Chukkalu)',
    imageUrl: ENTRY_IMAGE_MAP['entry-1'],
    description: 'Recreated from a cherished handwritten notebook scrap handed down through generations. A continuous fluid loop that weaves through a 5-to-1 diamond interlaced dot grid with perfect bilateral harmony.',
    materialsUsed: 'Rice powder (Biyyapu Pindi), Geru / Kaavi border',
    votes: 142,
    juryScore: {
      symmetry: 9.6,
      precision: 9.4,
      colorHarmony: 8.8,
      creativity: 9.5,
      total: 37.3,
      notes: 'Authentic heritage knot. Fluid continuous looping with classic vintage provenance.'
    },
    isWinner: 'Gold Trophy Winner',
    createdAt: '2026-12-12T10:15:00'
  },
  {
    id: 'entry-2',
    contestId: 'sankranti-2026',
    title: 'Asta Lakshmi Lotus Chukkala Muggu',
    titleTelugu: 'అష్టలక్ష్మి కమలాల చుక్కల ముగ్గు',
    artistName: 'Pravallika Rao',
    location: 'Vijayawada, AP',
    category: 'Chukkala Muggu',
    dotSpec: '15 x 15 Straight Grid (Ner Chukkalu)',
    imageUrl: ENTRY_IMAGE_MAP['entry-2'],
    description: 'An intricate 8-fold symmetrical lotus mandala drawn on a swept stone courtyard floor with marigold petals and brass oil lamps at the perimeter.',
    materialsUsed: 'Coarse rice flour, marigold petals, kumkum, turmeric',
    votes: 98,
    juryScore: {
      symmetry: 9.2,
      precision: 9.0,
      colorHarmony: 9.6,
      creativity: 8.9,
      total: 36.7,
      notes: 'Exceptional center symmetry and vibrant petal placement.'
    },
    isWinner: null,
    createdAt: '2026-12-12T14:30:00'
  },
  {
    id: 'entry-3',
    contestId: 'sankranti-2026',
    title: 'Suryodayam - Royal Sankranti Ratham',
    titleTelugu: 'సూర్యోదయం - సంక్రాంతి రథం ముగ్గు',
    artistName: 'Padma & Lavanya K.',
    location: 'Warangal, Telangana',
    category: 'Ratham / Chariot',
    dotSpec: '21 to 1 Interlaced (Sandhu Chukkalu)',
    imageUrl: ENTRY_IMAGE_MAP['entry-3'],
    description: 'A grand chariot flanked by ceremonial ropes, twin dotted wheels, and flying pennants symbolizing Surya Bhagavan crossing into Makara Rasi.',
    materialsUsed: 'Rice flour, bright Kaavi, vermilion, powdered brick',
    votes: 115,
    juryScore: {
      symmetry: 9.1,
      precision: 9.3,
      colorHarmony: 9.0,
      creativity: 9.4,
      total: 36.8,
      notes: 'Magnificent chariot ropes and wheel details.'
    },
    isWinner: null,
    createdAt: '2026-12-11T09:40:00'
  },
  {
    id: 'entry-4',
    contestId: 'sikku-knot-masters',
    title: 'Navagraha 9-Dot Continuous Endless Loop',
    titleTelugu: 'నవగ్రహ అఖండ మెలిక ముగ్గు',
    artistName: 'Bhavani Sankaran',
    location: 'Chennai / Hyderabad',
    category: 'Sikku / Melikalu',
    dotSpec: '7 to 1 Interlaced Knot',
    imageUrl: ENTRY_IMAGE_MAP['entry-4'],
    description: 'Drawn in a single continuous stroke without lifting the hand, featuring interlaced cornerstones and kaavi terracotta borders.',
    materialsUsed: 'Raw rice flour and terracotta Kaavi wash',
    votes: 84,
    juryScore: {
      symmetry: 9.5,
      precision: 9.2,
      colorHarmony: 8.7,
      creativity: 9.1,
      total: 36.5,
      notes: 'Mathematical mastery in loop continuity.'
    },
    isWinner: null,
    createdAt: '2026-12-10T16:20:00'
  },
  {
    id: 'entry-5',
    contestId: 'dhanurmasam-ratham',
    title: 'Tirumala Garuda Ratham with Gobbemma',
    titleTelugu: 'తిరుమల గరుడ రథం మరియు గొబ్బెమ్మలు',
    artistName: 'K. Meenakshi',
    location: 'Tirupati, AP',
    category: 'Ratham / Chariot',
    dotSpec: '11 x 11 Straight Grid',
    imageUrl: ENTRY_IMAGE_MAP['entry-5'],
    description: 'Chariot muggu decorated for Dhanurmasam mornings with bold red terracotta accents and dotted wheels.',
    materialsUsed: 'Natural rice flour, Kaavi, turmeric',
    votes: 76,
    juryScore: {
      symmetry: 8.9,
      precision: 8.8,
      colorHarmony: 9.3,
      creativity: 9.0,
      total: 36.0,
      notes: 'Rich cultural essence and festival authenticity.'
    },
    isWinner: 'Silver Medalist',
    createdAt: '2026-12-09T11:00:00'
  }
];

export const MUGGU_CATEGORIES = [
  'Daily Streak',
  'Chukkala Muggu',
  'Sikku / Melikalu',
  'Ratham / Chariot',
  'Freehand Color Rangoli',
  'Digital Studio Art'
];
