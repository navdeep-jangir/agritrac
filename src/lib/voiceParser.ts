export interface ParsedVoiceQuery {
  rawTranscript: string;
  durationHours?: number;
  implement?: string;
  date?: string;
  dateLabel?: 'today' | 'tomorrow';
  time?: string;
  timeLabel?: 'morning' | 'afternoon' | 'evening';
  brand?: string;
  hp?: number;
  hpTier?: '35-45' | '45-55' | '55+';
}

const WORD_TO_NUM: Record<string, number> = {
  ek: 1,
  one: 1,
  एक: 1,
  ikk: 1,
  do: 2,
  two: 2,
  दो: 2,
  ਦੋ: 2,
  दोन: 2,
  બે: 2,
  teen: 3,
  three: 3,
  तीन: 3,
  ਤਿੰਨ: 3,
  ત્રણ: 3,
  chaar: 4,
  char: 4,
  four: 4,
  चार: 4,
  ਚਾਰ: 4,
  ચાર: 4,
  paanch: 5,
  panch: 5,
  five: 5,
  पांच: 5,
  पाँच: 5,
  ਪੰਜ: 5,
  પાંચ: 5,
  chhe: 6,
  che: 6,
  six: 6,
  छह: 6,
  छे: 6,
  ਛੇ: 6,
  છ: 6,
  saat: 7,
  seven: 7,
  सात: 7,
  aath: 8,
  eight: 8,
  आठ: 8,
  das: 10,
  ten: 10,
  दस: 10,
  baara: 12,
  bara: 12,
  twelve: 12,
  बारह: 12,
};

/**
 * Parses casual, natural speech in Hindi, Hinglish, English, and regional Indian languages
 * into structured AgriTrac booking parameters.
 */
export function parseVoiceTractorQuery(transcript: string): ParsedVoiceQuery {
  const rawTranscript = transcript.trim();
  const lower = rawTranscript.toLowerCase();
  const result: ParsedVoiceQuery = { rawTranscript };

  // 1. Duration / Hours
  if (
    lower.includes('ek din') ||
    lower.includes('full day') ||
    lower.includes('pura din') ||
    lower.includes('एक दिन') ||
    lower.includes('पूरा दिन')
  ) {
    result.durationHours = 8;
  } else {
    const numMatch = lower.match(
      /(\d+)\s*(?:ghante|ghanta|ghnte|hrs?|hours?|h|घंटे|घंटा|ਘੰਟੇ|तास|કલાક|மணி|గంటలు)/i
    );
    if (numMatch) {
      result.durationHours = Math.max(1, Math.min(24, parseInt(numMatch[1], 10)));
    } else {
      for (const [word, val] of Object.entries(WORD_TO_NUM)) {
        const wordRegex = new RegExp(
          `(?:^|\\s)${word}\\s*(?:ghante|ghanta|ghnte|hrs?|hours?|h|घंटे|घंटा|ਘੰਟੇ|तास|કલાક)?(?:\\s|$)`,
          'i'
        );
        if (wordRegex.test(lower)) {
          result.durationHours = val;
          break;
        }
      }
    }
  }

  // 2. Implements / Attachments (with phonetic & regional variants)
  if (
    /rotavator|rovtor|rotavater|rotavetor|rotwator|rotator|रोटावेटर|रोवेटर|रोटर/i.test(lower)
  ) {
    result.implement = 'Rotavator';
  } else if (
    /cultivator|cultivater|tiller|hal\b|jutai|कल्टीवेटर|कल्टी|जुताई|हल|टिलर/i.test(lower)
  ) {
    result.implement = 'Cultivator';
  } else if (/trolley|trali|tralli|trolly|ट्रॉली|ट्राली/i.test(lower)) {
    result.implement = 'Trolley';
  } else if (/leveller|leveler|laser|लेवलर|लेजर/i.test(lower)) {
    result.implement = 'Laser Leveller';
  } else if (/seed\s*drill|seeder|buwai|buai|सीड\s*ड्रिल|बुवाई|बुआई/i.test(lower)) {
    result.implement = 'Seed Drill';
  } else if (/plough|plow|harrow|प्लाउ|हैरो/i.test(lower)) {
    result.implement = 'Plough';
  }

  // 3. Date
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);

  if (/\b(kal|tomorrow)\b|कल|ਭਲਕੇ|उद्या|आवते काले|நாளை|రేపు/i.test(lower)) {
    result.date = tomorrow.toISOString().split('T')[0];
    result.dateLabel = 'tomorrow';
  } else if (/\b(aaj|today)\b|आज|ਅੱਜ|आज|આજ|இன்று|ఈరోజు/i.test(lower)) {
    result.date = today.toISOString().split('T')[0];
    result.dateLabel = 'today';
  }

  // 4. Time of day
  if (/\b(subah|morning|savere)\b|सुबह|सवेरे|ਸਵੇਰੇ|सकाळी|સવારે|காலை|ఉదయం/i.test(lower)) {
    result.time = '08:00';
    result.timeLabel = 'morning';
  } else if (/\b(dopahar|afternoon|noon)\b|दोपहर|ਦੁਪਹਿਰ|दुपारी|બપોરે|மதியம்|మధ్యాహ్నం/i.test(lower)) {
    result.time = '12:00';
    result.timeLabel = 'afternoon';
  } else if (/\b(shaam|sham|evening)\b|शाम|ਸ਼ਾਮ|संध्याकाळी|સાંજે|மாலை|సాయంత్రం/i.test(lower)) {
    result.time = '16:00';
    result.timeLabel = 'evening';
  }

  // 5. Brand
  if (/mahindra|महिंद्रा|महिन्द्रा/i.test(lower)) result.brand = 'Mahindra';
  else if (/swaraj|स्वराज/i.test(lower)) result.brand = 'Swaraj';
  else if (/john\s*deere|जॉन\s*डियर|जॉन\s*डीयर/i.test(lower)) result.brand = 'John Deere';
  else if (/sonalika|सोनालिका/i.test(lower)) result.brand = 'Sonalika';
  else if (/new\s*holland|न्यू\s*हॉलैंड/i.test(lower)) result.brand = 'New Holland';
  else if (/eicher|आयशर/i.test(lower)) result.brand = 'Eicher';

  // 6. Horsepower (HP)
  const hpMatch = lower.match(/(\d{2})\s*(?:hp|हॉर्स\s*पावर|एचपी)/i);
  if (hpMatch) {
    const hpVal = parseInt(hpMatch[1], 10);
    result.hp = hpVal;
    if (hpVal <= 45) result.hpTier = '35-45';
    else if (hpVal <= 55) result.hpTier = '45-55';
    else result.hpTier = '55+';
  } else if (lower.includes('heavy') || lower.includes('bada') || lower.includes('बड़ा')) {
    result.hp = 55;
    result.hpTier = '55+';
  }

  return result;
}
