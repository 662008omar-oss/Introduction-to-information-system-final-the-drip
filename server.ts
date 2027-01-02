import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type GraderQuestionType = 'essay' | 'tf' | 'mcq' | 'completion';
type GraderStatus = 'correct' | 'partial' | 'incorrect';

interface GradePayload {
  questionType?: GraderQuestionType;
  question?: string;
  modelAnswer?: string;
  model_answer?: string;
  studentAnswer?: string;
  student_answer?: string;
}

interface StrictGradeResponse {
  status: GraderStatus;
  score: number;
  matched_points: string[];
  missing_or_wrong_points: string[];
  feedback_ar: string;
}

interface GradeApiResult extends StrictGradeResponse {
  statusLabel: string;
  requiredAction: string;
  gradedBy: 'deterministic' | 'ai';
}

const VALID_TYPES = new Set<GraderQuestionType>(['essay', 'tf', 'mcq', 'completion']);

function normalizeText(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '') // Arabic diacritics
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[.,;:!?،؛؟"'`()\[\]{}\-_/\\]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isObviousGibberish(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  // Contains no letters (Arabic/Latin) and no digits
  const lettersOrDigits = trimmed.replace(/[^\p{L}\p{N}]/gu, '');
  if (lettersOrDigits.length === 0) return true;
  // Very short single-char/repeated junk like "aaa", "سسسس", "111"
  const uniqueChars = new Set(lettersOrDigits.toLowerCase().split(''));
  if (lettersOrDigits.length >= 3 && uniqueChars.size === 1) return true;
  if (lettersOrDigits.length < 2) return true;
  return false;
}

function parseTrueFalse(raw: string): boolean | null {
  const n = normalizeText(raw);
  if (
    ['true', 't', 'صح', 'صحيح', 'صحيحه', 'صواب', 'نعم', 'yes', '1', '✓', '✅'].includes(n) ||
    n.startsWith('صح ') ||
    n.startsWith('true ')
  ) {
    return true;
  }
  if (
    ['false', 'f', 'خطا', 'غلط', 'لا', 'no', '0', '✗', '❌'].includes(n) ||
    n.startsWith('خطا ') ||
    n.startsWith('غلط ') ||
    n.startsWith('false ')
  ) {
    return false;
  }
  return null;
}

function extractMcqOptionKey(raw: string): string | null {
  const n = normalizeText(raw);
  const arMap: Record<string, string> = { أ: 'a', ا: 'a', ب: 'b', ج: 'c', د: 'd' };
  const exact = n.match(/^(?:option|choice|answer|الاجابه|الاختيار)?\s*([a-dأابجد])$/i);
  if (exact) {
    const k = exact[1].toLowerCase();
    return arMap[k] ?? k;
  }
  const leading = n.match(/^([a-dأابجد])\s+(?:.+)$/i);
  if (leading) {
    const k = leading[1].toLowerCase();
    return arMap[k] ?? k;
  }
  return null;
}

function statusLabelFor(status: GraderStatus): string {
  if (status === 'correct') return '✅ صح';
  if (status === 'partial') return '⚠️ متقاربة - أعد الصياغة';
  return '❌ غلط';
}

function gradeObjectiveStrict(
  type: Exclude<GraderQuestionType, 'essay'>,
  modelAnswer: string,
  studentAnswer: string,
): GradeApiResult {
  const normModel = normalizeText(modelAnswer);
  const normStudent = normalizeText(studentAnswer);

  if (!normStudent) {
    return {
      status: 'incorrect',
      statusLabel: statusLabelFor('incorrect'),
      score: 0,
      matched_points: [],
      missing_or_wrong_points: [`الإجابة المطلوبة: ${modelAnswer.trim()}`],
      feedback_ar: 'لم يتم إدخال إجابة من الطالب.',
      requiredAction: 'اكتب الإجابة المطلوبة وفق نموذج الإجابة ثم أعد التصحيح.',
      gradedBy: 'deterministic',
    };
  }

  let matched = false;
  let feedback = '';

  if (type === 'tf') {
    const mBool = parseTrueFalse(modelAnswer);
    const sBool = parseTrueFalse(studentAnswer);
    if (mBool !== null && sBool !== null) {
      matched = mBool === sBool;
      feedback = matched
        ? `إجابة الطالب مطابقة تماماً لنموذج الإجابة (${mBool ? 'صح / True' : 'خطأ / False'}).`
        : `إجابة الطالب (${sBool ? 'صح / True' : 'خطأ / False'}) تخالف نموذج الإجابة (${mBool ? 'صح / True' : 'خطأ / False'}).`;
    } else {
      matched = normModel === normStudent;
      feedback = matched
        ? 'إجابة الطالب مطابقة حرفياً لنموذج الإجابة.'
        : 'إجابة الطالب تخالف صيغة النموذج (صح أو خطأ).';
    }
  } else if (type === 'mcq') {
    const mKey = extractMcqOptionKey(modelAnswer);
    const sKey = extractMcqOptionKey(studentAnswer);
    if (normModel === normStudent) {
      matched = true;
      feedback = 'إجابة الطالب مطابقة تماماً للاختيار الصحيح في النموذج.';
    } else if (mKey && sKey && mKey === sKey) {
      matched = true;
      feedback = `تم اختيار الحرف الصحيح (${mKey.toUpperCase()}) المطابق لنموذج الإجابة.`;
    } else if (mKey && !sKey) {
      const strippedModel = normModel
        .replace(/^(?:option|choice|answer|الاجابه|الاختيار)?\s*[a-dأابجد]\s*/i, '')
        .trim();
      matched = Boolean(strippedModel) && strippedModel === normStudent;
      feedback = matched
        ? 'نص الاختيار مطابق تماماً للإجابة الصحيحة في النموذج.'
        : 'الاختيار المقدم مخالف للإجابة الصحيحة في النموذج (التصحيح صارم في الاختيار من متعدد).';
    } else {
      matched = false;
      feedback = 'إجابة الطالب تخالف الاختيار الصحيح في نموذج الإجابة.';
    }
  } else {
    // completion
    const aliases = modelAnswer
      .split(/\s*[|\/]\s*/)
      .map((part) => normalizeText(part))
      .filter(Boolean);
    matched = aliases.includes(normStudent) || normModel === normStudent;
    feedback = matched
      ? 'إجابة الإكمال مطابقة تماماً للمصطلح أو القيمة المطلوبة في النموذج.'
      : 'إجابة الإكمال غير مطابقة حرفياً للنموذج (لا توجد حالة متقاربة في الإكمال المباشر).';
  }

  return matched
    ? {
        status: 'correct',
        statusLabel: statusLabelFor('correct'),
        score: 100,
        matched_points: [studentAnswer.trim()],
        missing_or_wrong_points: [],
        feedback_ar: feedback,
        requiredAction: 'لا يوجد — إجابة كاملة وصحيحة.',
        gradedBy: 'deterministic',
      }
    : {
        status: 'incorrect',
        statusLabel: statusLabelFor('incorrect'),
        score: 0,
        matched_points: [],
        missing_or_wrong_points: [`الإجابة الصحيحة وفق النموذج: ${modelAnswer.trim()}`],
        feedback_ar: feedback,
        requiredAction: `الإجابة الصحيحة وفق النموذج هي: «${modelAnswer.trim()}».`,
        gradedBy: 'deterministic',
      };
}

const ESSAY_SYSTEM_INSTRUCTION = `مصحح آلي صارم وعادل لأسئلة الامتحانات المقالية (عربي/إنجليزي). ممنوع إعطاء "correct" لكلام عام أو قصير أو عشوائي أو ناقص نقطة أساسية.
الخطوات:
1) قسّم model_answer إلى عناصر/نقاط أساسية محددة.
2) إذا كانت student_answer فارغة أو عشوائية أو بلا معلومة علمية مرتبطة: status="incorrect", score=0, matched_points=[].
3) قارن كل عنصر على حدة: اذكر الصحيح في matched_points، والناقص أو الخاطئ في missing_or_wrong_points (حتى 4 نقاط قصيرة لكل قائمة).
4) احسب score = نسبة العناصر الصحيحة من الإجمالي (0–100) ناقص أي خطأ جوهري.
5) الحدود: "correct" إذا score>=80 بلا خطأ يقلب المعنى؛ "partial" إذا 40–79؛ "incorrect" إذا <40 أو المعنى خاطئ/معاكس.
قيّم المعنى بأي لغة (عربي/إنجليزي)، واكتب القوائم وfeedback_ar بالعربية المختصرة (جملة واحدة).
أرجع JSON خام فقط بدون أي شرح أو علامات markdown:
{"status":"correct|partial|incorrect","score":0,"matched_points":[],"missing_or_wrong_points":[],"feedback_ar":""}`;

let cachedAiClient: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  if (!cachedAiClient) {
    cachedAiClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return cachedAiClient;
}

function enforceEssayThreshold(rawStatus: string, rawScore: number): GraderStatus {
  const score = Math.max(0, Math.min(100, Math.round(rawScore)));
  // Never allow "correct" if score < 80, and never allow "partial" if score < 40.
  // Also honor if model explicitly downgraded to incorrect/partial due to a critical contradiction.
  if (score < 40 || rawStatus === 'incorrect') return 'incorrect';
  if (score < 80 || rawStatus === 'partial') return 'partial';
  return 'correct';
}

function sanitizeStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .map((item) => (typeof item === 'string' ? item.trim() : ''))
    .filter(Boolean)
    .slice(0, 12);
}

function extractJsonObject(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start !== -1 && end !== -1 && end > start) {
    return cleaned.slice(start, end + 1);
  }
  return cleaned;
}

const gradeCache = new Map<string, GradeApiResult>();
const MAX_CACHE_ENTRIES = 150;
const GRADE_TIMEOUT_MS = 4900;

function makeCacheKey(question: string, modelAnswer: string, studentAnswer: string): string {
  return `${normalizeText(question)}||${normalizeText(modelAnswer)}||${normalizeText(studentAnswer)}`;
}

function setCachedGrade(key: string, value: GradeApiResult): void {
  if (gradeCache.size >= MAX_CACHE_ENTRIES) {
    const firstKey = gradeCache.keys().next().value;
    if (firstKey !== undefined) gradeCache.delete(firstKey);
  }
  gradeCache.set(key, value);
}

async function startServer() {
  // Pre-warm Gemini client to eliminate cold initialization on the first essay grade
  getAiClient();
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/grade', async (req: Request, res: Response) => {
    try {
      const body = req.body as GradePayload;
      const questionType: GraderQuestionType = body.questionType ?? 'essay';
      const question = typeof body.question === 'string' ? body.question.trim() : '';
      const modelAnswer =
        typeof body.modelAnswer === 'string'
          ? body.modelAnswer.trim()
          : typeof body.model_answer === 'string'
            ? body.model_answer.trim()
            : '';
      const studentAnswer =
        typeof body.studentAnswer === 'string'
          ? body.studentAnswer.trim()
          : typeof body.student_answer === 'string'
            ? body.student_answer.trim()
            : '';

      if (!VALID_TYPES.has(questionType)) {
        res.status(400).json({ error: 'نوع السؤال غير صالح.' });
        return;
      }
      if (!question || !modelAnswer || !studentAnswer) {
        res.status(400).json({
          error: 'يرجى إدخال السؤال وإجابة النموذج وإجابة الطالب جميعاً.',
        });
        return;
      }
      if (question.length > 6000 || modelAnswer.length > 10000 || studentAnswer.length > 10000) {
        res.status(400).json({ error: 'النص المدخل أطول من الحد المسموح به.' });
        return;
      }

      // 1) Objective questions: strictly deterministic, NO "partial" state ever.
      if (questionType !== 'essay') {
        const result = gradeObjectiveStrict(questionType, modelAnswer, studentAnswer);
        res.json(result);
        return;
      }

      // 2) Essay step 2 guard: empty/gibberish/meaningless input -> instant 0% incorrect.
      if (isObviousGibberish(studentAnswer)) {
        const instant: GradeApiResult = {
          status: 'incorrect',
          statusLabel: statusLabelFor('incorrect'),
          score: 0,
          matched_points: [],
          missing_or_wrong_points: [
            'لم تتضمن إجابة الطالب أي معلومة علمية مرتبطة بإجابة النموذج.',
          ],
          feedback_ar:
            'إجابة الطالب فارغة أو عبارة عن حروف/رموز غير مفهومة لا تحتوي على أي محتوى علمي مرتبط بالسؤال.',
          requiredAction:
            'اكتب إجابة علمية واضحة ومفهومة تغطي العناصر الأساسية في إجابة النموذج ثم أعد المحاولة.',
          gradedBy: 'deterministic',
        };
        res.json(instant);
        return;
      }

      // 3) Check in-memory cache for instant (<5ms) repeat grading
      const cacheKey = makeCacheKey(question, modelAnswer, studentAnswer);
      const cached = gradeCache.get(cacheKey);
      if (cached) {
        res.json(cached);
        return;
      }

      // 4) Essay questions: fast (<5s) strict 5-step evaluation via server-side Gemini Interactions API
      const ai = getAiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'مفتاح خدمة التصحيح الذكي غير مهيأ على الخادم لتقييم الأسئلة المقالية. تحقق من إعدادات GEMINI_API_KEY في لوحة Secrets.',
        });
        return;
      }

      const payloadText = JSON.stringify({
        question,
        model_answer: modelAnswer,
        student_answer: studentAnswer,
      });

      let timeoutId: ReturnType<typeof setTimeout> | undefined;
      const interaction = await Promise.race([
        ai.interactions.create({
          model: 'gemini-3.5-flash-lite',
          input: payloadText,
          system_instruction: ESSAY_SYSTEM_INSTRUCTION,
          generation_config: { thinking_level: 'minimal' },
          store: false,
        }),
        new Promise<never>((_, reject) => {
          timeoutId = setTimeout(() => {
            reject(new Error('GRADE_TIMEOUT'));
          }, GRADE_TIMEOUT_MS);
        }),
      ]).finally(() => {
        if (timeoutId) clearTimeout(timeoutId);
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({
          error: 'لم يُرجع نموذج التصحيح استجابة صالحة. حاول مرة أخرى.',
        });
        return;
      }

      const parsed = JSON.parse(extractJsonObject(rawText)) as Partial<StrictGradeResponse>;
      const score = Math.max(
        0,
        Math.min(100, Math.round(typeof parsed.score === 'number' ? parsed.score : 0)),
      );
      const status = enforceEssayThreshold(
        typeof parsed.status === 'string' ? parsed.status : 'incorrect',
        score,
      );
      const matched_points = sanitizeStringArray(parsed.matched_points);
      const missing_or_wrong_points = sanitizeStringArray(parsed.missing_or_wrong_points);
      const feedback_ar =
        typeof parsed.feedback_ar === 'string' && parsed.feedback_ar.trim()
          ? parsed.feedback_ar.trim()
          : 'تمت مقارنة إجابة الطالب بالعناصر الأساسية في إجابة النموذج.';

      const requiredAction =
        status === 'correct'
          ? missing_or_wrong_points.length > 0
            ? `إجابة صحيحة وكافية؛ ويمكنك أيضاً إضافة: ${missing_or_wrong_points.join('، ')}.`
            : 'لا يوجد — إجابة شاملة ومطابقة لإجابة النموذج.'
          : missing_or_wrong_points.length > 0
            ? `استكمل أو صحّح النقاط التالية: ${missing_or_wrong_points.join('، ')}.`
            : 'أعد صياغة إجابتك لتغطية الأفكار الأساسية في إجابة النموذج بدقة.';

      const result: GradeApiResult = {
        status,
        statusLabel: statusLabelFor(status),
        score,
        matched_points,
        missing_or_wrong_points,
        feedback_ar,
        requiredAction,
        gradedBy: 'ai',
      };

      setCachedGrade(cacheKey, result);
      res.json(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'حدث خطأ أثناء تصحيح السؤال.';
      if (message === 'GRADE_TIMEOUT') {
        res.status(504).json({
          error: 'استغرق التصحيح أكثر من 5 ثوانٍ بسبب بطء الاتصال بالخدمة. اضغط تصحيح مرة أخرى.',
        });
        return;
      }
      console.error('[/api/grade] error:', message);
      res.status(500).json({
        error: 'تعذّر إتمام التصحيح في الوقت الحالي. تأكد من الاتصال وحاول مرة أخرى.',
      });
    }
  });

  // Dev Vite middleware vs. Production static serving
  const distPath = path.resolve(__dirname, 'dist');
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(distPath);

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distPath));
    app.get('{*splat}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
