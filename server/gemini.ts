import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type {
  ActiveLanguage,
  ExpenseCategory,
  UnderstandingResult,
  VoiceIntentMode,
  WorkEntry,
} from '../src/types.ts';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY_MISSING');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      timeout: 18000,
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const VALID_EXPENSE_CATEGORIES = new Set<ExpenseCategory>([
  'THREAD_AND_NEEDLES',
  'FABRIC_AND_MATERIALS',
  'ELECTRICITY',
  'MACHINE_MAINTENANCE',
  'TRANSPORTATION',
  'PACKAGING',
  'OTHER',
]);

const LANGUAGE_METADATA: Record<
  ActiveLanguage,
  {
    name: string;
    script: string;
    unclearFallback: string;
    expenseUnclearFallback: string;
    noPendingFallback: (c: string) => string;
    multiPendingFallback: (c: string) => string;
    exceedsPendingFallback: (c: string, pending: number, amt: number) => string;
    vagueFallback: string;
  }
> = {
  hi: {
    name: 'Hindi',
    script: 'Devanagari',
    unclearFallback: 'कुछ जानकारी साफ नहीं समझ आई। कृपया दोबारा बोलें या नीचे लिखें।',
    expenseUnclearFallback: 'खर्च का विवरण या रकम साफ समझ नहीं आई। कृपया खर्च का कारण और रुपये दोबारा बताएं।',
    noPendingFallback: (c) => `${c} के नाम से कोई बाकी काम का हिसाब नहीं मिला।`,
    multiPendingFallback: (c) => `${c} के एक से ज़्यादा बाकी काम हैं। यह पैसे किस काम के लिए हैं, चुनें।`,
    exceedsPendingFallback: (c, pending, amt) => `${c} के बाकी पैसे ₹${pending} हैं, पर आपने ₹${amt} बताए। कृपया जांच करें।`,
    vagueFallback: 'बात साफ समझ नहीं आई। कृपया ग्राहक का नाम, काम और पैसे (या खर्च) दोबारा बोलें।',
  },
  bn: {
    name: 'Bengali',
    script: 'Bengali script',
    unclearFallback: 'কিছু তথ্য স্পষ্ট বোঝা যায়নি। অনুগ্রহ করে আবার বলুন বা নিচে ঠিক করুন।',
    expenseUnclearFallback: 'খরচের বিবরণ বা টাকার পরিমাণ স্পষ্ট বোঝা যায়নি। অনুগ্রহ করে খরচের বিষয় ও টাকা আবার বলুন।',
    noPendingFallback: (c) => `${c}-এর নামে কোনো বাকি কাজের হিসাব পাওয়া যায়নি।`,
    multiPendingFallback: (c) => `${c}-এর একাধিক বাকি কাজ আছে। এই টাকা কোন কাজের জন্য, তা বেছে নিন।`,
    exceedsPendingFallback: (c, pending, amt) => `${c}-এর বাকি টাকা ₹${pending}, কিন্তু আপনি ₹${amt} বলেছেন। অনুগ্রহ করে ঠিক করুন।`,
    vagueFallback: 'কথাটি স্পষ্ট বোঝা যায়নি। অনুগ্রহ করে গ্রাহকের নাম, কাজ ও টাকা (অথবা খরচ) আবার বলুন।',
  },
  gu: {
    name: 'Gujarati',
    script: 'Gujarati script',
    unclearFallback: 'કેટલીક વિગતો સ્પષ્ટ સમજાઈ નહીં. કૃપા કરીને ફરી બોલો અથવા નીચે લખો.',
    expenseUnclearFallback: 'ખર્ચની વિગત અથવા રકમ સ્પષ્ટ સમજાઈ નહીં. કૃપા કરીને ખર્ચ અને રૂપિયા ફરી જણાવો.',
    noPendingFallback: (c) => `${c} ના નામે કોઈ બાકી કામનો હિસાબ મળ્યો નથી.`,
    multiPendingFallback: (c) => `${c} ના એક કરતાં વધુ બાકી કામ છે. આ પૈસા કયા કામ માટે છે તે પસંદ કરો.`,
    exceedsPendingFallback: (c, pending, amt) => `${c} ના બાકી પૈસા ₹${pending} છે, પણ તમે ₹${amt} જણાવ્યા. કૃપા કરીને તપાસો.`,
    vagueFallback: 'વાત સ્પષ્ટ સમજાઈ નહીં. કૃપા કરીને ગ્રાહકનું નામ, કામ અને પૈસા ફરી બોલો.',
  },
  mr: {
    name: 'Marathi',
    script: 'Devanagari',
    unclearFallback: 'काही माहिती स्पष्ट समजली नाही. कृपया पुन्हा बोला किंवा खाली लिहा.',
    expenseUnclearFallback: 'खर्चाचा तपशील किंवा रक्कम स्पष्ट समजली नाही. कृपया खर्च आणि रुपये पुन्हा सांगा.',
    noPendingFallback: (c) => `${c} च्या नावाने कोणतेही बाकी काम सापडले नाही.`,
    multiPendingFallback: (c) => `${c} ची एकापेक्षा जास्त बाकी कामे आहेत. हे पैसे कोणत्या कामासाठी आहेत ते निवडा.`,
    exceedsPendingFallback: (c, pending, amt) => `${c} चे बाकी पैसे ₹${pending} आहेत, पण तुम्ही ₹${amt} सांगितले. कृपया तपासा.`,
    vagueFallback: 'बोलणे स्पष्ट समजले नाही. कृपया ग्राहकाचे नाव, काम आणि पैसे पुन्हा बोला.',
  },
  ta: {
    name: 'Tamil',
    script: 'Tamil script',
    unclearFallback: 'சில விவரங்கள் தெளிவாகப் புரியவில்லை. தயவுசெய்து மீண்டும் பேசவும் அல்லது கீழே தட்டச்சு செய்யவும்.',
    expenseUnclearFallback: 'செலவு விவரம் அல்லது தொகை தெளிவாகப் புரியவில்லை. செலவின் காரணத்தையும் தொகையையும் மீண்டும் சொல்லவும்.',
    noPendingFallback: (c) => `${c} பெயரில் பாக்கி உள்ள வேலைக் கணக்கு எதுவும் இல்லை.`,
    multiPendingFallback: (c) => `${c} பெயரில் ஒன்றுக்கு மேற்பட்ட பாக்கி வேலைகள் உள்ளன. இந்தப் பணம் எந்த வேலைக்குரியது என்பதைத் தேர்ந்தெடுக்கவும்.`,
    exceedsPendingFallback: (c, pending, amt) => `${c} பாக்கி ₹${pending}, ஆனால் நீங்கள் ₹${amt} என்று கூறியுள்ளீர்கள். சரிபார்க்கவும்.`,
    vagueFallback: 'பேசியது தெளிவாகப் புரியவில்லை. தயவுசெய்து வாடிக்கையாளர் பெயர், வேலை மற்றும் தொகையை மீண்டும் சொல்லவும்.',
  },
  te: {
    name: 'Telugu',
    script: 'Telugu script',
    unclearFallback: 'కొన్ని వివరాలు స్పష్టంగా అర్థం కాలేదు. దయచేసి మళ్ళీ మాట్లాడండి లేదా కింద టైప్ చేయండి.',
    expenseUnclearFallback: 'ఖర్చు వివరం లేదా మొత్తం స్పష్టంగా అర్థం కాలేదు. దయచేసి ఖర్చు వివరం మరియు రూపాయలు మళ్ళీ చెప్పండి.',
    noPendingFallback: (c) => `${c} పేరుతో బాకీ ఉన్న పని లెక్క ఏదీ కనుగొనబడలేదు.`,
    multiPendingFallback: (c) => `${c} పేరుతో ఒకటి కంటే ఎక్కువ బాకీ పనులు ఉన్నాయి. ఈ డబ్బు ఏ పని కోసమో ఎంచుకోండి.`,
    exceedsPendingFallback: (c, pending, amt) => `${c} బాకీ ₹${pending}, కానీ మీరు ₹${amt} చెప్పారు. దయచేసి సరిచూసుకోండి.`,
    vagueFallback: 'మాట స్పష్టంగా అర్థం కాలేదు. దయచేసి కస్టమర్ పేరు, పని మరియు డబ్బు మళ్ళీ చెప్పండి.',
  },
  kn: {
    name: 'Kannada',
    script: 'Kannada script',
    unclearFallback: 'ಕೆಲವು ವಿವರಗಳು ಸ್ಪಷ್ಟವಾಗಿ ಅರ್ಥವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಮಾತನಾಡಿ ಅಥವಾ ಕೆಳಗೆ ಟೈಪ್ ಮಾಡಿ.',
    expenseUnclearFallback: 'ಖರ್ಚಿನ ವಿವರ ಅಥವಾ ಮೊತ್ತ ಸ್ಪಷ್ಟವಾಗಿ ಅರ್ಥವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಖರ್ಚಿನ ಕಾರಣ ಮತ್ತು ಹಣವನ್ನು ಮತ್ತೆ ಹೇಳಿ.',
    noPendingFallback: (c) => `${c} ಹೆಸರಿನಲ್ಲಿ ಯಾವುದೇ ಬಾಕಿ ಕೆಲಸದ ಲೆಕ್ಕ ಸಿಗಲಿಲ್ಲ.`,
    multiPendingFallback: (c) => `${c} ಹೆಸರಿನಲ್ಲಿ ಒಂದಕ್ಕಿಂತ ಹೆಚ್ಚು ಬಾಕಿ ಕೆಲಸಗಳಿವೆ. ಈ ಹಣ ಯಾವ ಕೆಲಸಕ್ಕೆ ಎಂಬುದನ್ನು ಆಯ್ಕೆಮಾಡಿ.`,
    exceedsPendingFallback: (c, pending, amt) => `${c} ಬಾಕಿ ₹${pending}, ಆದರೆ ನೀವು ₹${amt} ಹೇಳಿದ್ದೀರಿ. ದಯವಿಟ್ಟು ಪರಿಶೀಲಿಸಿ.`,
    vagueFallback: 'ಮಾತು ಸ್ಪಷ್ಟವಾಗಿ ಅರ್ಥವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಗ್ರಾಹಕರ ಹೆಸರು, ಕೆಲಸ ಮತ್ತು ಹಣವನ್ನು ಮತ್ತೆ ಹೇಳಿ.',
  },
  ml: {
    name: 'Malayalam',
    script: 'Malayalam script',
    unclearFallback: 'ചില വിവരങ്ങൾ വ്യക്തമായി മനസ്സിലായില്ല. ദയവായി വീണ്ടും പറയുക അല്ലെങ്കിൽ താഴെ ടൈപ്പ് ചെയ്യുക.',
    expenseUnclearFallback: 'ചെലവിന്റെ വിവരമോ തുകയോ വ്യക്തമായി മനസ്സിലായില്ല. ചെലവിന്റെ കാരണവും തുകയും വീണ്ടും പറയുക.',
    noPendingFallback: (c) => `${c} എന്ന പേരിൽ ബാക്കിയുള്ള ജോലി കണക്കുകളൊന്നും കണ്ടെത്തിയില്ല.`,
    multiPendingFallback: (c) => `${c} എന്ന പേരിൽ ഒന്നിലധികം ബാക്കി ജോലികളുണ്ട്. ഈ പണം ഏത് ജോലിക്കാണെന്ന് തിരഞ്ഞെടുക്കുക.`,
    exceedsPendingFallback: (c, pending, amt) => `${c} ബാക്കി തുക ₹${pending} ആണ്, എന്നാൽ നിങ്ങൾ ₹${amt} പറഞ്ഞു. ദയവായി പരിശോധിക്കുക.`,
    vagueFallback: 'പറഞ്ഞത് വ്യക്തമായില്ല. ദയവായി കസ്റ്റമറുടെ പേര്, ജോലി, തുക എന്നിവ വീണ്ടും പറയുക.',
  },
  or: {
    name: 'Odia',
    script: 'Odia script',
    unclearFallback: 'କିଛି ତଥ୍ୟ ସ୍ପଷ୍ଟ ବୁଝାପଡ଼ିଲା ନାହିଁ। ଦୟାକରି ପୁଣି କୁହନ୍ତୁ କିମ୍ବା ତଳେ ଟାଇପ୍ କରନ୍ତୁ।',
    expenseUnclearFallback: 'ଖର୍ଚ୍ଚର ବିବରଣୀ କିମ୍ବା ଟଙ୍କା ସ୍ପଷ୍ଟ ବୁଝାପଡ଼ିଲା ନାହିଁ। ଦୟାକରି ଖର୍ଚ୍ଚ ଓ ଟଙ୍କା ପୁଣି କୁହନ୍ତୁ।',
    noPendingFallback: (c) => `${c}ଙ୍କ ନାମରେ କୌଣସି ବାକି କାମର ହିସାବ ମିଳିଲା ନାହିଁ।`,
    multiPendingFallback: (c) => `${c}ଙ୍କ ନାମରେ ଏକାଧିକ ବାକି କାମ ଅଛି। ଏହି ଟଙ୍କା କେଉଁ କାମ ପାଇଁ, ତାହା ବାଛନ୍ତୁ।`,
    exceedsPendingFallback: (c, pending, amt) => `${c}ଙ୍କ ବାକି ଟଙ୍କା ₹${pending}, କିନ୍ତୁ ଆପଣ ₹${amt} କହିଛନ୍ତି। ଦୟାକରି ଯାଞ୍ଚ କରନ୍ତୁ।`,
    vagueFallback: 'କଥାଟି ସ୍ପଷ୍ଟ ବୁଝାପଡ଼ିଲା ନାହିଁ। ଦୟାକରି ଗ୍ରାହକଙ୍କ ନାମ, କାମ ଓ ଟଙ୍କା ପୁଣି କୁହନ୍ତୁ।',
  },
  pa: {
    name: 'Punjabi',
    script: 'Gurmukhi script',
    unclearFallback: 'ਕੁਝ ਜਾਣਕਾਰੀ ਸਾਫ਼ ਸਮਝ ਨਹੀਂ ਆਈ। ਕਿਰਪਾ ਕਰਕੇ ਦੁਬਾਰਾ ਬੋਲੋ ਜਾਂ ਹੇਠਾਂ ਲਿਖੋ।',
    expenseUnclearFallback: 'ਖਰਚ ਦਾ ਵੇਰਵਾ ਜਾਂ ਰਕਮ ਸਾਫ਼ ਸਮਝ ਨਹੀਂ ਆਈ। ਕਿਰਪਾ ਕਰਕੇ ਖਰਚ ਅਤੇ ਰੁਪਏ ਦੁਬਾਰਾ ਦੱਸੋ।',
    noPendingFallback: (c) => `${c} ਦੇ ਨਾਮ ਤੇ ਕੋਈ ਬਾਕੀ ਕੰਮ ਦਾ ਹਿਸਾਬ ਨਹੀਂ ਮਿਲਿਆ।`,
    multiPendingFallback: (c) => `${c} ਦੇ ਇੱਕ ਤੋਂ ਵੱਧ ਬਾਕੀ ਕੰਮ ਹਨ। ਇਹ ਪੈਸੇ ਕਿਸ ਕੰਮ ਲਈ ਹਨ, ਚੁਣੋ।`,
    exceedsPendingFallback: (c, pending, amt) => `${c} ਦੇ ਬਾਕੀ ਪੈਸੇ ₹${pending} ਹਨ, ਪਰ ਤੁਸੀਂ ₹${amt} ਦੱਸੇ। ਕਿਰਪਾ ਕਰਕੇ ਜਾਂਚ ਕਰੋ।`,
    vagueFallback: 'ਗੱਲ ਸਾਫ਼ ਸਮਝ ਨਹੀਂ ਆਈ। ਕਿਰਪਾ ਕਰਕੇ ਗਾਹਕ ਦਾ ਨਾਮ, ਕੰਮ ਅਤੇ ਪੈਸੇ ਦੁਬਾਰਾ ਬੋਲੋ।',
  },
  en: {
    name: 'English',
    script: 'Latin script',
    unclearFallback: 'Some details were not clear. Please speak again or edit below.',
    expenseUnclearFallback: 'The expense description or amount was unclear. Please share what you spent on and the amount.',
    noPendingFallback: (c) => `No pending work record was found for ${c}.`,
    multiPendingFallback: (c) => `${c} has more than one pending job. Please choose which job this payment is for.`,
    exceedsPendingFallback: (c, pending, amt) => `${c} has ₹${pending} pending, but you mentioned ₹${amt}. Please check.`,
    vagueFallback: 'That was not clear enough. Please share the customer name, work, and amount (or expense details) again.',
  },
};

function getLanguageMeta(lang: ActiveLanguage) {
  return LANGUAGE_METADATA[lang] ?? LANGUAGE_METADATA.hi;
}

function isTransientError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  const lower = msg.toLowerCase();
  return (
    msg.includes('503') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('429') ||
    lower.includes('timeout') ||
    lower.includes('timed out') ||
    lower.includes('deadline') ||
    lower.includes('aborted') ||
    lower.includes('fetch failed')
  );
}

function isModelUnavailableError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('404') ||
    msg.includes('NOT_FOUND') ||
    msg.includes('not found') ||
    msg.includes('not supported')
  );
}

function getCleanErrorMessage(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  try {
    const parsed = JSON.parse(raw);
    if (parsed?.error?.message) return String(parsed.error.message);
  } catch {
    // not JSON
  }
  return raw;
}

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function transcribeVoiceAudio(params: {
  audioBase64: string;
  mimeType: string;
  language: ActiveLanguage;
}): Promise<{ transcript: string; unclear: boolean }> {
  if (!params.audioBase64 || params.audioBase64.length < 80) {
    return { transcript: '', unclear: true };
  }

  const ai = getAiClient();
  const meta = getLanguageMeta(params.language);

  const normalizedMime = params.mimeType.split(';')[0].trim() || 'audio/webm';
  const parts = [
    {
      inlineData: {
        mimeType: normalizedMime,
        data: params.audioBase64,
      },
    },
    {
      text: `Listen carefully to the audio and transcribe ONLY the exact human speech you hear. Expected language: ${meta.name} (${meta.script}), possibly mixed with everyday English loanwords. Return ONLY the verbatim spoken words in ${meta.script}, with no commentary or quotes. If the audio is silent, contains no human speech, or is unintelligible, respond with exactly: [UNCLEAR]. Never guess or invent words that are not clearly spoken.`,
    },
  ];

  let lastErr: unknown;
  const candidateModels: Array<{ model: string; thinkingLevel: ThinkingLevel }> = [
    { model: 'gemini-3.1-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL },
    { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW },
    { model: 'gemini-3.1-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL },
  ];

  for (let i = 0; i < candidateModels.length; i++) {
    const cfg = candidateModels[i];
    try {
      const response = await ai.models.generateContent({
        model: cfg.model,
        contents: { parts },
        config: {
          thinkingConfig: { thinkingLevel: cfg.thinkingLevel },
        },
      });
      const text = (response.text ?? '').trim();
      if (!text || text === '[UNCLEAR]' || text.toUpperCase().includes('[UNCLEAR]')) {
        return { transcript: '', unclear: true };
      }
      return { transcript: text, unclear: false };
    } catch (err) {
      lastErr = err;
      if (isModelUnavailableError(err)) {
        continue;
      }
      if (!isTransientError(err)) break;
      await sleep(300 * (i + 1));
    }
  }

  throw new Error(getCleanErrorMessage(lastErr));
}

interface RawGeminiExtraction {
  intent: 'NEW_WORK' | 'ADDITIONAL_PAYMENT' | 'EXPENSE' | 'UNCLEAR';
  confidence: 'HIGH' | 'MEDIUM' | 'LOW';
  customerName: string | null;
  workDescription: string | null;
  quantity: number | null;
  totalAgreedAmount: number | null;
  amountReceived: number | null;
  additionalPaymentAmount: number | null;
  expenseCategory: ExpenseCategory | null;
  expenseDescription: string | null;
  expenseAmount: number | null;
  paymentMethod: string | null;
  advanceExplicitlyMentioned: boolean;
  workDate: string;
  clarificationNeeded: boolean;
  missingOrUnclearFields: string[];
  clarificationMessage: string;
}

function normalizeCustomerName(name: string): string {
  return name
    .toLowerCase()
    .replace(/\b(ji|di|didi|ben|tai|madam|ma'am|aunty|akka|amma|garu|bhau|dada|paaji|bhen|chechi)\b/g, '')
    .replace(/[^a-z0-9\u0900-\u0d7f\s]/g, '')
    .trim();
}

export async function understandWorkSpeech(params: {
  transcript: string;
  language: ActiveLanguage;
  openEntries: WorkEntry[];
  voiceMode?: VoiceIntentMode;
}): Promise<UnderstandingResult> {
  const ai = getAiClient();
  const meta = getLanguageMeta(params.language);
  const todayIso = new Date().toISOString().slice(0, 10);

  const openEntriesSummary = params.openEntries
    .filter((e) => e.pendingAmount > 0)
    .map((e) => ({
      id: e.id,
      customerName: e.customerName,
      workDescription: e.workDescription,
      totalAgreedAmount: e.totalAgreedAmount,
      amountReceived: e.amountReceived,
      pendingAmount: e.pendingAmount,
      workDate: e.workDate,
    }));

  const systemInstruction = `You are a careful assistant for Hisaab Bol, a personal work, earnings, and expense diary for Indian home-based women tailors.
Your ONLY job is to understand natural ${meta.name} (and regional mixed-language speech such as ${meta.name}+English) and extract structured fields without guessing or inventing anything.

STRICT RULES:
1. NEVER invent or guess a customer name, work description, expense description, or money amount.
2. NEVER perform financial subtraction for pending balance — only extract the numbers spoken.
3. If an amount is ambiguous (e.g., "500 or 900", unclear words), set that amount field to null, set clarificationNeeded=true, add the field to missingOrUnclearFields, and write a polite short clarificationMessage in ${meta.name} (${meta.script}).
4. Support Indian number words across Hindi, Bengali, Gujarati, Marathi, Tamil, Telugu, Kannada, Malayalam, Odia, Punjabi, and English (e.g., 3 = teen/tin/tran/moonu/moodu/mooru/moonnu/tini/tinn; 150 = dedh sau/ek sau pachas/der sho/eksho ponchash; 900 = nau sau/noysho/navso/navshe/thonnooru/tommidivandala/ombhattunooru/thollayiram/nasha; 300 = teen sau/tinsho/transo/munnooru/mooduvandala/moorunooru/tinisha; 500 = paanch sau/panchsho).
5. Classify intent into ONE of four types, NEVER confusing customer payments with business expenses:
   - "NEW_WORK": describing completed or agreed tailoring work FOR A CUSTOMER (e.g. stitching 3 blouses for Neha, total 900, 300 advance).
   - "ADDITIONAL_PAYMENT": reporting money RECEIVED FROM A CUSTOMER later for earlier work (e.g. Neha paid 200 more today).
   - "EXPENSE": reporting money SPENT BY THE BUSINESS OWNER on shop/tailoring supplies or bills (e.g. bought thread/needles/buttons/fabric/lining, sewing machine repair/service/oil, electricity bill, auto/transport, bags/packaging).
     - Examples of EXPENSE:
       * Hindi: "आज मैंने सिलाई के धागे पर 150 रुपये खर्च किए।" -> EXPENSE, category THREAD_AND_NEEDLES, description "सिलाई के धागे", amount 150
       * Hindi: "आज कपड़ा और बटन खरीदने में 300 रुपये खर्च हुए।" -> EXPENSE, category FABRIC_AND_MATERIALS, description "कपड़ा और बटन", amount 300
       * Hindi: "आज सिलाई मशीन की मरम्मत पर 500 रुपये लगे।" -> EXPENSE, category MACHINE_MAINTENANCE, description "सिलाई मशीन की मरम्मत", amount 500
       * Bengali: "আজ সুতো কেনার জন্য ১৫০ টাকা খরচ হয়েছে।" -> EXPENSE, category THREAD_AND_NEEDLES, description "সুতো কেনা", amount 150
       * Bengali: "আজ কাপড় আর বোতাম কিনতে ৩০০ টাকা খরচ হয়েছে।" -> EXPENSE, category FABRIC_AND_MATERIALS, description "কাপড় আর বোতাম", amount 300
       * Bengali: "আজ সেলাই মেশিন মেরামতে ৫০০ টাকা লেগেছে।" -> EXPENSE, category MACHINE_MAINTENANCE, description "সেলাই মেশিন মেরামত", amount 500
   - "UNCLEAR": sentence is too vague, unrelated, or missing key info.
6. If Selected voice mode is "EXPENSE", strongly expect an EXPENSE entry unless the text unambiguously describes a customer order; NEVER classify an expense as ADDITIONAL_PAYMENT.
7. For NEW_WORK:
   - Write workDescription concisely in ${meta.name} (${meta.script}), preserving customerName naturally.
   - If the speaker mentions total agreed amount and does NOT mention any advance/received payment at all, set amountReceived=0 and advanceExplicitlyMentioned=false. If they explicitly mention advance/received (or explicitly say nothing was received yet -> 0), set advanceExplicitlyMentioned=true.
   - If totalAgreedAmount, customerName, or workDescription is missing or unclear, set clarificationNeeded=true.
8. For ADDITIONAL_PAYMENT:
   - Extract customerName and additionalPaymentAmount.
   - If customerName or additionalPaymentAmount is missing/unclear, set clarificationNeeded=true.
9. For EXPENSE:
   - Map expenseCategory strictly to one of:
     "THREAD_AND_NEEDLES", "FABRIC_AND_MATERIALS", "ELECTRICITY", "MACHINE_MAINTENANCE", "TRANSPORTATION", "PACKAGING", "OTHER".
   - Write expenseDescription concisely in ${meta.name} (${meta.script}) (e.g. "सिलाई के धागे", "कपड़ा और बटन", "सिलाई मशीन की मरम्मत").
   - Extract expenseAmount (number) and optional paymentMethod (e.g. "Cash" / "UPI" / "नकद" if mentioned, else null).
   - If expenseDescription or expenseAmount is missing/unclear, set clarificationNeeded=true.
10. Resolve relative dates ("today" equivalents -> ${todayIso}, "yesterday" equivalents -> yesterday). Default to ${todayIso} if no date mentioned.
11. All user-facing messages (clarificationMessage) MUST be written in warm, simple ${meta.name} (${meta.script}).`;

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      intent: { type: Type.STRING, enum: ['NEW_WORK', 'ADDITIONAL_PAYMENT', 'EXPENSE', 'UNCLEAR'] },
      confidence: { type: Type.STRING, enum: ['HIGH', 'MEDIUM', 'LOW'] },
      customerName: { type: Type.STRING, nullable: true },
      workDescription: { type: Type.STRING, nullable: true },
      quantity: { type: Type.NUMBER, nullable: true },
      totalAgreedAmount: { type: Type.NUMBER, nullable: true },
      amountReceived: { type: Type.NUMBER, nullable: true },
      additionalPaymentAmount: { type: Type.NUMBER, nullable: true },
      expenseCategory: {
        type: Type.STRING,
        enum: [
          'THREAD_AND_NEEDLES',
          'FABRIC_AND_MATERIALS',
          'ELECTRICITY',
          'MACHINE_MAINTENANCE',
          'TRANSPORTATION',
          'PACKAGING',
          'OTHER',
        ],
        nullable: true,
      },
      expenseDescription: { type: Type.STRING, nullable: true },
      expenseAmount: { type: Type.NUMBER, nullable: true },
      paymentMethod: { type: Type.STRING, nullable: true },
      advanceExplicitlyMentioned: { type: Type.BOOLEAN },
      workDate: { type: Type.STRING },
      clarificationNeeded: { type: Type.BOOLEAN },
      missingOrUnclearFields: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
      },
      clarificationMessage: { type: Type.STRING },
    },
    required: [
      'intent',
      'confidence',
      'advanceExplicitlyMentioned',
      'workDate',
      'clarificationNeeded',
      'missingOrUnclearFields',
      'clarificationMessage',
    ],
  };

  const promptContents = `Selected language: ${meta.name} (${params.language})
Selected voice mode: ${params.voiceMode ?? 'AUTO'}
Today's date: ${todayIso}
Existing open pending records (for matching additional customer payments only): ${JSON.stringify(openEntriesSummary)}

Spoken transcript:
"${params.transcript}"`;

  const candidateModels: Array<{ model: string; thinkingLevel?: ThinkingLevel }> = [
    { model: 'gemini-3.1-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL },
    { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW },
  ];

  let responseText = '';
  let lastErr: unknown;

  for (let i = 0; i < candidateModels.length; i++) {
    const cfg = candidateModels[i];
    try {
      const response = await ai.models.generateContent({
        model: cfg.model,
        contents: promptContents,
        config: {
          systemInstruction,
          ...(cfg.thinkingLevel ? { thinkingConfig: { thinkingLevel: cfg.thinkingLevel } } : {}),
          responseMimeType: 'application/json',
          responseSchema,
        },
      });
      responseText = (response.text ?? '{}').trim();
      break;
    } catch (err) {
      lastErr = err;
      if (isModelUnavailableError(err)) {
        continue;
      }
      if (!isTransientError(err)) {
        throw new Error(getCleanErrorMessage(err));
      }
      await sleep(300 * (i + 1));
    }
  }

  if (!responseText) {
    throw new Error(getCleanErrorMessage(lastErr || 'AI service temporarily unavailable.'));
  }

  const parsed = JSON.parse(responseText) as RawGeminiExtraction;
  const missing = new Set<string>(parsed.missingOrUnclearFields ?? []);

  if (parsed.intent === 'EXPENSE') {
    const expenseDescription = parsed.expenseDescription?.trim() || null;
    if (!expenseDescription) {
      missing.add('expenseDescription');
    }
    const expenseAmount =
      parsed.expenseAmount !== null &&
      parsed.expenseAmount !== undefined &&
      Number.isFinite(parsed.expenseAmount) &&
      parsed.expenseAmount > 0
        ? parsed.expenseAmount
        : null;
    if (expenseAmount === null) {
      missing.add('expenseAmount');
    }

    const category: ExpenseCategory =
      parsed.expenseCategory && VALID_EXPENSE_CATEGORIES.has(parsed.expenseCategory)
        ? parsed.expenseCategory
        : 'OTHER';

    const clarificationNeeded = parsed.clarificationNeeded || missing.size > 0;
    let clarificationMessage = parsed.clarificationMessage || '';
    if (clarificationNeeded && !clarificationMessage) {
      clarificationMessage = meta.expenseUnclearFallback;
    }

    return {
      intent: 'EXPENSE',
      confidence: parsed.confidence,
      customerName: null,
      workDescription: null,
      quantity: null,
      totalAgreedAmount: null,
      amountReceived: null,
      additionalPaymentAmount: null,
      expenseCategory: category,
      expenseDescription,
      expenseAmount,
      paymentMethod: parsed.paymentMethod?.trim() || null,
      workDate: parsed.workDate || todayIso,
      clarificationNeeded,
      missingOrUnclearFields: Array.from(missing),
      clarificationMessage,
    };
  }

  if (parsed.intent === 'NEW_WORK') {
    if (!parsed.customerName || !parsed.customerName.trim()) {
      missing.add('customerName');
    }
    if (!parsed.workDescription || !parsed.workDescription.trim()) {
      missing.add('workDescription');
    }
    if (
      parsed.totalAgreedAmount === null ||
      parsed.totalAgreedAmount === undefined ||
      !Number.isFinite(parsed.totalAgreedAmount) ||
      parsed.totalAgreedAmount <= 0
    ) {
      missing.add('totalAgreedAmount');
    }

    const received =
      parsed.amountReceived !== null &&
      parsed.amountReceived !== undefined &&
      Number.isFinite(parsed.amountReceived) &&
      parsed.amountReceived >= 0
        ? parsed.amountReceived
        : 0;

    if (
      parsed.totalAgreedAmount !== null &&
      parsed.totalAgreedAmount !== undefined &&
      received > parsed.totalAgreedAmount
    ) {
      missing.add('amountReceived');
    }

    const clarificationNeeded = parsed.clarificationNeeded || missing.size > 0;

    let clarificationMessage = parsed.clarificationMessage || '';
    if (clarificationNeeded && !clarificationMessage) {
      clarificationMessage = meta.unclearFallback;
    }

    return {
      intent: 'NEW_WORK',
      confidence: parsed.confidence,
      customerName: parsed.customerName?.trim() || null,
      workDescription: parsed.workDescription?.trim() || null,
      quantity:
        parsed.quantity !== null && Number.isFinite(parsed.quantity) && parsed.quantity > 0
          ? Math.round(parsed.quantity)
          : null,
      totalAgreedAmount:
        parsed.totalAgreedAmount !== null &&
        Number.isFinite(parsed.totalAgreedAmount) &&
        parsed.totalAgreedAmount > 0
          ? parsed.totalAgreedAmount
          : null,
      amountReceived: received,
      additionalPaymentAmount: null,
      workDate: parsed.workDate || todayIso,
      clarificationNeeded,
      missingOrUnclearFields: Array.from(missing),
      clarificationMessage,
      advanceNotMentioned: !parsed.advanceExplicitlyMentioned,
    };
  }

  if (parsed.intent === 'ADDITIONAL_PAYMENT') {
    if (!parsed.customerName || !parsed.customerName.trim()) {
      missing.add('customerName');
    }
    if (
      parsed.additionalPaymentAmount === null ||
      parsed.additionalPaymentAmount === undefined ||
      !Number.isFinite(parsed.additionalPaymentAmount) ||
      parsed.additionalPaymentAmount <= 0
    ) {
      missing.add('additionalPaymentAmount');
    }

    const pendingEntries = params.openEntries.filter((e) => e.pendingAmount > 0);
    let candidateEntries: WorkEntry[] = [];
    if (parsed.customerName) {
      const target = normalizeCustomerName(parsed.customerName);
      candidateEntries = pendingEntries.filter((e) => {
        const candidate = normalizeCustomerName(e.customerName);
        return candidate === target || candidate.includes(target) || target.includes(candidate);
      });
    }

    const matchedEntry = candidateEntries.length === 1 ? candidateEntries[0] : null;
    const needsEntrySelection = candidateEntries.length > 1;
    const noPendingMatch = Boolean(parsed.customerName && candidateEntries.length === 0);

    let clarificationMessage = parsed.clarificationMessage || '';
    if (noPendingMatch && parsed.customerName) {
      clarificationMessage = meta.noPendingFallback(parsed.customerName);
    } else if (needsEntrySelection && parsed.customerName) {
      clarificationMessage = meta.multiPendingFallback(parsed.customerName);
    }

    const paymentAmt =
      parsed.additionalPaymentAmount !== null &&
      Number.isFinite(parsed.additionalPaymentAmount) &&
      parsed.additionalPaymentAmount > 0
        ? parsed.additionalPaymentAmount
        : null;

    const exceedsPending = Boolean(matchedEntry && paymentAmt && paymentAmt > matchedEntry.pendingAmount);

    if (exceedsPending && matchedEntry && paymentAmt) {
      clarificationMessage = meta.exceedsPendingFallback(
        matchedEntry.customerName,
        matchedEntry.pendingAmount,
        paymentAmt,
      );
    }

    return {
      intent: 'ADDITIONAL_PAYMENT',
      confidence: parsed.confidence,
      customerName: parsed.customerName?.trim() || null,
      workDescription: null,
      quantity: null,
      totalAgreedAmount: null,
      amountReceived: null,
      additionalPaymentAmount: paymentAmt,
      workDate: parsed.workDate || todayIso,
      clarificationNeeded:
        parsed.clarificationNeeded || missing.size > 0 || noPendingMatch || exceedsPending,
      missingOrUnclearFields: Array.from(missing),
      clarificationMessage,
      matchedEntry,
      candidateEntries,
      needsEntrySelection,
      exceedsPending,
    };
  }

  return {
    intent: 'UNCLEAR',
    confidence: 'LOW',
    customerName: parsed.customerName?.trim() || null,
    workDescription: parsed.workDescription?.trim() || null,
    quantity: null,
    totalAgreedAmount: null,
    amountReceived: null,
    additionalPaymentAmount: null,
    workDate: parsed.workDate || todayIso,
    clarificationNeeded: true,
    missingOrUnclearFields: Array.from(missing),
    clarificationMessage: parsed.clarificationMessage || meta.vagueFallback,
  };
}

