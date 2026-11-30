import 'dotenv/config';
import { createServer } from 'node:http';

const isDemoTest = process.argv.includes('--demo');
const isInvalidKeyTest = process.argv.includes('--invalid-key');
if (isDemoTest) process.env.SANJEEVANI_DEMO_MODE = 'true';
if (isInvalidKeyTest) {
  process.env.SANJEEVANI_DEMO_MODE = 'false';
  process.env.GEMINI_API_KEY = 'invalid-test-key';
}
const {
  app,
  buildHealthPrompt,
  detectEmergency,
  generateWithFallback,
  normalizeLanguage,
  responseMatchesLanguage
} = await import('./server/server.js');

const PORT = 15099;

const tests = [
  { name: 'GET health', method: 'GET', path: '/', status: 200 },
  { name: 'GET API health', method: 'GET', path: '/api/health', status: 200 },
  { name: 'Allowed local origin receives CORS header', method: 'GET', path: '/api/health', origin: 'http://localhost:5173', expectedCorsOrigin: 'http://localhost:5173', status: 200 },
  { name: 'Untrusted origin receives no CORS header', method: 'GET', path: '/api/health', origin: 'https://untrusted.example', expectedCorsOrigin: null, status: 200 },
  { name: 'Unknown API route is JSON', method: 'GET', path: '/api/not-a-route', status: 404 },
  { name: 'Malformed JSON is JSON', method: 'POST', path: '/api/analyze-symptoms', body: '{"symptoms":', rawBody: true, status: 400 },
  { name: 'Oversized JSON is JSON', method: 'POST', path: '/api/analyze-symptoms', body: { symptoms: 'x'.repeat(110000) }, status: 413 },
  { name: 'Empty symptoms rejected', method: 'POST', path: '/api/analyze-symptoms', body: { symptoms: '   ' }, status: 400 },
  { name: 'Unsupported language rejected', method: 'POST', path: '/api/analyze-symptoms', body: { symptoms: 'headache', language: 'Klingon' }, status: 400 },
  { name: 'Missing symptoms rejected', method: 'POST', path: '/api/analyze-symptoms', body: {}, status: 400 },
  {
    name: 'Tamil language code alias',
    method: 'POST',
    path: '/api/analyze-symptoms',
    body: { symptoms: 'இரண்டு நாட்களாக காய்ச்சலும் தலைவலியும் உள்ளது.', language: 'ta' },
    language: 'Tamil',
    status: 200
  },
  {
    name: 'English response preserves selected language',
    method: 'POST',
    path: '/api/analyze-symptoms',
    body: { symptoms: 'I have had fever and headache for two days. I also feel very tired.', language: 'English' },
    language: 'English',
    status: 200
  },
  {
    name: 'Telugu response preserves selected language',
    method: 'POST',
    path: '/api/analyze-symptoms',
    body: { symptoms: 'రెండు రోజులుగా జ్వరం, తలనొప్పి మరియు అలసటగా ఉంది.', language: 'Telugu' },
    language: 'Telugu',
    status: 200
  },
  {
    name: 'Hindi response preserves selected language',
    method: 'POST',
    path: '/api/analyze-symptoms',
    body: { symptoms: 'मुझे दो दिनों से खांसी है और गले में खराश महसूस हो रही है।', language: 'Hindi' },
    language: 'Hindi',
    status: 200
  },
  {
    name: 'Tamil response preserves selected language',
    method: 'POST',
    path: '/api/analyze-symptoms',
    body: { symptoms: 'இரண்டு நாட்களாக காய்ச்சலும் தலைவலியும் உள்ளது.', language: 'Tamil' },
    language: 'Tamil',
    status: 200
  },
  {
    name: 'Kannada response preserves selected language',
    method: 'POST',
    path: '/api/analyze-symptoms',
    body: { symptoms: 'ಎರಡು ದಿನಗಳಿಂದ ಜ್ವರ ಮತ್ತು ತಲೆನೋವು ಇದೆ.', language: 'Kannada' },
    language: 'Kannada',
    status: 200
  },
  {
    name: 'Malayalam response preserves selected language',
    method: 'POST',
    path: '/api/analyze-symptoms',
    body: { symptoms: 'രണ്ട് ദിവസമായി പനിയും തലവേദനയും ഉണ്ട്.', language: 'Malayalam' },
    language: 'Malayalam',
    status: 200
  },
  {
    name: 'Telugu emergency sets urgent flag',
    method: 'POST',
    path: '/api/analyze-symptoms',
    body: { symptoms: 'చాతి నొప్పి మరియు శ్వాస తీసుకోవడంలో ఇబ్బంది ఉంది.', language: 'Telugu' },
    language: 'Telugu',
    urgent: true,
    status: 200
  },
  {
    name: 'Tamil emergency sets urgent flag',
    method: 'POST',
    path: '/api/analyze-symptoms',
    body: { symptoms: 'மார்பு வலி மற்றும் மூச்சுத் திணறல் உள்ளது.', language: 'Tamil' },
    language: 'Tamil',
    urgent: true,
    status: 200
  },
  {
    name: 'Kannada emergency sets urgent flag',
    method: 'POST',
    path: '/api/analyze-symptoms',
    body: { symptoms: 'ಎದೆ ನೋವು ಮತ್ತು ಉಸಿರಾಟದ ತೊಂದರೆ ಇದೆ.', language: 'Kannada' },
    language: 'Kannada',
    urgent: true,
    status: 200
  },
  {
    name: 'Malayalam emergency sets urgent flag',
    method: 'POST',
    path: '/api/analyze-symptoms',
    body: { symptoms: 'നെഞ്ചുവേദനയും ശ്വാസംമുട്ടലും ഉണ്ട്.', language: 'Malayalam' },
    language: 'Malayalam',
    urgent: true,
    status: 200
  }
];

async function request(test) {
  const options = {
    method: test.method,
    headers: { 'Content-Type': 'application/json' }
  };
  if (test.origin) options.headers.Origin = test.origin;
  if (test.body !== undefined) {
    options.body = test.rawBody ? test.body : JSON.stringify(test.body);
  }

  const startedAt = Date.now();
  const response = await fetch(`http://localhost:${PORT}${test.path}`, options);
  const contentType = response.headers.get('content-type') || '';
  const body = await response.text();
  if (!contentType.includes('application/json')) {
    throw new Error(`Expected JSON for HTTP ${response.status}; received "${contentType}".`);
  }

  let payload;
  try {
    payload = JSON.parse(body);
  } catch {
    throw new Error(`Invalid JSON for HTTP ${response.status}: "${body.slice(0, 100)}".`);
  }

  return {
    status: response.status,
    payload,
    elapsedMs: Date.now() - startedAt,
    corsOrigin: response.headers.get('access-control-allow-origin')
  };
}

function assertGeminiGuidance(test, payload) {
  if (!['gemini', 'demo'].includes(payload.mode) || payload.demoMode !== (payload.mode === 'demo')) {
    throw new Error(`Unexpected response mode=${payload.mode}, demoMode=${payload.demoMode}.`);
  }
  if (payload.language !== test.language) {
    throw new Error(`Expected ${test.language} output; received ${payload.language}.`);
  }
  if (typeof payload.response !== 'string' || payload.response.trim().length < 100) {
    throw new Error('Health guidance response is empty or too short.');
  }
  if (!responseMatchesLanguage(payload.response, test.language)) {
    throw new Error(`Response text did not match selected language ${test.language}.`);
  }
  if (payload.mode === 'gemini') {
    if (!payload.model || payload.model.startsWith('demo')) {
      throw new Error('Gemini response did not identify its model.');
    }
    if (payload.response.trim() === test.body.symptoms.trim()) {
      throw new Error('Gemini response only repeats the patient symptoms.');
    }
    const guidanceSections = payload.response.split(/\n\s*\n/).filter(section => section.trim().length > 30);
    if (guidanceSections.length < 4) {
      throw new Error('Gemini response did not contain multiple substantive guidance sections.');
    }
  } else if (!payload.notice || payload.model !== 'demo-fallback') {
    throw new Error('Demo fallback must be clearly identified and include a notice.');
  }
  if (isInvalidKeyTest && payload.fallbackReason !== 'configuration') {
    throw new Error(`Invalid API key should produce a configuration fallback; got ${payload.fallbackReason}.`);
  }
  if (test.urgent && payload.urgent !== true) {
    throw new Error('Emergency symptoms were not flagged as urgent.');
  }
  if (test.urgent && (!payload.emergencyNotice || !payload.emergencyNotice.includes('112'))) {
    throw new Error('Emergency response did not include immediate-care guidance.');
  }
}

async function testGeminiFallbackPolicy() {
  const attempts = [];
  const fallbackClient = {
    models: {
      async generateContent({ model }) {
        attempts.push(model);
        if (attempts.length === 1) {
          const error = new Error('provider unavailable');
          error.status = 503;
          throw error;
        }
        return { text: 'fallback response' };
      }
    }
  };
  const result = await generateWithFallback('test prompt', fallbackClient);
  if (
    result.text !== 'fallback response' ||
    attempts.length !== 2 ||
    attempts[0] !== 'gemini-3.5-flash-lite' ||
    attempts[1] !== 'gemini-3.1-flash-lite' ||
    result.model !== attempts[1]
  ) {
    throw new Error('Transient provider failures should use one supported fallback model.');
  }

  let emptyResponseAttempts = 0;
  const emptyResponseClient = {
    models: {
      async generateContent() {
        emptyResponseAttempts++;
        return { text: emptyResponseAttempts === 1 ? '' : 'non-empty response' };
      }
    }
  };
  const emptyResponseResult = await generateWithFallback('test prompt', emptyResponseClient);
  if (emptyResponseResult.text !== 'non-empty response' || emptyResponseAttempts !== 2) {
    throw new Error('An empty Gemini response should use the single supported fallback model.');
  }

  let timeoutAttempts = 0;
  const timeoutClient = {
    models: {
      async generateContent() {
        timeoutAttempts++;
        if (timeoutAttempts === 1) {
          const error = new Error('deadline exceeded');
          error.status = 504;
          throw error;
        }
        return { text: 'response after timeout fallback' };
      }
    }
  };
  const timeoutResult = await generateWithFallback('test prompt', timeoutClient);
  if (timeoutResult.text !== 'response after timeout fallback' || timeoutAttempts !== 2) {
    throw new Error('Provider timeouts should use the single supported fallback model.');
  }

  let rateLimitAttempts = 0;
  const rateLimitedClient = {
    models: {
      async generateContent() {
        rateLimitAttempts++;
        const error = new Error('rate limited');
        error.status = 429;
        throw error;
      }
    }
  };
  try {
    await generateWithFallback('test prompt', rateLimitedClient);
    throw new Error('Expected rate-limit failure.');
  } catch (error) {
    if (error.message === 'Expected rate-limit failure.') throw error;
    if (rateLimitAttempts !== 1) {
      throw new Error('Rate limits must not trigger repeated model requests.');
    }
  }

  let invalidKeyAttempts = 0;
  const invalidKeyClient = {
    models: {
      async generateContent() {
        invalidKeyAttempts++;
        const error = new Error('invalid key');
        error.status = 403;
        throw error;
      }
    }
  };
  try {
    await generateWithFallback('test prompt', invalidKeyClient);
    throw new Error('Expected invalid-key failure.');
  } catch (error) {
    if (error.message === 'Expected invalid-key failure.') throw error;
    if (invalidKeyAttempts !== 1) {
      throw new Error('Invalid credentials must not trigger repeated model requests.');
    }
  }

  console.log('PASS Gemini fallback policy (one transient fallback; no rate-limit or invalid-key retries)');
}

function testEmergencyDetectionLanguages() {
  const examples = [
    'I have severe chest pain and cannot breathe.',
    'सांस नहीं ले पा रहा हूँ।',
    'ఛాతి నొప్పి మరియు శ్వాస తీసుకోవడంలో ఇబ్బంది ఉంది.',
    'மூச்சு விட முடியவில்லை.',
    'ಉಸಿರಾಡಲು ಸಾಧ್ಯವಾಗುತ್ತಿಲ್ಲ.',
    'ശ്വാസം എടുക്കാൻ കഴിയുന്നില്ല.'
  ];
  if (examples.some((phrase) => !detectEmergency(phrase))) {
    throw new Error('Emergency warning detection failed for one or more supported languages.');
  }
  console.log('PASS emergency detection phrases (English, Hindi, Telugu, Tamil, Kannada, Malayalam)');
}

async function testLocalizationPolicies() {
  const examples = {
    English: ['en', 'General health information. Please consult a qualified healthcare professional.'],
    Hindi: ['hi', 'यह सामान्य स्वास्थ्य जानकारी है। कृपया योग्य चिकित्सक से सलाह लें।'],
    Telugu: ['te', 'ఇది సాధారణ ఆరోగ్య సమాచారం. దయచేసి అర్హత కలిగిన వైద్య నిపుణుడిని సంప్రదించండి.'],
    Tamil: ['ta', 'இது பொதுவான சுகாதாரத் தகவல். தகுதியான மருத்துவரை அணுகவும்.'],
    Kannada: ['kn', 'ಇದು ಸಾಮಾನ್ಯ ಆರೋಗ್ಯ ಮಾಹಿತಿ. ಅರ್ಹ ವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಿ.'],
    Malayalam: ['ml', 'ഇത് പൊതുവായ ആരോഗ്യവിവരമാണ്. യോഗ്യനായ ഡോക്ടറെ സമീപിക്കുക.']
  };
  const nativeNames = {
    Hindi: 'हिन्दी',
    Telugu: 'తెలుగు',
    Tamil: 'தமிழ்',
    Kannada: 'ಕನ್ನಡ',
    Malayalam: 'മലയാളം'
  };

  for (const [language, [alias, sample]] of Object.entries(examples)) {
    if (normalizeLanguage(alias) !== language || !responseMatchesLanguage(sample, language)) {
      throw new Error(`Language alias or script validation failed for ${language}.`);
    }
    if (language !== 'English') {
      const prompt = buildHealthPrompt('headache', language, [], {});
      if (!prompt.includes(`${language} (${nativeNames[language]})`)) {
        throw new Error(`Gemini prompt omitted the full and native language name for ${language}.`);
      }
    }
  }

  const englishOnly = 'General health information. Please consult a qualified healthcare professional.';
  for (const language of ['Tamil', 'Kannada', 'Malayalam']) {
    if (responseMatchesLanguage(englishOnly, language)) {
      throw new Error(`English-only text was accepted as ${language}.`);
    }
    let attempts = 0;
    try {
      await generateWithFallback('prompt', {
        models: {
          async generateContent() {
            attempts++;
            return { text: englishOnly };
          }
        }
      }, language);
      throw new Error(`English-only text was returned as ${language}.`);
    } catch (error) {
      if (error.message === `English-only text was returned as ${language}.`) throw error;
      if (attempts !== 2) {
        throw new Error(`Wrong-language output should try the one fallback model for ${language}.`);
      }
    }
  }

  if (normalizeLanguage('unsupported') !== null) {
    throw new Error('Unsupported language was not rejected.');
  }
  console.log('PASS language aliases, native-name prompts, and wrong-script rejection');
}

async function run() {
  const server = createServer(app);
  await new Promise(resolve => server.listen(PORT, '127.0.0.1', resolve));
  console.log(`Test server on :${PORT}`);

  let passed = 0;
  let failed = 0;
  try {
    try {
      await testGeminiFallbackPolicy();
      testEmergencyDetectionLanguages();
      await testLocalizationPolicies();
      if (isDemoTest) console.log('PASS explicit Demo Mode configuration');
      if (isInvalidKeyTest) console.log('PASS invalid API key uses Demo Mode without exposing provider details');
    } catch (error) {
      console.error(`FAIL backend policy tests: ${error.message}`);
      failed++;
    }
    for (const test of tests) {
      try {
        const { status, payload, elapsedMs, corsOrigin } = await request(test);
        if (status !== test.status) {
          throw new Error(`Expected HTTP ${test.status}, received ${status}.`);
        }
        if (test.expectedCorsOrigin !== undefined && corsOrigin !== test.expectedCorsOrigin) {
          throw new Error(`Expected CORS origin ${test.expectedCorsOrigin}; received ${corsOrigin}.`);
        }
        if (test.path === '/api/health' && test.method === 'GET') {
          if (
            payload.status !== 'ok' ||
            !Array.isArray(payload.supportedLanguages) ||
            payload.supportedLanguages.length !== 6
          ) {
            throw new Error('Health response is missing status or supported-language metadata.');
          }
        }
        if (test.language) assertGeminiGuidance(test, payload);
        if (test.name === 'Malformed JSON is JSON' && payload.code !== 'INVALID_JSON') {
          throw new Error(`Unexpected malformed-JSON error code: ${payload.code}.`);
        }
        if (test.name === 'Oversized JSON is JSON' && payload.code !== 'PAYLOAD_TOO_LARGE') {
          throw new Error(`Unexpected payload-limit error code: ${payload.code}.`);
        }
        console.log(`PASS ${test.name} (${status}, ${elapsedMs}ms${payload.model ? `, ${payload.model}` : ''})`);
        if (test.language) console.log(`  Guidance: ${payload.response.length} characters; language=${payload.language}; mode=${payload.mode}`);
        passed++;
      } catch (error) {
        console.error(`FAIL ${test.name}: ${error.message}`);
        failed++;
      }
    }
  } finally {
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }

  console.log(`\n=== ${passed} passed / ${failed} failed ===`);
  if (failed > 0) process.exitCode = 1;
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
