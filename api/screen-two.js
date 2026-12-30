import { getReleaseSnapshot, sendJson } from '../server/release.js';
import { hasVerifiedAnniversary } from '../server/anniversary-session.js';
import { SCREEN_TWO_CONTENT } from '../server/screen-content.js';

export default function handler(request, response) {
  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET');
    return sendJson(response, 405, { error: 'method_not_allowed' });
  }

  try {
    const release = getReleaseSnapshot();
    if (!release.unlocked) return sendJson(response, 403, { error: 'locked' });
    if (!hasVerifiedAnniversary(request)) return sendJson(response, 401, { error: 'anniversary_verification_required' });

    return sendJson(response, 200, SCREEN_TWO_CONTENT);
  } catch (error) {
    return sendJson(response, 500, { error: 'release_configuration_error' });
  }
}
