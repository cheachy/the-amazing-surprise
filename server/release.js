export const PRODUCTION_RELEASE_AT = '2027-01-01T00:00:00+08:00';

export function getReleaseConfig(env = process.env, mode = env.NODE_ENV) {
  const productionReleaseMs = Date.parse(PRODUCTION_RELEASE_AT);
  const localDev = mode === 'development' && env.VERCEL_ENV !== 'production';
  const testEnabled = localDev && env.RELEASE_TEST_MODE === 'true';

  if (testEnabled) {
    const testReleaseMs = Date.parse(env.RELEASE_TEST_AT || '');
    if (!Number.isFinite(testReleaseMs)) {
      throw new Error('RELEASE_TEST_MODE=true requires a valid RELEASE_TEST_AT timestamp.');
    }
    return { releaseAt: new Date(testReleaseMs).toISOString(), testMode: true };
  }

  return { releaseAt: new Date(productionReleaseMs).toISOString(), testMode: false };
}

export function getReleaseSnapshot(env = process.env, mode = env.NODE_ENV, now = Date.now()) {
  const config = getReleaseConfig(env, mode);
  const releaseMs = Date.parse(config.releaseAt);
  return {
    serverNow: new Date(now).toISOString(),
    releaseAt: config.releaseAt,
    unlocked: now >= releaseMs,
    testMode: config.testMode,
  };
}

export function sendJson(response, statusCode, body) {
  response.setHeader('Cache-Control', 'no-store, max-age=0');
  response.setHeader('Pragma', 'no-cache');
  response.setHeader('Content-Type', 'application/json; charset=utf-8');
  response.status(statusCode).json(body);
}
