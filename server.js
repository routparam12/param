/**
 * Paramjeet Rout Portfolio Server
 * Serves the static portfolio site and mounts the Agent-Native Cloud layer
 * (MCP Server, A2A Protocol, HTTP Actions API, and /llms.txt discovery).
 */

import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createAgentNativeRouter } from './src/server/agent-native.js';
import {
  isPublicAssetPath,
  resolveLegacyPageOrAsset,
  resolveResumeAlias,
  resolveSafeFilePath,
} from './src/server/server-utils.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function createPortfolioApp() {
  const app = express();
  app.disable('x-powered-by');

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    next();
  });

  // Agent-Native Cloud endpoints (/.well-known/*, /llms.txt, /actions/*, /mcp, /_agent-native/a2a, /a2a)
  app.use(createAgentNativeRouter());

  // Legacy URL aliases & strict public path allowlist
  app.use((req, res, next) => {
    const resumeTarget = resolveResumeAlias(req.path);
    if (resumeTarget) {
      const safeResume = resolveSafeFilePath(__dirname, resumeTarget);
      if (safeResume) return res.sendFile(safeResume);
    }

    const legacyTarget = resolveLegacyPageOrAsset(req.path);
    if (legacyTarget) {
      if (legacyTarget.startsWith('pages/case-studies/')) {
        return res.redirect(302, `/${legacyTarget}`);
      }
      const safeLegacy = resolveSafeFilePath(__dirname, legacyTarget);
      if (safeLegacy) return res.sendFile(safeLegacy);
    }

    if (!isPublicAssetPath(req.path)) {
      return res.status(404).send('Not found');
    }

    return next();
  });

  app.use(
    express.static(path.join(__dirname, 'public'), {
      dotfiles: 'ignore',
    }),
  );

  app.use(
    express.static(__dirname, {
      dotfiles: 'ignore',
      extensions: ['html'],
      index: 'index.html',
    }),
  );

  return app;
}

const isMainModule =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);

if (isMainModule) {
  const app = createPortfolioApp();
  const PORT = Number(process.env.PORT) || 3000;
  const HOST = '0.0.0.0';
  app.listen(PORT, HOST, () => {
    console.log(`Portfolio server running at http://${HOST}:${PORT}`);
  });
}
