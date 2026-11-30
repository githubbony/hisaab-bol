import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import type { ActiveLanguage, AuthUser } from '../src/types.ts';

interface StoredUserRecord {
  id: string;
  fullName: string;
  identifier: string;
  identifierType: 'mobile' | 'email';
  identifierNormalized: string;
  passwordHash: string;
  preferredLanguage?: ActiveLanguage;
  createdAt: string;
  updatedAt: string;
}

interface StoredSessionRecord {
  tokenHash: string;
  userId: string;
  createdAt: string;
  expiresAt: number;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const AUTH_USERS_FILE = path.join(DATA_DIR, 'users-auth.json');
const SESSIONS_FILE = path.join(DATA_DIR, 'sessions.json');
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

const VALID_USER_ID_RE = /^[a-f0-9-]{36}$/;

let usersMemoryFallback: StoredUserRecord[] | null = null;
let sessionsMemoryFallback: StoredSessionRecord[] | null = null;

// Simple sliding-window brute-force throttle for login/register attempts
const attemptTracker = new Map<string, { count: number; resetAt: number }>();

export function checkAuthRateLimit(key: string): boolean {
  const now = Date.now();
  const entry = attemptTracker.get(key);
  if (!entry || now > entry.resetAt) {
    attemptTracker.set(key, { count: 1, resetAt: now + 5 * 60 * 1000 });
    return true;
  }
  if (entry.count >= 25) {
    return false;
  }
  entry.count += 1;
  return true;
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readUsers(): StoredUserRecord[] {
  if (usersMemoryFallback) {
    return usersMemoryFallback;
  }
  try {
    if (!fs.existsSync(AUTH_USERS_FILE)) {
      return [];
    }
    const raw = fs.readFileSync(AUTH_USERS_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredUserRecord[]) : [];
  } catch {
    return [];
  }
}

function writeUsers(users: StoredUserRecord[]): void {
  try {
    ensureDataDir();
    const tmp = `${AUTH_USERS_FILE}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(users, null, 2), 'utf-8');
    fs.renameSync(tmp, AUTH_USERS_FILE);
    usersMemoryFallback = null;
  } catch {
    usersMemoryFallback = users;
  }
}

function readSessions(): StoredSessionRecord[] {
  if (sessionsMemoryFallback) {
    return sessionsMemoryFallback;
  }
  try {
    if (!fs.existsSync(SESSIONS_FILE)) {
      return [];
    }
    const raw = fs.readFileSync(SESSIONS_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredSessionRecord[]) : [];
  } catch {
    return [];
  }
}

function writeSessions(sessions: StoredSessionRecord[]): void {
  try {
    ensureDataDir();
    const tmp = `${SESSIONS_FILE}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(sessions, null, 2), 'utf-8');
    fs.renameSync(tmp, SESSIONS_FILE);
    sessionsMemoryFallback = null;
  } catch {
    sessionsMemoryFallback = sessions;
  }
}

export function toPublicUser(record: StoredUserRecord): AuthUser {
  return {
    id: record.id,
    fullName: record.fullName,
    identifier: record.identifier,
    identifierType: record.identifierType,
    preferredLanguage: record.preferredLanguage,
    createdAt: record.createdAt,
  };
}

export class AuthError extends Error {
  code: string;
  status: number;
  constructor(code: string, message: string, status = 400) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

export function normalizeIdentifier(raw: string): {
  type: 'mobile' | 'email';
  normalized: string;
  display: string;
} {
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new AuthError('INVALID_IDENTIFIER', 'Please enter a valid mobile number or email address.');
  }

  if (trimmed.includes('@')) {
    const email = trimmed.toLowerCase();
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailRe.test(email) || email.length > 160) {
      throw new AuthError('INVALID_IDENTIFIER', 'Please enter a valid email address.');
    }
    return {
      type: 'email',
      normalized: `email:${email}`,
      display: email,
    };
  }

  // Mobile number normalization: handle 10-digit Indian numbers, +91..., 0...
  const stripped = trimmed.replace(/[\s\-().]/g, '');
  let digits = stripped.startsWith('+') ? stripped.slice(1) : stripped;
  if (!/^\d+$/.test(digits)) {
    throw new AuthError(
      'INVALID_IDENTIFIER',
      'Please enter a valid 10-digit mobile number or email address.',
    );
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  } else if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.slice(2);
  }
  if (digits.length < 10 || digits.length > 15) {
    throw new AuthError(
      'INVALID_IDENTIFIER',
      'Please enter a valid 10-digit mobile number or email address.',
    );
  }
  if (digits.length === 10 && !/^[6-9]\d{9}$/.test(digits)) {
    throw new AuthError(
      'INVALID_IDENTIFIER',
      'Please enter a valid 10-digit mobile number starting with 6-9, or an email address.',
    );
  }

  return {
    type: 'mobile',
    normalized: `mobile:${digits}`,
    display: digits,
  };
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

function hashToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

function issueSession(userId: string): { token: string; expiresAt: number } {
  const now = Date.now();
  const token = crypto.randomBytes(32).toString('base64url');
  const tokenHash = hashToken(token);
  const expiresAt = now + SESSION_TTL_MS;

  const activeSessions = readSessions().filter((s) => s.expiresAt > now);
  activeSessions.push({
    tokenHash,
    userId,
    createdAt: new Date(now).toISOString(),
    expiresAt,
  });
  writeSessions(activeSessions);
  return { token, expiresAt };
}

export function isValidUserId(userId: string): boolean {
  return VALID_USER_ID_RE.test(userId);
}

export function registerWorkerAccount(input: {
  fullName: string;
  identifier: string;
  password: string;
  preferredLanguage?: ActiveLanguage;
}): { user: AuthUser; token: string; expiresAt: number } {
  const fullName = (input.fullName ?? '').trim();
  const password = input.password ?? '';

  if (fullName.length < 2 || fullName.length > 80) {
    throw new AuthError('INVALID_NAME', 'Please enter your full name (2 to 80 characters).');
  }
  if (password.length < 6 || password.length > 128) {
    throw new AuthError(
      'WEAK_PASSWORD',
      'Password must be at least 6 characters long.',
    );
  }

  const normalizedId = normalizeIdentifier(input.identifier ?? '');
  const users = readUsers();

  const duplicate = users.find((u) => u.identifierNormalized === normalizedId.normalized);
  if (duplicate) {
    throw new AuthError(
      'DUPLICATE_ACCOUNT',
      'An account with this mobile number or email already exists. Please log in instead.',
      409,
    );
  }

  const nowIso = new Date().toISOString();
  const userRecord: StoredUserRecord = {
    id: crypto.randomUUID(),
    fullName,
    identifier: normalizedId.display,
    identifierType: normalizedId.type,
    identifierNormalized: normalizedId.normalized,
    passwordHash: hashPassword(password),
    preferredLanguage: input.preferredLanguage,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  users.push(userRecord);
  writeUsers(users);

  const session = issueSession(userRecord.id);
  return {
    user: toPublicUser(userRecord),
    token: session.token,
    expiresAt: session.expiresAt,
  };
}

export function loginWorkerAccount(input: {
  identifier: string;
  password: string;
}): { user: AuthUser; token: string; expiresAt: number } {
  const password = input.password ?? '';
  if (!input.identifier?.trim() || !password) {
    throw new AuthError(
      'INVALID_CREDENTIALS',
      'Please enter your mobile number or email and password.',
      400,
    );
  }

  let normalizedId: ReturnType<typeof normalizeIdentifier>;
  try {
    normalizedId = normalizeIdentifier(input.identifier);
  } catch {
    throw new AuthError(
      'INVALID_CREDENTIALS',
      'Incorrect mobile number/email or password.',
      401,
    );
  }

  const users = readUsers();
  const userRecord = users.find((u) => u.identifierNormalized === normalizedId.normalized);
  if (!userRecord || !verifyPassword(password, userRecord.passwordHash)) {
    throw new AuthError(
      'INVALID_CREDENTIALS',
      'Incorrect mobile number/email or password.',
      401,
    );
  }

  const session = issueSession(userRecord.id);
  return {
    user: toPublicUser(userRecord),
    token: session.token,
    expiresAt: session.expiresAt,
  };
}

export function verifySessionToken(rawToken: string | undefined | null): AuthUser | null {
  if (!rawToken || typeof rawToken !== 'string' || rawToken.length < 16) {
    return null;
  }

  const now = Date.now();
  const tokenHash = hashToken(rawToken);
  const sessions = readSessions();
  const validSessions = sessions.filter((s) => s.expiresAt > now);
  if (validSessions.length !== sessions.length) {
    writeSessions(validSessions);
  }

  const matched = validSessions.find((s) => s.tokenHash === tokenHash);
  if (!matched) {
    return null;
  }

  const users = readUsers();
  const userRecord = users.find((u) => u.id === matched.userId);
  if (!userRecord) {
    return null;
  }

  return toPublicUser(userRecord);
}

export function revokeSessionToken(rawToken: string | undefined | null): void {
  if (!rawToken || typeof rawToken !== 'string') return;
  const tokenHash = hashToken(rawToken);
  const sessions = readSessions();
  const next = sessions.filter((s) => s.tokenHash !== tokenHash);
  if (next.length !== sessions.length) {
    writeSessions(next);
  }
}

export function changeWorkerPassword(input: {
  userId: string;
  currentPassword: string;
  newPassword: string;
  keepToken?: string;
}): void {
  if (!input.currentPassword || !input.newPassword) {
    throw new AuthError('INVALID_INPUT', 'Please enter both current and new passwords.');
  }
  if (input.newPassword.length < 6 || input.newPassword.length > 128) {
    throw new AuthError('WEAK_PASSWORD', 'New password must be at least 6 characters long.');
  }

  const users = readUsers();
  const idx = users.findIndex((u) => u.id === input.userId);
  if (idx === -1) {
    throw new AuthError('NOT_FOUND', 'Account not found.', 404);
  }

  const user = users[idx];
  if (!verifyPassword(input.currentPassword, user.passwordHash)) {
    throw new AuthError('INVALID_CREDENTIALS', 'Current password is incorrect.', 401);
  }

  users[idx] = {
    ...user,
    passwordHash: hashPassword(input.newPassword),
    updatedAt: new Date().toISOString(),
  };
  writeUsers(users);

  // Revoke any other active sessions for this account on password change
  const keepHash = input.keepToken ? hashToken(input.keepToken) : null;
  const sessions = readSessions();
  const filtered = sessions.filter(
    (s) => s.userId !== input.userId || (keepHash !== null && s.tokenHash === keepHash),
  );
  if (filtered.length !== sessions.length) {
    writeSessions(filtered);
  }
}

export function updateWorkerLanguage(userId: string, language: ActiveLanguage): AuthUser | null {
  const users = readUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) return null;
  users[idx] = {
    ...users[idx],
    preferredLanguage: language,
    updatedAt: new Date().toISOString(),
  };
  writeUsers(users);
  return toPublicUser(users[idx]);
}
