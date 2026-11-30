import type {
  ActiveLanguage,
  AuthUser,
  BusinessExpense,
  DiaryState,
  ExpenseCategory,
  PaymentTransaction,
  TranscribeResponse,
  UnderstandingResult,
  VoiceIntentMode,
  WorkEntry,
} from '../types.ts';

// Kept strictly in JS memory (never localStorage/sessionStorage); HttpOnly cookie persists across reloads.
let inMemoryAuthToken: string | null = null;

export function setInMemoryAuthToken(token: string | null): void {
  inMemoryAuthToken = token;
}

function buildHeaders(extra?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Requested-With': 'HisaabBol',
    ...extra,
  };
  if (inMemoryAuthToken) {
    headers.Authorization = `Bearer ${inMemoryAuthToken}`;
  }
  return headers;
}

async function parseJson<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const errMsg = typeof data?.error === 'string' ? data.error : `Request failed (${res.status})`;
    const err = new Error(errMsg) as Error & { code?: string; status?: number };
    err.code = data?.code;
    err.status = res.status;
    throw err;
  }
  return data as T;
}

export async function registerAccount(payload: {
  fullName: string;
  identifier: string;
  password: string;
  preferredLanguage?: ActiveLanguage;
}): Promise<{ user: AuthUser; token: string; expiresAt: number }> {
  const res = await fetch('/api/auth/register', {
    method: 'POST',
    credentials: 'same-origin',
    headers: buildHeaders(),
    body: JSON.stringify(payload),
  });
  const data = await parseJson<{ user: AuthUser; token: string; expiresAt: number }>(res);
  inMemoryAuthToken = data.token;
  return data;
}

export async function loginAccount(payload: {
  identifier: string;
  password: string;
}): Promise<{ user: AuthUser; token: string; expiresAt: number }> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    credentials: 'same-origin',
    headers: buildHeaders(),
    body: JSON.stringify(payload),
  });
  const data = await parseJson<{ user: AuthUser; token: string; expiresAt: number }>(res);
  inMemoryAuthToken = data.token;
  return data;
}

export async function logoutAccount(): Promise<void> {
  try {
    await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'same-origin',
      headers: buildHeaders(),
    });
  } finally {
    inMemoryAuthToken = null;
  }
}

export async function fetchCurrentUser(): Promise<AuthUser | null> {
  try {
    const res = await fetch('/api/auth/me', {
      credentials: 'same-origin',
      headers: buildHeaders(),
    });
    if (res.status === 401) {
      inMemoryAuthToken = null;
      return null;
    }
    const data = await parseJson<{ user: AuthUser }>(res);
    return data.user;
  } catch {
    return null;
  }
}

export async function changePassword(payload: {
  currentPassword: string;
  newPassword: string;
}): Promise<void> {
  const res = await fetch('/api/auth/change-password', {
    method: 'POST',
    credentials: 'same-origin',
    headers: buildHeaders(),
    body: JSON.stringify(payload),
  });
  await parseJson<{ ok: boolean }>(res);
}

export async function savePreferredLanguage(
  preferredLanguage: ActiveLanguage,
): Promise<AuthUser | null> {
  try {
    const res = await fetch('/api/auth/preferences', {
      method: 'POST',
      credentials: 'same-origin',
      headers: buildHeaders(),
      body: JSON.stringify({ preferredLanguage }),
    });
    const data = await parseJson<{ user: AuthUser | null }>(res);
    return data.user;
  } catch {
    return null;
  }
}

export async function fetchDiary(): Promise<DiaryState> {
  const res = await fetch('/api/diary', {
    credentials: 'same-origin',
    headers: buildHeaders(),
  });
  return parseJson<DiaryState>(res);
}

function createTimeoutSignal(externalSignal?: AbortSignal, timeoutMs = 25000): {
  signal: AbortSignal;
  cleanup: () => void;
  didTimeout: () => boolean;
} {
  const controller = new AbortController();
  let timedOut = false;

  const timer = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const onExternalAbort = () => {
    controller.abort();
  };

  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  return {
    signal: controller.signal,
    didTimeout: () => timedOut,
    cleanup: () => {
      window.clearTimeout(timer);
      externalSignal?.removeEventListener('abort', onExternalAbort);
    },
  };
}

export async function transcribeAudio(
  params: {
    audioBase64: string;
    mimeType: string;
    language: ActiveLanguage;
  },
  options?: { signal?: AbortSignal },
): Promise<TranscribeResponse> {
  const { signal, cleanup, didTimeout } = createTimeoutSignal(options?.signal, 45000);
  try {
    const res = await fetch('/api/voice/transcribe', {
      method: 'POST',
      credentials: 'same-origin',
      headers: buildHeaders(),
      body: JSON.stringify(params),
      signal,
    });
    return await parseJson<TranscribeResponse>(res);
  } catch (err) {
    if (didTimeout()) {
      const timeoutErr = new Error('Request timed out. Please try again.') as Error & { code?: string };
      timeoutErr.code = 'TIMEOUT';
      throw timeoutErr;
    }
    throw err;
  } finally {
    cleanup();
  }
}

export async function understandTranscript(
  params: {
    transcript: string;
    language: ActiveLanguage;
    voiceMode?: VoiceIntentMode;
  },
  options?: { signal?: AbortSignal },
): Promise<UnderstandingResult> {
  const { signal, cleanup, didTimeout } = createTimeoutSignal(options?.signal, 45000);
  try {
    const res = await fetch('/api/voice/understand', {
      method: 'POST',
      credentials: 'same-origin',
      headers: buildHeaders(),
      body: JSON.stringify(params),
      signal,
    });
    return await parseJson<UnderstandingResult>(res);
  } catch (err) {
    if (didTimeout()) {
      const timeoutErr = new Error('Request timed out. Please try again.') as Error & { code?: string };
      timeoutErr.code = 'TIMEOUT';
      throw timeoutErr;
    }
    throw err;
  } finally {
    cleanup();
  }
}

export async function saveNewWorkEntry(payload: {
  customerName: string;
  workDescription: string;
  quantity: number | null;
  totalAgreedAmount: number;
  amountReceived: number;
  workDate: string;
  language: ActiveLanguage;
  idempotencyKey: string;
}): Promise<{ entry: WorkEntry; duplicate: boolean; diary: DiaryState }> {
  const res = await fetch('/api/entries', {
    method: 'POST',
    credentials: 'same-origin',
    headers: buildHeaders(),
    body: JSON.stringify(payload),
  });
  return parseJson(res);
}

export async function saveAdditionalPayment(
  entryId: string,
  payload: {
    amount: number;
    paidAt: string;
    note?: string;
    idempotencyKey: string;
  },
): Promise<{
  entry: WorkEntry;
  payment: PaymentTransaction;
  previousReceived: number;
  duplicate: boolean;
  diary: DiaryState;
}> {
  const res = await fetch(`/api/entries/${encodeURIComponent(entryId)}/payments`, {
    method: 'POST',
    credentials: 'same-origin',
    headers: buildHeaders(),
    body: JSON.stringify(payload),
  });
  return parseJson(res);
}

export async function saveExpense(payload: {
  category: ExpenseCategory;
  description: string;
  amount: number;
  expenseDate: string;
  paymentMethod?: string;
  language: ActiveLanguage;
  idempotencyKey: string;
}): Promise<{ expense: BusinessExpense; duplicate: boolean; diary: DiaryState }> {
  const res = await fetch('/api/expenses', {
    method: 'POST',
    credentials: 'same-origin',
    headers: buildHeaders(),
    body: JSON.stringify(payload),
  });
  return parseJson(res);
}

export async function updateExpense(
  id: string,
  payload: {
    category: ExpenseCategory;
    description: string;
    amount: number;
    expenseDate: string;
    paymentMethod?: string;
  },
): Promise<{ expense: BusinessExpense; diary: DiaryState }> {
  const res = await fetch(`/api/expenses/${encodeURIComponent(id)}`, {
    method: 'PUT',
    credentials: 'same-origin',
    headers: buildHeaders(),
    body: JSON.stringify(payload),
  });
  return parseJson(res);
}

export async function deleteExpense(
  id: string,
): Promise<{ deletedId: string; diary: DiaryState }> {
  const res = await fetch(`/api/expenses/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    credentials: 'same-origin',
    headers: buildHeaders(),
  });
  return parseJson(res);
}

export async function resetDemoDiary(): Promise<DiaryState> {
  const res = await fetch('/api/reset-demo', {
    method: 'POST',
    credentials: 'same-origin',
    headers: buildHeaders(),
  });
  return parseJson<DiaryState>(res);
}
