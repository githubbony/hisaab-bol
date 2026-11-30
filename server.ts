import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  AuthError,
  changeWorkerPassword,
  checkAuthRateLimit,
  loginWorkerAccount,
  registerWorkerAccount,
  revokeSessionToken,
  updateWorkerLanguage,
  verifySessionToken,
} from './server/auth.ts';
import {
  addPaymentToEntry,
  createExpense,
  createWorkEntry,
  deleteExpense,
  getDiaryState,
  initializeUserDiary,
  resetDiary,
  updateExpense,
} from './server/store.ts';
import { transcribeVoiceAudio, understandWorkSpeech } from './server/gemini.ts';
import type { ActiveLanguage, AuthUser, VoiceIntentMode } from './src/types.ts';

const SESSION_COOKIE_NAME = 'hisaab_session';
const SESSION_MAX_AGE_SEC = 7 * 24 * 60 * 60;

interface AuthenticatedRequest extends Request {
  authUser?: AuthUser;
  authToken?: string;
  authSource?: 'bearer' | 'cookie';
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  if (!cookieHeader) return {};
  const result: Record<string, string> = {};
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (!key) continue;
    try {
      result[key] = decodeURIComponent(val);
    } catch {
      result[key] = val;
    }
  }
  return result;
}

function isHttpsRequest(req: Request): boolean {
  const proto = req.headers['x-forwarded-proto'];
  if (typeof proto === 'string' && proto.split(',')[0].trim() === 'https') {
    return true;
  }
  return req.secure || req.protocol === 'https';
}

function setSessionCookie(req: Request, res: Response, token: string): void {
  const encoded = encodeURIComponent(token);
  const parts = [
    `${SESSION_COOKIE_NAME}=${encoded}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${SESSION_MAX_AGE_SEC}`,
  ];
  if (isHttpsRequest(req)) {
    parts.push('SameSite=None', 'Secure', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

function clearSessionCookie(req: Request, res: Response): void {
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'Max-Age=0',
  ];
  if (isHttpsRequest(req)) {
    parts.push('SameSite=None', 'Secure', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

function extractTokenFromRequest(req: Request): {
  token: string | null;
  source: 'bearer' | 'cookie' | null;
} {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice('Bearer '.length).trim();
    if (token) return { token, source: 'bearer' };
  }
  const cookies = parseCookies(req.headers.cookie);
  const cookieToken = cookies[SESSION_COOKIE_NAME];
  if (cookieToken) {
    return { token: cookieToken, source: 'cookie' };
  }
  return { token: null, source: null };
}

function hasValidCsrfCheck(req: Request): boolean {
  if (req.headers['x-requested-with'] === 'HisaabBol') {
    return true;
  }
  const origin = req.headers.origin;
  const expectedHost =
    (typeof req.headers['x-forwarded-host'] === 'string' && req.headers['x-forwarded-host']) ||
    req.headers.host;
  if (typeof origin === 'string' && expectedHost) {
    try {
      const originHost = new URL(origin).host;
      return originHost === expectedHost;
    } catch {
      return false;
    }
  }
  return false;
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const { token, source } = extractTokenFromRequest(req);
  if (!token || !source) {
    res.status(401).json({
      code: 'AUTH_REQUIRED',
      error: 'Please log in to view and manage your Hisaab Bol account.',
    });
    return;
  }

  if (
    source === 'cookie' &&
    ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method.toUpperCase()) &&
    !hasValidCsrfCheck(req)
  ) {
    res.status(403).json({
      code: 'CSRF_BLOCKED',
      error: 'Request verification failed. Please reload the page and try again.',
    });
    return;
  }

  const user = verifySessionToken(token);
  if (!user) {
    clearSessionCookie(req, res);
    res.status(401).json({
      code: 'SESSION_EXPIRED',
      error: 'Your session has expired. Please log in again.',
    });
    return;
  }

  req.authUser = user;
  req.authToken = token;
  req.authSource = source;
  next();
}

const SUPPORTED_LANGUAGES = new Set<string>([
  'hi',
  'bn',
  'gu',
  'mr',
  'ta',
  'te',
  'kn',
  'ml',
  'or',
  'pa',
  'en',
]);

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  // --- Authentication Routes ---

  app.post('/api/auth/register', (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkAuthRateLimit(`register:${clientIp}`)) {
      res.status(429).json({
        code: 'RATE_LIMITED',
        error: 'Too many registration attempts. Please wait a few minutes and try again.',
      });
      return;
    }

    try {
      const { fullName, identifier, password, preferredLanguage } = req.body as {
        fullName?: string;
        identifier?: string;
        password?: string;
        preferredLanguage?: ActiveLanguage;
      };
      const lang =
        preferredLanguage && SUPPORTED_LANGUAGES.has(preferredLanguage)
          ? preferredLanguage
          : undefined;

      const result = registerWorkerAccount({
        fullName: fullName ?? '',
        identifier: identifier ?? '',
        password: password ?? '',
        preferredLanguage: lang,
      });

      initializeUserDiary(result.user.id);
      setSessionCookie(req, res, result.token);

      res.status(201).json({
        user: result.user,
        token: result.token,
        expiresAt: result.expiresAt,
      });
    } catch (error) {
      if (error instanceof AuthError) {
        res.status(error.status).json({
          code: error.code,
          error: error.message,
        });
        return;
      }
      res.status(400).json({
        code: 'REGISTER_FAILED',
        error: error instanceof Error ? error.message : 'Unable to create account.',
      });
    }
  });

  app.post('/api/auth/login', (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkAuthRateLimit(`login:${clientIp}`)) {
      res.status(429).json({
        code: 'RATE_LIMITED',
        error: 'Too many login attempts. Please wait a few minutes and try again.',
      });
      return;
    }

    try {
      const { identifier, password } = req.body as {
        identifier?: string;
        password?: string;
      };

      const result = loginWorkerAccount({
        identifier: identifier ?? '',
        password: password ?? '',
      });

      initializeUserDiary(result.user.id);
      setSessionCookie(req, res, result.token);

      res.json({
        user: result.user,
        token: result.token,
        expiresAt: result.expiresAt,
      });
    } catch (error) {
      if (error instanceof AuthError) {
        res.status(error.status).json({
          code: error.code,
          error: error.message,
        });
        return;
      }
      res.status(401).json({
        code: 'LOGIN_FAILED',
        error: error instanceof Error ? error.message : 'Unable to log in.',
      });
    }
  });

  app.post('/api/auth/logout', (req, res) => {
    const { token } = extractTokenFromRequest(req);
    if (token) {
      revokeSessionToken(token);
    }
    clearSessionCookie(req, res);
    res.json({ ok: true });
  });

  app.get('/api/auth/me', (req, res) => {
    const { token } = extractTokenFromRequest(req);
    if (!token) {
      res.status(401).json({ code: 'AUTH_REQUIRED', error: 'Not logged in.' });
      return;
    }
    const user = verifySessionToken(token);
    if (!user) {
      clearSessionCookie(req, res);
      res.status(401).json({ code: 'SESSION_EXPIRED', error: 'Session expired.' });
      return;
    }
    res.json({ user });
  });

  app.post('/api/auth/change-password', requireAuth, (req: AuthenticatedRequest, res) => {
    try {
      const { currentPassword, newPassword } = req.body as {
        currentPassword?: string;
        newPassword?: string;
      };
      changeWorkerPassword({
        userId: req.authUser!.id,
        currentPassword: currentPassword ?? '',
        newPassword: newPassword ?? '',
        keepToken: req.authToken,
      });
      res.json({ ok: true });
    } catch (error) {
      if (error instanceof AuthError) {
        res.status(error.status).json({ code: error.code, error: error.message });
        return;
      }
      res.status(400).json({
        code: 'CHANGE_PASSWORD_FAILED',
        error: error instanceof Error ? error.message : 'Could not update password.',
      });
    }
  });

  app.post('/api/auth/preferences', requireAuth, (req: AuthenticatedRequest, res) => {
    const { preferredLanguage } = req.body as { preferredLanguage?: ActiveLanguage };
    if (!preferredLanguage || !SUPPORTED_LANGUAGES.has(preferredLanguage)) {
      res.status(400).json({ error: 'Unsupported language.' });
      return;
    }
    const updated = updateWorkerLanguage(req.authUser!.id, preferredLanguage);
    res.json({ user: updated });
  });

  // --- Authenticated Per-User Diary & Voice Routes ---

  app.get('/api/diary', requireAuth, (req: AuthenticatedRequest, res) => {
    try {
      res.json(getDiaryState(req.authUser!.id));
    } catch (error) {
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Failed to load diary.',
      });
    }
  });

  app.post('/api/voice/transcribe', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { audioBase64, mimeType, language } = req.body as {
        audioBase64?: string;
        mimeType?: string;
        language?: ActiveLanguage;
      };

      if (!audioBase64 || typeof audioBase64 !== 'string') {
        res.status(400).json({ error: 'Audio recording is missing.' });
        return;
      }

      if (!language || !SUPPORTED_LANGUAGES.has(language)) {
        res.status(400).json({ error: 'Selected language is not supported for transcription yet.' });
        return;
      }

      const result = await transcribeVoiceAudio({
        audioBase64,
        mimeType: mimeType || 'audio/webm',
        language,
      });

      res.json(result);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Transcription failed.';
      if (msg === 'GEMINI_API_KEY_MISSING') {
        res.status(503).json({
          code: 'AI_NOT_CONFIGURED',
          error: 'AI transcription service is not configured (missing API key).',
        });
        return;
      }
      res.status(502).json({
        code: 'TRANSCRIPTION_FAILED',
        error: msg,
      });
    }
  });

  app.post('/api/voice/understand', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { transcript, language, voiceMode } = req.body as {
        transcript?: string;
        language?: ActiveLanguage;
        voiceMode?: VoiceIntentMode;
      };

      if (!transcript || !transcript.trim()) {
        res.status(400).json({ error: 'Please provide text or voice input.' });
        return;
      }

      if (!language || !SUPPORTED_LANGUAGES.has(language)) {
        res.status(400).json({ error: 'Selected language is not supported yet.' });
        return;
      }

      const userId = req.authUser!.id;
      const diary = getDiaryState(userId);
      const result = await understandWorkSpeech({
        transcript: transcript.trim(),
        language,
        openEntries: diary.entries,
        voiceMode,
      });

      res.json(result);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Understanding failed.';
      if (msg === 'GEMINI_API_KEY_MISSING') {
        res.status(503).json({
          code: 'AI_NOT_CONFIGURED',
          error: 'AI understanding service is not configured (missing API key).',
        });
        return;
      }
      res.status(502).json({
        code: 'UNDERSTANDING_FAILED',
        error: msg,
      });
    }
  });

  app.post('/api/entries', requireAuth, (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.authUser!.id;
      const result = createWorkEntry(userId, req.body);
      res.status(result.duplicate ? 200 : 201).json({
        ...result,
        diary: getDiaryState(userId),
      });
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Invalid work entry details.',
      });
    }
  });

  app.post('/api/entries/:id/payments', requireAuth, (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.authUser!.id;
      const result = addPaymentToEntry(userId, {
        entryId: req.params.id,
        amount: req.body.amount,
        paidAt: req.body.paidAt,
        note: req.body.note,
        idempotencyKey: req.body.idempotencyKey,
      });
      res.status(result.duplicate ? 200 : 201).json({
        ...result,
        diary: getDiaryState(userId),
      });
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Invalid payment details.',
      });
    }
  });

  app.post('/api/expenses', requireAuth, (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.authUser!.id;
      const result = createExpense(userId, req.body);
      res.status(result.duplicate ? 200 : 201).json({
        ...result,
        diary: getDiaryState(userId),
      });
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Invalid expense details.',
      });
    }
  });

  app.put('/api/expenses/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.authUser!.id;
      const expense = updateExpense(userId, {
        id: req.params.id,
        category: req.body.category,
        description: req.body.description,
        amount: req.body.amount,
        expenseDate: req.body.expenseDate,
        paymentMethod: req.body.paymentMethod,
      });
      res.json({
        expense,
        diary: getDiaryState(userId),
      });
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Invalid expense update details.',
      });
    }
  });

  app.delete('/api/expenses/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.authUser!.id;
      const deletedId = deleteExpense(userId, req.params.id);
      res.json({
        deletedId,
        diary: getDiaryState(userId),
      });
    } catch (error) {
      res.status(404).json({
        error: error instanceof Error ? error.message : 'Expense record not found.',
      });
    }
  });

  app.post('/api/reset-demo', requireAuth, (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.authUser!.id;
      resetDiary(userId);
      res.json(getDiaryState(userId));
    } catch (error) {
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Failed to reset diary.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Hisaab Bol server listening on http://localhost:${PORT}`);
  });
}

startServer();
