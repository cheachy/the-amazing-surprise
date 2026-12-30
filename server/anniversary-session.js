import { createHmac, timingSafeEqual } from 'node:crypto';

const COOKIE_NAME = 'amazing_surprise_verified';
const SESSION_SECONDS = 60 * 60 * 24 * 365;

function getSecret(env, mode) {
  if (env.ANNIVERSARY_GATE_SECRET) return env.ANNIVERSARY_GATE_SECRET;
  if (mode === 'development' && env.VERCEL_ENV !== 'production') return 'local-development-only-anniversary-secret';
  throw new Error('ANNIVERSARY_GATE_SECRET must be configured on the server.');
}

function sign(expiresAt, env, mode) {
  return createHmac('sha256', getSecret(env, mode)).update(String(expiresAt)).digest('base64url');
}

export function createVerificationCookie(env = process.env, mode = env.NODE_ENV, now = Date.now()) {
  const expiresAt = now + SESSION_SECONDS * 1000;
  const value = `${expiresAt}.${sign(expiresAt, env, mode)}`;
  const secure = mode === 'production' ? '; Secure' : '';
  return `${COOKIE_NAME}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESSION_SECONDS}${secure}`;
}

export function hasVerifiedAnniversary(request, env = process.env, mode = env.NODE_ENV, now = Date.now()) {
  const cookieHeader = request.headers?.cookie || '';
  const cookie = cookieHeader.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${COOKIE_NAME}=`));
  if (!cookie) return false;

  try {
    const [, value] = cookie.split('=', 2);
    const [expiresRaw, signature] = value.split('.', 2);
    const expiresAt = Number(expiresRaw);
    if (!Number.isFinite(expiresAt) || expiresAt <= now || !signature) return false;
    const expected = Buffer.from(sign(expiresAt, env, mode), 'base64url');
    const received = Buffer.from(signature, 'base64url');
    return expected.length === received.length && timingSafeEqual(expected, received);
  } catch {
    return false;
  }
}

export function clearVerificationCookie(mode = process.env.NODE_ENV) {
  const secure = mode === 'production' ? '; Secure' : '';
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secure}`;
}
