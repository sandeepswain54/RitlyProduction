import type { GameLang } from "../utils/speech";

export const LANG_OPTIONS: { code: GameLang; label: string; native: string }[] = [
  { code: "en", label: "English", native: "English" },
  { code: "hi", label: "Hindi", native: "हिन्दी" },
  { code: "or", label: "Odia", native: "ଓଡ଼ିଆ" },
];

export const UI_TEXT: Record<
  GameLang,
  {
    heroTitle: string;
    heroSub: string;
    padCareTitle: string;
    padCareInstruction: string;
    checkAnswer: string;
    reset: string;
    mythTitle: string;
    mythPrompt: string;
    mythBtn: string;
    factBtn: string;
    cycleTitle: string;
    cycleInstruction: string;
    sortTitle: string;
    sortInstruction: string;
    levelComplete: string;
    playNext: string;
    backHome: string;
    leaderboard: string;
    yourScore: string;
  }
> = {
  en: {
    heroTitle: "Learn & Play",
    heroSub: "Explore periods, reusable pads & healthy habits with voice-guided games!",
    padCareTitle: "Reusable Pad Care",
    padCareInstruction: "Tap the steps in the correct order to clean and store a reusable pad.",
    checkAnswer: "Check Answer",
    reset: "Reset Order",
    mythTitle: "Myth vs Fact",
    mythPrompt: "Is this statement a Myth or a Fact?",
    mythBtn: "Myth",
    factBtn: "Fact",
    cycleTitle: "My Cycle Journey",
    cycleInstruction: "Tap each stage to listen and learn what happens in your menstrual cycle.",
    sortTitle: "Hygiene & Disposal Sort",
    sortInstruction: "Tap an item, then tap the correct hygiene action bin!",
    levelComplete: "Level Complete!",
    playNext: "Play Next Level",
    backHome: "Back to Learn & Play",
    leaderboard: "Leaderboard",
    yourScore: "Your Score",
  },
  hi: {
    heroTitle: "सीखें और खेलें",
    heroSub: "आवाज़ निर्देश वाले खेलों के साथ पीरियड्स, रीयूज़ेबल पैड और स्वच्छता की आदतें सीखें!",
    padCareTitle: "रीयूज़ेबल पैड की देखभाल",
    padCareInstruction: "रीयूज़ेबल पैड को साफ़ करने और रखने के सही क्रम में कार्ड पर टैप करें।",
    checkAnswer: "उत्तर जांचें",
    reset: "रीसेट करें",
    mythTitle: "मिथक बनाम तथ्य",
    mythPrompt: "क्या यह कथन एक मिथक है या तथ्य?",
    mythBtn: "मिथक",
    factBtn: "तथ्य",
    cycleTitle: "मेरा मासिक धर्म चक्र",
    cycleInstruction: "प्रत्येक चरण पर टैप करें और सुनें कि आपके चक्र में क्या होता है।",
    sortTitle: "स्वच्छता और निपटान खेल",
    sortInstruction: "पहले वस्तु चुनें, फिर सही स्वच्छता बॉक्स पर टैप करें!",
    levelComplete: "स्तर पूरा हुआ!",
    playNext: "अगला स्तर खेलें",
    backHome: "होम पर वापस जाएं",
    leaderboard: "लीडरबोर्ड",
    yourScore: "आपका स्कोर",
  },
  or: {
    heroTitle: "ଶିଖନ୍ତୁ ଏବଂ ଖେଳନ୍ତୁ",
    heroSub: "ସ୍ୱର ନିର୍ଦ୍ଦେଶିତ ଖେଳ ମାଧ୍ୟମରେ ଋତୁସ୍ରାବ, ପୁନଃବ୍ୟବହାରଯୋଗ୍ୟ ପ୍ୟାଡ୍ ଏବଂ ସ୍ୱଚ୍ଛତା ଶିଖନ୍ତୁ!",
    padCareTitle: "ପୁନଃବ୍ୟବହାରଯୋଗ୍ୟ ପ୍ୟାଡ୍ ଯତ୍ନ",
    padCareInstruction: "ପୁନଃବ୍ୟବହାରଯୋଗ୍ୟ ପ୍ୟାଡ୍ ସଫା କରିବା ଏବଂ ରଖିବାର ସଠିକ୍ କ୍ରମରେ ଟ୍ୟାପ୍ କରନ୍ତୁ।",
    checkAnswer: "ଉତ୍ତର ଯାଞ୍ଚ କରନ୍ତୁ",
    reset: "ପୁନଃସେଟ୍ କରନ୍ତୁ",
    mythTitle: "ଭ୍ରମ ବନାମ ସତ୍ୟ",
    mythPrompt: "ଏହି କଥାଟି ଭ୍ରମ ନା ସତ୍ୟ?",
    mythBtn: "ଭ୍ରମ",
    factBtn: "ସତ୍ୟ",
    cycleTitle: "ମୋର ଋତୁଚକ୍ର ଯାତ୍ରା",
    cycleInstruction: "ପ୍ରତ୍ୟେକ ସୋପାନରେ ଟ୍ୟାପ୍ କରି ଶୁଣନ୍ତୁ ଏବଂ ଶିଖନ୍ତୁ।",
    sortTitle: "ସ୍ୱଚ୍ଛତା ଏବଂ ନିଷ୍କାସନ ଖେଳ",
    sortInstruction: "ପ୍ରଥମେ ବସ୍ତୁ ବାଛନ୍ତୁ, ତାପରେ ସଠିକ୍ ବାକ୍ସରେ ଟ୍ୟାପ୍ କରନ୍ତୁ!",
    levelComplete: "ସ୍ତର ସମ୍ପୂର୍ଣ୍ଣ ହେଲା!",
    playNext: "ପରବର୍ତ୍ତୀ ସ୍ତର ଖେଳନ୍ତୁ",
    backHome: "ହୋମ୍‌କୁ ଫେରନ୍ତୁ",
    leaderboard: "ଲିଡରବୋର୍ଡ",
    yourScore: "ଆପଣଙ୍କ ସ୍କୋର",
  },
};

export const PAD_CARE_STEPS: {
  id: string;
  order: number;
  icon: string;
  color: string;
  label: Record<GameLang, string>;
  tip: Record<GameLang, string>;
}[] = [
  {
    id: "wash",
    order: 1,
    icon: "water",
    color: "#3B82F6",
    label: { en: "1. Wash", hi: "1. धोएं", or: "1. ଧୁଅନ୍ତୁ" },
    tip: {
      en: "Soak and wash gently with mild soap and clean cold water.",
      hi: "साफ ठंडे पानी और हल्के साबुन से धीरे से धोएं।",
      or: "ପରିଷ୍କାର ଥଣ୍ଡା ପାଣି ଏବଂ ସାବୁନରେ ଧୀରେ ଧୁଅନ୍ତୁ।",
    },
  },
  {
    id: "dry",
    order: 2,
    icon: "sunny",
    color: "#F59E0B",
    label: { en: "2. Dry in Sun", hi: "2. धूप में सुखाएं", or: "2. ଖରାରେ ଶୁଖାନ୍ତୁ" },
    tip: {
      en: "Dry completely in direct sunlight to naturally disinfect.",
      hi: "प्राकृतिक कीटाणुनाशन के लिए सीधी धूप में पूरी तरह सुखाएं।",
      or: "ସୂର୍ଯ୍ୟକିରଣରେ ସମ୍ପୂର୍ଣ୍ଣ ଶୁଖାନ୍ତୁ।",
    },
  },
  {
    id: "fold",
    order: 3,
    icon: "layers",
    color: "#EC4899",
    label: { en: "3. Fold", hi: "3. मोड़ें", or: "3. ଭାଙ୍ଗନ୍ତୁ" },
    tip: {
      en: "Once fully dry, fold the clean pad neatly with dry hands.",
      hi: "पूरी तरह सूखने पर साफ हाथों से मोड़ें।",
      or: "ସମ୍ପୂର୍ଣ୍ଣ ଶୁଖିବା ପରେ ସଫା ହାତରେ ଭାଙ୍ଗନ୍ତୁ।",
    },
  },
  {
    id: "store",
    order: 4,
    icon: "bag-check",
    color: "#7E22CE",
    label: { en: "4. Store Cleanly", hi: "4. साफ रखें", or: "4. ସଫା ରଖନ୍ତୁ" },
    tip: {
      en: "Keep in a clean, breathable cotton pouch until next use.",
      hi: "अगले उपयोग तक साफ और सूखे कपड़े के बैग में रखें।",
      or: "ସଫା ଏବଂ ଶୁଖିଲା କପଡ଼ା ବ୍ୟାଗରେ ରଖନ୍ତୁ।",
    },
  },
];

export const PAD_LAYERS: {
  title: Record<GameLang, string>;
  desc: Record<GameLang, string>;
  color: string;
}[] = [
  {
    title: { en: "Soft Top Layer", hi: "मुलायम ऊपरी परत", or: "ନରମ ଉପର ସ୍ତର" },
    desc: { en: "Feels comfortable and gentle on skin", hi: "त्वचा पर कोमल और आरामदायक", or: "ଚର୍ମ ପାଇଁ ଆରାମଦାୟକ" },
    color: "#F472B6",
  },
  {
    title: { en: "Absorbent Layer", hi: "अवशोषक परत", or: "ଶୋଷକ ସ୍ତର" },
    desc: { en: "Holds flow safely without dampness", hi: "प्रवाह को सुरक्षित रूप से सोखती है", or: "ପ୍ରବାହକୁ ସୁରକ୍ଷିତ ଭାବେ ଧରି ରଖେ" },
    color: "#A855F7",
  },
  {
    title: { en: "Waterproof Layer", hi: "वाटरप्रूफ परत", or: "ଜଳରୋଧୀ ସ୍ତର" },
    desc: { en: "Prevents leaks and stains", hi: "रिसाव और दाग को रोकती है", or: "ଲିକେଜ୍ ଏବଂ ଦାଗ ରୋକେ" },
    color: "#7E22CE",
  },
  {
    title: { en: "Outer Fabric", hi: "बाहरी कपड़ा", or: "ବାହାର କପଡ଼ା" },
    desc: { en: "Keeps pad in shape with snap wings", hi: "पैड को सही आकार में रखता है", or: "ପ୍ୟାଡ୍‌କୁ ସଠିକ୍ ଆକାରରେ ରଖେ" },
    color: "#5A155D",
  },
];

export const MYTH_FACT_ITEMS: {
  id: string;
  isMyth: boolean;
  statement: Record<GameLang, string>;
  explanation: Record<GameLang, string>;
}[] = [
  {
    id: "mf-1",
    isMyth: true,
    statement: {
      en: "You should not play sports during your period.",
      hi: "पीरियड्स के दौरान आपको खेल नहीं खेलना चाहिए।",
      or: "ଋତୁସ୍ରାବ ସମୟରେ ଖେଳକୁଦ କରିବା ଉଚିତ୍ ନୁହେଁ।",
    },
    explanation: {
      en: "Myth! Light exercise and sports actually reduce cramps and boost mood.",
      hi: "मिथक! हल्का व्यायाम और खेल वास्तव में दर्द कम करते हैं और मूड बेहतर बनाते हैं।",
      or: "ଭ୍ରମ! ହାଲୁକା ବ୍ୟାୟାମ ଏବଂ ଖେଳ ପେଟ ଯନ୍ତ୍ରଣା କମାଏ।",
    },
  },
  {
    id: "mf-2",
    isMyth: false,
    statement: {
      en: "Sanitary pads should be changed every 4 to 6 hours.",
      hi: "सैनिटरी पैड को हर 4 से 6 घंटे में बदलना चाहिए।",
      or: "ସାନିଟାରୀ ପ୍ୟାଡ୍ ପ୍ରତି ୪ ରୁ ୬ ଘଣ୍ଟାରେ ବଦଳାଇବା ଉଚିତ୍।",
    },
    explanation: {
      en: "Fact! Changing regularly prevents rashes, odor, and infections.",
      hi: "तथ्य! समय पर पैड बदलने से रैशेज और संक्रमण से बचाव होता है।",
      or: "ସତ୍ୟ! ନିୟମିତ ବଦଳାଇଲେ ସଂକ୍ରମଣରୁ ରକ୍ଷା ମିଳେ।",
    },
  },
  {
    id: "mf-3",
    isMyth: true,
    statement: {
      en: "Reusable cloth pads are unsafe even if washed properly.",
      hi: "रीयूज़ेबल कपड़े के पैड ठीक से धोने के बाद भी असुरक्षित होते हैं।",
      or: "ଭଲ ଭାବରେ ଧୋଇଲେ ମଧ୍ୟ କପଡ଼ା ପ୍ୟାଡ୍ ଅସୁରକ୍ଷିତ।",
    },
    explanation: {
      en: "Myth! Washed with soap and dried in direct sunlight, reusable pads are completely safe.",
      hi: "मिथक! साबुन से धोकर धूप में सुखाने पर रीयूज़ेबल पैड पूरी तरह सुरक्षित हैं।",
      or: "ଭ୍ରମ! ସାବୁନରେ ଧୋଇ ଖରାରେ ଶୁଖାଇଲେ ଏହା ସମ୍ପୂର୍ଣ୍ଣ ସୁରକ୍ଷିତ।",
    },
  },
  {
    id: "mf-4",
    isMyth: false,
    statement: {
      en: "Menstruation is a healthy, natural biological cycle.",
      hi: "मासिक धर्म एक स्वस्थ और प्राकृतिक जैविक प्रक्रिया है।",
      or: "ଋତୁସ୍ରାବ ଏକ ସୁସ୍ଥ ଏବଂ ପ୍ରାକୃତିକ ପ୍ରକ୍ରିୟା।",
    },
    explanation: {
      en: "Fact! Every healthy adolescent girl and woman experiences it.",
      hi: "तथ्य! यह पूरी तरह प्राकृतिक और सामान्य शारीरिक प्रक्रिया है।",
      or: "ସତ୍ୟ! ଏହା ଏକ ସମ୍ପୂର୍ଣ୍ଣ ପ୍ରାକୃତିକ ପ୍ରକ୍ରିୟା।",
    },
  },
  {
    id: "mf-5",
    isMyth: true,
    statement: {
      en: "Taking a bath during periods is harmful.",
      hi: "पीरियड्स के दौरान नहाना नुकसानदायक होता है।",
      or: "ଋତୁସ୍ରାବ ସମୟରେ ଗାଧୋଇବା କ୍ଷତିକାରକ।",
    },
    explanation: {
      en: "Myth! Bathing daily with clean water keeps you fresh and hygienic.",
      hi: "मिथक! रोज़ साफ पानी से नहाना स्वच्छता और आराम के लिए बहुत ज़रूरी है।",
      or: "ଭ୍ରମ! ପ୍ରତିଦିନ ସଫା ପାଣିରେ ଗାଧୋଇବା ସ୍ୱାସ୍ଥ୍ୟକର।",
    },
  },
];

export const CYCLE_STAGES: {
  id: string;
  days: string;
  color: string;
  icon: string;
  title: Record<GameLang, string>;
  detail: Record<GameLang, string>;
}[] = [
  {
    id: "menstruation",
    days: "Day 1–5",
    color: "#EC4899",
    icon: "water",
    title: { en: "Menstruation", hi: "मासिक धर्म चरण", or: "ଋତୁସ୍ରାବ ପର୍ଯ୍ୟାୟ" },
    detail: {
      en: "The uterine lining sheds as menstrual flow. Use clean pads or cups, stay hydrated, and rest well.",
      hi: "इस चरण में रक्तस्राव होता है। साफ पैड या कप का उपयोग करें, खूब पानी पिएं और आराम करें।",
      or: "ଏହି ସମୟରେ ରକ୍ତସ୍ରାବ ହୁଏ। ସଫା ପ୍ୟାଡ୍ ବ୍ୟବହାର କରନ୍ତୁ ଏବଂ ପ୍ରଚୁର ପାଣି ପିଅନ୍ତୁ।",
    },
  },
  {
    id: "follicular",
    days: "Day 6–13",
    color: "#A855F7",
    icon: "sparkles",
    title: { en: "Follicular Phase", hi: "फॉलिक्युलर चरण", or: "ଫଲିକ୍ୟୁଲାର ପର୍ଯ୍ୟାୟ" },
    detail: {
      en: "Energy levels rise as estrogen increases and the body prepares an egg for release.",
      hi: "एस्ट्रोजन बढ़ने से ऊर्जा का स्तर बढ़ता है और शरीर अगले चरण के लिए तैयार होता है।",
      or: "ଶରୀରରେ ଶକ୍ତି ବଢେ ଏବଂ ପରବର୍ତ୍ତୀ ପର୍ଯ୍ୟାୟ ପାଇଁ ପ୍ରସ୍ତୁତ ହୁଏ।",
    },
  },
  {
    id: "ovulation",
    days: "Day 14",
    color: "#10B981",
    icon: "flower",
    title: { en: "Ovulation", hi: "ओव्यूलेशन", or: "ଓଭ୍ୟୁଲେସନ୍" },
    detail: {
      en: "A mature egg is released mid-cycle. Keep tracking your cycle days in a calendar.",
      hi: "चक्र के मध्य में एक परिपक्व अंडाणु निकलता है। अपने कैलेंडर में दिन नोट रखें।",
      or: "ଚକ୍ରର ମଧ୍ୟଭାଗରେ ଅଣ୍ଡାଣୁ ନିର୍ଗତ ହୁଏ। କ୍ୟାଲେଣ୍ଡରରେ ଦିନ ଟିପି ରଖନ୍ତୁ।",
    },
  },
  {
    id: "luteal",
    days: "Day 15–28",
    color: "#6366F1",
    icon: "moon",
    title: { en: "Luteal Phase", hi: "ल्यूटियल चरण", or: "ଲ୍ୟୁଟିଆଲ୍ ପର୍ଯ୍ୟାୟ" },
    detail: {
      en: "You may feel mild mood changes or tiredness before the next period. Eat iron-rich foods.",
      hi: "अगले पीरियड से पहले हल्की थकान हो सकती है। आयरन युक्त पौष्टिक आहार लें।",
      or: "ପରବର୍ତ୍ତୀ ଋତୁସ୍ରାବ ପୂର୍ବରୁ ହାଲୁକା ଥକାପଣ ଲାଗିପାରେ। ପୁଷ୍ଟିକର ଖାଦ୍ୟ ଖାଆନ୍ତୁ।",
    },
  },
];

export const SORT_ITEMS: {
  id: string;
  targetBin: "bin" | "sun" | "sanitize";
  label: Record<GameLang, string>;
}[] = [
  {
    id: "used-pad",
    targetBin: "bin",
    label: { en: "Used Disposable Pad", hi: "इस्तेमाल किया हुआ पैड", or: "ବ୍ୟବହୃତ ପ୍ୟାଡ୍" },
  },
  {
    id: "cloth-pad",
    targetBin: "sun",
    label: { en: "Washed Reusable Pad", hi: "धुला हुआ रीयूज़ेबल पैड", or: "ଧୁଆ ହୋଇଥିବା କପଡ଼ା ପ୍ୟାଡ୍" },
  },
  {
    id: "cup",
    targetBin: "sanitize",
    label: { en: "Menstrual Cup", hi: "मेंस्ट्रुअल कप", or: "ମେନଷ୍ଟ୍ରୁଆଲ୍ କପ୍" },
  },
  {
    id: "wrapper",
    targetBin: "bin",
    label: { en: "Wrapped Pad Paper", hi: "कागज़ में लिपटा पैड", or: "କାଗଜରେ ଗୁଡ଼ା ପ୍ୟାଡ୍" },
  },
];

export const SORT_BINS: {
  id: "bin" | "sun" | "sanitize";
  color: string;
  icon: string;
  label: Record<GameLang, string>;
}[] = [
  {
    id: "bin",
    color: "#EC4899",
    icon: "trash",
    label: { en: "Wrap & Covered Bin", hi: "लपेटकर डस्टबिन में डालें", or: "ଗୁଡ଼ାଇ ଡଷ୍ଟବିନରେ ପକାନ୍ତୁ" },
  },
  {
    id: "sun",
    color: "#F59E0B",
    icon: "sunny",
    label: { en: "Dry in Sunlight", hi: "धूप में सुखाएं", or: "ଖରାରେ ଶୁଖାନ୍ତୁ" },
  },
  {
    id: "sanitize",
    color: "#7E22CE",
    icon: "flame",
    label: { en: "Boil & Sterilize", hi: "उबालकर साफ करें", or: "ଫୁଟାଇ ଜୀବାଣୁମୁକ୍ତ କରନ୍ତୁ" },
  },
];

export interface LeaderboardEntry {
  id: string;
  name: string;
  points: number;
  badge: string;
  isMe?: boolean;
}

export const INITIAL_LEADERBOARD: LeaderboardEntry[] = [
  { id: "lb-1", name: "Ananya S.", points: 240, badge: "Hygiene Champion" },
  { id: "lb-2", name: "Priya D.", points: 190, badge: "Reusable Pad Expert" },
  { id: "lb-3", name: "Meera K.", points: 150, badge: "Myth Buster" },
];


// ============================================================================
// 3D Interactive Games Data (Story Intro, Fold Pad 3D, Emergency Kit, 360 Explorer)
// ============================================================================

export const STORY_SLIDES: {
  girl: Record<GameLang, string>;
  ai: Record<GameLang, string>;
}[] = [
  {
    girl: {
      en: "I want to use reusable pads. Can you tell me how to use and take care of them?",
      hi: "मैं रीयूज़ेबल पैड उपयोग करना चाहती हूँ। क्या आप बता सकते हैं कि इनकी देखभाल कैसे करें?",
      or: "ମୁଁ ପୁନଃବ୍ୟବହାରଯୋଗ୍ୟ ପ୍ୟାଡ୍ ବ୍ୟବହାର କରିବାକୁ ଚାହୁଁଛି। ଏହାର ଯତ୍ନ କିପରି ନେବି?",
    },
    ai: {
      en: "Yes! Reusable pads are soft, washable, long-lasting and eco-friendly. Let's learn together!",
      hi: "हाँ! रीयूज़ेबल पैड मुलायम, धोने योग्य और पर्यावरण के अनुकूल होते हैं। चलिए साथ सीखते हैं!",
      or: "ହଁ! ଏଗୁଡ଼ିକ ନରମ, ଧୋଇହେଉଥିବା ଏବଂ ପରିବେଶ ଅନୁକୂଳ। ଆସନ୍ତୁ ଏକାଠି ଶିଖିବା!",
    },
  },
  {
    girl: {
      en: "How do I fold and carry a reusable pad in my school bag?",
      hi: "मैं स्कूल बैग में रीयूज़ेबल पैड को मोड़कर कैसे रख सकती हूँ?",
      or: "ମୁଁ ମୋ ସ୍କୁଲ ବ୍ୟାଗରେ ପ୍ୟାଡ୍ କିପରି ଭାଙ୍ଗି ରଖିବି?",
    },
    ai: {
      en: "Fold the left and right wings inward, roll from top to bottom, and snap it into a clean pouch!",
      hi: "दोनों पंखों को अंदर मोड़ें, ऊपर से नीचे रोल करें और साफ पाउच में बटन बंद करके रखें!",
      or: "ଉଭୟ ପାର୍ଶ୍ୱ ଭିତରକୁ ଭାଙ୍ଗି, ଉପରୁ ତଳକୁ ମୋଡ଼ନ୍ତୁ ଏବଂ ସଫା ବ୍ୟାଗରେ ରଖନ୍ତୁ!",
    },
  },
];

export const FOLD_STEPS: {
  id: string;
  label: Record<GameLang, string>;
  hint: Record<GameLang, string>;
}[] = [
  {
    id: "left",
    label: { en: "Fold Left Wing", hi: "बायां पंख मोड़ें", or: "ବାମ ପାର୍ଶ୍ୱ ଭାଙ୍ଗନ୍ତୁ" },
    hint: {
      en: "Tap the Left Wing to fold it neatly toward the center.",
      hi: "बाएं पंख को बीच की ओर मोड़ने के लिए टैप करें।",
      or: "ମଧ୍ୟଭାଗ ଆଡ଼କୁ ଭାଙ୍ଗିବା ପାଇଁ ବାମ ପାର୍ଶ୍ୱରେ ଟ୍ୟାପ୍ କରନ୍ତୁ।",
    },
  },
  {
    id: "right",
    label: { en: "Fold Right Wing", hi: "दायां पंख मोड़ें", or: "ଡାହାଣ ପାର୍ଶ୍ୱ ଭାଙ୍ଗନ୍ତୁ" },
    hint: {
      en: "Now tap the Right Wing to fold it over the center.",
      hi: "अब दाएं पंख को बीच के ऊपर मोड़ने के लिए टैप करें।",
      or: "ବର୍ତ୍ତମାନ ଡାହାଣ ପାର୍ଶ୍ୱରେ ଟ୍ୟାପ୍ କରି ଭାଙ୍ଗନ୍ତୁ।",
    },
  },
  {
    id: "top",
    label: { en: "Fold Top Flap", hi: "ऊपरी भाग मोड़ें", or: "ଉପର ଭାଗ ଭାଙ୍ଗନ୍ତୁ" },
    hint: {
      en: "Tap the Top Flap to fold it down into a compact square.",
      hi: "छोटा चौकोर बनाने के लिए ऊपरी भाग को नीचे मोड़ें।",
      or: "ଛୋଟ କରିବା ପାଇଁ ଉପର ଭାଗକୁ ତଳକୁ ଭାଙ୍ଗନ୍ତୁ।",
    },
  },
  {
    id: "snap",
    label: { en: "Snap & Lock", hi: "बटन लॉक करें", or: "ବଟନ୍ ବନ୍ଦ କରନ୍ତୁ" },
    hint: {
      en: "Tap the Snap Button to lock your folded reusable pad!",
      hi: "मुड़े हुए पैड को लॉक करने के लिए स्नैप बटन पर टैप करें!",
      or: "ପ୍ୟାଡ୍‌କୁ ଲକ୍ କରିବା ପାଇଁ ସ୍ନାପ୍ ବଟନରେ ଟ୍ୟାପ୍ କରନ୍ତୁ!",
    },
  },
];

export const KIT_ITEMS: {
  id: string;
  essential: boolean;
  icon: string;
  color: string;
  label: Record<GameLang, string>;
}[] = [
  {
    id: "pad",
    essential: true,
    icon: "bandage",
    color: "#EC4899",
    label: { en: "Extra Pad", hi: "अतिरिक्त पैड", or: "ଅତିରିକ୍ତ ପ୍ୟାଡ୍" },
  },
  {
    id: "underwear",
    essential: true,
    icon: "shirt",
    color: "#A855F7",
    label: { en: "Clean Underwear", hi: "साफ अंडरवियर", or: "ସଫା ଅନ୍ତଃବସ୍ତ୍ର" },
  },
  {
    id: "tissues",
    essential: true,
    icon: "document",
    color: "#3B82F6",
    label: { en: "Wet Wipes / Tissues", hi: "टिश्यू पेपर", or: "ଟିସୁ ପେପର" },
  },
  {
    id: "sanitizer",
    essential: true,
    icon: "medkit",
    color: "#10B981",
    label: { en: "Hand Sanitizer", hi: "हैंड सैनिटाइज़र", or: "ସାନିଟାଇଜର" },
  },
  {
    id: "pouch",
    essential: true,
    icon: "bag",
    color: "#7E22CE",
    label: { en: "Disposal Pouch", hi: "डिस्पोज़ल बैग", or: "ଡିସପୋଜାଲ୍ ବ୍ୟାଗ୍" },
  },
  {
    id: "soda",
    essential: false,
    icon: "cafe",
    color: "#F59E0B",
    label: { en: "Sugary Soda", hi: "मीठा सोडा", or: "ମିଠା ସୋଡ଼ା" },
  },
];

export const EXPLORER_PRODUCTS: {
  id: string;
  name: Record<GameLang, string>;
  icon: string;
  color: string;
  bullets: Record<GameLang, string[]>;
  options: string[];
  correctIdx: number;
}[] = [
  {
    id: "reusable-pad",
    name: { en: "Reusable Cloth Pad", hi: "रीयूज़ेबल कपड़े का पैड", or: "ପୁନଃବ୍ୟବହାରଯୋଗ୍ୟ କପଡ଼ା ପ୍ୟାଡ୍" },
    icon: "layers",
    color: "#9333EA",
    bullets: {
      en: ["Washable & reusable", "Soft & breathable cotton", "Snap wings stay in place", "Eco-friendly choice"],
      hi: ["धोने योग्य और टिकाऊ", "मुलायम सूती कपड़ा", "विंग्स से सुरक्षित फिट", "पर्यावरण के अनुकूल"],
      or: ["ଧୋଇ ପୁନଃବ୍ୟବହାରଯୋଗ୍ୟ", "ନରମ ସୂତା କପଡ଼ା", "ସଠିକ୍ ଫିଟିଂ", "ପରିବେଶ ଅନୁକୂଳ"],
    },
    options: ["Disposable Pad", "Reusable Cloth Pad", "Menstrual Cup", "Period Underwear"],
    correctIdx: 1,
  },
  {
    id: "menstrual-cup",
    name: { en: "Menstrual Cup", hi: "मेंस्ट्रुअल कप", or: "ମେନଷ୍ଟ୍ରୁଆଲ୍ କପ୍" },
    icon: "wine",
    color: "#EC4899",
    bullets: {
      en: ["Medical-grade silicone", "Collects flow up to 8–10 hrs", "Boil to sterilize", "Lasts 5+ years"],
      hi: ["मेडिकल ग्रेड सिलिकॉन", "8–10 घंटे तक सुरक्षा", "उबालकर साफ करें", "5+ साल तक चलता है"],
      or: ["ମେଡିକାଲ୍ ଗ୍ରେଡ୍ ସିଲିକନ୍", "୮-୧୦ ଘଣ୍ଟା ସୁରକ୍ଷା", "ଫୁଟାଇ ସଫା କରନ୍ତୁ", "୫+ ବର୍ଷ ରହେ"],
    },
    options: ["Disposable Pad", "Reusable Cloth Pad", "Menstrual Cup", "Period Underwear"],
    correctIdx: 2,
  },
];
