import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isPublicAssetPath, resolveResumeAlias } from './server-utils.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

app.disable('x-powered-by');

app.use((req, res, next) => {
  const resumeTarget = resolveResumeAlias(req.path);
  if (resumeTarget) {
    return res.sendFile(path.join(__dirname, resumeTarget));
  }

  if (!isPublicAssetPath(req.path)) {
    return res.status(404).send('Not found');
  }

  next();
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

app.listen(PORT, HOST, () => {
  console.log(`Portfolio server running at http://${HOST}:${PORT}`);
});
