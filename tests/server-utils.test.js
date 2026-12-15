import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  isPublicAssetPath,
  resolveLegacyPageOrAsset,
  resolveResumeAlias,
  resolveSafeFilePath,
} from '../src/server/server-utils.js';

const ROOT_DIR = path.resolve(import.meta.dirname, '..');

test('allows public portfolio pages and static assets', () => {
  assert.equal(isPublicAssetPath('/'), true);
  assert.equal(isPublicAssetPath('/index.html'), true);
  assert.equal(isPublicAssetPath('/about.html'), true);
  assert.equal(isPublicAssetPath('/projects.html'), true);
  assert.equal(isPublicAssetPath('/hobbies.html'), true);
  assert.equal(isPublicAssetPath('/partials/nav.html'), true);
  assert.equal(isPublicAssetPath('/src/styles/style.css'), true);
  assert.equal(isPublicAssetPath('/src/client/theme.js'), true);
  assert.equal(isPublicAssetPath('/src/client/webmcp.js'), true);
  assert.equal(isPublicAssetPath('/pages/case-studies/case-study-surveysense.html'), true);
  assert.equal(isPublicAssetPath('/love.png'), true);
  assert.equal(isPublicAssetPath('/public/assets/aistudio/param_94c54465.jpg'), true);
});

test('blocks internal server, actions, tests, config, hidden, and traversal paths', () => {
  assert.equal(isPublicAssetPath('/server.js'), false);
  assert.equal(isPublicAssetPath('/src/server/server-utils.js'), false);
  assert.equal(isPublicAssetPath('/src/server/agent-native.js'), false);
  assert.equal(isPublicAssetPath('/actions/index.js'), false);
  assert.equal(isPublicAssetPath('/actions/get-profile.js'), false);
  assert.equal(isPublicAssetPath('/tests/server-utils.test.js'), false);
  assert.equal(isPublicAssetPath('/package.json'), false);
  assert.equal(isPublicAssetPath('/package-lock.json'), false);
  assert.equal(isPublicAssetPath('/metadata.json'), false);
  assert.equal(isPublicAssetPath('/data/portfolio-sync.json'), false);
  assert.equal(isPublicAssetPath('/node_modules/express/index.js'), false);
  assert.equal(isPublicAssetPath('/scripts/sync_github_projects.py'), false);
  assert.equal(isPublicAssetPath('/.github/workflows/sync-projects.yml'), false);
  assert.equal(isPublicAssetPath('/.gitignore'), false);
  assert.equal(isPublicAssetPath('/../etc/passwd'), false);
  assert.equal(isPublicAssetPath('/%2e%2e/package.json'), false);
});

test('resolves legacy resume PDF links and case study aliases to reorganized paths', () => {
  assert.equal(resolveResumeAlias('/Paramjeet_rout(01).pdf'), 'public/Paramjeet(01).pdf');
  assert.equal(resolveResumeAlias('/Paramjeet_Rout_Resume.pdf'), 'public/Paramjeet(01).pdf');
  assert.equal(resolveResumeAlias('/Paramjeet(01).pdf'), 'public/Paramjeet(01).pdf');
  assert.equal(resolveResumeAlias('/index.html'), null);

  assert.equal(
    resolveLegacyPageOrAsset('/case-study-surveysense.html'),
    'pages/case-studies/case-study-surveysense.html',
  );
  assert.equal(resolveLegacyPageOrAsset('/style.css'), 'src/styles/style.css');
  assert.equal(resolveLegacyPageOrAsset('/unknown.html'), null);
});

test('resolveSafeFilePath enforces strict directory confinement', () => {
  const base = path.resolve('/app/applet');
  assert.equal(
    resolveSafeFilePath(base, 'public/Paramjeet(01).pdf'),
    path.resolve(base, 'public/Paramjeet(01).pdf'),
  );
  assert.equal(resolveSafeFilePath(base, '../etc/passwd'), null);
});

test('HTML pages use subpath-safe relative asset paths for GitHub Pages (/param/) compatibility', () => {
  const htmlFiles = [
    'index.html',
    'about.html',
    'projects.html',
    'hobbies.html',
    'pages/case-studies/case-study-surveysense.html',
    'pages/case-studies/case-study-fraud-detection.html',
    'pages/case-studies/case-study-plantscientist.html',
    'pages/case-studies/case-study-oltp-olap.html',
  ];

  assert.ok(fs.existsSync(path.join(ROOT_DIR, '.nojekyll')), 'Expected .nojekyll at repo root for GitHub Pages');

  for (const relHtml of htmlFiles) {
    const absHtml = path.join(ROOT_DIR, relHtml);
    const html = fs.readFileSync(absHtml, 'utf8');
    const dir = path.dirname(absHtml);

    assert.equal(
      /(?:src|href)="\/(?:src|assets|partials|love\.png)/.test(html),
      false,
      `${relHtml} must not contain root-absolute asset/script/style paths`,
    );

    for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
      const target = match[1];
      if (
        target.startsWith('#') ||
        /^(?:https?:|mailto:|tel:|data:)/i.test(target) ||
        target === 'llms.txt' ||
        target.startsWith('.well-known/')
      ) {
        continue;
      }
      const cleanPath = target.split('#')[0].split('?')[0];
      if (!cleanPath) continue;
      const diskPath = path.resolve(dir, cleanPath);
      assert.ok(fs.existsSync(diskPath), `Broken relative link "${target}" in ${relHtml} -> ${diskPath}`);
    }
  }
});
