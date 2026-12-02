export interface ChapterDef {
  id: string;
  index: number;
  title: string;
  tamilTitle: string;
  hasStickySpan?: boolean;
}

export interface StoryMoment {
  id: string;
  year: string;
  title: string;
  caption: string;
  location: string;
  palette: [string, string, string];
  motif: "temple" | "coffee" | "sea" | "ring" | "lamps";
}

export interface CelebrationEvent {
  id: string;
  name: string;
  meaning: string;
  dateLabel: string;
  timeLabel: string;
  venue: string;
  dressCode: string;
  swatches: { name: string; hex: string }[];
  courtyardTint: string;
  motif: "tray" | "turmeric" | "nadaswaram" | "homam" | "lamp";
}

export interface FeastDish {
  id: string;
  name: string;
  tamilName: string;
  description: string;
  position: [number, number]; // [x, z] on the banana leaf
  color: string;
  radius: number;
  shape: "mound" | "cup" | "flat" | "crisp" | "sweet";
}

export const CHAPTERS: ChapterDef[] = [
  { id: "opening", index: -1, title: "Lantern Sky", tamilTitle: "வான விளக்குகள்" },
  { id: "gopuram", index: 0, title: "The Gopuram", tamilTitle: "கோபுரம்" },
  { id: "ascent", index: 1, title: "Temple Ascent", tamilTitle: "கலைச்சிற்பம்" },
  { id: "threshold", index: 2, title: "The Threshold", tamilTitle: "கோலம்" },
  { id: "hall", index: 3, title: "Pillar Hall & Scrolls", tamilTitle: "மண்டபம்" },
  { id: "story", index: 4, title: "Our Story", tamilTitle: "எங்கள் கதை", hasStickySpan: true },
  { id: "muhurtham", index: 5, title: "Muhurtham", tamilTitle: "முகூர்த்தம்" },
  { id: "celebrations", index: 6, title: "Celebrations", tamilTitle: "கொண்டாட்டங்கள்" },
  { id: "venue", index: 7, title: "The Venue", tamilTitle: "இடம்" },
  { id: "feast", index: 8, title: "The Feast", tamilTitle: "கல்யாண விருந்து" },
  { id: "rsvp", index: 9, title: "Your Reply", tamilTitle: "உங்கள் பதில்" },
  { id: "blessings", index: 10, title: "Shower Blessings", tamilTitle: "ஆசீர்வாதம்" },
  { id: "finale", index: 11, title: "A Thousand Lamps", tamilTitle: "ஆயிரம் தீபங்கள்" },
];

export interface FamilyLine {
  heading: string;
  parents: string;
  lineage?: string;
  side: string;
}

export const COUPLE: {
  groom: string;
  bride: string;
  welcomeLine: string;
  invitationLine: string;
  dateLine: string;
  shortDateLine: string;
  groomFamily: FamilyLine;
  brideFamily: FamilyLine;
} = {
  groom: "Pradeep kumar",
  bride: "Rosy",
  welcomeLine: "Under a sky full of wishes",
  invitationLine: "invite you to celebrate their wedding",
  dateLine: "MONDAY · 29 FEBRUARY 2027 · CHENNAI",
  shortDateLine: "29 FEBRUARY 2027 · CHENNAI",
  groomFamily: {
    heading: "Son of",
    parents: "Suresh & Jothi",
    side: "Groom's Family",
  },
  brideFamily: {
    heading: "Daughter of",
    parents: "Saravanan & Mary",
    side: "Bride's Family",
  },
};

export const WEDDING_TIME = {
  // Display date: Monday, 29 February 2027, 07:30-09:00 Asia/Kolkata (UTC+05:30)
  // Note: 2027 is non-leap, so JS Date maps 2027-02-29 to Monday, 1 March 2027 for valid countdown & calendar export.
  startISO: "2027-02-29T07:30:00+05:30",
  endISO: "2027-02-29T09:00:00+05:30",
  title: "Pradeep & Rosy — Muhurtham Wedding Ceremony",
  location: "Sri Vaigai Mandapam, Temple Courtyard Road, Mylapore, Chennai, Tamil Nadu 600004",
  description:
    "Join us at the auspicious morning Muhurtham as Pradeep & Rosy tie the sacred knot amidst nadaswaram, Vedic chants, and temple lamps.",
  medallions: [
    { label: "DAY", main: "Mon", sub: "Monday" },
    { label: "DATE", main: "29", sub: "Twenty-ninth" },
    { label: "MONTH", main: "Feb", sub: "Masi" },
    { label: "YEAR", main: "2027", sub: "MMXXVII" },
    { label: "MUHURTHAM", main: "7:30", sub: "to 9:00 AM" },
  ],
};

export const STORY_MOMENTS: StoryMoment[] = [
  {
    id: "m1",
    year: "2022 · Chennai",
    title: "Coffee at Mylapore",
    caption:
      "A rainy Margazhi morning after a sabha concert turned into three hours over brass davara filter coffee and shared notebooks.",
    location: "Luz Corner, Mylapore",
    palette: ["#8c3b2b", "#d9a441", "#f6ebd4"],
    motif: "coffee",
  },
  {
    id: "m2",
    year: "2023 · Mahabalipuram",
    title: "Walking the Shore Stones",
    caption:
      "At dusk beside the Pallava carvings, we realized how easily our conversations drifted from architecture to a shared future.",
    location: "Shore Temple Promenade",
    palette: ["#2d4e6b", "#e39d5b", "#f4e6cf"],
    motif: "sea",
  },
  {
    id: "m3",
    year: "2024 · Chennai",
    title: "Beneath the Tall Gopuram",
    caption:
      "Returning home for Panguni, Rosy showed Pradeep the quiet tank steps where her grandparents lit evening lamps every Friday.",
    location: "Mylapore Temple Courtyard",
    palette: ["#6b2d42", "#e4b856", "#f7edd8"],
    motif: "temple",
  },
  {
    id: "m4",
    year: "2025 · Pondicherry",
    title: "A Promise at Dawn",
    caption:
      "As paper lanterns and fishing boats dotted the eastern horizon, Pradeep asked a single question before sunrise.",
    location: "Promenade Beach",
    palette: ["#1e325c", "#f1b763", "#faeed7"],
    motif: "ring",
  },
  {
    id: "m5",
    year: "2027 · Chennai",
    title: "Two Families, One Lamp",
    caption:
      "Now we invite everyone who shaped our lives to walk through the temple doors and bless the beginning of our home.",
    location: "Sri Vaigai Mandapam",
    palette: ["#5a1d28", "#e8c067", "#fdf5e4"],
    motif: "lamps",
  },
];

export const CELEBRATIONS: CelebrationEvent[] = [
  {
    id: "nichayathartham",
    name: "Nichayathartham",
    meaning: "The formal engagement — families exchange plates of blessings.",
    dateLabel: "Saturday, 27 February",
    timeLabel: "6:00 PM",
    venue: "Kaveri Courtyard Pavilion, Chennai",
    dressCode: "Silk sarees & veshti in maroon, ivory, or antique gold",
    swatches: [
      { name: "Kanjeevaram Maroon", hex: "#6f1d28" },
      { name: "Temple Gold", hex: "#d4af5a" },
      { name: "Jasmine Ivory", hex: "#f5ebd6" },
    ],
    courtyardTint: "#4a1b24",
    motif: "tray",
  },
  {
    id: "nalangu",
    name: "Nalangu",
    meaning: "Turmeric, laughter and games between the two families.",
    dateLabel: "Sunday, 28 February",
    timeLabel: "10:00 AM",
    venue: "Lotus Verandah Garden, Chennai",
    dressCode: "Breezy cotton or handloom in turmeric, marigold, and leaf green",
    swatches: [
      { name: "Manjal Turmeric", hex: "#e09f1f" },
      { name: "Marigold", hex: "#d96b1b" },
      { name: "Banana Leaf", hex: "#3e6b3a" },
    ],
    courtyardTint: "#5a4218",
    motif: "turmeric",
  },
  {
    id: "mappillai-azhaippu",
    name: "Mappillai Azhaippu",
    meaning: "The groom's welcome — a procession with nadaswaram and lamps.",
    dateLabel: "Sunday, 28 February",
    timeLabel: "6:30 PM",
    venue: "East Gopuram Gate to Main Hall",
    dressCode: "Festive crimson, coral, or rich jewel-toned silks",
    swatches: [
      { name: "Crimson Silk", hex: "#8c1d2c" },
      { name: "Burnished Brass", hex: "#c7923a" },
      { name: "Deep Indigo", hex: "#1b2847" },
    ],
    courtyardTint: "#4c1a2a",
    motif: "nadaswaram",
  },
  {
    id: "muhurtham",
    name: "Muhurtham",
    meaning: "The sacred knot is tied at the auspicious hour.",
    dateLabel: "Monday, 29 February",
    timeLabel: "7:30 AM",
    venue: "Sri Vaigai Mandapam, Chennai",
    dressCode: "Traditional Kanjeevaram silk or veshti-angavastram",
    swatches: [
      { name: "Sacred Turmeric", hex: "#e3b23c" },
      { name: "Kumkum Red", hex: "#a62424" },
      { name: "Sandalwood", hex: "#e6cfa8" },
    ],
    courtyardTint: "#3c2a1a",
    motif: "homam",
  },
  {
    id: "reception",
    name: "Reception",
    meaning: "An evening of music, dinner and blessings.",
    dateLabel: "Monday, 29 February",
    timeLabel: "7:00 PM",
    venue: "Teppakulam Heritage Hall, Chennai",
    dressCode: "Evening silk, peacock teal, emerald, or classic formal",
    swatches: [
      { name: "Peacock Teal", hex: "#185b63" },
      { name: "Ivory Pearl", hex: "#f4ede0" },
      { name: "Champagne Zari", hex: "#d6b877" },
    ],
    courtyardTint: "#163b47",
    motif: "lamp",
  },
];

export const VENUE = {
  name: "Sri Vaigai Mandapam",
  subtitle: "Heritage Temple Courtyard & Hall",
  address: "18 Temple Courtyard Road, Mylapore, Chennai, Tamil Nadu 600004",
  mapsUrl: "https://maps.google.com/?q=Kapaleeshwarar+Temple+Mylapore+Chennai+Tamil+Nadu",
  phoneHref: "tel:+914424641670",
  phoneDisplay: "+91 44 2464 1670",
  whatsappHref:
    "https://wa.me/914424641670?text=Vanakkam!%20Writing%20about%20Pradeep%20%26%20Rosy%27s%20wedding%20in%20Chennai.",
  contactName: "Sri Karthik Sundaram (Family Hospitality)",
  travelNotes: [
    "Chennai International Airport (MAA) is a 35-minute drive from the mandapam; Chennai Central railway station is 20 minutes away.",
    "Complimentary shuttle vans run every 20 minutes from Taj Coromandel & ITC Grand Chola between 6:00 AM and 10:00 PM.",
    "Valet parking and wheelchair-accessible stone ramps are available at the South Mandapam Gate.",
  ],
};

export const FEAST_MENU: FeastDish[] = [
  {
    id: "salt-pickle",
    name: "Uppu & Manga Oorugai",
    tamilName: "உப்பு & மாங்காய் ஊறுகாய்",
    description: "Sea salt and sun-cured Madurai mango pickle placed on the top left corner.",
    position: [-1.15, -0.45],
    color: "#c64227",
    radius: 0.13,
    shape: "mound",
  },
  {
    id: "kosambari",
    name: "Paasi Paruppu Kosambari",
    tamilName: "பாசிப் பருப்பு கோசம்பரி",
    description: "Soaked moong dal salad with grated coconut, cucumber, and mustard tempering.",
    position: [-0.72, -0.46],
    color: "#e6c75a",
    radius: 0.17,
    shape: "mound",
  },
  {
    id: "poriyal",
    name: "Beans & Carrot Poriyal",
    tamilName: "பீன்ஸ் கேரட் பொரியல்",
    description: "Crisp green beans and carrots tossed with fresh scraped coconut and curry leaves.",
    position: [-0.25, -0.47],
    color: "#d97c29",
    radius: 0.18,
    shape: "mound",
  },
  {
    id: "avial",
    name: "Chettinad Avial",
    tamilName: "அவியல்",
    description: "Seasonal vegetables simmered gently in ground coconut, cumin, and curd.",
    position: [0.26, -0.46],
    color: "#dfd08c",
    radius: 0.19,
    shape: "mound",
  },
  {
    id: "kootu",
    name: "Pudalangai Kootu",
    tamilName: "புடலங்காய் கூட்டு",
    description: "Snake gourd and chana dal cooked in fragrant pepper-coconut gravy.",
    position: [0.76, -0.45],
    color: "#a7b45c",
    radius: 0.18,
    shape: "mound",
  },
  {
    id: "rice-paruppu",
    name: "Ponni Sadam & Nei Paruppu",
    tamilName: "சாதம் & நெய் பருப்பு",
    description: "Steaming aromatic rice crowned with warm lentil mash and golden cow ghee.",
    position: [-0.08, 0.22],
    color: "#f6f0df",
    radius: 0.38,
    shape: "mound",
  },
  {
    id: "sambar",
    name: "Murungakkai Sambar",
    tamilName: "முருங்கைக்காய் சாம்பார்",
    description: "Drumstick and tamarind lentil stew poured over the center mound.",
    position: [0.46, 0.2],
    color: "#c9621c",
    radius: 0.22,
    shape: "cup",
  },
  {
    id: "vadai",
    name: "Medhu Vadai",
    tamilName: "மெது வடை",
    description: "Golden crispy urad dal fritter with black pepper and ginger.",
    position: [-0.88, 0.24],
    color: "#9f5d24",
    radius: 0.17,
    shape: "flat",
  },
  {
    id: "appalam",
    name: "Poricha Appalam",
    tamilName: "பொரிச்ச அப்பளம்",
    description: "Airy, crackling roasted papadum served beside the rice.",
    position: [0.95, 0.18],
    color: "#ebd295",
    radius: 0.24,
    shape: "crisp",
  },
  {
    id: "payasam",
    name: "Ada Pradhaman Payasam",
    tamilName: "அடை பிரதமன் பாயசம்",
    description: "Caramelized jaggery, coconut milk, roasted cashews, and cardamom in a brass cup.",
    position: [1.18, -0.35],
    color: "#8c4a1d",
    radius: 0.2,
    shape: "sweet",
  },
];

export const DIETARY_OPTIONS = [
  "Vegetarian",
  "Jain",
  "Vegan",
  "No onion & garlic",
] as const;
