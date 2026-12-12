import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const isProduction = process.env.NODE_ENV === 'production';

function createGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function createTtsClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const ai = createGeminiClient();
const ttsAi = createTtsClient();

const ttsCache = new Map<string, string>();

const SUBJECT_NAMES: Record<string, string> = {
  english: 'Inglés escolar y cotidiano',
  french: 'Francés divertido',
  german: 'Alemán divertido',
  chinese: 'Chino mandarín (con caracteres y pinyin)',
  spanish_reading: 'Lectura creativa en español y comprensión',
  math: 'Matemáticas visuales y cálculo',
  logic: 'Juegos de lógica, patrones y deducción',
  science_universe: 'Universo, ciencia y naturaleza',
  money_kids: 'Educación financiera para niños: ahorro, compras responsables y pequeñas inversiones',
};

const app = express();
app.use(express.json({ limit: '12mb' }));

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true, hasGemini: Boolean(process.env.GEMINI_API_KEY) });
});

app.post('/api/gemini/transcribe', async (req: Request, res: Response) => {
  if (!ai) {
    res.status(503).json({
      error: 'El servicio de IA requiere configurar GEMINI_API_KEY en el servidor.',
    });
    return;
  }

  const { audioBase64, mimeType } = req.body as {
    audioBase64?: string;
    mimeType?: string;
  };

  if (!audioBase64 || typeof audioBase64 !== 'string' || audioBase64.length > 12_000_000) {
    res.status(400).json({ error: 'Audio inválido o demasiado grande.' });
    return;
  }

  const safeMime =
    typeof mimeType === 'string' && mimeType.startsWith('audio/')
      ? mimeType.split(';')[0]
      : 'audio/webm';

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-transcribe',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: safeMime,
              data: audioBase64,
            },
          },
          {
            text: 'Transcribe con precisión esta nota de voz de un padre o madre explicando qué quiere que practiquen sus hijos hoy. Responde únicamente con la transcripción limpia en el idioma hablado.',
          },
        ],
      },
    });

    const transcript = (response.text ?? '').trim();
    if (!transcript) {
      res.status(422).json({ error: 'No se pudo detectar voz clara en la grabación.' });
      return;
    }
    res.json({ transcript });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al transcribir el audio.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/gemini/personalize', async (req: Request, res: Response) => {
  if (!ai) {
    res.status(503).json({
      error: 'El servicio de IA requiere configurar GEMINI_API_KEY en el servidor.',
    });
    return;
  }

  const { instruction, childName, childAge, level, subject, kind } = req.body as {
    instruction?: string;
    childName?: string;
    childAge?: number;
    level?: string;
    subject?: string;
    kind?: 'story' | 'quiz_adventure';
  };

  if (!instruction || typeof instruction !== 'string' || instruction.trim().length < 3) {
    res.status(400).json({ error: 'Describe o dicta lo que quieres personalizar.' });
    return;
  }

  const safeAge = Number.isFinite(childAge) ? Math.min(12, Math.max(4, Number(childAge))) : 5;
  const safeName = typeof childName === 'string' && childName.trim() ? childName.trim().slice(0, 40) : 'Peque';
  const safeSubject = typeof subject === 'string' && SUBJECT_NAMES[subject] ? subject : 'english';
  const safeKind = kind === 'quiz_adventure' ? 'quiz_adventure' : 'story';

  const systemPrompt =
    safeAge <= 5
      ? `Eres un creador mágico de cuentos y juegos educativos estilo Smart Kids y "La Ley de Murphy" (humor simpático para niños, sorpresas divertidas donde algo cómico ocurre antes de resolver el reto). Creas contenido para ${safeName}, de ${safeAge} años (Infantil 5 años). Usa frases cortas, cálidas, vocabulario muy claro, emojis expresivos y preguntas visuales fáciles.`
      : `Eres un creador creativo de aventuras educativas estilo Smart Kids y "La Ley de Murphy" (giros ingeniosos y humor blanco que despiertan curiosidad). Creas contenido para ${safeName}, de ${safeAge} años (Primaria 7 años). Usa retos estimulantes, vocabulario rico, lectura fluida y preguntas variadas.`;

  const userPrompt = `Instrucción del padre/madre: "${instruction.trim().slice(0, 800)}"
Materia principal: ${SUBJECT_NAMES[safeSubject]} (${safeSubject})
Formato deseado: ${safeKind === 'story' ? 'Cuento interactivo de 5 escenas con humor y una decisión/pregunta en cada escena' : 'Aventura de 5 retos variados y creativos (sin repetir la misma mecánica)'}.
Si incluye idiomas extranjeros (inglés, francés, alemán o chino), incluye la palabra o frase exacta en "spokenText" y su código de idioma en "spokenLang" ('en-US', 'fr-FR', 'de-DE', 'zh-CN' o 'es-ES') para que el niño pueda escuchar la pronunciación nativa.
Genera exactamente 5 items.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: 'Título atractivo y corto (máx 80 caracteres).' },
            summary: { type: Type.STRING, description: 'Resumen amigable para padres y niños (máx 200 caracteres).' },
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  prompt: { type: Type.STRING, description: 'Narración de la escena o reto en español claro.' },
                  spokenText: { type: Type.STRING, description: 'Palabra o frase clave a pronunciar en audio (opcional).' },
                  spokenLang: { type: Type.STRING, description: 'Código BCP-47: en-US, fr-FR, de-DE, zh-CN, o es-ES.' },
                  visualEmoji: { type: Type.STRING, description: '1 o 2 emojis ilustrativos.' },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: 'Exactamente 3 opciones claras de respuesta.',
                  },
                  correctIndex: { type: Type.INTEGER, description: 'Índice 0, 1 o 2 de la respuesta correcta.' },
                  funTwist: { type: Type.STRING, description: 'Toque gracioso tipo Ley de Murphy o dato curioso de la escena.' },
                  encouragement: { type: Type.STRING, description: 'Celebración alegre al acertar.' },
                },
                required: ['prompt', 'visualEmoji', 'options', 'correctIndex', 'funTwist', 'encouragement'],
              },
            },
          },
          required: ['title', 'summary', 'items'],
        },
      },
    });

    const raw = (response.text ?? '{}').trim();
    const parsed = JSON.parse(raw) as {
      title: string;
      summary: string;
      items: Array<{
        prompt: string;
        spokenText?: string;
        spokenLang?: string;
        visualEmoji: string;
        options: string[];
        correctIndex: number;
        funTwist: string;
        encouragement: string;
      }>;
    };

    const sanitizedItems = (parsed.items ?? []).slice(0, 6).map((item) => ({
      prompt: String(item.prompt ?? '').slice(0, 350),
      spokenText: item.spokenText ? String(item.spokenText).slice(0, 160) : '',
      spokenLang: item.spokenLang ? String(item.spokenLang).slice(0, 10) : 'es-ES',
      visualEmoji: String(item.visualEmoji || '🌟').slice(0, 12),
      options: (Array.isArray(item.options) ? item.options : ['Sí', 'No', 'Tal vez'])
        .slice(0, 4)
        .map((o) => String(o).slice(0, 80)),
      correctIndex: Math.max(0, Math.min(2, Number(item.correctIndex) || 0)),
      funTwist: String(item.funTwist ?? '').slice(0, 220),
      encouragement: String(item.encouragement ?? '¡Genial!').slice(0, 160),
    }));

    res.json({
      title: String(parsed.title || 'Aventura Personalizada').slice(0, 110),
      summary: String(parsed.summary || 'Actividad creada a medida para ti.').slice(0, 350),
      subject: safeSubject,
      level: level === 'primaria-7' ? 'primaria-7' : 'infantil-5',
      kind: safeKind,
      items: sanitizedItems,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error generando actividad personalizada.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/gemini/dynamic-round', async (req: Request, res: Response) => {
  if (!ai) {
    res.status(503).json({
      error: 'El servicio de IA requiere configurar GEMINI_API_KEY en el servidor.',
    });
    return;
  }

  const { subject, childName, childAge, recentTopics, parentVoiceNote, category } = req.body as {
    subject?: string;
    childName?: string;
    childAge?: number;
    recentTopics?: string[];
    parentVoiceNote?: string;
    category?: string;
  };

  const safeSubject = typeof subject === 'string' && SUBJECT_NAMES[subject] ? subject : 'english';
  const safeAge = Number.isFinite(childAge) ? Math.min(12, Math.max(4, Number(childAge))) : 5;
  const safeName = typeof childName === 'string' && childName.trim() ? childName.trim().slice(0, 40) : 'Explorador';
  const avoidList = Array.isArray(recentTopics) ? recentTopics.slice(0, 10).join(', ') : '';

  const schoolContext =
    safeAge <= 5 && safeSubject === 'english'
      ? `Para 5 años primer trimestre usa el currículo escolar:
      Story 1: colores (brown, red, yellow, blue, green, purple, white, black, gold), animales (bear, bird, duck, horse, frog, cat, dog, sheep, fish), "What do you see? I see a..."
      Story 2: cara (eyes, nose, mouth, ears, hair, teeth), big/small/long, "Go away!"
      Story 3: días de la semana (Monday..Sunday), comida (apple, pear, plum, strawberry, orange, cupcake, ice cream, watermelon, cheese, lollipop), "How many?"
      Story 4: naturaleza (tree, stick, river, snow, fire, home, family, swan), acciones (run, fly, swim, fall, help, save).`
      : '';

  const langCodeMap: Record<string, string> = {
    english: 'en-US',
    french: 'fr-FR',
    german: 'de-DE',
    chinese: 'zh-CN',
    spanish_reading: 'es-ES',
    math: 'es-ES',
    logic: 'es-ES',
    science_universe: 'es-ES',
  };

  const prompt = `Genera una ronda fresca de 4 desafíos MUY VARIADOS para ${safeName} (${safeAge} años) en la materia: ${SUBJECT_NAMES[safeSubject]}.
${category && category !== 'all' ? `CATEGORÍA OBLIGATORIA: ${category} (enfoca todas las preguntas exclusivamente en esta categoría organizada: numbers=números, days=días de la semana, months=meses/estaciones, colors=colores, animals=animales, food=comida/frutas, face_actions=cara y acciones, space=espacio).` : ''}
${schoolContext}
${parentVoiceNote ? `Referencia especial de sus padres: "${parentVoiceNote.slice(0, 400)}"` : ''}
${avoidList ? `EVITA repetir exactamente estas preguntas/temas recientes: ${avoidList}.` : ''}
Reglas de variedad:
- Alterna distintos tipos de reto: escuchar/identificar palabra, mini-acertijo con humor, conteo o secuencia visual, situación cotidiana o dato asombroso.
- Para idiomas, incluye "targetPhrase" (en el idioma extranjero), "translationEs" (en español para ayudar al padre), "phoneticHint" (guía fácil de pronunciación o pinyin), y "targetLang": "${langCodeMap[safeSubject] || 'es-ES'}".
- Exactamente 3 o 4 opciones por pregunta con emojis distintos.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction:
          'Eres un diseñador pedagógico creativo para niños de 5 y 7 años. Creas retos frescos, divertidos, nada repetitivos, con humor cálido y explicaciones claras en español.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            challenges: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  topicTag: { type: Type.STRING },
                  questionEs: { type: Type.STRING },
                  targetPhrase: { type: Type.STRING },
                  phoneticHint: { type: Type.STRING },
                  translationEs: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        label: { type: Type.STRING },
                        emoji: { type: Type.STRING },
                      },
                      required: ['label', 'emoji'],
                    },
                  },
                  correctIndex: { type: Type.INTEGER },
                  funExplanation: { type: Type.STRING },
                },
                required: ['topicTag', 'questionEs', 'options', 'correctIndex', 'funExplanation'],
              },
            },
          },
          required: ['challenges'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim()) as {
      challenges?: Array<{
        topicTag: string;
        questionEs: string;
        targetPhrase?: string;
        phoneticHint?: string;
        translationEs?: string;
        options: Array<{ label: string; emoji: string }>;
        correctIndex: number;
        funExplanation: string;
      }>;
    };

    const targetLang = (langCodeMap[safeSubject] || 'es-ES') as
      | 'en-US'
      | 'fr-FR'
      | 'de-DE'
      | 'zh-CN'
      | 'es-ES';

    const challenges = (parsed.challenges ?? []).slice(0, 4).map((ch, idx) => {
      const opts = (ch.options ?? []).slice(0, 4).map((opt, oIdx) => ({
        id: `opt-${idx}-${oIdx}`,
        label: String(opt.label || 'Opción').slice(0, 80),
        emoji: String(opt.emoji || '✨').slice(0, 8),
      }));
      const safeCorrect = Math.max(0, Math.min(opts.length - 1, Number(ch.correctIndex) || 0));
      return {
        id: `ai-${Date.now()}-${idx}`,
        mechanic: ch.targetPhrase ? 'listen_pick' : 'picture_choice',
        subject: safeSubject,
        topicTag: String(ch.topicTag || 'Misión creativa').slice(0, 40),
        questionEs: String(ch.questionEs || '').slice(0, 260),
        targetPhrase: ch.targetPhrase ? String(ch.targetPhrase).slice(0, 120) : undefined,
        targetLang,
        phoneticHint: ch.phoneticHint ? String(ch.phoneticHint).slice(0, 120) : undefined,
        translationEs: ch.translationEs ? String(ch.translationEs).slice(0, 120) : undefined,
        options: opts,
        correctOptionId: opts[safeCorrect]?.id ?? opts[0]?.id ?? 'opt-0-0',
        funExplanation: String(ch.funExplanation || '¡Excelente descubrimiento!').slice(0, 220),
      };
    });

    res.json({ challenges });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error generando nueva ronda.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/gemini/evaluate-pronunciation', async (req: Request, res: Response) => {
  if (!ai) {
    res.status(503).json({
      error: 'El servicio de IA requiere configurar GEMINI_API_KEY en el servidor.',
    });
    return;
  }

  const { audioBase64, mimeType, targetPhrase, targetLang, childAge } = req.body as {
    audioBase64?: string;
    mimeType?: string;
    targetPhrase?: string;
    targetLang?: string;
    childAge?: number;
  };

  if (!audioBase64 || typeof audioBase64 !== 'string' || audioBase64.length > 8_000_000) {
    res.status(400).json({ error: 'Grabación inválida o demasiado larga.' });
    return;
  }
  if (!targetPhrase || typeof targetPhrase !== 'string') {
    res.status(400).json({ error: 'Falta la palabra objetivo.' });
    return;
  }

  const safeMime =
    typeof mimeType === 'string' && mimeType.startsWith('audio/')
      ? mimeType.split(';')[0]
      : 'audio/webm';
  const safeAge = Number.isFinite(childAge) ? Math.min(12, Math.max(4, Number(childAge))) : 5;

  try {
    const transcribeRes = await ai.models.generateContent({
      model: 'gemini-3.5-transcribe',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: safeMime,
              data: audioBase64,
            },
          },
          {
            text: `A young child (age ${safeAge}) is practicing pronouncing the ${targetLang || 'en-US'} word/phrase: "${targetPhrase}". Transcribe literally what you hear in the audio without forcing corrections. If only silence or noise is heard, reply exactly: [SILENCIO].`,
          },
        ],
      },
    });

    const heardText = (transcribeRes.text ?? '').trim();

    if (!heardText || heardText === '[SILENCIO]') {
      res.json({
        heardText: '',
        score: 20,
        stars: 1,
        isPass: false,
        feedbackEs: 'No pasa nada, no te oímos bien. ¡Acércate un poquito al micrófono e inténtalo otra vez!',
      });
      return;
    }

    const evalRes = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Evalúa la pronunciación infantil de forma amable y precisa (como la app Super Chinese para niños).
Palabra objetivo (${targetLang || 'en-US'}): "${targetPhrase}"
Lo que dijo el niño (edad ${safeAge} años): "${heardText}"
Ten en cuenta variaciones fonéticas naturales de niños hispanohablantes pequeños aprendiendo idiomas. Si es muy parecido o correcto, da entre 80 y 100 puntos. Si es parcial, entre 55 y 78. Si dijo otra palabra o muy distinto, entre 25 y 52 y dile con cariño "No pasa nada..." en español.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER, description: 'Puntuación de 0 a 100.' },
            stars: { type: Type.INTEGER, description: '1, 2 o 3 estrellas.' },
            isPass: { type: Type.BOOLEAN, description: 'true si score >= 60.' },
            feedbackEs: { type: Type.STRING, description: 'Mensaje corto, cariñoso y motivador en español (máx 140 caracteres).' },
          },
          required: ['score', 'stars', 'isPass', 'feedbackEs'],
        },
      },
    });

    const parsed = JSON.parse((evalRes.text ?? '{}').trim()) as {
      score?: number;
      stars?: number;
      isPass?: boolean;
      feedbackEs?: string;
    };

    const score = Math.max(0, Math.min(100, Number(parsed.score) || 50));
    const stars = Math.max(1, Math.min(3, Number(parsed.stars) || (score >= 80 ? 3 : score >= 55 ? 2 : 1)));
    const isPass = typeof parsed.isPass === 'boolean' ? parsed.isPass : score >= 60;

    res.json({
      heardText,
      score,
      stars,
      isPass,
      feedbackEs: String(
        parsed.feedbackEs ||
          (isPass
            ? '¡Súper pronunciación! ¡Sigue repitiendo!'
            : 'No pasa nada, ¡escucha otra vez y repítelo despacito!'),
      ).slice(0, 180),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error evaluando pronunciación.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/gemini/tts', async (req: Request, res: Response) => {
  if (!ttsAi) {
    res.status(503).json({
      error: 'TTS requiere GEMINI_API_KEY configurada en el servidor.',
    });
    return;
  }

  const { text, language, voiceName } = req.body as {
    text?: string;
    language?: string;
    voiceName?: string;
  };

  if (!text || typeof text !== 'string' || text.trim().length === 0 || text.length > 350) {
    res.status(400).json({ error: 'Texto inválido para audio.' });
    return;
  }

  const cleanText = text.trim();
  const safeVoice = ['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr'].includes(String(voiceName))
    ? String(voiceName)
    : 'Kore';
  const safeLang = typeof language === 'string' ? language : 'en-US';
  const cacheKey = `${safeLang}:${safeVoice}:${cleanText}`;

  const cached = ttsCache.get(cacheKey);
  if (cached) {
    res.json({ audioBase64: cached, mimeType: 'audio/wav' });
    return;
  }

  const styleMap: Record<string, string> = {
    'en-US': 'Warm, cheerful, crystal-clear native English children teacher speaking slowly and expressively',
    'fr-FR': 'Warm, cheerful, crystal-clear native French children teacher speaking clearly',
    'de-DE': 'Warm, cheerful, crystal-clear native German children teacher speaking clearly',
    'zh-CN': 'Warm, cheerful, crystal-clear native Mandarin Chinese children teacher pronouncing tones clearly',
    'es-ES': 'Warm, cheerful, playful Spanish children storyteller speaking warmly',
  };

  try {
    const response = await ttsAi.models.generateContent({
      model: 'gemini-3.8-flash-lite-tts',
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: cleanText,
              speechMetadata: {
                style: styleMap[safeLang] || styleMap['es-ES'],
              },
            },
          ],
        },
      ],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: safeVoice },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      res.status(502).json({ error: 'No se recibió audio del modelo.' });
      return;
    }

    if (ttsCache.size >= 150) {
      const oldestKey = ttsCache.keys().next().value;
      if (oldestKey) ttsCache.delete(oldestKey);
    }
    ttsCache.set(cacheKey, base64Audio);

    res.json({ audioBase64: base64Audio, mimeType: 'audio/wav' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error generando pronunciación.';
    res.status(500).json({ error: message });
  }
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Mundo Curioso server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
