import { getReleaseSnapshot, sendJson } from '../server/release.js';
import { createVerificationCookie } from '../server/anniversary-session.js';

const ANNIVERSARY_DATE = '2026-11-20';

export default async function handler(request, response) {
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return sendJson(response, 405, { error: 'method_not_allowed' });
  }

  try {
    if (!getReleaseSnapshot().unlocked) return sendJson(response, 403, { error: 'locked' });

    let body = request.body;
    if (typeof body === 'string') {
      try { body = JSON.parse(body); } catch { body = null; }
    }
    const answer = typeof body?.date === 'string' ? body.date : '';
    if (answer !== ANNIVERSARY_DATE) return sendJson(response, 200, { correct: false });

    response.setHeader('Set-Cookie', createVerificationCookie());
    return sendJson(response, 200, { correct: true });
  } catch {
    return sendJson(response, 500, { error: 'release_configuration_error' });
  }
}
