import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { GoogleGenAI } from '@google/genai';
import path from 'path';
import { fileURLToPath } from 'url';

const app = express();
const port = process.env.PORT || 8080;

// Basic security & parsing
app.use(cors({ origin: 'http://localhost:8080', methods: ['GET','POST'] }));
app.use(express.json({ limit: '1mb' }));

// Simple rate limit
const limiter = rateLimit({ windowMs: 60 * 1000, max: 30 });
app.use('/api/', limiter);

// Initialize Gemini
const ai = new GoogleGenAI({});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, model: 'gemini-2.5-flash' });
});

// POST /api/ask { prompt: "..." }
app.post('/api/ask', async (req, res) => {
  try {
    const { prompt } = req.body || {};
    if (!prompt || typeof prompt !== 'string') {
      return res.status(400).json({ error: 'Missing or invalid "prompt" string.' });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt
    });

    const text = response?.text ?? '';
    return res.json({ text });
  } catch (err) {
    console.error('Gemini error:', err?.response?.data || err?.message || err);
    return res.status(500).json({ error: 'Gemini request failed.' });
  }
});

// Serve client
const __dirname = path.dirname(fileURLToPath(import.meta.url));
app.use('/', express.static(path.join(__dirname, '../client')));

app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});