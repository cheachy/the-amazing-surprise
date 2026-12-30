import { getReleaseSnapshot, sendJson } from '../server/release.js';

export default function handler(request, response) {
  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET');
    return sendJson(response, 405, { error: 'method_not_allowed' });
  }

  try {
    return sendJson(response, 200, getReleaseSnapshot());
  } catch (error) {
    return sendJson(response, 500, { error: 'release_configuration_error' });
  }
}
