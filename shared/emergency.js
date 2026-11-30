export const SUPPORTED_LANGUAGES = [
  'English',
  'Hindi',
  'Telugu',
  'Tamil',
  'Kannada',
  'Malayalam',
];

const EMERGENCY_TERMS = [
  'chest pain',
  'chest pressure',
  'chest tightness',
  'heart attack',
  'difficulty breathing',
  'shortness of breath',
  "can't breathe",
  'cant breathe',
  'breathless',
  'unconscious',
  'fainted',
  'passed out',
  'not waking up',
  'severe bleeding',
  'heavy bleeding',
  'stroke',
  'face drooping',
  'arm weakness',
  'slurred speech',
  'severe allergic',
  'anaphylaxis',
  'throat swelling',
  'tongue swelling',
  'seizure',
  'suicidal',
  'self-harm',
  'suicide',
  'హృదయాఘాతం',
  'చాతి నొప్పి',
  'ఛాతి నొప్పి',
  'గుండె నొప్పి',
  'శ్వాస తీసుకోవడం కష్టం',
  'శ్వాస తీసుకోవడంలో ఇబ్బంది',
  'శ్వాస అందడం',
  'తీవ్రమైన అలెర్జీ',
  'తీవ్ర అలెర్జీ',
  'స్పృహ తప్పి',
  'అపస్మారక',
  'తీవ్రమైన రక్తస్రావం',
  'ఎక్కువ రక్తస్రావం',
  'పక్షవాతం',
  'ముఖం వాలిపోవడం',
  'మాట్లాడలేకపోవడం',
  'మూర్ఛ',
  'सीने में दर्द',
  'छाती में दर्द',
  'छाती में दबाव',
  'सांस लेने में कठिनाई',
  'सांस लेने में दिक्कत',
  'सांस फूलना',
  'सांस नहीं आ रही',
  'सांस नहीं ले पा रहा',
  'बेहोश',
  'होश नहीं',
  'अधिक रक्तस्राव',
  'भारी रक्तस्राव',
  'लकवा',
  'चेहरा टेढ़ा',
  'बोलने में कठिनाई',
  'दौरा',
  'மாரடைப்பு',
  'மார்பு வலி',
  'நெஞ்சு வலி',
  'மூச்சு விட முடியவில்லை',
  'மூச்சு விடுவதில் சிரமம்',
  'மூச்சு திணறல்',
  'மூச்சுத் திணறல்',
  'மயக்கம்',
  'நினைவிழப்பு',
  'கடுமையான இரத்தப்போக்கு',
  'அதிக இரத்தப்போக்கு',
  'கடுமையான ஒவ்வாமை',
  'பக்கவாதம்',
  'வலிப்பு',
  'ಎದೆ ನೋವು',
  'ಎದೆ ಒತ್ತಡ',
  'ಹೃದಯಾಘಾತ',
  'ಉಸಿರಾಟದ ತೊಂದರೆ',
  'ಉಸಿರಾಡಲು ಕಷ್ಟ',
  'ಉಸಿರಾಡಲು ಸಾಧ್ಯವಾಗುತ್ತಿಲ್ಲ',
  'ಪ್ರಜ್ಞೆ ತಪ್ಪಿ',
  'ಅಚೇತನ',
  'ತೀವ್ರ ರಕ್ತಸ್ರಾವ',
  'ಹೆಚ್ಚಿನ ರಕ್ತಸ್ರಾವ',
  'ಪಾರ್ಶ್ವವಾಯು',
  'ಮಾತನಾಡಲು ಕಷ್ಟ',
  'ಸೆಳವು',
  'ತೀವ್ರ ಅಲರ್ಜಿ',
  'ഹൃദയാഘാതം',
  'നെഞ്ചുവേദന',
  'നെഞ്ചിൽ സമ്മർദ്ദം',
  'ശ്വാസംമുട്ടൽ',
  'ശ്വസിക്കാൻ ബുദ്ധിമുട്ട്',
  'ശ്വാസം എടുക്കാൻ കഴിയുന്നില്ല',
  'ബോധരഹിത',
  'ബോധം നഷ്ടപ്പെട്ടു',
  'കഠിനമായ രക്തസ്രാവം',
  'അമിത രക്തസ്രാവം',
  'പക്ഷാഘാതം',
  'സംസാരിക്കാൻ ബുദ്ധിമുട്ട്',
  'അപസ്മാരം',
  'ഗുരുതര അലർജി',
];

const EMERGENCY_NOTICES = {
  English:
    'Possible emergency warning signs detected. Call 112 in India or local emergency services immediately, or go to the nearest emergency room. Do not wait for AI guidance.',
  Hindi:
    'संभावित आपातकालीन संकेत मिले हैं। भारत में तुरंत 112 या स्थानीय आपातकालीन सेवा पर कॉल करें, या नजदीकी आपातकालीन विभाग जाएँ। AI उत्तर की प्रतीक्षा न करें।',
  Telugu:
    'అత్యవసర సంకేతాలు ఉండవచ్చు. భారతదేశంలో వెంటనే 112కు లేదా స్థానిక అత్యవసర సేవలకు కాల్ చేయండి, లేదా సమీప అత్యవసర విభాగానికి వెళ్లండి. AI సమాధానం కోసం వేచి ఉండవద్దు.',
  Tamil:
    'அவசர அறிகுறிகள் இருக்கலாம். இந்தியாவில் உடனடியாக 112 அல்லது உள்ளூர் அவசர சேவையை அழைக்கவும், அல்லது அருகிலுள்ள அவசர சிகிச்சைப் பிரிவுக்குச் செல்லவும். AI பதிலுக்காகக் காத்திருக்க வேண்டாம்.',
  Kannada:
    'ತುರ್ತು ಎಚ್ಚರಿಕೆಯ ಲಕ್ಷಣಗಳು ಇರಬಹುದು. ಭಾರತದಲ್ಲಿ ತಕ್ಷಣ 112 ಅಥವಾ ಸ್ಥಳೀಯ ತುರ್ತು ಸೇವೆಗೆ ಕರೆ ಮಾಡಿ, ಅಥವಾ ಹತ್ತಿರದ ತುರ್ತು ಚಿಕಿತ್ಸಾ ವಿಭಾಗಕ್ಕೆ ಹೋಗಿ. AI ಉತ್ತರಕ್ಕಾಗಿ ಕಾಯಬೇಡಿ.',
  Malayalam:
    'അടിയന്തര മുന്നറിയിപ്പ് ലക്ഷണങ്ങൾ ഉണ്ടാകാം. ഇന്ത്യയിൽ ഉടൻ 112-ലോ പ്രാദേശിക അടിയന്തര സേവനത്തിലോ വിളിക്കുക, അല്ലെങ്കിൽ അടുത്തുള്ള അത്യാഹിത വിഭാഗത്തിലേക്ക് പോകുക. AI മറുപടിക്കായി കാത്തിരിക്കരുത്.',
};

function normalizeText(text) {
  return text
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

export function detectEmergency(text) {
  if (typeof text !== 'string' || !text.trim()) return false;
  const normalized = normalizeText(text);
  return EMERGENCY_TERMS.some((term) => normalized.includes(normalizeText(term)));
}

export function getEmergencyNotice(language) {
  return EMERGENCY_NOTICES[language] || EMERGENCY_NOTICES.English;
}
