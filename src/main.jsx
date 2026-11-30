import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { detectEmergency, getEmergencyNotice } from '../shared/emergency.js';
import './style.css';

const LANGS = {
  en: 'English',
  te: 'తెలుగు',
  hi: 'हिन्दी',
  ta: 'தமிழ்',
  kn: 'ಕನ್ನಡ',
  ml: 'മലയാളം',
};

const API_LANGUAGES = {
  en: 'English',
  te: 'Telugu',
  hi: 'Hindi',
  ta: 'Tamil',
  kn: 'Kannada',
  ml: 'Malayalam',
};

const SPEECH_LANGUAGES = {
  en: 'en-IN',
  te: 'te-IN',
  hi: 'hi-IN',
  ta: 'ta-IN',
  kn: 'kn-IN',
  ml: 'ml-IN',
};

const COPY = {
  en: {
    welcome: 'Your voice. Your care.',
    intro: 'A simple way to prepare for a conversation with a healthcare professional.',
    start: 'Start consultation',
    language: 'Choose your language',
    safety: 'Sanjeevani is an information assistant, not a doctor. It cannot diagnose or prescribe.',
    prompt: 'Tell us what you are experiencing',
    type: 'Type symptoms here…',
    send: 'Continue',
    listen: 'Speak symptoms',
    stop: 'Stop listening',
    listeningStatus: 'Listening…',
    tapToStart: 'Tap to start',
    sample: 'Try demo example',
    questions: 'A few follow-up questions',
    duration: 'How long have you had these symptoms?',
    durationPlaceholder: 'e.g. since yesterday / 2 days',
    severity: 'How severe do they feel?',
    additional: 'Any other symptoms or information you want to add?',
    additionalPlaceholder: 'Optional information',
    mild: 'Mild',
    moderate: 'Moderate',
    severe: 'Severe',
    generate: 'Analyze symptoms',
    summary: 'Patient consultation summary',
    patientSummary: 'Patient symptom summary',
    guidance: 'AI-generated health guidance',
    copy: 'Copy summary',
    copying: 'Copying…',
    copySuccess: 'Summary copied successfully!',
    copyFailure: 'Unable to copy summary. Please try again.',
    print: 'Print / Save PDF',
    restart: 'Start over',
    warning: 'Emergency warning',
    emergencyBody:
      'Possible emergency symptoms need immediate medical attention. Call 112 in India or your local emergency number now. Do not wait for AI guidance.',
    demo: 'DEMO MODE',
    consent:
      'Your answers may be sent to the configured AI service for guidance. Do not enter sensitive personal information.',
    back: 'Back',
    next: 'Next',
    noSpeech:
      'Speech recognition may not be available in this browser. Please type instead. Desktop dictation tools such as Wispr Flow can also place text in this field.',
    dictation: 'Click the field or place your cursor here, then use Wispr Flow or browser dictation.',
    aiUnavailable: 'The AI service could not be reached. The patient summary is still available.',
    aiTimeout: 'The AI request timed out. Your patient summary is still available.',
    loading: 'Gemini is preparing general health guidance…',
    readGuidance: 'Read guidance aloud',
    stopGuidance: 'Stop reading',
    speechUnavailable: 'Text-to-speech is not available in this browser.',
    notProvided: 'Not provided',
    pageTitle: 'Sanjeevani | Voice-first healthcare intake',
    brandSubtitle: 'Voice-first healthcare intake',
    serviceGeminiWorking: 'GEMINI WORKING',
    serviceGeminiActive: 'GEMINI ACTIVE',
    serviceUnavailable: 'AI UNAVAILABLE',
    serviceIntake: 'HEALTH INTAKE',
    eyebrow: 'HEALTHCARE, MADE EASIER',
    artTitle: 'Speak naturally.',
    artDescription: "We'll help organize what you share.",
    patientIntake: 'Patient intake',
    stepOne: 'STEP 1 · YOUR CONCERNS',
    stepTwo: 'STEP 2 · DETAILS',
    stepThree: 'STEP 3 · CONSULTATION SUMMARY',
    followUp: 'Follow-up',
    doctorHandoff: 'Doctor handoff',
    speakOrType: 'Speak in your selected language, or type below.',
    followUpNote: 'These are patient-reported details, not a clinical assessment.',
    summaryReview:
      'Review the patient-reported details and AI-generated information separately before sharing with a healthcare professional.',
    summaryLanguage: 'Language',
    summarySymptoms: 'Reported symptoms',
    summaryDuration: 'Duration',
    summarySeverity: 'Severity',
    summaryAdditional: 'Additional details',
    medicalHistory: 'Medical history',
    medicines: 'Current medicines',
    allergies: 'Allergies',
    guidanceDescription: 'General information only. Review with a qualified healthcare professional.',
    medicalDisclaimer:
      'This is not a diagnosis. AI-generated information is not medically verified and should be reviewed by a qualified healthcare professional.',
    doctorSummaryTitle: 'Doctor consultation summary',
    copyPrintDescription:
      'Copy or print the patient details together with available AI health information.',
    footerIntro: 'Prototype for inclusive healthcare communication.',
    footerDisclaimer: 'Not medical advice · No diagnosis · Demo-only interaction',
    apiEmptyResponse: 'The API returned an empty response. Check the backend service and proxy.',
    apiNonJsonResponse: 'The API returned an unexpected response. Check the backend service and proxy.',
    apiMalformedResponse: 'The API returned an invalid response. Please try again.',
    apiRequestFailed: 'The request could not be completed. Please try again.',
    invalidLanguage: 'The selected language is not supported. Please choose a listed language.',
    unsupportedLanguage: 'The selected language is not supported. Please choose a listed language.',
    invalidSymptoms: 'Enter symptoms between 1 and 2,000 characters.',
    requestTooLarge: 'The request is too large. Please shorten the information and try again.',
    patientReported: 'PATIENT-REPORTED',
    healthInformation: 'SANJEEVANI HEALTH INFORMATION',
    consultationActions: 'Doctor consultation summary actions',
    responseLanguageMismatch: 'The response did not match the selected language. Please try again.',
    summaryAiTitle: 'GENERAL HEALTH INFORMATION (NOT A DIAGNOSIS)',
  },
  te: {
    welcome: 'మీ మాట. మీ ఆరోగ్యం.',
    intro: 'వైద్యుడితో మాట్లాడటానికి మీ సమాచారాన్ని సులభంగా సిద్ధం చేసుకోండి.',
    start: 'సంప్రదింపులు ప్రారంభించండి',
    language: 'మీ భాషను ఎంచుకోండి',
    safety: 'సంజీవని ఆరోగ్య సమాచార సహాయకం మాత్రమే; వైద్యుడు కాదు. ఇది నిర్ధారణ లేదా మందుల సూచనలు ఇవ్వదు.',
    prompt: 'మీకు ఏమి ఇబ్బందిగా ఉంది?',
    type: 'లక్షణాలను ఇక్కడ టైప్ చేయండి…',
    send: 'కొనసాగించండి',
    listen: 'లక్షణాలు చెప్పండి',
    stop: 'వినడం ఆపండి',
    listeningStatus: 'వింటోంది…',
    tapToStart: 'ప్రారంభించడానికి నొక్కండి',
    sample: 'డెమో ఉదాహరణ ప్రయత్నించండి',
    questions: 'కొన్ని తదుపరి ప్రశ్నలు',
    duration: 'ఈ లక్షణాలు ఎంతకాలంగా ఉన్నాయి?',
    durationPlaceholder: 'ఉదా. నిన్నటి నుండి / 2 రోజులు',
    severity: 'ఇవి ఎంత తీవ్రంగా ఉన్నాయి?',
    additional: 'ఇతర లక్షణాలు లేదా సమాచారం ఉందా?',
    additionalPlaceholder: 'ఐచ్ఛిక సమాచారం',
    mild: 'తక్కువ',
    moderate: 'మధ్యస్థం',
    severe: 'తీవ్రం',
    generate: 'లక్షణాలను విశ్లేషించండి',
    summary: 'వైద్య సంప్రదింపు సారాంశం',
    patientSummary: 'రోగి తెలిపిన లక్షణాలు',
    guidance: 'AI ఆరోగ్య సమాచారం',
    copy: 'సారాంశం కాపీ చేయండి',
    copying: 'కాపీ అవుతోంది…',
    copySuccess: 'సారాంశం విజయవంతంగా కాపీ చేయబడింది!',
    copyFailure: 'సారాంశం కాపీ చేయడం సాధ్యం కాలేదు. దయచేసి మళ్లీ ప్రయత్నించండి.',
    print: 'ప్రింట్ / PDF సేవ్',
    restart: 'మళ్లీ ప్రారంభించండి',
    warning: 'అత్యవసర హెచ్చరిక',
    emergencyBody:
      'అత్యవసర లక్షణాలు ఉంటే వెంటనే వైద్య సహాయం పొందండి. భారతదేశంలో 112కు లేదా స్థానిక అత్యవసర నంబర్‌కు కాల్ చేయండి. AI సమాధానం కోసం వేచి ఉండవద్దు.',
    demo: 'డెమో మోడ్',
    consent:
      'మీ సమాధానాలు ఆరోగ్య సమాచార సహాయం కోసం ఎంచుకున్న AI సేవకు పంపబడతాయి. సున్నితమైన వ్యక్తిగత సమాచారాన్ని నమోదు చేయవద్దు.',
    back: 'వెనక్కి',
    next: 'తదుపరి',
    noSpeech:
      'ఈ బ్రౌజర్‌లో వాయిస్ గుర్తింపు అందుబాటులో ఉండకపోవచ్చు. దయచేసి టైప్ చేయండి. Wispr Flow వంటి డెస్క్‌టాప్ డిక్టేషన్ సాధనాలు కూడా ఈ ఫీల్డ్‌లో వచనం నమోదు చేయగలవు.',
    dictation: 'ఈ ఫీల్డ్‌పై కర్సర్ ఉంచి, Wispr Flow లేదా బ్రౌజర్ డిక్టేషన్‌ను ఉపయోగించండి.',
    aiUnavailable: 'AI సేవ అందుబాటులో లేదు. రోగి సారాంశం ఇప్పటికీ అందుబాటులో ఉంది.',
    aiTimeout: 'AI అభ్యర్థన సమయం ముగిసింది. మీ రోగి సారాంశం ఇప్పటికీ అందుబాటులో ఉంది.',
    loading: 'Gemini ఆరోగ్య సమాచారాన్ని సిద్ధం చేస్తోంది…',
    readGuidance: 'సమాచారాన్ని వినండి',
    stopGuidance: 'వినడం ఆపండి',
    speechUnavailable: 'ఈ బ్రౌజర్‌లో వచనాన్ని చదివే సదుపాయం అందుబాటులో లేదు.',
    notProvided: 'అందించబడలేదు',
    pageTitle: 'సంజీవని | వాయిస్ ఆధారిత ఆరోగ్య సమాచారం',
    brandSubtitle: 'వాయిస్ ఆధారిత ఆరోగ్య సమాచారం',
    serviceGeminiWorking: 'జెమిని పని చేస్తోంది',
    serviceGeminiActive: 'జెమిని అందుబాటులో ఉంది',
    serviceUnavailable: 'AI సేవ అందుబాటులో లేదు',
    serviceIntake: 'ఆరోగ్య సమాచారం',
    eyebrow: 'ఆరోగ్య సంరక్షణను సులభతరం చేద్దాం',
    artTitle: 'సహజంగా మాట్లాడండి.',
    artDescription: 'మీరు చెప్పిన విషయాలను క్రమబద్ధీకరించడంలో మేము సహాయపడతాము.',
    patientIntake: 'రోగి సమాచారం',
    stepOne: 'దశ 1 · మీ సమస్యలు',
    stepTwo: 'దశ 2 · వివరాలు',
    stepThree: 'దశ 3 · సంప్రదింపు సారాంశం',
    followUp: 'తదుపరి ప్రశ్నలు',
    doctorHandoff: 'వైద్యుడికి అందించే సారాంశం',
    speakOrType: 'మీరు ఎంచుకున్న భాషలో మాట్లాడండి లేదా కింద టైప్ చేయండి.',
    followUpNote: 'ఇవి రోగి తెలిపిన వివరాలు మాత్రమే; వైద్య పరీక్ష కాదు.',
    summaryReview:
      'వైద్య నిపుణుడితో పంచుకునే ముందు రోగి తెలిపిన వివరాలను, AI సమాచారాన్ని విడివిడిగా పరిశీలించండి.',
    summaryLanguage: 'భాష',
    summarySymptoms: 'తెలిపిన లక్షణాలు',
    summaryDuration: 'కాలవ్యవధి',
    summarySeverity: 'తీవ్రత',
    summaryAdditional: 'అదనపు వివరాలు',
    medicalHistory: 'వైద్య చరిత్ర',
    medicines: 'ప్రస్తుతం వాడుతున్న మందులు',
    allergies: 'అలెర్జీలు',
    guidanceDescription: 'ఇది సాధారణ సమాచారం మాత్రమే. అర్హత కలిగిన వైద్య నిపుణుడితో చర్చించండి.',
    medicalDisclaimer:
      'ఇది వైద్య నిర్ధారణ కాదు. AI సమాచారం వైద్యపరంగా ధృవీకరించబడలేదు; అర్హత కలిగిన వైద్య నిపుణుడితో పరిశీలించండి.',
    doctorSummaryTitle: 'వైద్యుడి సంప్రదింపు సారాంశం',
    copyPrintDescription: 'రోగి వివరాలతో పాటు అందుబాటులో ఉన్న AI ఆరోగ్య సమాచారాన్ని కాపీ చేయండి లేదా ప్రింట్ చేయండి.',
    footerIntro: 'అందరికీ ఆరోగ్య సమాచారాన్ని అందించేందుకు రూపొందించిన నమూనా.',
    footerDisclaimer: 'వైద్య సలహా కాదు · నిర్ధారణ కాదు · డెమో సమాచారం మాత్రమే',
    apiEmptyResponse: 'API నుంచి ఖాళీ సమాధానం వచ్చింది. సర్వర్ మరియు ప్రాక్సీని తనిఖీ చేయండి.',
    apiNonJsonResponse: 'API నుంచి ఊహించని సమాధానం వచ్చింది. సర్వర్ మరియు ప్రాక్సీని తనిఖీ చేయండి.',
    apiMalformedResponse: 'API నుంచి సరైన సమాధానం రాలేదు. దయచేసి మళ్లీ ప్రయత్నించండి.',
    apiRequestFailed: 'అభ్యర్థనను పూర్తి చేయలేకపోయాము. దయచేసి మళ్లీ ప్రయత్నించండి.',
    invalidLanguage: 'ఎంచుకున్న భాషకు మద్దతు లేదు. జాబితాలోని భాషను ఎంచుకోండి.',
    unsupportedLanguage: 'ఎంచుకున్న భాషకు మద్దతు లేదు. జాబితాలోని భాషను ఎంచుకోండి.',
    invalidSymptoms: 'లక్షణాలను 1 నుంచి 2,000 అక్షరాల మధ్య నమోదు చేయండి.',
    requestTooLarge: 'అభ్యర్థన చాలా పెద్దది. వివరాలను తగ్గించి మళ్లీ ప్రయత్నించండి.',
    patientReported: 'రోగి తెలిపిన వివరాలు',
    healthInformation: 'సంజీవని ఆరోగ్య సమాచారం',
    consultationActions: 'వైద్య సంప్రదింపు సారాంశం చర్యలు',
    responseLanguageMismatch: 'సమాధానం మీరు ఎంచుకున్న భాషలో లేదు. దయచేసి మళ్లీ ప్రయత్నించండి.',
    summaryAiTitle: 'సాధారణ ఆరోగ్య సమాచారం (వైద్య నిర్ధారణ కాదు)',
  },
  hi: {
    welcome: 'आपकी आवाज़. आपकी देखभाल.',
    intro: 'स्वास्थ्य विशेषज्ञ से बातचीत के लिए जानकारी आसानी से तैयार करें।',
    start: 'परामर्श शुरू करें',
    language: 'अपनी भाषा चुनें',
    safety: 'संजीवनी स्वास्थ्य जानकारी देने वाला सहायक है, डॉक्टर नहीं। यह निदान या दवा नहीं बताता।',
    prompt: 'आप क्या महसूस कर रहे हैं?',
    type: 'यहाँ लक्षण लिखें…',
    send: 'आगे बढ़ें',
    listen: 'लक्षण बोलें',
    stop: 'सुनना बंद करें',
    listeningStatus: 'सुन रहा है…',
    tapToStart: 'शुरू करने के लिए टैप करें',
    sample: 'डेमो उदाहरण देखें',
    questions: 'कुछ अतिरिक्त प्रश्न',
    duration: 'ये लक्षण कितने समय से हैं?',
    durationPlaceholder: 'जैसे: कल से / 2 दिन से',
    severity: 'लक्षण कितने गंभीर हैं?',
    additional: 'कोई अन्य लक्षण या जानकारी?',
    additionalPlaceholder: 'वैकल्पिक जानकारी',
    mild: 'हल्के',
    moderate: 'मध्यम',
    severe: 'गंभीर',
    generate: 'लक्षणों का विश्लेषण करें',
    summary: 'डॉक्टर परामर्श सारांश',
    patientSummary: 'मरीज द्वारा बताए गए लक्षण',
    guidance: 'AI स्वास्थ्य जानकारी',
    copy: 'सारांश कॉपी करें',
    copying: 'कॉपी हो रहा है…',
    copySuccess: 'सारांश सफलतापूर्वक कॉपी हो गया!',
    copyFailure: 'सारांश कॉपी नहीं हो सका। कृपया पुनः प्रयास करें।',
    print: 'प्रिंट / PDF सेव',
    restart: 'फिर से शुरू करें',
    warning: 'आपातकालीन चेतावनी',
    emergencyBody:
      'आपातकालीन लक्षणों में तुरंत चिकित्सा सहायता लें। भारत में 112 या अपने स्थानीय आपातकालीन नंबर पर कॉल करें। AI उत्तर की प्रतीक्षा न करें।',
    demo: 'डेमो मोड',
    consent:
      'आपके उत्तर स्वास्थ्य जानकारी के लिए चुनी गई AI सेवा को भेजे जाते हैं। संवेदनशील व्यक्तिगत जानकारी दर्ज न करें।',
    back: 'वापस',
    next: 'आगे',
    noSpeech: 'इस ब्राउज़र में वाक् पहचान उपलब्ध नहीं हो सकती। कृपया टाइप करें।',
    dictation: 'इस फ़ील्ड पर कर्सर रखें और ब्राउज़र डिक्टेशन का उपयोग करें।',
    aiUnavailable: 'AI सेवा उपलब्ध नहीं है। मरीज का सारांश अभी भी उपलब्ध है।',
    aiTimeout: 'AI अनुरोध का समय समाप्त हो गया। आपका सारांश अभी भी उपलब्ध है।',
    loading: 'Gemini स्वास्थ्य जानकारी तैयार कर रहा है…',
    readGuidance: 'जानकारी सुनें',
    stopGuidance: 'सुनना बंद करें',
    speechUnavailable: 'इस ब्राउज़र में टेक्स्ट-टू-स्पीच उपलब्ध नहीं है।',
    notProvided: 'उपलब्ध नहीं',
    pageTitle: 'संजीवनी | आवाज़ आधारित स्वास्थ्य जानकारी',
    brandSubtitle: 'आवाज़ आधारित स्वास्थ्य जानकारी',
    serviceGeminiWorking: 'जेमिनी काम कर रहा है',
    serviceGeminiActive: 'जेमिनी सक्रिय',
    serviceUnavailable: 'AI सेवा उपलब्ध नहीं',
    serviceIntake: 'स्वास्थ्य जानकारी',
    eyebrow: 'स्वास्थ्य सेवा को आसान बनाना',
    artTitle: 'स्वाभाविक रूप से बोलें।',
    artDescription: 'आपकी बताई जानकारी को व्यवस्थित करने में हम मदद करेंगे।',
    patientIntake: 'मरीज की जानकारी',
    stepOne: 'चरण 1 · आपकी समस्या',
    stepTwo: 'चरण 2 · विवरण',
    stepThree: 'चरण 3 · परामर्श सारांश',
    followUp: 'अतिरिक्त प्रश्न',
    doctorHandoff: 'डॉक्टर के लिए सारांश',
    speakOrType: 'अपनी चुनी हुई भाषा में बोलें या नीचे लिखें।',
    followUpNote: 'ये मरीज द्वारा बताई गई जानकारी है, चिकित्सकीय आकलन नहीं।',
    summaryReview:
      'स्वास्थ्य विशेषज्ञ से साझा करने से पहले मरीज की जानकारी और AI से मिली जानकारी अलग-अलग देखें।',
    summaryLanguage: 'भाषा',
    summarySymptoms: 'बताए गए लक्षण',
    summaryDuration: 'अवधि',
    summarySeverity: 'गंभीरता',
    summaryAdditional: 'अतिरिक्त जानकारी',
    medicalHistory: 'चिकित्सा इतिहास',
    medicines: 'वर्तमान दवाएँ',
    allergies: 'एलर्जी',
    guidanceDescription: 'यह सामान्य जानकारी है। योग्य स्वास्थ्य विशेषज्ञ से सलाह लें।',
    medicalDisclaimer:
      'यह निदान नहीं है। AI जानकारी चिकित्सकीय रूप से सत्यापित नहीं है; योग्य स्वास्थ्य विशेषज्ञ से इसकी समीक्षा कराएँ।',
    doctorSummaryTitle: 'डॉक्टर परामर्श सारांश',
    copyPrintDescription: 'मरीज की जानकारी और उपलब्ध AI स्वास्थ्य जानकारी को कॉपी या प्रिंट करें।',
    footerIntro: 'सभी के लिए स्वास्थ्य संवाद को आसान बनाने का एक प्रोटोटाइप।',
    footerDisclaimer: 'चिकित्सकीय सलाह नहीं · निदान नहीं · केवल डेमो जानकारी',
    apiEmptyResponse: 'API से खाली जवाब मिला। सर्वर और प्रॉक्सी जाँचें।',
    apiNonJsonResponse: 'API से अनपेक्षित जवाब मिला। सर्वर और प्रॉक्सी जाँचें।',
    apiMalformedResponse: 'API से सही जवाब नहीं मिला। कृपया फिर प्रयास करें।',
    apiRequestFailed: 'अनुरोध पूरा नहीं हो सका। कृपया फिर प्रयास करें।',
    invalidLanguage: 'चुनी हुई भाषा समर्थित नहीं है। सूची में से भाषा चुनें।',
    unsupportedLanguage: 'चुनी हुई भाषा समर्थित नहीं है। सूची में से भाषा चुनें।',
    invalidSymptoms: 'लक्षण 1 से 2,000 अक्षरों के बीच दर्ज करें।',
    requestTooLarge: 'अनुरोध बहुत बड़ा है। जानकारी कम करके फिर प्रयास करें।',
    patientReported: 'मरीज द्वारा बताई गई जानकारी',
    healthInformation: 'संजीवनी स्वास्थ्य जानकारी',
    consultationActions: 'डॉक्टर परामर्श सारांश के विकल्प',
    responseLanguageMismatch: 'जवाब चुनी हुई भाषा में नहीं है। कृपया फिर प्रयास करें।',
    summaryAiTitle: 'सामान्य स्वास्थ्य जानकारी (निदान नहीं)',
  },
  ta: {
    welcome: 'உங்கள் குரல். உங்கள் நலம்.',
    intro: 'சுகாதார நிபுணருடன் பேசுவதற்கான தகவல்களை எளிதாகத் தயார் செய்யுங்கள்.',
    start: 'ஆலோசனையைத் தொடங்குங்கள்',
    language: 'உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்',
    safety: 'சஞ்சீவனி சுகாதாரத் தகவல் உதவியாளர்; மருத்துவர் அல்ல. நோயறிதலோ மருந்துப் பரிந்துரையோ வழங்காது.',
    prompt: 'நீங்கள் என்ன அனுபவிக்கிறீர்கள்?',
    type: 'அறிகுறிகளை இங்கே தட்டச்சு செய்யுங்கள்…',
    send: 'தொடரவும்',
    listen: 'அறிகுறிகளைப் பேசுங்கள்',
    stop: 'கேட்பதை நிறுத்து',
    listeningStatus: 'கேட்கிறது…',
    tapToStart: 'தொடங்கத் தொடவும்',
    sample: 'டெமோ எடுத்துக்காட்டைப் பார்க்கவும்',
    questions: 'சில தொடர்க் கேள்விகள்',
    duration: 'இந்த அறிகுறிகள் எவ்வளவு காலமாக உள்ளன?',
    durationPlaceholder: 'எ.கா. நேற்று முதல் / 2 நாட்களாக',
    severity: 'அறிகுறிகள் எவ்வளவு கடுமையாக உள்ளன?',
    additional: 'வேறு அறிகுறிகள் அல்லது தகவல்கள் உள்ளனவா?',
    additionalPlaceholder: 'விருப்பத் தகவல்',
    mild: 'லேசானது',
    moderate: 'மிதமானது',
    severe: 'கடுமையானது',
    generate: 'அறிகுறிகளைப் பகுப்பாய்வு செய்யுங்கள்',
    summary: 'மருத்துவர் ஆலோசனைச் சுருக்கம்',
    patientSummary: 'நோயாளர் தெரிவித்த அறிகுறிகள்',
    guidance: 'AI சுகாதார வழிகாட்டல்',
    copy: 'சுருக்கத்தை நகலெடுக்கவும்',
    copying: 'நகலெடுக்கிறது…',
    copySuccess: 'சுருக்கம் வெற்றிகரமாக நகலெடுக்கப்பட்டது!',
    copyFailure: 'சுருக்கத்தை நகலெடுக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
    print: 'அச்சிடு / PDF ஆகச் சேமி',
    restart: 'மீண்டும் தொடங்கு',
    warning: 'அவசர எச்சரிக்கை',
    emergencyBody:
      'அவசர அறிகுறிகள் இருந்தால் உடனடியாக மருத்துவ உதவியைப் பெறுங்கள். இந்தியாவில் 112 அல்லது உங்கள் உள்ளூர் அவசர எண்ணை அழைக்கவும். AI பதிலுக்காகக் காத்திருக்க வேண்டாம்.',
    demo: 'டெமோ முறை',
    consent:
      'வழிகாட்டலுக்காக உங்கள் பதில்கள் தேர்ந்தெடுக்கப்பட்ட AI சேவைக்கு அனுப்பப்படலாம். முக்கியமான தனிப்பட்ட தகவல்களை உள்ளிட வேண்டாம்.',
    back: 'பின்னால்',
    next: 'அடுத்து',
    noSpeech:
      'இந்த உலாவியில் குரல் அறிதல் கிடைக்காமல் இருக்கலாம். தட்டச்சு செய்யவும். Wispr Flow போன்ற டெஸ்க்டாப் குரல் உள்ளீட்டுக் கருவிகளையும் இந்தப் புலத்தில் பயன்படுத்தலாம்.',
    dictation: 'இந்தப் புலத்தைத் தேர்ந்தெடுத்து Wispr Flow அல்லது உலாவி குரல் உள்ளீட்டைப் பயன்படுத்துங்கள்.',
    aiUnavailable: 'AI சேவையை அணுக முடியவில்லை. நோயாளர் சுருக்கம் இன்னும் கிடைக்கும்.',
    aiTimeout: 'AI கோரிக்கைக்கான நேரம் முடிந்தது. நோயாளர் சுருக்கம் இன்னும் கிடைக்கும்.',
    loading: 'Gemini பொதுவான சுகாதாரத் தகவலைத் தயாரிக்கிறது…',
    readGuidance: 'வழிகாட்டலைக் கேளுங்கள்',
    stopGuidance: 'வாசிப்பதை நிறுத்து',
    speechUnavailable: 'இந்த உலாவியில் உரையிலிருந்து குரல் வசதி கிடைக்கவில்லை.',
    notProvided: 'வழங்கப்படவில்லை',
    pageTitle: 'சஞ்சீவனி | குரல் வழி சுகாதாரத் தகவல்',
    brandSubtitle: 'குரல் வழி சுகாதாரத் தகவல்',
    serviceGeminiWorking: 'ஜெமினி செயல்படுகிறது',
    serviceGeminiActive: 'ஜெமினி செயல்பாட்டில் உள்ளது',
    serviceUnavailable: 'AI சேவை கிடைக்கவில்லை',
    serviceIntake: 'சுகாதாரத் தகவல்',
    eyebrow: 'சுகாதாரப் பராமரிப்பை எளிதாக்குதல்',
    artTitle: 'இயல்பாகப் பேசுங்கள்.',
    artDescription: 'நீங்கள் பகிரும் தகவலை ஒழுங்குபடுத்த உதவுகிறோம்.',
    patientIntake: 'நோயாளர் தகவல்',
    stepOne: 'படி 1 · உங்கள் கவலைகள்',
    stepTwo: 'படி 2 · விவரங்கள்',
    stepThree: 'படி 3 · ஆலோசனைச் சுருக்கம்',
    followUp: 'தொடர்க் கேள்விகள்',
    doctorHandoff: 'மருத்துவருக்கான சுருக்கம்',
    speakOrType: 'நீங்கள் தேர்ந்தெடுத்த மொழியில் பேசவும் அல்லது கீழே தட்டச்சு செய்யவும்.',
    followUpNote: 'இவை நோயாளர் தெரிவித்த விவரங்கள்; மருத்துவ மதிப்பீடு அல்ல.',
    summaryReview:
      'சுகாதார நிபுணருடன் பகிர்வதற்கு முன் நோயாளர் தெரிவித்த விவரங்களையும் AI தகவலையும் தனித்தனியாகப் பார்க்கவும்.',
    summaryLanguage: 'மொழி',
    summarySymptoms: 'தெரிவித்த அறிகுறிகள்',
    summaryDuration: 'கால அளவு',
    summarySeverity: 'தீவிரம்',
    summaryAdditional: 'கூடுதல் விவரங்கள்',
    medicalHistory: 'மருத்துவ வரலாறு',
    medicines: 'தற்போது எடுத்துக்கொள்ளும் மருந்துகள்',
    allergies: 'ஒவ்வாமைகள்',
    guidanceDescription: 'இது பொதுவான தகவல் மட்டுமே. தகுதியான சுகாதார நிபுணரிடம் ஆலோசிக்கவும்.',
    medicalDisclaimer:
      'இது நோயறிதல் அல்ல. AI தகவல் மருத்துவ ரீதியாகச் சரிபார்க்கப்படவில்லை; தகுதியான சுகாதார நிபுணரிடம் பரிசீலிக்கவும்.',
    doctorSummaryTitle: 'மருத்துவர் ஆலோசனைச் சுருக்கம்',
    copyPrintDescription: 'நோயாளர் விவரங்களையும் கிடைக்கும் AI சுகாதாரத் தகவலையும் நகலெடுக்கவும் அல்லது அச்சிடவும்.',
    footerIntro: 'அனைவரையும் உள்ளடக்கிய சுகாதாரத் தகவல் தொடர்புக்கான முன்மாதிரி.',
    footerDisclaimer: 'மருத்துவ ஆலோசனை அல்ல · நோயறிதல் அல்ல · டெமோ தகவல் மட்டும்',
    apiEmptyResponse: 'API பதில் காலியாக உள்ளது. சேவையகத்தையும் ப்ராக்ஸியையும் சரிபார்க்கவும்.',
    apiNonJsonResponse: 'API எதிர்பாராத பதிலை வழங்கியது. சேவையகத்தையும் ப்ராக்ஸியையும் சரிபார்க்கவும்.',
    apiMalformedResponse: 'API சரியான பதிலை வழங்கவில்லை. மீண்டும் முயற்சிக்கவும்.',
    apiRequestFailed: 'கோரிக்கையை நிறைவேற்ற முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
    invalidLanguage: 'தேர்ந்தெடுத்த மொழி ஆதரிக்கப்படவில்லை. பட்டியலில் உள்ள மொழியைத் தேர்ந்தெடுக்கவும்.',
    unsupportedLanguage: 'தேர்ந்தெடுத்த மொழி ஆதரிக்கப்படவில்லை. பட்டியலில் உள்ள மொழியைத் தேர்ந்தெடுக்கவும்.',
    invalidSymptoms: 'அறிகுறிகளை 1 முதல் 2,000 எழுத்துகளுக்குள் உள்ளிடவும்.',
    requestTooLarge: 'கோரிக்கை மிகப் பெரியது. தகவலைச் சுருக்கி மீண்டும் முயற்சிக்கவும்.',
    patientReported: 'நோயாளர் தெரிவித்தவை',
    healthInformation: 'சஞ்சீவனி சுகாதாரத் தகவல்',
    consultationActions: 'மருத்துவர் ஆலோசனைச் சுருக்கச் செயல்கள்',
    responseLanguageMismatch: 'பதில் தேர்ந்தெடுத்த மொழியில் இல்லை. மீண்டும் முயற்சிக்கவும்.',
    summaryAiTitle: 'பொதுவான சுகாதாரத் தகவல் (நோயறிதல் அல்ல)',
  },
  kn: {
    welcome: 'ನಿಮ್ಮ ಧ್ವನಿ. ನಿಮ್ಮ ಆರೈಕೆ.',
    intro: 'ಆರೋಗ್ಯ ತಜ್ಞರೊಂದಿಗೆ ಮಾತನಾಡಲು ಬೇಕಾದ ಮಾಹಿತಿಯನ್ನು ಸುಲಭವಾಗಿ ಸಿದ್ಧಪಡಿಸಿ.',
    start: 'ಸಮಾಲೋಚನೆ ಪ್ರಾರಂಭಿಸಿ',
    language: 'ನಿಮ್ಮ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ',
    safety: 'ಸಂಜೀವನಿ ಆರೋಗ್ಯ ಮಾಹಿತಿ ಸಹಾಯಕ ಮಾತ್ರ; ವೈದ್ಯರಲ್ಲ. ಇದು ರೋಗನಿರ್ಣಯ ಅಥವಾ ಔಷಧ ಸೂಚನೆ ನೀಡುವುದಿಲ್ಲ.',
    prompt: 'ನಿಮಗೆ ಏನು ತೊಂದರೆಯಾಗುತ್ತಿದೆ?',
    type: 'ಲಕ್ಷಣಗಳನ್ನು ಇಲ್ಲಿ ಟೈಪ್ ಮಾಡಿ…',
    send: 'ಮುಂದುವರಿಸಿ',
    listen: 'ಲಕ್ಷಣಗಳನ್ನು ಹೇಳಿ',
    stop: 'ಕೇಳುವುದನ್ನು ನಿಲ್ಲಿಸಿ',
    listeningStatus: 'ಕೇಳುತ್ತಿದೆ…',
    tapToStart: 'ಪ್ರಾರಂಭಿಸಲು ಟ್ಯಾಪ್ ಮಾಡಿ',
    sample: 'ಡೆಮೊ ಉದಾಹರಣೆ ನೋಡಿ',
    questions: 'ಕೆಲವು ಮುಂದಿನ ಪ್ರಶ್ನೆಗಳು',
    duration: 'ಈ ಲಕ್ಷಣಗಳು ಎಷ್ಟು ಸಮಯದಿಂದ ಇವೆ?',
    durationPlaceholder: 'ಉದಾ. ನಿನ್ನೆಯಿಂದ / 2 ದಿನಗಳಿಂದ',
    severity: 'ಲಕ್ಷಣಗಳು ಎಷ್ಟು ತೀವ್ರವಾಗಿವೆ?',
    additional: 'ಬೇರೆ ಲಕ್ಷಣಗಳು ಅಥವಾ ಮಾಹಿತಿ ಇದೆಯೇ?',
    additionalPlaceholder: 'ಐಚ್ಛಿಕ ಮಾಹಿತಿ',
    mild: 'ಸೌಮ್ಯ',
    moderate: 'ಮಧ್ಯಮ',
    severe: 'ತೀವ್ರ',
    generate: 'ಲಕ್ಷಣಗಳನ್ನು ವಿಶ್ಲೇಷಿಸಿ',
    summary: 'ವೈದ್ಯರ ಸಮಾಲೋಚನೆ ಸಾರಾಂಶ',
    patientSummary: 'ರೋಗಿಯು ತಿಳಿಸಿದ ಲಕ್ಷಣಗಳು',
    guidance: 'AI ಆರೋಗ್ಯ ಮಾಹಿತಿ',
    copy: 'ಸಾರಾಂಶವನ್ನು ನಕಲಿಸಿ',
    copying: 'ನಕಲಿಸಲಾಗುತ್ತಿದೆ…',
    copySuccess: 'ಸಾರಾಂಶವನ್ನು ಯಶಸ್ವಿಯಾಗಿ ನಕಲಿಸಲಾಗಿದೆ!',
    copyFailure: 'ಸಾರಾಂಶವನ್ನು ನಕಲಿಸಲಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    print: 'ಮುದ್ರಿಸಿ / PDF ಉಳಿಸಿ',
    restart: 'ಮತ್ತೆ ಪ್ರಾರಂಭಿಸಿ',
    warning: 'ತುರ್ತು ಎಚ್ಚರಿಕೆ',
    emergencyBody:
      'ತುರ್ತು ಲಕ್ಷಣಗಳಿದ್ದರೆ ತಕ್ಷಣ ವೈದ್ಯಕೀಯ ಸಹಾಯ ಪಡೆಯಿರಿ. ಭಾರತದಲ್ಲಿ 112 ಅಥವಾ ನಿಮ್ಮ ಸ್ಥಳೀಯ ತುರ್ತು ಸಂಖ್ಯೆಗೆ ಕರೆ ಮಾಡಿ. AI ಉತ್ತರಕ್ಕಾಗಿ ಕಾಯಬೇಡಿ.',
    demo: 'ಡೆಮೊ ಮೋಡ್',
    consent:
      'ಮಾರ್ಗದರ್ಶನಕ್ಕಾಗಿ ನಿಮ್ಮ ಉತ್ತರಗಳನ್ನು ಆಯ್ಕೆ ಮಾಡಿದ AI ಸೇವೆಗೆ ಕಳುಹಿಸಬಹುದು. ಸೂಕ್ಷ್ಮ ವೈಯಕ್ತಿಕ ಮಾಹಿತಿಯನ್ನು ನಮೂದಿಸಬೇಡಿ.',
    back: 'ಹಿಂದಕ್ಕೆ',
    next: 'ಮುಂದೆ',
    noSpeech:
      'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ಲಭ್ಯವಿಲ್ಲದಿರಬಹುದು. ದಯವಿಟ್ಟು ಟೈಪ್ ಮಾಡಿ. Wispr Flow ನಂತಹ ಡೆಸ್ಕ್‌ಟಾಪ್ ಧ್ವನಿ-ಟೈಪಿಂಗ್ ಸಾಧನಗಳನ್ನೂ ಈ ಕ್ಷೇತ್ರದಲ್ಲಿ ಬಳಸಬಹುದು.',
    dictation: 'ಈ ಕ್ಷೇತ್ರವನ್ನು ಆಯ್ಕೆಮಾಡಿ Wispr Flow ಅಥವಾ ಬ್ರೌಸರ್ ಧ್ವನಿ-ಟೈಪಿಂಗ್ ಬಳಸಿ.',
    aiUnavailable: 'AI ಸೇವೆ ಲಭ್ಯವಿಲ್ಲ. ರೋಗಿಯ ಸಾರಾಂಶ ಇನ್ನೂ ಲಭ್ಯವಿದೆ.',
    aiTimeout: 'AI ವಿನಂತಿಯ ಸಮಯ ಮೀರಿದೆ. ರೋಗಿಯ ಸಾರಾಂಶ ಇನ್ನೂ ಲಭ್ಯವಿದೆ.',
    loading: 'Gemini ಸಾಮಾನ್ಯ ಆರೋಗ್ಯ ಮಾಹಿತಿಯನ್ನು ಸಿದ್ಧಪಡಿಸುತ್ತಿದೆ…',
    readGuidance: 'ಮಾಹಿತಿಯನ್ನು ಕೇಳಿ',
    stopGuidance: 'ಓದುವುದನ್ನು ನಿಲ್ಲಿಸಿ',
    speechUnavailable: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಪಠ್ಯವನ್ನು ಧ್ವನಿಯಾಗಿ ಓದುವ ಸೌಲಭ್ಯವಿಲ್ಲ.',
    notProvided: 'ನೀಡಿಲ್ಲ',
    pageTitle: 'ಸಂಜೀವನಿ | ಧ್ವನಿ ಆಧಾರಿತ ಆರೋಗ್ಯ ಮಾಹಿತಿ',
    brandSubtitle: 'ಧ್ವನಿ ಆಧಾರಿತ ಆರೋಗ್ಯ ಮಾಹಿತಿ',
    serviceGeminiWorking: 'ಜೆಮಿನಿ ಕಾರ್ಯನಿರತವಾಗಿದೆ',
    serviceGeminiActive: 'ಜೆಮಿನಿ ಸಕ್ರಿಯವಾಗಿದೆ',
    serviceUnavailable: 'AI ಸೇವೆ ಲಭ್ಯವಿಲ್ಲ',
    serviceIntake: 'ಆರೋಗ್ಯ ಮಾಹಿತಿ',
    eyebrow: 'ಆರೋಗ್ಯ ಆರೈಕೆಯನ್ನು ಸುಲಭಗೊಳಿಸಿ',
    artTitle: 'ಸಹಜವಾಗಿ ಮಾತನಾಡಿ.',
    artDescription: 'ನೀವು ಹಂಚಿಕೊಳ್ಳುವ ಮಾಹಿತಿಯನ್ನು ಕ್ರಮಬದ್ಧಗೊಳಿಸಲು ನಾವು ಸಹಾಯ ಮಾಡುತ್ತೇವೆ.',
    patientIntake: 'ರೋಗಿಯ ಮಾಹಿತಿ',
    stepOne: 'ಹಂತ 1 · ನಿಮ್ಮ ಸಮಸ್ಯೆಗಳು',
    stepTwo: 'ಹಂತ 2 · ವಿವರಗಳು',
    stepThree: 'ಹಂತ 3 · ಸಮಾಲೋಚನೆ ಸಾರಾಂಶ',
    followUp: 'ಮುಂದಿನ ಪ್ರಶ್ನೆಗಳು',
    doctorHandoff: 'ವೈದ್ಯರಿಗೆ ನೀಡುವ ಸಾರಾಂಶ',
    speakOrType: 'ನೀವು ಆಯ್ಕೆ ಮಾಡಿದ ಭಾಷೆಯಲ್ಲಿ ಮಾತನಾಡಿ ಅಥವಾ ಕೆಳಗೆ ಟೈಪ್ ಮಾಡಿ.',
    followUpNote: 'ಇವು ರೋಗಿಯು ತಿಳಿಸಿದ ವಿವರಗಳು; ವೈದ್ಯಕೀಯ ಮೌಲ್ಯಮಾಪನವಲ್ಲ.',
    summaryReview:
      'ಆರೋಗ್ಯ ತಜ್ಞರೊಂದಿಗೆ ಹಂಚಿಕೊಳ್ಳುವ ಮೊದಲು ರೋಗಿಯ ವಿವರಗಳು ಮತ್ತು AI ಮಾಹಿತಿಯನ್ನು ಪ್ರತ್ಯೇಕವಾಗಿ ಪರಿಶೀಲಿಸಿ.',
    summaryLanguage: 'ಭಾಷೆ',
    summarySymptoms: 'ತಿಳಿಸಿದ ಲಕ್ಷಣಗಳು',
    summaryDuration: 'ಅವಧಿ',
    summarySeverity: 'ತೀವ್ರತೆ',
    summaryAdditional: 'ಹೆಚ್ಚುವರಿ ವಿವರಗಳು',
    medicalHistory: 'ವೈದ್ಯಕೀಯ ಇತಿಹಾಸ',
    medicines: 'ಪ್ರಸ್ತುತ ತೆಗೆದುಕೊಳ್ಳುತ್ತಿರುವ ಔಷಧಿಗಳು',
    allergies: 'ಅಲರ್ಜಿ',
    guidanceDescription: 'ಇದು ಸಾಮಾನ್ಯ ಮಾಹಿತಿ ಮಾತ್ರ. ಅರ್ಹ ಆರೋಗ್ಯ ತಜ್ಞರೊಂದಿಗೆ ಪರಿಶೀಲಿಸಿ.',
    medicalDisclaimer:
      'ಇದು ರೋಗನಿರ್ಣಯವಲ್ಲ. AI ಮಾಹಿತಿ ವೈದ್ಯಕೀಯವಾಗಿ ಪರಿಶೀಲಿಸಲ್ಪಟ್ಟಿಲ್ಲ; ಅರ್ಹ ಆರೋಗ್ಯ ತಜ್ಞರೊಂದಿಗೆ ಪರಿಶೀಲಿಸಿ.',
    doctorSummaryTitle: 'ವೈದ್ಯರ ಸಮಾಲೋಚನೆ ಸಾರಾಂಶ',
    copyPrintDescription: 'ರೋಗಿಯ ವಿವರಗಳು ಮತ್ತು ಲಭ್ಯವಿರುವ AI ಆರೋಗ್ಯ ಮಾಹಿತಿಯನ್ನು ನಕಲಿಸಿ ಅಥವಾ ಮುದ್ರಿಸಿ.',
    footerIntro: 'ಎಲ್ಲರಿಗೂ ಆರೋಗ್ಯ ಮಾಹಿತಿಯನ್ನು ಸುಲಭಗೊಳಿಸುವ ಮಾದರಿ.',
    footerDisclaimer: 'ವೈದ್ಯಕೀಯ ಸಲಹೆಯಲ್ಲ · ರೋಗನಿರ್ಣಯವಲ್ಲ · ಡೆಮೊ ಮಾಹಿತಿ ಮಾತ್ರ',
    apiEmptyResponse: 'API ಖಾಲಿ ಪ್ರತಿಕ್ರಿಯೆ ನೀಡಿದೆ. ಸರ್ವರ್ ಮತ್ತು ಪ್ರಾಕ್ಸಿಯನ್ನು ಪರಿಶೀಲಿಸಿ.',
    apiNonJsonResponse: 'API ಅನಿರೀಕ್ಷಿತ ಪ್ರತಿಕ್ರಿಯೆ ನೀಡಿದೆ. ಸರ್ವರ್ ಮತ್ತು ಪ್ರಾಕ್ಸಿಯನ್ನು ಪರಿಶೀಲಿಸಿ.',
    apiMalformedResponse: 'API ಸರಿಯಾದ ಪ್ರತಿಕ್ರಿಯೆ ನೀಡಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    apiRequestFailed: 'ವಿನಂತಿಯನ್ನು ಪೂರ್ಣಗೊಳಿಸಲಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    invalidLanguage: 'ಆಯ್ಕೆ ಮಾಡಿದ ಭಾಷೆಗೆ ಬೆಂಬಲವಿಲ್ಲ. ಪಟ್ಟಿಯಲ್ಲಿರುವ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
    unsupportedLanguage: 'ಆಯ್ಕೆ ಮಾಡಿದ ಭಾಷೆಗೆ ಬೆಂಬಲವಿಲ್ಲ. ಪಟ್ಟಿಯಲ್ಲಿರುವ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
    invalidSymptoms: 'ಲಕ್ಷಣಗಳನ್ನು 1 ರಿಂದ 2,000 ಅಕ್ಷರಗಳೊಳಗೆ ನಮೂದಿಸಿ.',
    requestTooLarge: 'ವಿನಂತಿ ತುಂಬಾ ದೊಡ್ಡದಾಗಿದೆ. ಮಾಹಿತಿಯನ್ನು ಕಡಿಮೆ ಮಾಡಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    patientReported: 'ರೋಗಿಯು ತಿಳಿಸಿದ ಮಾಹಿತಿ',
    healthInformation: 'ಸಂಜೀವನಿ ಆರೋಗ್ಯ ಮಾಹಿತಿ',
    consultationActions: 'ವೈದ್ಯರ ಸಮಾಲೋಚನೆ ಸಾರಾಂಶದ ಆಯ್ಕೆಗಳು',
    responseLanguageMismatch: 'ಪ್ರತಿಕ್ರಿಯೆ ಆಯ್ಕೆ ಮಾಡಿದ ಭಾಷೆಯಲ್ಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    summaryAiTitle: 'ಸಾಮಾನ್ಯ ಆರೋಗ್ಯ ಮಾಹಿತಿ (ರೋಗನಿರ್ಣಯವಲ್ಲ)',
  },
  ml: {
    welcome: 'നിങ്ങളുടെ ശബ്ദം. നിങ്ങളുടെ പരിചരണം.',
    intro: 'ആരോഗ്യ വിദഗ്ധനുമായി സംസാരിക്കാനുള്ള വിവരങ്ങൾ എളുപ്പത്തിൽ തയ്യാറാക്കൂ.',
    start: 'കൺസൾട്ടേഷൻ ആരംഭിക്കുക',
    language: 'നിങ്ങളുടെ ഭാഷ തിരഞ്ഞെടുക്കുക',
    safety: 'സഞ്ജീവനി ആരോഗ്യവിവര സഹായി മാത്രമാണ്; ഡോക്ടറല്ല. രോഗനിർണയമോ മരുന്ന് നിർദേശമോ നൽകുന്നില്ല.',
    prompt: 'നിങ്ങൾക്ക് എന്താണ് അനുഭവപ്പെടുന്നത്?',
    type: 'ലക്ഷണങ്ങൾ ഇവിടെ ടൈപ്പ് ചെയ്യുക…',
    send: 'തുടരുക',
    listen: 'ലക്ഷണങ്ങൾ പറയുക',
    stop: 'കേൾക്കുന്നത് നിർത്തുക',
    listeningStatus: 'കേൾക്കുന്നു…',
    tapToStart: 'ആരംഭിക്കാൻ ടാപ്പ് ചെയ്യുക',
    sample: 'ഡെമോ ഉദാഹരണം പരീക്ഷിക്കുക',
    questions: 'ചില തുടർചോദ്യങ്ങൾ',
    duration: 'ഈ ലക്ഷണങ്ങൾ എത്ര നാളായി ഉണ്ട്?',
    durationPlaceholder: 'ഉദാ. ഇന്നലെ മുതൽ / 2 ദിവസമായി',
    severity: 'ലക്ഷണങ്ങൾ എത്രത്തോളം ഗുരുതരമാണ്?',
    additional: 'മറ്റു ലക്ഷണങ്ങളോ വിവരങ്ങളോ ഉണ്ടോ?',
    additionalPlaceholder: 'ഐച്ഛിക വിവരങ്ങൾ',
    mild: 'ലഘുവായത്',
    moderate: 'മിതമായത്',
    severe: 'ഗുരുതരമായത്',
    generate: 'ലക്ഷണങ്ങൾ വിശകലനം ചെയ്യുക',
    summary: 'ഡോക്ടർ കൺസൾട്ടേഷൻ സംഗ്രഹം',
    patientSummary: 'രോഗി അറിയിച്ച ലക്ഷണങ്ങൾ',
    guidance: 'AI ആരോഗ്യവിവരം',
    copy: 'സംഗ്രഹം പകർത്തുക',
    copying: 'പകർത്തുന്നു…',
    copySuccess: 'സംഗ്രഹം വിജയകരമായി പകർത്തി!',
    copyFailure: 'സംഗ്രഹം പകർത്താനായില്ല. വീണ്ടും ശ്രമിക്കുക.',
    print: 'പ്രിന്റ് / PDF ആയി സേവ് ചെയ്യുക',
    restart: 'വീണ്ടും ആരംഭിക്കുക',
    warning: 'അടിയന്തര മുന്നറിയിപ്പ്',
    emergencyBody:
      'അടിയന്തര ലക്ഷണങ്ങളുണ്ടെങ്കിൽ ഉടൻ വൈദ്യസഹായം തേടുക. ഇന്ത്യയിൽ 112-ലോ നിങ്ങളുടെ പ്രാദേശിക അടിയന്തര നമ്പറിലോ വിളിക്കുക. AI മറുപടിക്കായി കാത്തിരിക്കരുത്.',
    demo: 'ഡെമോ മോഡ്',
    consent:
      'ആരോഗ്യവിവര സഹായത്തിനായി നിങ്ങളുടെ മറുപടികൾ തിരഞ്ഞെടുത്ത AI സേവനത്തിലേക്ക് അയയ്ക്കാം. അതീവ സ്വകാര്യ വിവരങ്ങൾ നൽകരുത്.',
    back: 'പിന്നിലേക്ക്',
    next: 'അടുത്തത്',
    noSpeech:
      'ഈ ബ്രൗസറിൽ ശബ്ദം തിരിച്ചറിയൽ ലഭ്യമാകണമെന്നില്ല. ദയവായി ടൈപ്പ് ചെയ്യുക. Wispr Flow പോലുള്ള ഡെസ്ക്ടോപ്പ് ഡിക്റ്റേഷൻ ഉപകരണങ്ങളും ഈ ഫീൽഡിൽ ഉപയോഗിക്കാം.',
    dictation: 'ഈ ഫീൽഡ് തിരഞ്ഞെടുത്ത് Wispr Flow അല്ലെങ്കിൽ ബ്രൗസർ ഡിക്റ്റേഷൻ ഉപയോഗിക്കുക.',
    aiUnavailable: 'AI സേവനം ലഭ്യമല്ല. രോഗിയുടെ സംഗ്രഹം തുടർന്നും ലഭ്യമാണ്.',
    aiTimeout: 'AI അഭ്യർത്ഥനയുടെ സമയം കഴിഞ്ഞു. രോഗിയുടെ സംഗ്രഹം തുടർന്നും ലഭ്യമാണ്.',
    loading: 'Gemini പൊതുവായ ആരോഗ്യവിവരങ്ങൾ തയ്യാറാക്കുന്നു…',
    readGuidance: 'വിവരം കേൾക്കുക',
    stopGuidance: 'വായന നിർത്തുക',
    speechUnavailable: 'ഈ ബ്രൗസറിൽ ടെക്സ്റ്റ്-ടു-സ്പീച്ച് ലഭ്യമല്ല.',
    notProvided: 'നൽകിയിട്ടില്ല',
    pageTitle: 'സഞ്ജീവനി | ശബ്ദാധിഷ്ഠിത ആരോഗ്യവിവരം',
    brandSubtitle: 'ശബ്ദാധിഷ്ഠിത ആരോഗ്യവിവരം',
    serviceGeminiWorking: 'ജെമിനി പ്രവർത്തിക്കുന്നു',
    serviceGeminiActive: 'ജെമിനി സജീവമാണ്',
    serviceUnavailable: 'AI സേവനം ലഭ്യമല്ല',
    serviceIntake: 'ആരോഗ്യവിവര ശേഖരണം',
    eyebrow: 'ആരോഗ്യപരിചരണം എളുപ്പമാക്കാം',
    artTitle: 'സ്വാഭാവികമായി സംസാരിക്കൂ.',
    artDescription: 'നിങ്ങൾ പങ്കിടുന്ന വിവരങ്ങൾ ക്രമീകരിക്കാൻ ഞങ്ങൾ സഹായിക്കും.',
    patientIntake: 'രോഗിവിവര ശേഖരണം',
    stepOne: 'ഘട്ടം 1 · നിങ്ങളുടെ പ്രശ്നങ്ങൾ',
    stepTwo: 'ഘട്ടം 2 · വിശദാംശങ്ങൾ',
    stepThree: 'ഘട്ടം 3 · കൺസൾട്ടേഷൻ സംഗ്രഹം',
    followUp: 'തുടർചോദ്യങ്ങൾ',
    doctorHandoff: 'ഡോക്ടർക്കുള്ള സംഗ്രഹം',
    speakOrType: 'തിരഞ്ഞെടുത്ത ഭാഷയിൽ സംസാരിക്കുകയോ താഴെ ടൈപ്പ് ചെയ്യുകയോ ചെയ്യുക.',
    followUpNote: 'ഇവ രോഗി അറിയിച്ച വിവരങ്ങളാണ്; വൈദ്യപരിശോധനയല്ല.',
    summaryReview:
      'ആരോഗ്യവിദഗ്ധനുമായി പങ്കിടുന്നതിന് മുമ്പ് രോഗി അറിയിച്ച വിവരങ്ങളും AI വിവരങ്ങളും പ്രത്യേകം പരിശോധിക്കുക.',
    summaryLanguage: 'ഭാഷ',
    summarySymptoms: 'അറിയിച്ച ലക്ഷണങ്ങൾ',
    summaryDuration: 'കാലയളവ്',
    summarySeverity: 'തീവ്രത',
    summaryAdditional: 'അധിക വിവരങ്ങൾ',
    medicalHistory: 'മുൻകാല ആരോഗ്യവിവരങ്ങൾ',
    medicines: 'ഇപ്പോൾ കഴിക്കുന്ന മരുന്നുകൾ',
    allergies: 'അലർജികൾ',
    guidanceDescription: 'ഇത് പൊതുവായ വിവരങ്ങൾ മാത്രമാണ്. യോഗ്യതയുള്ള ആരോഗ്യവിദഗ്ധനുമായി പരിശോധിക്കുക.',
    medicalDisclaimer:
      'ഇത് രോഗനിർണയമല്ല. AI വിവരങ്ങൾ വൈദ്യപരമായി സ്ഥിരീകരിച്ചിട്ടില്ല; യോഗ്യതയുള്ള ആരോഗ്യവിദഗ്ധനുമായി പരിശോധിക്കുക.',
    doctorSummaryTitle: 'ഡോക്ടർ കൺസൾട്ടേഷൻ സംഗ്രഹം',
    copyPrintDescription: 'രോഗിവിവരങ്ങളും ലഭ്യമായ AI ആരോഗ്യവിവരങ്ങളും പകർത്തുകയോ പ്രിന്റ് ചെയ്യുകയോ ചെയ്യുക.',
    footerIntro: 'എല്ലാവർക്കും ആരോഗ്യവിവര ആശയവിനിമയം എളുപ്പമാക്കാനുള്ള മാതൃക.',
    footerDisclaimer: 'വൈദ്യോപദേശമല്ല · രോഗനിർണയമല്ല · ഡെമോ വിവരങ്ങൾ മാത്രം',
    apiEmptyResponse: 'API ശൂന്യമായ മറുപടി നൽകി. സെർവറും പ്രോക്സിയും പരിശോധിക്കുക.',
    apiNonJsonResponse: 'API പ്രതീക്ഷിക്കാത്ത മറുപടി നൽകി. സെർവറും പ്രോക്സിയും പരിശോധിക്കുക.',
    apiMalformedResponse: 'API സാധുവായ മറുപടി നൽകിയില്ല. വീണ്ടും ശ്രമിക്കുക.',
    apiRequestFailed: 'അഭ്യർത്ഥന പൂർത്തിയാക്കാനായില്ല. വീണ്ടും ശ്രമിക്കുക.',
    invalidLanguage: 'തിരഞ്ഞെടുത്ത ഭാഷ പിന്തുണയ്ക്കുന്നില്ല. പട്ടികയിൽ നിന്നൊരു ഭാഷ തിരഞ്ഞെടുക്കുക.',
    unsupportedLanguage: 'തിരഞ്ഞെടുത്ത ഭാഷ പിന്തുണയ്ക്കുന്നില്ല. പട്ടികയിൽ നിന്നൊരു ഭാഷ തിരഞ്ഞെടുക്കുക.',
    invalidSymptoms: 'ലക്ഷണങ്ങൾ 1 മുതൽ 2,000 അക്ഷരങ്ങൾക്കുള്ളിൽ നൽകുക.',
    requestTooLarge: 'അഭ്യർത്ഥന വളരെ വലുതാണ്. വിവരങ്ങൾ ചുരുക്കി വീണ്ടും ശ്രമിക്കുക.',
    patientReported: 'രോഗി അറിയിച്ച വിവരങ്ങൾ',
    healthInformation: 'സഞ്ജീവനി ആരോഗ്യവിവരം',
    consultationActions: 'ഡോക്ടർ കൺസൾട്ടേഷൻ സംഗ്രഹ പ്രവർത്തനങ്ങൾ',
    responseLanguageMismatch: 'മറുപടി തിരഞ്ഞെടുത്ത ഭാഷയിലല്ല. വീണ്ടും ശ്രമിക്കുക.',
    summaryAiTitle: 'പൊതുവായ ആരോഗ്യവിവരം (രോഗനിർണയമല്ല)',
  },
};

const DEMO_TEXT = {
  en: 'I have had a mild headache and tiredness for two days.',
  te: 'రెండు రోజులుగా తేలికపాటి తలనొప్పి, అలసటగా ఉంది.',
  hi: 'दो दिनों से हल्का सिरदर्द और थकान है।',
  ta: 'இரண்டு நாட்களாக லேசான தலைவலியும் சோர்வும் உள்ளது.',
  kn: 'ಎರಡು ದಿನಗಳಿಂದ ಸ್ವಲ್ಪ ತಲೆನೋವು ಮತ್ತು ಆಯಾಸವಾಗಿದೆ.',
  ml: 'രണ്ട് ദിവസമായി ചെറിയ തലവേദനയും ക്ഷീണവും അനുഭവപ്പെടുന്നു.',
};

const SEVERITY_KEYS = ['mild', 'moderate', 'severe'];

function getCopy(lang) {
  return COPY[lang] || COPY.en;
}

async function copyTextToClipboard(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Fall through to legacy execCommand when Clipboard API permissions are blocked
    }
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.setAttribute('aria-hidden', 'true');
  textarea.style.position = 'fixed';
  textarea.style.top = '0';
  textarea.style.left = '-9999px';
  document.body.appendChild(textarea);

  let copied = false;
  try {
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);
    copied = document.execCommand('copy');
  } finally {
    textarea.remove();
  }

  if (!copied) {
    throw new Error('Clipboard copy was not accepted by the browser.');
  }
}

async function parseApiResponse(response, t, expectedLanguage) {
  const contentType = response.headers.get('content-type') || '';
  const body = await response.text();

  if (!body.trim()) {
    throw new Error(t.apiEmptyResponse);
  }

  if (!/(?:application\/json|[\w.+-]+\/[\w.+-]+\+json)/i.test(contentType)) {
    throw new Error(t.apiNonJsonResponse);
  }

  let payload;
  try {
    payload = JSON.parse(body);
  } catch {
    throw new Error(t.apiMalformedResponse);
  }

  if (!response.ok) {
    const message =
      payload?.code === 'INVALID_SYMPTOMS'
        ? t.invalidSymptoms
        : payload?.code === 'UNSUPPORTED_LANGUAGE'
        ? t.unsupportedLanguage
        : payload?.code === 'PAYLOAD_TOO_LARGE'
        ? t.requestTooLarge
        : t.apiRequestFailed;
    const error = new Error(message);
    error.urgent = payload?.urgent === true;
    throw error;
  }

  if (!payload || payload.success !== true || typeof payload.response !== 'string' || !payload.response.trim()) {
    throw new Error(t.apiMalformedResponse);
  }

  if (payload.language !== expectedLanguage) {
    throw new Error(t.responseLanguageMismatch);
  }

  return payload;
}

function makeSummary(data, language, aiResult) {
  const t = getCopy(language);
  const selectedLanguage = Object.prototype.hasOwnProperty.call(COPY, language) ? language : 'en';
  const severityDisplay = data.severity ? t[data.severity] || data.severity : t.notProvided;

  const optionalDetails = [
    [t.medicalHistory, data.medicalHistory],
    [t.medicines, data.currentMedicines],
    [t.allergies, data.allergies],
  ]
    .filter(([, value]) => typeof value === 'string' && value.trim())
    .map(([label, value]) => `${label}: ${value.trim()}`);

  const optionalBlock = optionalDetails.length ? `\n${optionalDetails.join('\n')}` : '';
  const aiBlock = aiResult?.response
    ? `\n\n${t.summaryAiTitle}\n${aiResult.response}`
    : '';

  return (
    `Sanjeevani — ${t.doctorSummaryTitle}\n\n` +
    `${t.summaryLanguage}: ${LANGS[selectedLanguage]}\n` +
    `${t.summarySymptoms}: ${data.symptoms.trim() || t.notProvided}\n` +
    `${t.summaryDuration}: ${data.duration.trim() || t.notProvided}\n` +
    `${t.summarySeverity}: ${severityDisplay}\n` +
    `${t.summaryAdditional}: ${data.additional.trim() || t.notProvided}` +
    `${optionalBlock}${aiBlock}`
  );
}

function Icon({ type }) {
  const paths = {
    heart: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z',
    mic: 'M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3ZM5 11a7 7 0 0 0 14 0M12 18v4m-4 0h8',
    shield: 'M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z',
    file: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h8',
  };

  return (
    <svg viewBox="0 0 24 24" className="icon" aria-hidden="true">
      <path
        d={paths[type] || paths.heart}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const INITIAL_DATA = {
  symptoms: '',
  duration: '',
  severity: '',
  additional: '',
};

function App() {
  const [lang, setLang] = useState('en');
  const [stage, setStage] = useState('home');
  const [data, setData] = useState(INITIAL_DATA);
  const [listening, setListening] = useState(false);
  const [speechError, setSpeechError] = useState('');
  const [speaking, setSpeaking] = useState(false);
  const [speechOutputError, setSpeechOutputError] = useState('');
  const [urgent, setUrgent] = useState(false);
  const [copying, setCopying] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState('');
  const [aiResult, setAiResult] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  const recognitionRef = useRef(null);
  const fetchAbortRef = useRef(null);
  const copyInProgressRef = useRef(false);

  const t = getCopy(lang);
  const summaryLanguage = lang;

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t.pageTitle;
  }, [lang]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
      fetchAbortRef.current?.abort();
      window.speechSynthesis?.cancel();
    };
  }, []);

  const update = (key, value) => setData((prev) => ({ ...prev, [key]: value }));

  function stopSpeech() {
    recognitionRef.current?.stop();
    setListening(false);
  }

  function startSpeech() {
    setSpeechError('');
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setSpeechError(t.noSpeech);
      return;
    }

    try {
      recognitionRef.current?.abort();
      const r = new SR();
      recognitionRef.current = r;
      r.lang = SPEECH_LANGUAGES[lang];
      r.interimResults = true;
      r.continuous = false;

      const baseText = data.symptoms.trim();

      r.onresult = (e) => {
        let transcript = '';
        for (let i = 0; i < e.results.length; i++) {
          transcript += e.results[i][0].transcript;
        }
        const combined = baseText ? `${baseText} ${transcript.trim()}` : transcript;
        update('symptoms', combined);
      };

      r.onend = () => setListening(false);
      r.onerror = () => {
        setListening(false);
        setSpeechError(t.noSpeech);
      };

      r.start();
      setListening(true);
    } catch {
      setSpeechError(t.noSpeech);
      setListening(false);
    }
  }

  function readGuidance() {
    if (speaking) {
      window.speechSynthesis?.cancel();
      setSpeaking(false);
      return;
    }

    if (!aiResult?.response) return;

    if (!window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== 'function') {
      setSpeechOutputError(t.speechUnavailable);
      return;
    }

    const utterance = new window.SpeechSynthesisUtterance(aiResult.response);
    utterance.lang = SPEECH_LANGUAGES[summaryLanguage];
    utterance.onstart = () => {
      setSpeechOutputError('');
      setSpeaking(true);
    };
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => {
      setSpeaking(false);
      setSpeechOutputError(t.speechUnavailable);
    };

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }

  function navigateTo(nextStage) {
    if (listening) stopSpeech();
    if (speaking) {
      window.speechSynthesis?.cancel();
      setSpeaking(false);
    }
    if (nextStage !== 'summary') {
      fetchAbortRef.current?.abort();
    }
    setStage(nextStage);
  }

  function continueToQuestions() {
    if (!data.symptoms.trim()) return;
    setUrgent(detectEmergency(data.symptoms));
    navigateTo('questions');
  }

  async function finish(selectedLanguage = lang) {
    const requestLanguage = API_LANGUAGES[selectedLanguage];
    const requestCopy = getCopy(selectedLanguage);
    if (!requestLanguage) {
      setAiError(getCopy(lang).invalidLanguage);
      return;
    }

    fetchAbortRef.current?.abort();
    const controller = new AbortController();
    fetchAbortRef.current = controller;

    const isUrgentNow = detectEmergency(`${data.symptoms} ${data.additional}`);
    setUrgent(isUrgentNow);
    navigateTo('summary');
    setAiLoading(true);
    setAiError('');
    setAiResult(null);
    setCopyFeedback('');

    const timeout = setTimeout(() => controller.abort(), 40000);
    const localizedSeverity = data.severity ? requestCopy[data.severity] || data.severity : '';

    try {
      const response = await fetch('/api/analyze-symptoms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symptoms: data.symptoms.trim(),
          language: requestLanguage,
          context: {
            duration: data.duration.trim(),
            severity: localizedSeverity,
            additional: data.additional.trim(),
          },
        }),
        signal: controller.signal,
      });

      const payload = await parseApiResponse(response, requestCopy, requestLanguage);
      if (controller.signal.aborted) return;

      setAiResult(payload);
      if (payload.urgent) setUrgent(true);
    } catch (error) {
      if (fetchAbortRef.current !== controller) return;
      if (error.urgent) setUrgent(true);
      setAiError(
        error.name === 'AbortError'
          ? requestCopy.aiTimeout
          : error instanceof TypeError
          ? requestCopy.aiUnavailable
          : error.message || requestCopy.aiUnavailable
      );
    } finally {
      clearTimeout(timeout);
      if (fetchAbortRef.current === controller) {
        setAiLoading(false);
      }
    }
  }

  function changeLanguage(nextLanguage) {
    if (!Object.prototype.hasOwnProperty.call(COPY, nextLanguage)) {
      setAiError(t.invalidLanguage);
      return;
    }

    setLang(nextLanguage);
    if (stage === 'summary') {
      finish(nextLanguage);
    }
  }

  async function copySummary() {
    if (copyInProgressRef.current || aiLoading) return;
    copyInProgressRef.current = true;
    setCopying(true);
    setCopyFeedback('');

    try {
      await copyTextToClipboard(makeSummary(data, summaryLanguage, aiResult));
      setCopyFeedback(t.copySuccess);
    } catch {
      setCopyFeedback(t.copyFailure);
    } finally {
      copyInProgressRef.current = false;
      setCopying(false);
    }
  }

  function reset() {
    fetchAbortRef.current?.abort();
    recognitionRef.current?.abort();
    window.speechSynthesis?.cancel();
    setListening(false);
    setSpeaking(false);
    setSpeechError('');
    setSpeechOutputError('');
    setData(INITIAL_DATA);
    setUrgent(false);
    setAiResult(null);
    setAiError('');
    setAiLoading(false);
    setCopyFeedback('');
    setStage('home');
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brandmark">
            <Icon type="heart" />
          </div>
          <div>
            <strong>Sanjeevani</strong>
            <small>{t.brandSubtitle}</small>
          </div>
        </div>
        <div className="top-actions">
          <span className={`service-pill ${aiResult?.mode === 'gemini' ? 'gemini-badge' : ''}`}>
            <span className="dot" />
            {aiLoading
              ? t.serviceGeminiWorking
              : aiResult?.mode === 'gemini'
              ? t.serviceGeminiActive
              : aiResult?.mode === 'demo'
              ? t.demo
              : aiError
              ? t.serviceUnavailable
              : t.serviceIntake}
          </span>
          <select
            aria-label={t.language}
            value={lang}
            onChange={(e) => changeLanguage(e.target.value)}
          >
            {Object.entries(LANGS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
      </header>

      <main>
        {stage === 'home' && (
          <section className="hero">
            <div className="hero-copy">
              <div className="eyebrow">
                <Icon type="shield" /> {t.eyebrow}
              </div>
              <h1>{t.welcome}</h1>
              <p className="lead">{t.intro}</p>
              <div className="language-box">
                <label>{t.language}</label>
                <div className="language-options">
                  {Object.entries(LANGS).map(([k, v]) => (
                    <button
                      type="button"
                      key={k}
                      onClick={() => changeLanguage(k)}
                      className={`language-card ${lang === k ? 'selected' : ''}`}
                      aria-pressed={lang === k}
                    >
                      <span>{v}</span>
                      <span className="check" aria-hidden="true">
                        {lang === k ? '✓' : ''}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
              <button type="button" className="primary large" onClick={() => navigateTo('intake')}>
                {t.start}
                <span aria-hidden="true">→</span>
              </button>
              <p className="disclaimer">
                <Icon type="shield" />
                {t.safety}
              </p>
            </div>
            <div className="hero-art">
              <div className="orb">
                <div className="pulse-ring" />
                <div className="pulse-ring ring2" />
                <div className="mic-circle">
                  <Icon type="mic" />
                </div>
                <div className="orbit-chip chip1">{LANGS.en}</div>
                <div className="orbit-chip chip2">{LANGS.hi}</div>
                <div className="orbit-chip chip3">{LANGS.kn}</div>
                <div className="orbit-chip chip4">{LANGS.ml}</div>
                <div className="orbit-chip chip5">{LANGS.ta}</div>
                <div className="orbit-chip chip6">{LANGS.te}</div>
              </div>
              <div className="art-caption">
                <strong>{t.artTitle}</strong>
                <span>{t.artDescription}</span>
              </div>
            </div>
          </section>
        )}

        {stage === 'intake' && (
          <section className="workspace">
            <div className="progress">
              <span>01 / 03</span>
              <div>
                <i style={{ width: '33%' }} />
              </div>
              <span>{t.patientIntake}</span>
            </div>
            <button type="button" className="text-button" onClick={() => navigateTo('home')}>
              ← {t.back}
            </button>
            <div className="section-heading">
              <div className="eyebrow">{t.stepOne}</div>
              <h1>{t.prompt}</h1>
              <p>{t.speakOrType}</p>
            </div>
            <div className="input-panel">
              <div className={`voice-button ${listening ? 'active' : ''}`}>
                <button
                  type="button"
                  onClick={listening ? stopSpeech : startSpeech}
                  aria-label={listening ? t.stop : t.listen}
                  aria-pressed={listening}
                >
                  <Icon type="mic" />
                </button>
                <span>{listening ? t.stop : t.listen}</span>
                <small>{listening ? t.listeningStatus : t.tapToStart}</small>
              </div>
              <textarea
                id="symptoms-input"
                name="symptoms"
                value={data.symptoms}
                onChange={(e) => update('symptoms', e.target.value)}
                placeholder={t.type}
                rows={5}
                aria-describedby="dictation-help"
                aria-label={t.prompt}
                autoComplete="off"
              />
              <small id="dictation-help" className="dictation-note">
                {t.dictation}
              </small>
              <div className="panel-foot">
                <button
                  type="button"
                  className="outline"
                  onClick={() => update('symptoms', DEMO_TEXT[lang] || '')}
                >
                  {t.sample}
                </button>
                <button
                  type="button"
                  className="primary"
                  disabled={!data.symptoms.trim()}
                  onClick={continueToQuestions}
                >
                  {t.send} →
                </button>
              </div>
              {speechError && (
                <p className="error-text" role="alert">
                  {speechError}
                </p>
              )}
            </div>
            <p className="privacy-note">
              <Icon type="shield" />
              {t.consent}
            </p>
          </section>
        )}

        {stage === 'questions' && (
          <section className="workspace">
            <div className="progress">
              <span>02 / 03</span>
              <div>
                <i style={{ width: '66%' }} />
              </div>
              <span>{t.followUp}</span>
            </div>
            <button type="button" className="text-button" onClick={() => navigateTo('intake')}>
              ← {t.back}
            </button>
            <div className="section-heading">
              <div className="eyebrow">{t.stepTwo}</div>
              <h1>{t.questions}</h1>
              <p>{t.followUpNote}</p>
            </div>
            {urgent && (
              <div className="urgent-banner" role="alert" aria-live="assertive">
                <Icon type="shield" />
                <div>
                  <strong>{t.warning}</strong>
                  <p>{getEmergencyNotice(API_LANGUAGES[lang])}</p>
                </div>
              </div>
            )}
            <div className="form-panel">
              <label className="field-label">
                {t.duration}
                <input
                  type="text"
                  value={data.duration}
                  onChange={(e) => update('duration', e.target.value)}
                  placeholder={t.durationPlaceholder}
                />
              </label>
              <fieldset>
                <legend>{t.severity}</legend>
                <div className="severity-options">
                  {SEVERITY_KEYS.map((key) => (
                    <button
                      type="button"
                      key={key}
                      onClick={() => update('severity', data.severity === key ? '' : key)}
                      className={`severity ${data.severity === key ? 'selected' : ''}`}
                      aria-pressed={data.severity === key}
                    >
                      {t[key]}
                    </button>
                  ))}
                </div>
              </fieldset>
              <label className="field-label">
                {t.additional}
                <textarea
                  rows={3}
                  value={data.additional}
                  onChange={(e) => update('additional', e.target.value)}
                  placeholder={t.additionalPlaceholder}
                />
              </label>
              <div className="panel-foot">
                <button type="button" className="outline" onClick={() => navigateTo('intake')}>
                  {t.back}
                </button>
                <button type="button" className="primary" onClick={() => finish()}>
                  {t.generate} →
                </button>
              </div>
            </div>
          </section>
        )}

        {stage === 'summary' && (
          <section className="workspace summary-workspace">
            <div className="progress">
              <span>03 / 03</span>
              <div>
                <i style={{ width: '100%' }} />
              </div>
              <span>{t.doctorHandoff}</span>
            </div>
            <button type="button" className="text-button" onClick={() => navigateTo('questions')}>
              ← {t.back}
            </button>
            <div className="section-heading">
              <div className="eyebrow">{t.stepThree}</div>
              <h1>{t.summary}</h1>
              <p>{t.summaryReview}</p>
            </div>
            {urgent && (
              <div className="urgent-banner" role="alert" aria-live="assertive">
                <Icon type="shield" />
                <div>
                  <strong>{t.warning}</strong>
                  <p>{getEmergencyNotice(API_LANGUAGES[lang])}</p>
                </div>
              </div>
            )}
            <div className="consultation-grid">
              <section
                className="summary-card patient-summary-card"
                aria-labelledby="patient-summary-title"
              >
                <div className="card-kicker">{t.patientReported}</div>
                <h2 id="patient-summary-title">{t.patientSummary}</h2>
                <div className="summary-row">
                  <label>{t.summaryLanguage}</label>
                  <p>{LANGS[summaryLanguage]}</p>
                </div>
                <div className="summary-row">
                  <label>{t.summarySymptoms}</label>
                  <p>{data.symptoms.trim() || t.notProvided}</p>
                </div>
                <div className="summary-row">
                  <label>{t.summaryDuration}</label>
                  <p>{data.duration.trim() || t.notProvided}</p>
                </div>
                <div className="summary-row">
                  <label>{t.summarySeverity}</label>
                  <p>{data.severity ? t[data.severity] : t.notProvided}</p>
                </div>
                <div className="summary-row">
                  <label>{t.summaryAdditional}</label>
                  <p>{data.additional.trim() || t.notProvided}</p>
                </div>
              </section>

              <section
                className="summary-card ai-guidance-card"
                aria-labelledby="ai-guidance-title"
                aria-busy={aiLoading}
              >
                <div className="guidance-heading">
                  <div>
                    <div className="card-kicker">{t.healthInformation}</div>
                    <h2 id="ai-guidance-title">{t.guidance}</h2>
                  </div>
                  <span
                    className={`mode-badge ${aiResult?.mode === 'gemini' ? 'gemini-badge' : ''}`}
                  >
                    {aiResult?.mode === 'gemini'
                      ? 'GEMINI'
                      : aiResult?.mode === 'demo'
                      ? t.demo
                      : 'AI'}
                  </span>
                </div>
                <p className="guidance-description">{t.guidanceDescription}</p>
                {aiResult?.notice && (
                  <p className="summary-note" role="status">
                    {aiResult.notice}
                  </p>
                )}
                {aiLoading && (
                  <div className="loading-state" role="status">
                    <span className="spinner" aria-hidden="true" />
                    <span>{t.loading}</span>
                  </div>
                )}
                {aiError && (
                  <div className="summary-note error-notice" role="alert">
                    <Icon type="shield" />
                    <p>{aiError}</p>
                  </div>
                )}
                {aiResult?.response && (
                  <div className="ai-response" aria-live="polite">
                    <div className="guidance-toolbar">
                      <strong>{t.guidance}</strong>
                      <button
                        type="button"
                        className="outline speech-action"
                        onClick={readGuidance}
                        aria-pressed={speaking}
                      >
                        {speaking ? t.stopGuidance : t.readGuidance}
                      </button>
                    </div>
                    <pre>{aiResult.response}</pre>
                    {speechOutputError && (
                      <p className="error-text" role="status">
                        {speechOutputError}
                      </p>
                    )}
                  </div>
                )}
                <div className="summary-note">
                  <Icon type="shield" />
                  <p>{t.medicalDisclaimer}</p>
                </div>
              </section>
            </div>

            <section className="handoff-actions" aria-label={t.consultationActions}>
              <div>
                <strong>{t.doctorSummaryTitle}</strong>
                <p>{t.copyPrintDescription}</p>
              </div>
              <div className="panel-foot actions">
                <button
                  type="button"
                  className="primary"
                  onClick={copySummary}
                  disabled={copying || aiLoading}
                >
                  {copying ? t.copying : t.copy}
                </button>
                <button type="button" className="outline" onClick={() => window.print()}>
                  {t.print}
                </button>
                <button type="button" className="outline" onClick={reset}>
                  {t.restart}
                </button>
              </div>
              {copyFeedback && (
                <p
                  className={`copy-feedback ${
                    copyFeedback === t.copyFailure ? 'copy-failure' : 'copy-success'
                  }`}
                  role={copyFeedback === t.copyFailure ? 'alert' : 'status'}
                  aria-live="polite"
                >
                  {copyFeedback}
                </p>
              )}
            </section>
          </section>
        )}
      </main>

      <footer>
        <div className="footer-brand">
          <div className="brandmark">
            <Icon type="heart" />
          </div>
          <strong>Sanjeevani</strong>
        </div>
        <p>{t.footerIntro}</p>
        <p className="footer-disclaimer">{t.footerDisclaimer}</p>
      </footer>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);