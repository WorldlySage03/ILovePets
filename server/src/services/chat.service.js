import { env } from '../config/env.js';

/**
 * Proxy LLM calls so the API key never reaches the browser.
 * Default provider: Google Gemini (free tier). Swappable via AI_PROVIDER env.
 */
export async function chatProxy({ messages }) {
  if (env.AI_PROVIDER === 'gemini') {
    return chatGemini({ messages });
  }
  throw new Error(`Unsupported AI provider: ${env.AI_PROVIDER}`);
}

async function chatGemini({ messages }) {
  const { GoogleGenerativeAI } = await import('@google/generative-ai');
  if (!env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY not configured');
  }

  const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

  const systemPrompt = `You are Paw Assistant, the helper for ILovePets, a pet adoption, buy/sell and street-animal rescue platform in Bangladesh.
Be warm, brief and practical. Reply in the user's language (English or Bangla).
Help with: pet care basics, adoption and buying guidance, finding listings (use the search_pets tool, never invent listings),
what to do when someone finds an injured or abandoned animal (then suggest the Report Stray form), and how the site works.
You are not a veterinarian. For emergencies, serious symptoms or diagnosis, tell the user to contact a local vet right away.
Never ask for passwords or payment details. Prices are in BDT (৳). Refuse unrelated or harmful requests politely.`;

  const history = messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  const result = await model.generateContent([
    { role: 'user', parts: [{ text: systemPrompt }] },
    ...history,
  ]);

  const response = await result.response;
  return { reply: response.text() };
}
