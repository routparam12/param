import test from 'node:test';
import assert from 'node:assert/strict';
import { isPublicAssetPath, resolveResumeAlias } from './server-utils.js';

test('allows public portfolio pages and static assets', () => {
  assert.equal(isPublicAssetPath('/'), true);
  assert.equal(isPublicAssetPath('/index.html'), true);
  assert.equal(isPublicAssetPath('/about.html'), true);
  assert.equal(isPublicAssetPath('/projects.html'), true);
  assert.equal(isPublicAssetPath('/hobbies.html'), true);
  assert.equal(isPublicAssetPath('/partials/nav.html'), true);
  assert.equal(isPublicAssetPath('/style.css'), true);
  assert.equal(isPublicAssetPath('/theme.js'), true);
  assert.equal(isPublicAssetPath('/Paramjeet(01).pdf'), true);
  assert.equal(isPublicAssetPath('/love.png'), true);
});

test('blocks internal server, config, hidden, and traversal paths', () => {
  assert.equal(isPublicAssetPath('/server.js'), false);
  assert.equal(isPublicAssetPath('/server-utils.js'), false);
  assert.equal(isPublicAssetPath('/package.json'), false);
  assert.equal(isPublicAssetPath('/package-lock.json'), false);
  assert.equal(isPublicAssetPath('/metadata.json'), false);
  assert.equal(isPublicAssetPath('/node_modules/express/index.js'), false);
  assert.equal(isPublicAssetPath('/scripts/sync_github_projects.py'), false);
  assert.equal(isPublicAssetPath('/.github/workflows/sync-projects.yml'), false);
  assert.equal(isPublicAssetPath('/.gitignore'), false);
  assert.equal(isPublicAssetPath('/../etc/passwd'), false);
  assert.equal(isPublicAssetPath('/%2e%2e/package.json'), false);
});

test('resolves legacy resume PDF links to the existing repository PDF', () => {
  assert.equal(resolveResumeAlias('/Paramjeet_rout(01).pdf'), 'Paramjeet(01).pdf');
  assert.equal(resolveResumeAlias('/Paramjeet_Rout_Resume.pdf'), 'Paramjeet(01).pdf');
  assert.equal(resolveResumeAlias('/index.html'), null);
});
