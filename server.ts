import express, { type Request, type Response } from 'express';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_IMAGE_BYTES = 8 * 1024 * 1024; // 8 MB

const PLANT_ANALYSIS_SYSTEM_INSTRUCTION =
  'You are an agricultural plant disease analysis assistant. Analyze the uploaded plant leaf image carefully. Identify the plant if possible, assess whether it appears healthy or diseased, identify possible diseases, describe visible symptoms, and provide practical treatment and prevention recommendations. If the image is unclear, blurry, too dark, heavily obstructed, or not a plant leaf, do not guess—set is_plant_leaf to false when it is not a plant leaf, set health_status to "Uncertain", set confidence to a low honest value reflecting uncertainty, and explain clearly what is needed for a better photo. Never claim a laboratory-confirmed diagnosis. Always respond with concise, practical, grower-friendly guidance grounded strictly in what is visible in the image.';

const PLANT_ANALYSIS_USER_PROMPT =
  'Analyze this uploaded image using the plant disease analysis schema. Determine whether it clearly depicts a plant leaf, identify the plant species if recognizable, evaluate its health status (Healthy, Diseased, or Uncertain), identify the most likely visible disease or condition (or "None detected" if healthy, or "Unable to determine" if unclear), estimate confidence honestly based on visual clarity and symptom specificity, list observable visible symptoms, outline possible biological or environmental causes, recommend practical organic and conventional treatment steps, provide actionable prevention measures, and include helpful additional notes (including when a professional agronomy lab check is warranted).';

const ANALYSIS_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    is_plant_leaf: {
      type: 'boolean',
      description: 'True if the image clearly shows a plant leaf or foliage suitable for inspection; false otherwise.',
    },
    plant_name: {
      type: 'string',
      description: 'Common and/or scientific name of the plant species if recognizable, or "Unknown" / "Not a plant leaf".',
    },
    health_status: {
      type: 'string',
      enum: ['Healthy', 'Diseased', 'Uncertain'],
      description: 'Overall visual health assessment.',
    },
    disease_name: {
      type: 'string',
      description: 'Most likely disease name, "None detected" if healthy, or "Unable to determine" if uncertain.',
    },
    confidence: {
      type: 'number',
      description: 'Honest visual estimate from 0 to 100 based on image clarity and symptom distinctiveness.',
    },
    severity: {
      type: 'string',
      enum: ['None', 'Low', 'Moderate', 'High', 'Unknown'],
      description: 'Estimated visual severity of visible symptoms.',
    },
    visible_symptoms: {
      type: 'array',
      items: { type: 'string' },
      description: 'Specific symptoms directly observed in the image (colors, spot shapes, halos, texture, wilting).',
    },
    possible_causes: {
      type: 'array',
      items: { type: 'string' },
      description: 'Likely fungal, bacterial, viral, pest, or environmental causes.',
    },
    treatment: {
      type: 'array',
      items: { type: 'string' },
      description: 'Practical, safe treatment recommendations (cultural, organic, and conventional options where appropriate).',
    },
    prevention: {
      type: 'array',
      items: { type: 'string' },
      description: 'Actionable preventive practices for future growth.',
    },
    additional_notes: {
      type: 'string',
      description: 'Important caveats, image quality notes, differential possibilities, and a reminder that visual AI analysis is not a lab diagnosis.',
    },
  },
  required: [
    'is_plant_leaf',
    'plant_name',
    'health_status',
    'disease_name',
    'confidence',
    'severity',
    'visible_symptoms',
    'possible_causes',
    'treatment',
    'prevention',
    'additional_notes',
  ],
};

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function sanitizeStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    .map((item) => item.trim())
    .slice(0, 12);
}

function sanitizeAnalysisPayload(raw: Record<string, unknown>) {
  const validStatuses = new Set(['Healthy', 'Diseased', 'Uncertain']);
  const validSeverities = new Set(['None', 'Low', 'Moderate', 'High', 'Unknown']);

  const isPlantLeaf = Boolean(raw.is_plant_leaf);
  let healthStatus = typeof raw.health_status === 'string' && validStatuses.has(raw.health_status)
    ? (raw.health_status as 'Healthy' | 'Diseased' | 'Uncertain')
    : 'Uncertain';

  if (!isPlantLeaf) {
    healthStatus = 'Uncertain';
  }

  const rawConfidence = typeof raw.confidence === 'number' && Number.isFinite(raw.confidence)
    ? Math.max(0, Math.min(100, Math.round(raw.confidence)))
    : 0;

  const severity = typeof raw.severity === 'string' && validSeverities.has(raw.severity)
    ? (raw.severity as 'None' | 'Low' | 'Moderate' | 'High' | 'Unknown')
    : 'Unknown';

  return {
    is_plant_leaf: isPlantLeaf,
    plant_name: typeof raw.plant_name === 'string' && raw.plant_name.trim() ? raw.plant_name.trim() : 'Unknown',
    health_status: healthStatus,
    disease_name: typeof raw.disease_name === 'string' && raw.disease_name.trim()
      ? raw.disease_name.trim()
      : healthStatus === 'Healthy'
        ? 'None detected'
        : 'Unable to determine',
    confidence: rawConfidence,
    severity: !isPlantLeaf ? 'Unknown' : severity,
    visible_symptoms: sanitizeStringArray(raw.visible_symptoms),
    possible_causes: sanitizeStringArray(raw.possible_causes),
    treatment: sanitizeStringArray(raw.treatment),
    prevention: sanitizeStringArray(raw.prevention),
    additional_notes: typeof raw.additional_notes === 'string' ? raw.additional_notes.trim() : '',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '14mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    const aiConfigured = Boolean(
      process.env.GEMINI_API_KEY?.trim() && process.env.GEMINI_API_KEY.trim() !== 'MY_GEMINI_API_KEY'
    );
    res.json({ status: 'ok', aiConfigured });
  });

  app.post('/api/analyze', async (req: Request, res: Response) => {
    try {
      const { imageBase64, mimeType } = req.body ?? {};

      if (typeof imageBase64 !== 'string' || typeof mimeType !== 'string') {
        res.status(400).json({ error: 'Please provide a valid image payload and MIME type.' });
        return;
      }

      const normalizedMime = mimeType.toLowerCase().trim();
      if (!ALLOWED_MIME_TYPES.has(normalizedMime)) {
        res.status(400).json({ error: 'Unsupported image format. Please upload a JPG, PNG, or WEBP image.' });
        return;
      }

      // Strip data URL prefix if client accidentally included it
      const cleanedBase64 = imageBase64.replace(/^data:image\/[a-zA-Z+]+;base64,/, '').replace(/\s+/g, '');
      if (!cleanedBase64 || !/^[A-Za-z0-9+/=]+$/.test(cleanedBase64)) {
        res.status(400).json({ error: 'The uploaded image data appears invalid or corrupted.' });
        return;
      }

      const byteLength = Buffer.byteLength(cleanedBase64, 'base64');
      if (byteLength === 0) {
        res.status(400).json({ error: 'The uploaded image file is empty.' });
        return;
      }
      if (byteLength > MAX_IMAGE_BYTES) {
        res.status(413).json({ error: 'Image is too large. Please choose a photo smaller than 8 MB.' });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'The Gemini API key is not configured on the server yet. Please add GEMINI_API_KEY in Settings > Secrets and try again.',
        });
        return;
      }

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction: PLANT_ANALYSIS_SYSTEM_INSTRUCTION,
        input: [
          {
            type: 'image',
            mime_type: normalizedMime,
            data: cleanedBase64,
          },
          {
            type: 'text',
            text: PLANT_ANALYSIS_USER_PROMPT,
          },
        ],
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: ANALYSIS_RESPONSE_SCHEMA,
        },
        store: false,
      });

      const outputText = interaction.output_text?.trim();
      if (!outputText) {
        res.status(502).json({
          error: 'The AI model returned an empty response. Please try again with a clearer leaf photo.',
        });
        return;
      }

      let parsed: Record<string, unknown>;
      try {
        parsed = JSON.parse(outputText) as Record<string, unknown>;
      } catch {
        res.status(502).json({
          error: 'Could not parse the structured analysis response from Gemini. Please retry.',
        });
        return;
      }

      const analysis = sanitizeAnalysisPayload(parsed);
      res.json({
        analysis,
        model: 'gemini-helium',
        analyzedAt: new Date().toISOString(),
      });
    } catch (err: unknown) {
      const errorObj = err as { status?: number; message?: string };
      const status = typeof errorObj?.status === 'number' ? errorObj.status : 500;
      const message = errorObj?.message || 'Unexpected error while analyzing the image.';

      if (status === 400 && /API_KEY/i.test(message)) {
        res.status(400).json({
          error: 'Invalid Gemini API key. Please check GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }
      if (status === 403 || /PERMISSION_DENIED/i.test(message)) {
        res.status(403).json({
          error: 'Access denied by Gemini API. Please verify your API key permissions in Settings > Secrets.',
        });
        return;
      }
      if (status === 429 || /RESOURCE_EXHAUSTED/i.test(message)) {
        res.status(429).json({
          error: 'Gemini API rate limit or quota reached. Please wait a moment and try again.',
        });
        return;
      }

      console.error('Error in /api/analyze:', message);
      res.status(status >= 400 && status < 600 ? status : 500).json({
        error: 'Unable to analyze this image right now. Please try again shortly.',
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PlantCare AI server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
