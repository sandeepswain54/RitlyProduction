export type TopicKey = "Basics" | "Hygiene" | "Products" | "Myths" | "Guides" | "Quiz";

export type DetailSubTab = "learn" | "howTo" | "compare" | "care";

export interface TopicCardMeta {
  key: TopicKey;
  label: string;
  subtitle: string;
  emoji: string;
  cardBg: string;
  cardBorder: string;
  iconBg: string;
  iconColor: string;
}

export interface InteractiveSubItem {
  id: string;
  title: string;
  shortDesc: string;
  emoji: string;
  tintBg: string;
  tintColor: string;
  learnText: string;
  howToText: string;
  compareText: string;
  careText: string;
}

export interface TopicDetailContent {
  key: Exclude<TopicKey, "Quiz">;
  title: string;
  subtitle: string;
  heroEmoji: string;
  heroBg: string;
  subTabs: { key: DetailSubTab; label: string }[];
  items: InteractiveSubItem[];
  rememberTip: string;
  ctaLabel: string;
  ctaTarget: "LearnAndPlay" | "HumanAICompanion";
}

export const TOPIC_CARDS: TopicCardMeta[] = [
  {
    key: "Basics",
    label: "Learn the Basics",
    subtitle: "What is menstruation? Why does it happen?",
    emoji: "📖",
    cardBg: "#FDF2F8",
    cardBorder: "#FBCFE8",
    iconBg: "#FCE7F3",
    iconColor: "#DB2777",
  },
  {
    key: "Hygiene",
    label: "Hygiene & Care",
    subtitle: "Stay clean, comfortable and healthy during your period.",
    emoji: "🧼",
    cardBg: "#EFF6FF",
    cardBorder: "#BFDBFE",
    iconBg: "#DBEAFE",
    iconColor: "#0284C7",
  },
  {
    key: "Products",
    label: "Products & Use",
    subtitle: "Explore pads, reusable pads, menstrual cups and more.",
    emoji: "🩹",
    cardBg: "#F5F3FF",
    cardBorder: "#DDD6FE",
    iconBg: "#EDE9FE",
    iconColor: "#7C3AED",
  },
  {
    key: "Myths",
    label: "Myths & Facts",
    subtitle: "Clear doubts and learn the truth about periods.",
    emoji: "🛡️",
    cardBg: "#FFFBEB",
    cardBorder: "#FDE68A",
    iconBg: "#FEF3C7",
    iconColor: "#D97706",
  },
  {
    key: "Guides",
    label: "Health Guides",
    subtitle: "Manage period pain, mood, nutrition and well-being.",
    emoji: "💚",
    cardBg: "#ECFDF5",
    cardBorder: "#A7F3D0",
    iconBg: "#D1FAE5",
    iconColor: "#059669",
  },
  {
    key: "Quiz",
    label: "Awareness Quiz",
    subtitle: "Test your knowledge and earn badges!",
    emoji: "🏆",
    cardBg: "#FFF1F2",
    cardBorder: "#FECDD3",
    iconBg: "#FFE4E6",
    iconColor: "#E11D48",
  },
];

export const TOPIC_DETAILS: Record<Exclude<TopicKey, "Quiz">, TopicDetailContent> = {
  Products: {
    key: "Products",
    title: "Products & Use",
    subtitle:
      "Know about different menstrual products, how to use them safely, and choose what suits you.",
    heroEmoji: "🩹",
    heroBg: "#F3E8FF",
    subTabs: [
      { key: "learn", label: "Learn" },
      { key: "howTo", label: "How to Use" },
      { key: "compare", label: "Compare" },
      { key: "care", label: "Care Tips" },
    ],
    items: [
      {
        id: "disposable-pad",
        title: "Disposable Pad",
        shortDesc: "Single-use pad that absorbs menstrual flow.",
        emoji: "🤍",
        tintBg: "#F1F5F9",
        tintColor: "#475569",
        learnText:
          "Disposable pads stick to the inside of your underwear and absorb menstrual blood. They come in regular, heavy, and overnight sizes.",
        howToText:
          "Peel off the back strip, press firmly onto clean underwear, fold wings underneath, and change every 4–6 hours.",
        compareText:
          "Easy for beginners and widely available, though it creates single-use waste and costs more over time.",
        careText:
          "Wrap used pads in paper or a disposal bag and place in a covered dustbin — never flush them down the toilet.",
      },
      {
        id: "reusable-pad",
        title: "Reusable Cloth Pad",
        shortDesc: "Washable and eco-friendly. Can be used many times.",
        emoji: "💜",
        tintBg: "#F3E8FF",
        tintColor: "#7C3AED",
        learnText:
          "Reusable cloth pads are soft, breathable fabric pads with snap buttons that fasten securely around underwear and last 2–3 years.",
        howToText:
          "Snap the wings under your underwear with the absorbent side up. Change every 4–6 hours and store used pads in a wet bag until washing.",
        compareText:
          "Gentle on sensitive skin, saves money over time, and reduces plastic waste compared to disposable pads.",
        careText:
          "Rinse in cold water, wash thoroughly with mild soap, and dry completely in direct sunlight to naturally sanitize.",
      },
      {
        id: "menstrual-cup",
        title: "Menstrual Cup",
        shortDesc: "A soft, reusable cup that collects menstrual flow.",
        emoji: "🩷",
        tintBg: "#FCE7F3",
        tintColor: "#DB2777",
        learnText:
          "Made from medical-grade silicone, a menstrual cup sits comfortably inside the vaginal canal and collects rather than absorbs flow.",
        howToText:
          "Wash hands, fold the cup into a C or punch-down fold, insert gently until it opens, and empty/rinse every 8–12 hours.",
        compareText:
          "Offers up to 12 hours of leak-free protection and lasts 5–10 years, though insertion takes a little practice.",
        careText:
          "Rinse with clean water at each empty, wash with mild unscented soap, and boil in water for 5 minutes before & after each cycle.",
      },
      {
        id: "period-underwear",
        title: "Period Underwear",
        shortDesc: "Absorbent underwear that can be worn during periods.",
        emoji: "🩲",
        tintBg: "#FFE4E6",
        tintColor: "#E11D48",
        learnText:
          "Period underwear looks and feels like regular underwear but has built-in moisture-wicking and leak-proof layers.",
        howToText:
          "Wear alone on light-to-medium days or as backup with a cup on heavy days. Change every 8–12 hours depending on flow.",
        compareText:
          "Super comfortable with zero shifting, great for overnight sleep and sports, and washable for years.",
        careText:
          "Rinse in cold water until clear, machine wash or hand wash with mild detergent (no fabric softener), and air dry.",
      },
    ],
    rememberTip:
      'There is no "one best product" for everyone. Choose what feels comfortable, safe, affordable and suitable for you.',
    ctaLabel: "Play Product Explorer Game",
    ctaTarget: "LearnAndPlay",
  },
  Basics: {
    key: "Basics",
    title: "Learn the Basics",
    subtitle:
      "Understand how the menstrual cycle works, why periods happen, and what is healthy and normal.",
    heroEmoji: "📖",
    heroBg: "#FCE7F3",
    subTabs: [
      { key: "learn", label: "Learn" },
      { key: "howTo", label: "Cycle Phases" },
      { key: "compare", label: "Normal Signs" },
      { key: "care", label: "Care Tips" },
    ],
    items: [
      {
        id: "what-is-period",
        title: "What is Menstruation?",
        shortDesc: "A natural monthly shedding of the uterine lining.",
        emoji: "🌸",
        tintBg: "#FCE7F3",
        tintColor: "#DB2777",
        learnText:
          "Every month, your uterus builds a soft lining to prepare for a possible pregnancy. When no pregnancy occurs, the body naturally sheds this lining as period blood.",
        howToText:
          "Most periods last 3 to 7 days. Bleeding is usually heaviest on days 1–2 and tapers off toward the end.",
        compareText:
          "Cycles typically repeat every 21 to 35 days; teens may take 1–2 years to settle into a steady rhythm.",
        careText:
          "Track your start date on a calendar or notebook so you can carry spare supplies before your next period begins.",
      },
      {
        id: "first-period",
        title: "First Period Readiness",
        shortDesc: "What to expect and how to prepare calmly.",
        emoji: "🎒",
        tintBg: "#EDE9FE",
        tintColor: "#7C3AED",
        learnText:
          "Most girls get their first period between ages 9 and 15. It is a healthy sign of growing up.",
        howToText:
          "Keep a small pouch in your school bag with 2 clean pads, spare underwear, and a disposal bag.",
        compareText:
          "Early periods can be light, brownish, or slightly irregular — that is completely normal in the beginning.",
        careText:
          "Talk openly with a trusted parent, teacher, or school health counselor whenever you have questions.",
      },
      {
        id: "when-to-check",
        title: "When to See a Doctor",
        shortDesc: "Recognizing signs that deserve medical advice.",
        emoji: "🩺",
        tintBg: "#DBEAFE",
        tintColor: "#0284C7",
        learnText:
          "While mild cramps and tiredness are common, extreme pain or very heavy bleeding should be checked by a doctor.",
        howToText:
          "Seek care if you soak through a pad every hour for 2+ hours, bleed longer than 8 days, or miss periods for 3+ months.",
        compareText:
          "Healthy period flow ranges from bright red to dark brown; foul odor, fever, or severe dizziness need attention.",
        careText:
          "Visit your nearest PHC, school clinic, or listed Support Center for free, confidential advice.",
      },
    ],
    rememberTip:
      "Periods are a normal, healthy part of life — never something to feel ashamed or embarrassed about.",
    ctaLabel: "Play Cycle Journey Game",
    ctaTarget: "LearnAndPlay",
  },
  Hygiene: {
    key: "Hygiene",
    title: "Hygiene & Care",
    subtitle:
      "Simple daily habits to stay fresh, prevent infections, and dispose of used pads safely.",
    heroEmoji: "🧼",
    heroBg: "#DBEAFE",
    subTabs: [
      { key: "learn", label: "Learn" },
      { key: "howTo", label: "Daily Routine" },
      { key: "compare", label: "Do & Don't" },
      { key: "care", label: "Care Tips" },
    ],
    items: [
      {
        id: "change-regularly",
        title: "Change Every 4–6 Hours",
        shortDesc: "Prevents odor, skin rashes, and bacterial growth.",
        emoji: "⏱️",
        tintBg: "#DBEAFE",
        tintColor: "#0284C7",
        learnText:
          "Even on light-flow days, dampness creates bacteria. Changing your pad every 4–6 hours keeps skin dry and healthy.",
        howToText:
          "Always wash your hands with soap and clean water before and after changing your menstrual product.",
        compareText:
          "Do: carry a spare pad when going to school or work. Don't: wear the same disposable pad overnight past 8 hours.",
        careText:
          "Wear breathable cotton underwear to reduce moisture and friction.",
      },
      {
        id: "gentle-washing",
        title: "Safe Intimate Washing",
        shortDesc: "Clean gently with plain water — skip harsh soaps.",
        emoji: "💧",
        tintBg: "#D1FAE5",
        tintColor: "#059669",
        learnText:
          "The vagina cleans itself naturally inside. Wash only the outer area gently from front to back with clean water.",
        howToText:
          "Pat dry with a clean, soft towel before putting on a fresh pad.",
        compareText:
          "Do: use plain lukewarm water. Don't: use scented sprays, talcum powder, or harsh chemical soaps.",
        careText:
          "Daily bathing during your period is completely safe and helps you feel fresh and relaxed.",
      },
      {
        id: "safe-disposal",
        title: "Wrap & Bin Disposal",
        shortDesc: "Protect sanitation workers and keep drains clear.",
        emoji: "🗑️",
        tintBg: "#F3E8FF",
        tintColor: "#7C3AED",
        learnText:
          "Disposing of pads properly keeps toilets unclogged and protects community hygiene.",
        howToText:
          "Wrap the used pad in newspaper or its wrapper, place it in a covered waste bin, and wash your hands.",
        compareText:
          "Do: use covered bins or incinerators where available. Don't: flush pads or throw them unwrapped.",
        careText:
          "If there is no dustbin nearby, carry a small sealable paper or zip bag until you reach one.",
      },
    ],
    rememberTip:
      "Clean hands, timely pad changes, and sun-dried reusable cloths prevent almost all period-related infections.",
    ctaLabel: "Ask Riya (AI Voice Guide)",
    ctaTarget: "HumanAICompanion",
  },
  Myths: {
    key: "Myths",
    title: "Myths & Facts",
    subtitle:
      "Separate medical facts from old taboos so every girl and woman can live confidently.",
    heroEmoji: "🛡️",
    heroBg: "#FEF3C7",
    subTabs: [
      { key: "learn", label: "Learn" },
      { key: "howTo", label: "Common Myths" },
      { key: "compare", label: "Truth Check" },
      { key: "care", label: "Care Tips" },
    ],
    items: [
      {
        id: "myth-kitchen",
        title: "Myth: Period Blood Is Impure",
        shortDesc: "Fact: It is healthy tissue and blood, not dirt.",
        emoji: "✨",
        tintBg: "#FEF3C7",
        tintColor: "#D97706",
        learnText:
          "Menstrual blood is a clean, natural mix of blood and uterine lining — there is nothing impure or toxic about it.",
        howToText:
          "Myth: Entering the kitchen or touching pickles spoils food. Fact: Normal hygiene is all that is needed; you can cook and eat normally.",
        compareText:
          "Myth: You shouldn't bathe during periods. Fact: Warm showers actually soothe cramps and keep you clean.",
        careText:
          "Share accurate facts kindly with friends and family to help break stigma in your community.",
      },
      {
        id: "myth-exercise",
        title: "Myth: Rest Only, No Exercise",
        shortDesc: "Fact: Gentle movement relieves cramps and lifts mood.",
        emoji: "🧘‍♀️",
        tintBg: "#D1FAE5",
        tintColor: "#059669",
        learnText:
          "Light walking, yoga, and stretching release endorphins — natural painkillers that reduce period cramps.",
        howToText:
          "Try child's pose, gentle walking, or light stretches for 10–15 minutes when feeling stiff.",
        compareText:
          "Myth: Sports harm fertility during periods. Fact: Athletes compete safely during menstruation with proper comfort.",
        careText:
          "Listen to your body: rest when tired, move gently when comfortable.",
      },
      {
        id: "myth-cloth-pads",
        title: "Myth: Cloth Pads Are Always Unsafe",
        shortDesc: "Fact: Clean, sun-dried cotton pads are completely safe.",
        emoji: "☀️",
        tintBg: "#F3E8FF",
        tintColor: "#7C3AED",
        learnText:
          "Using dirty rags is unsafe, but clean, dedicated reusable cloth pads washed with soap and dried in direct sunlight are safe and healthy.",
        howToText:
          "Always dry reusable pads in open sunlight — UV rays naturally kill germs.",
        compareText:
          "Myth: Periods stop growth. Fact: Menstruation is a normal sign of healthy development.",
        careText:
          "Never hide damp cloth pads in dark corners; sunlight drying is essential.",
      },
    ],
    rememberTip:
      "Knowledge replaces fear with confidence. Always verify health advice with trusted medical sources.",
    ctaLabel: "Play Myth vs Fact Game",
    ctaTarget: "LearnAndPlay",
  },
  Guides: {
    key: "Guides",
    title: "Health Guides",
    subtitle:
      "Practical ways to ease period cramps, boost energy with iron-rich foods, and care for your mood.",
    heroEmoji: "💚",
    heroBg: "#D1FAE5",
    subTabs: [
      { key: "learn", label: "Learn" },
      { key: "howTo", label: "Pain Relief" },
      { key: "compare", label: "Nutrition" },
      { key: "care", label: "Care Tips" },
    ],
    items: [
      {
        id: "cramp-relief",
        title: "Easing Period Cramps",
        shortDesc: "Warmth, hydration, and gentle stretching help naturally.",
        emoji: "🔥",
        tintBg: "#FFE4E6",
        tintColor: "#E11D48",
        learnText:
          "Cramps happen as the uterus gently contracts. Heat relaxes those muscles and improves blood flow.",
        howToText:
          "Place a warm water bottle on your lower belly for 15–20 minutes and sip warm water or herbal tea.",
        compareText:
          "Warm compress + hydration works for mild cramps; consult a doctor before taking pain medicine regularly.",
        careText:
          "Avoid skipping meals and get 7–8 hours of sleep during heavy days.",
      },
      {
        id: "iron-nutrition",
        title: "Foods That Restore Energy",
        shortDesc: "Iron and Vitamin C prevent weakness and anemia.",
        emoji: "🥬",
        tintBg: "#D1FAE5",
        tintColor: "#059669",
        learnText:
          "Losing blood each month lowers iron levels. Iron-rich foods keep your energy steady and prevent dizziness.",
        howToText:
          "Eat spinach, lentils (dal), chickpeas, jaggery, dates, eggs, or beans paired with lemon/amla for better absorption.",
        compareText:
          "Helpful: warm balanced meals & water. Limit: excess salty snacks and sugary sodas that worsen bloating.",
        careText:
          "Drink 6–8 glasses of clean water daily to reduce bloating and headaches.",
      },
      {
        id: "mood-care",
        title: "Mood & Emotional Wellness",
        shortDesc: "Hormonal shifts are real — be kind to yourself.",
        emoji: "🌈",
        tintBg: "#EDE9FE",
        tintColor: "#7C3AED",
        learnText:
          "Feeling extra sensitive, tired, or irritable right before or during your period is caused by natural hormone changes.",
        howToText:
          "Take deep breaths, journal your feelings, listen to calming music, or chat with a supportive friend.",
        compareText:
          "Mild PMS is normal; severe sadness that stops daily activities should be discussed with a doctor.",
        careText:
          "You can also talk to Riya, our multilingual AI Health Companion, anytime for reassuring answers.",
      },
    ],
    rememberTip:
      "Good nutrition, hydration, and rest make every menstrual cycle smoother and healthier.",
    ctaLabel: "Talk to Riya (AI Companion)",
    ctaTarget: "HumanAICompanion",
  },
};

export interface ExploreMoreItem {
  id: string;
  label: string;
  emoji: string;
  bg: string;
  targetTopic?: Exclude<TopicKey, "Quiz">;
  targetRoute?: "LearnAndPlay" | "HumanAICompanion";
}

export const EXPLORE_MORE_ITEMS: ExploreMoreItem[] = [
  {
    id: "cycle-journey",
    label: "Cycle Journey",
    emoji: "📅",
    bg: "#FCE7F3",
    targetRoute: "LearnAndPlay",
  },
  {
    id: "emergency-kit",
    label: "Emergency Kit",
    emoji: "🧰",
    bg: "#FEE2E2",
    targetTopic: "Basics",
  },
  {
    id: "pad-disposal",
    label: "Pad Disposal",
    emoji: "🗑️",
    bg: "#F3E8FF",
    targetTopic: "Hygiene",
  },
  {
    id: "product-explorer",
    label: "Product Explorer",
    emoji: "🔎",
    bg: "#FCE7F3",
    targetTopic: "Products",
  },
  {
    id: "ai-ask",
    label: "AI Ask & Learn",
    emoji: "🤖",
    bg: "#EDE9FE",
    targetRoute: "HumanAICompanion",
  },
];

