import Groq from 'groq-sdk';

let groqClient = null;

export const getGroqClient = () => {
  if (!process.env.GROQ_API_KEY) {
    throw new Error('GROQ_API_KEY is not configured');
  }
  if (!groqClient) {
    groqClient = new Groq({ apiKey: process.env.GROQ_API_KEY });
  }
  return groqClient;
};

export const PRIMARY_MODEL = process.env.GROQ_MODEL || 'openai/gpt-oss-120b';
export const FALLBACK_MODELS = ['openai/gpt-oss-120b', 'qwen/qwen3.8-27b', 'openai/gpt-oss-20b'];
export const getGroqVisionModel = () =>
  process.env.GROQ_VISION_MODEL || 'llama-3.2-11b-vision-preview';

export const createGroqCompletion = async (params) => {
  const groq = getGroqClient();
  const modelsToTry = [params.model || PRIMARY_MODEL, ...FALLBACK_MODELS];
  const uniqueModels = [...new Set(modelsToTry)];

  let lastError = null;
  for (const model of uniqueModels) {
    try {
      return await groq.chat.completions.create({
        ...params,
        model,
      });
    } catch (err) {
      lastError = err;
      console.warn(`Groq model ${model} failed: ${err.message}. Trying next fallback...`);
    }
  }
  throw lastError;
};

export const extractTextFromImage = async (base64Image, mimeType, prompt) => {
  const groq = getGroqClient();
  const visionModel = getGroqVisionModel();
  const completion = await groq.chat.completions.create({
    model: visionModel,
    messages: [
      {
        role: 'user',
        content: [
          { type: 'image_url', image_url: { url: `data:${mimeType};base64,${base64Image}` } },
          { type: 'text', text: prompt },
        ],
      },
    ],
    max_tokens: 2000,
  });
  return completion.choices[0].message.content;
};
