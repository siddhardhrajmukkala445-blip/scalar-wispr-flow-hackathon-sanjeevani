import express from "express";
import cors from "cors";
import "dotenv/config";
import { GoogleGenAI } from "@google/genai";
import { randomUUID } from "node:crypto";
import {
    detectEmergency,
    getEmergencyNotice,
    SUPPORTED_LANGUAGES
} from "../shared/emergency.js";

const app = express();

const allowedOrigins = new Set([
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:4173",
    "http://127.0.0.1:4173",
    ...(process.env.SANJEEVANI_ALLOWED_ORIGINS || "")
        .split(",")
        .map((origin) => origin.trim())
        .filter(Boolean)
]);

app.use(cors({
    origin(origin, callback) {
        callback(null, !origin || allowedOrigins.has(origin));
    },
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type"]
}));
app.use(express.json({ limit: "100kb" }));

const REQUEST_TIMEOUT_MS = 15000;

// Both IDs are listed as stable text-generation models in Google's model catalog.
const MODEL_CANDIDATES = [
    "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite"
];

const LANGUAGE_ALIASES = {
    en: "English",
    te: "Telugu",
    hi: "Hindi",
    ta: "Tamil",
    kn: "Kannada",
    ml: "Malayalam"
};

const LANGUAGE_NATIVE_NAMES = {
    English: "English",
    Hindi: "हिन्दी",
    Telugu: "తెలుగు",
    Tamil: "தமிழ்",
    Kannada: "ಕನ್ನಡ",
    Malayalam: "മലയാളം"
};

const LANGUAGE_SCRIPT_COUNTERS = {
    Hindi: (text) => (text.match(/\p{Script=Devanagari}/gu) || []).length,
    Telugu: (text) => (text.match(/\p{Script=Telugu}/gu) || []).length,
    Tamil: (text) => (text.match(/\p{Script=Tamil}/gu) || []).length,
    Kannada: (text) => (text.match(/\p{Script=Kannada}/gu) || []).length,
    Malayalam: (text) => (text.match(/\p{Script=Malayalam}/gu) || []).length
};

const DEMO_CONTENT = {
    English: {
        title: "DEMO MODE — general information only",
        aboutHeading: "About this information",
        guidanceHeading: "General guidance",
        warningHeading: "Warning signs",
        consultHeading: "Professional care",
        urgentHeading: "URGENT WARNING",
        about: "This mode cannot determine the cause of symptoms or assess an individual case.",
        guidance: "If appropriate, rest and drink fluids. Do not start, stop, or change medicines based on this demo.",
        warning: "For chest pain, breathing difficulty, fainting, heavy bleeding, possible stroke, seizure, severe allergic reaction, or risk of self-harm, seek emergency medical care immediately. Call 112 in India or local emergency services.",
        consult: "For personal guidance, or if symptoms persist or worsen, contact a qualified healthcare professional. This is not a diagnosis or a substitute for professional care."
    },
    Hindi: {
        title: "डेमो मोड — केवल सामान्य जानकारी",
        aboutHeading: "इस जानकारी के बारे में",
        guidanceHeading: "सामान्य मार्गदर्शन",
        warningHeading: "चेतावनी संकेत",
        consultHeading: "चिकित्सकीय सहायता",
        urgentHeading: "आपातकालीन चेतावनी",
        about: "यह मोड लक्षणों का कारण निर्धारित या किसी व्यक्ति की स्थिति का आकलन नहीं कर सकता।",
        guidance: "यदि उचित हो, आराम करें और पर्याप्त तरल लें। इस डेमो के आधार पर दवा शुरू, बंद या बदलें नहीं।",
        warning: "सीने में दर्द, सांस लेने में कठिनाई, बेहोशी, अधिक रक्तस्राव, स्ट्रोक के संकेत, दौरा, गंभीर एलर्जी या स्वयं को नुकसान पहुँचाने का जोखिम हो तो तुरंत आपातकालीन चिकित्सा सहायता लें। भारत में 112 या स्थानीय आपातकालीन सेवा पर कॉल करें।",
        consult: "व्यक्तिगत सलाह के लिए, या लक्षण बने रहने या बिगड़ने पर, योग्य स्वास्थ्य पेशेवर से संपर्क करें। यह निदान या पेशेवर देखभाल का विकल्प नहीं है।"
    },
    Telugu: {
        title: "డెమో మోడ్ — సాధారణ సమాచారం మాత్రమే",
        aboutHeading: "ఈ సమాచారం గురించి",
        guidanceHeading: "సాధారణ సూచనలు",
        warningHeading: "హెచ్చరిక సంకేతాలు",
        consultHeading: "వైద్య నిపుణుల సంరక్షణ",
        urgentHeading: "అత్యవసర హెచ్చరిక",
        about: "ఈ మోడ్ లక్షణాల కారణాన్ని నిర్ణయించదు లేదా వ్యక్తిగత పరిస్థితిని అంచనా వేయదు.",
        guidance: "తగినట్లయితే విశ్రాంతి తీసుకోండి, ద్రవాలు తాగండి. ఈ డెమో ఆధారంగా మందులను ప్రారంభించవద్దు, ఆపవద్దు లేదా మార్చవద్దు.",
        warning: "ఛాతి నొప్పి, శ్వాసలో ఇబ్బంది, స్పృహ తప్పడం, అధిక రక్తస్రావం, పక్షవాతం సంకేతాలు, మూర్ఛ, తీవ్రమైన అలెర్జీ లేదా స్వీయహాని ప్రమాదం ఉంటే వెంటనే అత్యవసర వైద్య సహాయం పొందండి. భారతదేశంలో 112కు లేదా స్థానిక అత్యవసర సేవలకు కాల్ చేయండి.",
        consult: "వ్యక్తిగత సలహా కోసం లేదా లక్షణాలు కొనసాగినా లేదా తీవ్రమైనా అర్హత కలిగిన ఆరోగ్య నిపుణుడిని సంప్రదించండి. ఇది వైద్య నిర్ధారణకు లేదా వృత్తిపరమైన సంరక్షణకు ప్రత్యామ్నాయం కాదు."
    },
    Tamil: {
        title: "டெமோ முறை — பொதுவான தகவல்கள் மட்டும்",
        aboutHeading: "இந்தத் தகவலைப் பற்றி",
        guidanceHeading: "பொதுவான வழிகாட்டல்",
        warningHeading: "எச்சரிக்கை அறிகுறிகள்",
        consultHeading: "மருத்துவ நிபுணர் உதவி",
        urgentHeading: "அவசர எச்சரிக்கை",
        about: "இந்த முறை அறிகுறிகளுக்கான காரணத்தைக் கண்டறியவோ, ஒருவரின் நிலையை மதிப்பிடவோ முடியாது.",
        guidance: "பொருத்தமானதாக இருந்தால் ஓய்வெடுத்து திரவங்களைப் பருகுங்கள். இந்த டெமோவை வைத்து மருந்துகளைத் தொடங்கவோ, நிறுத்தவோ, மாற்றவோ வேண்டாம்.",
        warning: "மார்பு வலி, மூச்சுத் திணறல், மயக்கம், அதிக இரத்தப்போக்கு, பக்கவாத அறிகுறிகள், வலிப்பு, கடுமையான ஒவ்வாமை அல்லது சுயதீங்கு அபாயம் இருந்தால் உடனடியாக அவசர மருத்துவ உதவியைப் பெறுங்கள். இந்தியாவில் 112 அல்லது உள்ளூர் அவசர சேவையை அழைக்கவும்.",
        consult: "தனிப்பட்ட ஆலோசனைக்காகவும், அறிகுறிகள் நீடித்தால் அல்லது மோசமானால், தகுதியான சுகாதார நிபுணரை அணுகுங்கள். இது நோயறிதலோ தொழில்முறை சிகிச்சைக்கு மாற்றோ அல்ல."
    },
    Kannada: {
        title: "ಡೆಮೊ ಮೋಡ್ — ಸಾಮಾನ್ಯ ಮಾಹಿತಿ ಮಾತ್ರ",
        aboutHeading: "ಈ ಮಾಹಿತಿಯ ಬಗ್ಗೆ",
        guidanceHeading: "ಸಾಮಾನ್ಯ ಮಾರ್ಗದರ್ಶನ",
        warningHeading: "ಎಚ್ಚರಿಕೆಯ ಲಕ್ಷಣಗಳು",
        consultHeading: "ವೈದ್ಯಕೀಯ ವೃತ್ತಿಪರರ ಆರೈಕೆ",
        urgentHeading: "ತುರ್ತು ಎಚ್ಚರಿಕೆ",
        about: "ಈ ಮೋಡ್ ಲಕ್ಷಣಗಳ ಕಾರಣವನ್ನು ನಿರ್ಧರಿಸಲು ಅಥವಾ ವ್ಯಕ್ತಿಯ ಸ್ಥಿತಿಯನ್ನು ಮೌಲ್ಯಮಾಪನ ಮಾಡಲು ಸಾಧ್ಯವಿಲ್ಲ.",
        guidance: "ಸೂಕ್ತವೆನಿಸಿದರೆ ವಿಶ್ರಾಂತಿ ಮಾಡಿ ಮತ್ತು ದ್ರವಗಳನ್ನು ಕುಡಿಯಿರಿ. ಈ ಡೆಮೊ ಆಧರಿಸಿ ಔಷಧಿಗಳನ್ನು ಪ್ರಾರಂಭಿಸಬೇಡಿ, ನಿಲ್ಲಿಸಬೇಡಿ ಅಥವಾ ಬದಲಾಯಿಸಬೇಡಿ.",
        warning: "ಎದೆ ನೋವು, ಉಸಿರಾಟದ ತೊಂದರೆ, ಪ್ರಜ್ಞೆ ತಪ್ಪುವುದು, ತೀವ್ರ ರಕ್ತಸ್ರಾವ, ಪಾರ್ಶ್ವವಾಯುವಿನ ಲಕ್ಷಣಗಳು, ಸೆಳವು, ತೀವ್ರ ಅಲರ್ಜಿ ಅಥವಾ ಸ್ವಯಂಹಾನಿಯ ಅಪಾಯವಿದ್ದರೆ ತಕ್ಷಣ ತುರ್ತು ವೈದ್ಯಕೀಯ ಸಹಾಯ ಪಡೆಯಿರಿ. ಭಾರತದಲ್ಲಿ 112 ಅಥವಾ ಸ್ಥಳೀಯ ತುರ್ತು ಸೇವೆಗೆ ಕರೆ ಮಾಡಿ.",
        consult: "ವೈಯಕ್ತಿಕ ಸಲಹೆಗಾಗಿ, ಅಥವಾ ಲಕ್ಷಣಗಳು ಮುಂದುವರಿದರೆ ಅಥವಾ ಹದಗೆಟ್ಟರೆ, ಅರ್ಹ ಆರೋಗ್ಯ ವೃತ್ತಿಪರರನ್ನು ಸಂಪರ್ಕಿಸಿ. ಇದು ರೋಗನಿರ್ಣಯವೂ ಅಲ್ಲ, ವೃತ್ತಿಪರ ಆರೈಕೆಗೆ ಪರ್ಯಾಯವೂ ಅಲ್ಲ."
    },
    Malayalam: {
        title: "ഡെമോ മോഡ് — പൊതുവായ വിവരങ്ങൾ മാത്രം",
        aboutHeading: "ഈ വിവരങ്ങളെക്കുറിച്ച്",
        guidanceHeading: "പൊതുവായ നിർദ്ദേശങ്ങൾ",
        warningHeading: "മുന്നറിയിപ്പ് ലക്ഷണങ്ങൾ",
        consultHeading: "ആരോഗ്യ വിദഗ്ധന്റെ പരിചരണം",
        urgentHeading: "അടിയന്തര മുന്നറിയിപ്പ്",
        about: "ഈ മോഡിന് ലക്ഷണങ്ങളുടെ കാരണം കണ്ടെത്താനോ വ്യക്തിയുടെ സ്ഥിതി വിലയിരുത്താനോ കഴിയില്ല.",
        guidance: "ഉചിതമെങ്കിൽ വിശ്രമിക്കുകയും ദ്രാവകങ്ങൾ കുടിക്കുകയും ചെയ്യുക. ഈ ഡെമോയുടെ അടിസ്ഥാനത്തിൽ മരുന്നുകൾ തുടങ്ങുകയോ നിർത്തുകയോ മാറ്റുകയോ ചെയ്യരുത്.",
        warning: "നെഞ്ചുവേദന, ശ്വാസതടസ്സം, ബോധക്ഷയം, അമിത രക്തസ്രാവം, പക്ഷാഘാത ലക്ഷണങ്ങൾ, അപസ്മാരം, ഗുരുതര അലർജി, അല്ലെങ്കിൽ സ്വയം ഹാനി ചെയ്യാനുള്ള സാധ്യത ഉണ്ടെങ്കിൽ ഉടൻ അടിയന്തര വൈദ്യസഹായം തേടുക. ഇന്ത്യയിൽ 112-ലോ പ്രാദേശിക അടിയന്തര സേവനത്തിലോ വിളിക്കുക.",
        consult: "വ്യക്തിഗത നിർദ്ദേശങ്ങൾക്കായി, അല്ലെങ്കിൽ ലക്ഷണങ്ങൾ തുടരുകയോ വഷളാകുകയോ ചെയ്താൽ, യോഗ്യനായ ആരോഗ്യ വിദഗ്ധനെ സമീപിക്കുക. ഇത് രോഗനിർണയമോ പ്രൊഫഷണൽ പരിചരണത്തിന് പകരമോ അല്ല."
    }
};

function getApiKey() {
    if (process.env.SANJEEVANI_DEMO_MODE === "true") return "";
    const key = (process.env.GEMINI_API_KEY || "").trim();
    if (!key || key === "your_gemini_api_key_here") return "";
    return key;
}

const apiKey = getApiKey();
const isAiConfigured = Boolean(apiKey);

// Initialize Gemini only when a key is configured; never crash when missing.
const ai = isAiConfigured
    ? new GoogleGenAI({
          apiKey,
          httpOptions: { timeout: REQUEST_TIMEOUT_MS }
      })
    : null;

if (!isAiConfigured) {
    console.warn("[Sanjeevani] GEMINI_API_KEY is missing or placeholder. Running in Demo Mode.");
}

function normalizeLanguage(input) {
    if (typeof input !== "string") return null;
    const trimmed = input.trim().toLowerCase();
    if (LANGUAGE_ALIASES[trimmed]) return LANGUAGE_ALIASES[trimmed];
    return SUPPORTED_LANGUAGES.find((lang) => lang.toLowerCase() === trimmed) || null;
}

function sanitizeHistory(history) {
    if (!Array.isArray(history)) return [];
    return history
        .slice(-6)
        .filter(
            (item) =>
                item &&
                (item.role === "user" || item.role === "assistant") &&
                typeof item.text === "string" &&
                item.text.trim().length > 0
        )
        .map((item) => ({
            role: item.role === "user" ? "Patient" : "Sanjeevani",
            text: item.text.trim().slice(0, 1000)
        }));
}

function formatContextBlock(context) {
    if (!context || typeof context !== "object") return "";
    const fields = [
        ["Duration", context.duration],
        ["Severity", context.severity],
        ["Medical history", context.medicalHistory],
        ["Current medicines", context.currentMedicines],
        ["Allergies", context.allergies],
        ["Additional details", context.additional]
    ]
        .filter(([, val]) => typeof val === "string" && val.trim().length > 0)
        .map(([label, val]) => `- ${label}: ${val.trim().slice(0, 400)}`);

    return fields.length > 0 ? `\nPatient-provided intake details:\n${fields.join("\n")}\n` : "";
}

function buildHealthPrompt(symptoms, language, history, context) {
    const nativeLanguageName = LANGUAGE_NATIVE_NAMES[language];
    const historyBlock =
        history.length > 0
            ? `\nRecent conversation context:\n${history
                  .map((m) => `${m.role}: ${m.text}`)
                  .join("\n")}\n`
            : "";
    const contextBlock = formatContextBlock(context);

    return `You are Sanjeevani, a cautious, empathetic multilingual health information assistant.

${historyBlock}${contextBlock}Patient's current message/symptoms:
${symptoms}

The selected response language is ${language} (${nativeLanguageName}).
Write all patient-facing prose, headings, and safety warnings in ${language} (${nativeLanguageName}), using its normal writing system. Do not return an English answer for this language.
Preserve the medical meaning, uncertainty, and every important safety warning when expressing the guidance in the selected language. Do not omit or weaken emergency advice.

The patient symptom summary is already shown separately in the app. Do not use your answer to merely repeat that summary. Provide useful health information beyond paraphrasing the reported symptoms.

Structure your response clearly with these sections, translated into ${language}:
1. Possible general explanations (use cautious, uncertain language such as "may be associated with" or "could be related to" — NEVER state a confirmed diagnosis)
2. Basic general health guidance (comfort, hydration, rest, or general self-care where appropriate)
3. Warning signs that require urgent medical attention
4. When and why to consult a qualified healthcare professional

Strict safety rules:
- NEVER claim to diagnose any disease or condition.
- NEVER prescribe medicines, drugs, or dosages.
- NEVER tell users to stop or change prescribed medication.
- NEVER present AI-generated information as medically verified.
- NEVER invent missing patient information.

CRITICAL EMERGENCY RULE:
If the symptoms suggest a possible medical emergency (such as severe chest pain or pressure, difficulty breathing, unconsciousness, severe bleeding, stroke warning signs, seizures, severe allergic reaction, or self-harm risk), immediately and clearly advise the patient to seek emergency medical care right away (call 112 in India or local emergency services, or go to the nearest emergency room). Do NOT delay emergency guidance.

Keep the response well-structured, concise, and easy to read. Include all four guidance sections.`;
}

function responseMatchesLanguage(text, language) {
    if (typeof text !== "string" || !text.trim() || !LANGUAGE_NATIVE_NAMES[language]) return false;
    if (language === "English") return true;

    const countTargetScript = LANGUAGE_SCRIPT_COUNTERS[language];
    const targetScriptCount = countTargetScript(text);
    const letterCount = (text.match(/\p{L}/gu) || []).length;
    return targetScriptCount >= 8 && targetScriptCount / Math.max(letterCount, 1) >= 0.2;
}

function getDemoNotice(language, reason) {
    const notices = {
        English: {
            not_configured: "Gemini is not configured. This is general Demo Mode information, not individualized AI guidance.",
            fallback: "Gemini could not provide a response. Showing general Demo Mode information instead."
        },
        Hindi: {
            not_configured: "Gemini कॉन्फ़िगर नहीं है। यह सामान्य डेमो जानकारी है, व्यक्तिगत AI सलाह नहीं।",
            fallback: "Gemini उत्तर नहीं दे सका। इसके बजाय सामान्य डेमो जानकारी दिखाई जा रही है।"
        },
        Telugu: {
            not_configured: "Gemini కాన్ఫిగర్ చేయబడలేదు. ఇది సాధారణ డెమో సమాచారం మాత్రమే; వ్యక్తిగత AI సలహా కాదు.",
            fallback: "Gemini సమాధానం ఇవ్వలేకపోయింది. బదులుగా సాధారణ డెమో సమాచారం చూపబడుతోంది."
        },
        Tamil: {
            not_configured: "Gemini அமைக்கப்படவில்லை. இது பொதுவான டெமோ தகவல் மட்டுமே; தனிப்பட்ட AI வழிகாட்டல் அல்ல.",
            fallback: "Gemini பதிலளிக்க முடியவில்லை. அதற்குப் பதிலாக பொதுவான டெமோ தகவல் காட்டப்படுகிறது."
        },
        Kannada: {
            not_configured: "Gemini ಅನ್ನು ಸಂರಚಿಸಲಾಗಿಲ್ಲ. ಇದು ಸಾಮಾನ್ಯ ಡೆಮೊ ಮಾಹಿತಿ ಮಾತ್ರ; ವೈಯಕ್ತಿಕ AI ಮಾರ್ಗದರ್ಶನವಲ್ಲ.",
            fallback: "Gemini ಉತ್ತರಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಬದಲಿಗೆ ಸಾಮಾನ್ಯ ಡೆಮೊ ಮಾಹಿತಿಯನ್ನು ತೋರಿಸಲಾಗುತ್ತಿದೆ."
        },
        Malayalam: {
            not_configured: "Gemini ക്രമീകരിച്ചിട്ടില്ല. ഇത് പൊതുവായ ഡെമോ വിവരങ്ങൾ മാത്രമാണ്; വ്യക്തിഗത AI നിർദ്ദേശമല്ല.",
            fallback: "Gemini-യ്ക്ക് മറുപടി നൽകാനായില്ല. പകരം പൊതുവായ ഡെമോ വിവരങ്ങൾ കാണിക്കുന്നു."
        }
    };
    const selected = notices[language];
    if (!selected) throw new RangeError("Unsupported Demo Mode language.");
    return selected[reason] || selected.fallback;
}

function buildDemoResponse(language, urgent, reason = "fallback") {
    const content = DEMO_CONTENT[language];
    if (!content) throw new RangeError("Unsupported Demo Mode language.");
    const notice = getDemoNotice(language, reason);
    const emergencyGuidance = urgent
        ? `\n\n${content.urgentHeading}: ${getEmergencyNotice(language)}`
        : "";

    return `${content.title}

${notice}

1. ${content.aboutHeading}: ${content.about}
2. ${content.guidanceHeading}: ${content.guidance}
3. ${content.warningHeading}: ${content.warning}
4. ${content.consultHeading}: ${content.consult}${emergencyGuidance}`;
}

function providerStatus(error) {
    const status = Number(error?.status || error?.code);
    return Number.isInteger(status) && status >= 100 && status <= 599 ? status : null;
}

function isRetryableProviderError(error) {
    const status = providerStatus(error);
    return status === null || status === 404 || status === 408 || status >= 500;
}

function getFallbackReason(error) {
    const status = providerStatus(error);
    if (status === 429) return "rate_limited";
    if (status === 400 || status === 401 || status === 403) return "configuration";
    if (status === 408 || status === 504 || error?.name === "AbortError" || error?.name === "TimeoutError") {
        return "timeout";
    }
    return "fallback";
}

async function generateWithFallback(prompt, client = ai, language = "English") {
    let lastError = null;

    for (const model of MODEL_CANDIDATES) {
        const startedAt = Date.now();
        try {
            const response = await client.models.generateContent({
                model,
                contents: prompt
            });

            const text = response?.text?.trim();
            if (!text) {
                throw new Error("Empty response from Gemini.");
            }
            if (!responseMatchesLanguage(text, language)) {
                throw new Error("Gemini response did not match the requested language.");
            }

            console.log(
                `[Gemini] Success with ${model} in ${Date.now() - startedAt}ms`
            );
            return { text, model };
        } catch (error) {
            lastError = error;
            console.warn(`[Gemini] ${model} failed after ${Date.now() - startedAt}ms (status=${providerStatus(error) || "network"}).`);
            if (!isRetryableProviderError(error)) break;
        }
    }

    throw lastError || new Error("All Gemini models failed.");
}

function healthPayload() {
    return {
        status: "ok",
        message: "Sanjeevani Backend is running successfully!",
        aiConfigured: isAiConfigured,
        mode: isAiConfigured ? "gemini" : "demo",
        supportedLanguages: SUPPORTED_LANGUAGES
    };
}

// Backend health checks (root and /api/health for Vite proxy)
app.get("/", (req, res) => {
    res.json(healthPayload());
});

app.get("/api/health", (req, res) => {
    res.json(healthPayload());
});

// Gemini symptom analysis endpoint (with graceful Demo Mode fallback)
app.post("/api/analyze-symptoms", async (req, res) => {
    const requestId = `req_${randomUUID()}`;

    function send(status, body) {
        if (!res.headersSent) res.status(status).json(body);
    }

    try {
        const { symptoms, language = "English", history, context } = req.body || {};

        // Validate symptoms
        if (
            typeof symptoms !== "string" ||
            !symptoms.trim() ||
            symptoms.trim().length > 2000
        ) {
            send(400, {
                success: false,
                code: "INVALID_SYMPTOMS",
                error: "Please provide symptoms between 1 and 2000 characters."
            });
            return;
        }

        // Validate language against supported list
        const normalizedLanguage = normalizeLanguage(language);
        if (!normalizedLanguage) {
            send(400, {
                success: false,
                code: "UNSUPPORTED_LANGUAGE",
                error: `Unsupported language. Supported languages: ${SUPPORTED_LANGUAGES.join(", ")}.`
            });
            return;
        }

        const cleanSymptoms = symptoms.trim();
        const combinedForSafety = [
            cleanSymptoms,
            context?.additional || "",
            context?.medicalHistory || ""
        ].join(" ");
        const urgent = detectEmergency(combinedForSafety);
        const emergencyNotice = urgent ? getEmergencyNotice(normalizedLanguage) : null;

        // Graceful Demo Mode when GEMINI_API_KEY is not configured
        if (!isAiConfigured || !ai) {
            console.log(`[${requestId}] Demo Mode response (lang=${normalizedLanguage}, urgent=${urgent})`);
            send(200, {
                success: true,
                assistant: "Sanjeevani",
                mode: "demo",
                demoMode: true,
                language: normalizedLanguage,
                model: "demo-fallback",
                notice: getDemoNotice(normalizedLanguage, "not_configured"),
                urgent,
                emergencyNotice,
                response: buildDemoResponse(normalizedLanguage, urgent, "not_configured")
            });
            return;
        }

        const cleanHistory = sanitizeHistory(history);
        const prompt = buildHealthPrompt(cleanSymptoms, normalizedLanguage, cleanHistory, context);

        console.log(
            `[${requestId}] Analyzing symptoms (${cleanSymptoms.length} chars, lang=${normalizedLanguage}, urgent=${urgent})`
        );

        try {
            const { text, model } = await generateWithFallback(prompt, ai, normalizedLanguage);
            send(200, {
                success: true,
                assistant: "Sanjeevani",
                mode: "gemini",
                demoMode: false,
                language: normalizedLanguage,
                model,
                urgent,
                emergencyNotice,
                response: text
            });
        } catch (error) {
            const reason = getFallbackReason(error);
            console.warn(`[${requestId}] Gemini unavailable; returning Demo Mode (reason=${reason}, status=${providerStatus(error) || "network"}).`);
            send(200, {
                success: true,
                assistant: "Sanjeevani",
                mode: "demo",
                demoMode: true,
                language: normalizedLanguage,
                model: "demo-fallback",
                fallbackReason: reason,
                notice: getDemoNotice(normalizedLanguage, "fallback"),
                urgent,
                emergencyNotice,
                response: buildDemoResponse(normalizedLanguage, urgent)
            });
        }
    } catch (error) {
        console.error(`[${requestId}] Symptom analysis failed unexpectedly.`);
        const requestLanguage = normalizeLanguage(req.body?.language) || "English";
        const urgent =
            detectEmergency([
                req.body?.symptoms,
                req.body?.context?.additional,
                req.body?.context?.medicalHistory
            ].filter((value) => typeof value === "string").join(" "));
        send(503, {
            success: false,
            code: "ANALYSIS_UNAVAILABLE",
            error: "Sanjeevani could not complete this request. Please try again or seek guidance from a qualified healthcare professional.",
            urgent,
            emergencyNotice: urgent && requestLanguage ? getEmergencyNotice(requestLanguage) : null
        });
    }
});

app.use((req, res) => {
    const isApiRequest = req.path.startsWith("/api/");
    res.status(404).json({
        success: false,
        code: "NOT_FOUND",
        error: isApiRequest ? "API route not found." : "Route not found."
    });
});

app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);

    const status = Number.isInteger(err.status) && err.status >= 400 && err.status <= 599
        ? err.status
        : 500;
    const code = err.type === "entity.too.large"
        ? "PAYLOAD_TOO_LARGE"
        : err.type === "entity.parse.failed"
          ? "INVALID_JSON"
          : "REQUEST_FAILED";
    const message = err.type === "entity.too.large"
        ? "Request body exceeds the 100 KB limit."
        : err.type === "entity.parse.failed"
          ? "Invalid JSON request body."
          : status < 500 && typeof err.message === "string"
            ? err.message
            : "Internal server error.";

    if (status >= 500) {
        console.error("[Sanjeevani] Unhandled request error:", err?.message || err);
    }

    res.status(status).json({ success: false, code, error: message });
});

export {
    app,
    detectEmergency,
    buildDemoResponse,
    buildHealthPrompt,
    generateWithFallback,
    normalizeLanguage,
    responseMatchesLanguage
};

// Start backend (skipped when imported as a module for testing)
if (process.argv[1] &&
    (process.argv[1] === new URL(import.meta.url).pathname.replace(/\\/g, "/") ||
     process.argv[1].includes("server.js"))) {
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
        console.log(`Sanjeevani server running on port ${PORT} (mode=${isAiConfigured ? "gemini" : "demo"})`);
    });
}
