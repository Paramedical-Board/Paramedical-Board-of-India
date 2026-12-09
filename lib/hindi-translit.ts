/**
 * Small offline English -> Hindi (Devanagari) helper used to PRE-FILL the Hindi text of the
 * registration certificate. It is only a draft: the admin reviews and corrects it before issuing.
 * Nothing is sent to any outside service.
 */

const WORDS: Record<string, string> = {
  // connectors / generic
  "&": "एवं", and: "एवं", in: "इन", of: "ऑफ़", the: "द", for: "फॉर", at: "एट",
  // courses
  diploma: "डिप्लोमा", certificate: "सर्टिफिकेट", course: "कोर्स", advanced: "एडवांस्ड",
  basic: "बेसिक", general: "जनरल", community: "कम्युनिटी", medical: "मेडिकल", services: "सर्विसेज",
  service: "सर्विस", essential: "एसेंशियल", drugs: "ड्रग्स", emergency: "इमरजेंसी",
  technician: "टेक्नीशियन", technology: "टेक्नोलॉजी", paramedical: "पैरामेडिकल", science: "साइंस",
  sciences: "साइंसेज", health: "हेल्थ", care: "केयर", assistant: "असिस्टेंट", nursing: "नर्सिंग",
  laboratory: "लैबोरेटरी", lab: "लैब", radiology: "रेडियोलॉजी", imaging: "इमेजिंग",
  operation: "ऑपरेशन", theatre: "थिएटर", dialysis: "डायलिसिस", pharmacy: "फार्मेसी",
  physiotherapy: "फिजियोथेरेपी", dental: "डेंटल", hygiene: "हाइजीन", mechanic: "मैकेनिक",
  management: "मैनेजमेंट", patient: "पेशेंट", first: "फर्स्ट", aid: "एड", life: "लाइफ",
  support: "सपोर्ट", yoga: "योग", ayurveda: "आयुर्वेद", practitioner: "प्रैक्टिशनर",
  practice: "प्रैक्टिस", training: "ट्रेनिंग", ultrasound: "अल्ट्रासाउंड", ecg: "ईसीजी",
  // institutions
  institute: "इंस्टिट्यूट", institution: "इंस्टीट्यूशन", college: "कॉलेज", school: "स्कूल",
  hospital: "हॉस्पिटल", centre: "सेंटर", center: "सेंटर", education: "एजुकेशन",
  educational: "एजुकेशनल", society: "सोसाइटी", foundation: "फाउंडेशन", trust: "ट्रस्ट",
  university: "यूनिवर्सिटी", academy: "एकेडमी", research: "रिसर्च", memorial: "मेमोरियल",
  // address
  add: "पता", village: "ग्राम", vill: "ग्राम", post: "पोस्ट", po: "पोस्ट", ps: "थाना",
  dist: "जिला", district: "जिला", block: "प्रखंड", road: "रोड", nagar: "नगर", colony: "कॉलोनी",
  jharkhand: "झारखंड", pakur: "पाकुड़", bihar: "बिहार", bengal: "बंगाल", odisha: "ओडिशा",
  delhi: "दिल्ली", mumbai: "मुंबई", maharashtra: "महाराष्ट्र", india: "भारत", uttar: "उत्तर",
  pradesh: "प्रदेश", madhya: "मध्य", rajasthan: "राजस्थान", gujarat: "गुजरात", assam: "असम",
  // common names
  kumar: "कुमार", kumari: "कुमारी", singh: "सिंह", devi: "देवी", ram: "राम", lal: "लाल",
  prasad: "प्रसाद", yadav: "यादव", sharma: "शर्मा", verma: "वर्मा", mishra: "मिश्रा",
  gupta: "गुप्ता", khan: "खान", ali: "अली", ansari: "अंसारी", shaikh: "शेख", das: "दास",
  mandal: "मंडल", mondal: "मंडल", pandit: "पंडित", paswan: "पासवान", thakur: "ठाकुर",
  mahto: "महतो", pramanik: "प्रमाणिक", mohammad: "मोहम्मद", mohammed: "मोहम्मद",
  tudu: "टुडू", murmu: "मुर्मू", hembrom: "हेम्ब्रम", soren: "सोरेन", kisku: "किस्कु",
  hansdak: "हांसदा", marandi: "मरांडी", besra: "बेसरा", baskey: "बास्की",
  ismael: "इस्माइल", ismail: "इस्माइल", bhubneshwar: "भुवनेश्वर", promila: "प्रमिला",
};

const LETTER_NAMES: Record<string, string> = {
  a: "ए", b: "बी", c: "सी", d: "डी", e: "ई", f: "एफ", g: "जी", h: "एच", i: "आई", j: "जे",
  k: "के", l: "एल", m: "एम", n: "एन", o: "ओ", p: "पी", q: "क्यू", r: "आर", s: "एस", t: "टी",
  u: "यू", v: "वी", w: "डब्ल्यू", x: "एक्स", y: "वाई", z: "ज़ेड",
};

// Longest match first.
const CONSONANTS: [string, string][] = [
  ["chh", "छ"], ["kh", "ख"], ["gh", "घ"], ["ch", "च"], ["jh", "झ"], ["th", "थ"], ["dh", "ध"],
  ["ph", "फ"], ["bh", "भ"], ["sh", "श"], ["ck", "क"],
  ["b", "ब"], ["c", "क"], ["d", "द"], ["f", "फ"], ["g", "ग"], ["h", "ह"], ["j", "ज"],
  ["k", "क"], ["l", "ल"], ["m", "म"], ["n", "न"], ["p", "प"], ["q", "क"], ["r", "र"],
  ["s", "स"], ["t", "त"], ["v", "व"], ["w", "व"], ["x", "क्स"], ["y", "य"], ["z", "ज़"],
];

// [roman, independent vowel, matra]
const VOWELS: [string, string, string][] = [
  ["aa", "आ", "ा"], ["ai", "ऐ", "ै"], ["au", "औ", "ौ"], ["ee", "ई", "ी"], ["oo", "ऊ", "ू"],
  ["a", "अ", ""], ["e", "ए", "े"], ["i", "इ", "ि"], ["o", "ओ", "ो"], ["u", "उ", "ु"],
];

type Tok = { kind: "C"; dev: string } | { kind: "V"; ind: string; matra: string };

function roman(word: string): string {
  const w = word.toLowerCase();
  const toks: Tok[] = [];
  let i = 0;
  while (i < w.length) {
    const v = VOWELS.find(([r]) => w.startsWith(r, i));
    if (v) {
      toks.push({ kind: "V", ind: v[1], matra: v[2] });
      i += v[0].length;
      continue;
    }
    const c = CONSONANTS.find(([r]) => w.startsWith(r, i));
    if (c) {
      toks.push({ kind: "C", dev: c[1] });
      i += c[0].length;
      continue;
    }
    i += 1; // unknown character: skip
  }

  let out = "";
  let afterConsonant = false;
  toks.forEach((t, idx) => {
    const last = idx === toks.length - 1;
    if (t.kind === "C") {
      // word-final "y" after a consonant is the vowel "ee" (Reddy, Zardany): no halant before it
      const finalY = last && afterConsonant && t.dev === "य";
      if (afterConsonant && !finalY) out += "्";
      out += finalY ? "ी" : t.dev;
      afterConsonant = !finalY;
    } else if (afterConsonant) {
      if (last && t.ind === "अ" && toks.length > 2) out += "ा"; // Gupta, Sharma
      else if (last && t.ind === "इ") out += "ी"; // Rani
      else out += t.matra;
      afterConsonant = false;
    } else {
      out += t.ind;
    }
  });
  return out;
}

function translitWord(word: string, inBrackets: boolean): string {
  // Capital-letter abbreviations inside brackets, e.g. (EMT), (CMS & ED), (PCC-535): say the letters.
  if (inBrackets && /^[A-Z]{2,6}$/.test(word)) {
    return [...word].map((ch) => LETTER_NAMES[ch.toLowerCase()] ?? "").join("");
  }
  const known = WORDS[word.toLowerCase()];
  if (known) return known;
  return roman(word);
}

/** Draft Devanagari text for an English name / address / course / institution. */
export function toHindi(input: string | null | undefined): string {
  if (!input) return "";
  let depth = 0;
  // Split into runs of letters and everything else so punctuation and numbers stay as they are.
  return input
    .replace(/\s+/g, " ")
    .trim()
    .split(/([A-Za-z]+|&)/)
    .map((part) => {
      if (!part) return "";
      if (/^[A-Za-z]+$/.test(part) || part === "&") return translitWord(part, depth > 0);
      for (const ch of part) {
        if (ch === "(") depth += 1;
        if (ch === ")") depth = Math.max(0, depth - 1);
      }
      return part;
    })
    .join("");
}
