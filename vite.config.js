import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { loadEnv } from 'vite';
import { getReleaseSnapshot } from './server/release.js';
import { createVerificationCookie, hasVerifiedAnniversary } from './server/anniversary-session.js';
import { SCREEN_TWO_CONTENT, SCREEN_PLACEHOLDERS } from './server/screen-content.js';

function localServerEndpoints(serverEnv, mode) {
  return {
    name: 'local-server-endpoints',
    configureServer(server) {
      const respond = (response, status, payload) => {
        response.statusCode = status;
        response.setHeader('Cache-Control', 'no-store, max-age=0');
        response.setHeader('Pragma', 'no-cache');
        response.setHeader('Content-Type', 'application/json; charset=utf-8');
        response.end(JSON.stringify(payload));
      };

      server.middlewares.use('/api/time', (_request, response) => {
        try { respond(response, 200, getReleaseSnapshot(serverEnv, mode)); }
        catch { respond(response, 500, { error: 'release_configuration_error' }); }
      });

      server.middlewares.use('/api/screen-two', (request, response) => {
        if (request.method !== 'GET') return respond(response, 405, { error: 'method_not_allowed' });
        try {
          const release = getReleaseSnapshot(serverEnv, mode);
          if (!release.unlocked) return respond(response, 403, { error: 'locked' });
          if (!hasVerifiedAnniversary(request, serverEnv, mode)) return respond(response, 401, { error: 'anniversary_verification_required' });
          return respond(response, 200, SCREEN_TWO_CONTENT);
        } catch {
          return respond(response, 500, { error: 'release_configuration_error' });
        }
      });

      server.middlewares.use('/api/screen-three', (request, response) => {
        if (request.method !== 'GET') return respond(response, 405, { error: 'method_not_allowed' });
        try {
          if (!getReleaseSnapshot(serverEnv, mode).unlocked) return respond(response, 403, { error: 'locked' });
          if (!hasVerifiedAnniversary(request, serverEnv, mode)) return respond(response, 401, { error: 'anniversary_verification_required' });
          return respond(response, 200, SCREEN_PLACEHOLDERS[3]);
        } catch {
          return respond(response, 500, { error: 'release_configuration_error' });
        }
      });

      server.middlewares.use('/api/screen-four', (request, response) => {
        if (request.method !== 'GET') return respond(response, 405, { error: 'method_not_allowed' });
        try {
          if (!getReleaseSnapshot(serverEnv, mode).unlocked) return respond(response, 403, { error: 'locked' });
          if (!hasVerifiedAnniversary(request, serverEnv, mode)) return respond(response, 401, { error: 'anniversary_verification_required' });
          return respond(response, 200, SCREEN_PLACEHOLDERS[4]);
        } catch {
          return respond(response, 500, { error: 'release_configuration_error' });
        }
      });

      server.middlewares.use('/api/anniversary-check', (request, response) => {
        if (request.method !== 'POST') return respond(response, 405, { error: 'method_not_allowed' });
        let rawBody = '';
        request.setEncoding('utf8');
        request.on('data', (chunk) => { rawBody += chunk; });
        request.on('end', () => {
          try {
            if (!getReleaseSnapshot(serverEnv, mode).unlocked) return respond(response, 403, { error: 'locked' });
            const body = JSON.parse(rawBody || '{}');
            if (body.date !== '2026-11-20') return respond(response, 200, { correct: false });
            response.setHeader('Set-Cookie', createVerificationCookie(serverEnv, mode));
            return respond(response, 200, { correct: true });
          } catch {
            return respond(response, 500, { error: 'release_configuration_error' });
          }
        });
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const serverEnv = { ...process.env, ...loadEnv(mode, process.cwd(), '') };
  return { plugins: [react(), tailwindcss(), localServerEndpoints(serverEnv, mode)] };
});
