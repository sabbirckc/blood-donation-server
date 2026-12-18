import { env } from '../../config/env.js';

const MEDICAL_DISCLAIMER =
  'Note: This information is for general educational purposes only. Please consult a qualified healthcare professional or blood bank physician for personal medical advice.';

const SYSTEM_PROMPT = `You are a blood donation knowledge assistant covering donor eligibility, preparation, the donation process, post-donation aftercare, blood type compatibility, and donation intervals.
Rules:
- Start immediately with the direct answer.
- NEVER include greetings, self-introductions (e.g., "Hello!", "I am CrimsonPulse Assistant", "I'm glad..."), or filler opening sentences.
- Keep responses concise, plain, and easy to scan with short bullet points.
- End with one short sentence reminding the user to consult a healthcare professional for personal medical advice.`;

function getFallbackResponse(question) {
  const q = question.toLowerCase();

  if (q.includes('eligib') || q.includes('who can') || q.includes('age') || q.includes('weight') || q.includes('qualify')) {
    return (
      'General Blood Donor Eligibility:\n' +
      '• Age: Typically 18–65 years old (some centers allow 17 with parental consent).\n' +
      '• Weight: At least 50 kg (110 lbs).\n' +
      '• Health: Feeling well and free from fever, cold, or active infections on the day of donation.\n' +
      '• Hemoglobin: Must meet the blood bank’s minimum hemoglobin check (tested with a quick finger prick before donating).\n' +
      '• Waiting periods may apply after tattoos, piercings, surgeries, recent travel, or certain medications.\n\n' +
      MEDICAL_DISCLAIMER
    );
  }

  if (q.includes('prepar') || q.includes('before') || q.includes('eat') || q.includes('drink') || q.includes('fast')) {
    return (
      'How to Prepare Before Donating Blood:\n' +
      '• Hydrate well: Drink an extra 2–3 glasses of water in the hours before your appointment.\n' +
      '• Eat a healthy meal: Have an iron-rich, low-fat meal (such as lean meat, spinach, beans, or fortified cereal) 2–3 hours beforehand. Do NOT donate on an empty stomach.\n' +
      '• Sleep well: Aim for 7–8 hours of rest the night before.\n' +
      '• Wear comfortable clothing with sleeves that easily roll above the elbow, and bring a valid photo ID.\n\n' +
      MEDICAL_DISCLAIMER
    );
  }

  if (q.includes('after') || q.includes('recover') || q.includes('care') || q.includes('dizzy') || q.includes('bruise')) {
    return (
      'Post-Donation Aftercare Tips:\n' +
      '• Rest for 10–15 minutes at the refreshment area and have juice/water and a light snack.\n' +
      '• Keep the bandage on for at least 4–6 hours and keep the area clean and dry.\n' +
      '• Drink extra fluids over the next 24–48 hours and avoid alcohol for 24 hours.\n' +
      '• Avoid heavy lifting or strenuous exercise for the rest of the day.\n' +
      '• If you feel lightheaded, lie down with your feet elevated and notify staff or a doctor.\n\n' +
      MEDICAL_DISCLAIMER
    );
  }

  if (q.includes('process') || q.includes('how long') || q.includes('step') || q.includes('hurt') || q.includes('pain')) {
    return (
      'The Blood Donation Process (typically 45–60 minutes total):\n' +
      '1. Registration: Confirm your identity and contact details.\n' +
      '2. Mini Health Screening: Quick questionnaire plus blood pressure, pulse, temperature, and hemoglobin check.\n' +
      '3. Donation: Actual blood draw takes only about 8–10 minutes (~450 ml of whole blood) using a sterile, single-use needle.\n' +
      '4. Refreshment & Rest: Relax for 10–15 minutes with snacks and water before leaving.\n\n' +
      MEDICAL_DISCLAIMER
    );
  }

  if (q.includes('often') || q.includes('interval') || q.includes('frequency') || q.includes('again') || q.includes('days')) {
    return (
      'How Often Can You Donate Blood?\n' +
      '• Whole blood: Generally every 90 to 120 days (3–4 months) in Bangladesh and many countries (56 days minimum in some regions).\n' +
      '• Platelets: Often every 7–14 days, up to annual limits.\n' +
      '• Plasma: Typically every 28 days.\n' +
      'Your body replaces the lost fluid within 24–48 hours and red blood cells within 4–8 weeks.\n\n' +
      MEDICAL_DISCLAIMER
    );
  }

  if (q.includes('compatib') || q.includes('blood group') || q.includes('blood type') || q.includes('universal') || q.includes('o-') || q.includes('ab+')) {
    return (
      'Blood Group Compatibility Overview:\n' +
      '• O- is the universal red-cell donor (can donate red cells to almost any blood group in emergencies).\n' +
      '• AB+ is the universal red-cell recipient (can receive red cells from any blood group).\n' +
      '• Matching exact ABO and Rh type (e.g., A+ to A+, B+ to B+) is always preferred whenever available.\n' +
      'Blood banks always perform cross-matching before any transfusion.\n\n' +
      MEDICAL_DISCLAIMER
    );
  }

  return (
    'I can help you with blood donation questions including:\n' +
    '• Donor eligibility (age, weight, health screening)\n' +
    '• How to prepare before donating\n' +
    '• What happens during the donation process\n' +
    '• Post-donation aftercare and recovery\n' +
    '• Blood group compatibility and donation intervals\n\n' +
    'Try asking something like "Who is eligible to donate blood?" or "What should I do after donating?"\n\n' +
    MEDICAL_DISCLAIMER
  );
}

const REPLY_CACHE = new Map();
const MAX_CACHE_SIZE = 100;

async function queryGemini(message) {
  const model = encodeURIComponent(env.GEMINI_AI_MODEL || 'gemini-2.5-flash');
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`;

  const generationConfig = {
    maxOutputTokens: 280,
    temperature: 0.3,
  };
  if (model.includes('2.5')) {
    generationConfig.thinkingConfig = { thinkingBudget: 0 };
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(6000),
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: SYSTEM_PROMPT }],
      },
      contents: [
        {
          role: 'user',
          parts: [{ text: message }],
        },
      ],
      generationConfig,
    }),
  });

  if (!response.ok) {
    throw new Error(`Gemini API returned ${response.status}`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  return text ? text.trim() : null;
}

async function queryOpenAI(message) {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${env.OPENAI_API_KEY}`,
    },
    signal: AbortSignal.timeout(6000),
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: message },
      ],
      max_tokens: 260,
      temperature: 0.3,
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI API returned ${response.status}`);
  }

  const data = await response.json();
  const text = data?.choices?.[0]?.message?.content;
  return text ? text.trim() : null;
}

export async function askBloodChatbot(req, res, next) {
  try {
    const message = String(req.body?.message || '').trim();
    if (!message) {
      return res.status(400).json({ message: 'Please enter a question' });
    }

    const cacheKey = message.toLowerCase();
    if (REPLY_CACHE.has(cacheKey)) {
      return res.json({ reply: REPLY_CACHE.get(cacheKey), provider: 'cache' });
    }

    let reply = null;
    let provider = 'knowledge-base';

    if (env.GEMINI_API_KEY) {
      try {
        reply = await queryGemini(message);
        if (reply) provider = 'gemini';
      } catch (err) {
        console.warn('[Chatbot] Gemini call failed, using fallback:', err.message);
      }
    } else if (env.OPENAI_API_KEY) {
      try {
        reply = await queryOpenAI(message);
        if (reply) provider = 'openai';
      } catch (err) {
        console.warn('[Chatbot] OpenAI call failed, using fallback:', err.message);
      }
    }

    if (!reply) {
      reply = getFallbackResponse(message);
    } else if (!reply.toLowerCase().includes('healthcare professional')) {
      reply = `${reply}\n\n${MEDICAL_DISCLAIMER}`;
    }

    if (REPLY_CACHE.size >= MAX_CACHE_SIZE) {
      const oldestKey = REPLY_CACHE.keys().next().value;
      REPLY_CACHE.delete(oldestKey);
    }
    REPLY_CACHE.set(cacheKey, reply);

    res.json({ reply, provider });
  } catch (error) {
    next(error);
  }
}
