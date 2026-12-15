import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  CLAUDE_SPRITE_REGISTRY,
  computeSpriteFramePosition,
  pickSpriteForProject,
  resolveSpriteSpec,
} from '../src/client/claude-sprites.js';

const ROOT_DIR = path.resolve(import.meta.dirname, '..');

test('CLAUDE_SPRITE_REGISTRY includes all 3 user-requested Claude animated sprite sheets on disk', () => {
  const keys = Object.keys(CLAUDE_SPRITE_REGISTRY);
  assert.deepEqual(keys.sort(), ['nodes', 'rosette', 'sphere']);

  for (const spec of Object.values(CLAUDE_SPRITE_REGISTRY)) {
    assert.equal(spec.cols, 18);
    assert.equal(spec.rows, 17);
    assert.equal(spec.frames, 306);
    assert.ok(!spec.src.startsWith('/'), `Sprite path must be relative for subpath hosting: ${spec.src}`);
    const localFile = path.join(ROOT_DIR, spec.src);
    assert.ok(fs.existsSync(localFile), `Expected vendored sprite file at ${localFile}`);
  }
});

test('computeSpriteFramePosition maps first, middle, last, and wrapped frames accurately', () => {
  const first = computeSpriteFramePosition(0, 18, 17);
  assert.equal(first.col, 0);
  assert.equal(first.row, 0);
  assert.equal(first.xPct, 0);
  assert.equal(first.yPct, 0);

  const last = computeSpriteFramePosition(305, 18, 17);
  assert.equal(last.col, 17);
  assert.equal(last.row, 16);
  assert.equal(last.xPct, 100);
  assert.equal(last.yPct, 100);

  const wrapped = computeSpriteFramePosition(306, 18, 17);
  assert.equal(wrapped.frame, 0);
  assert.equal(wrapped.xPct, 0);
  assert.equal(wrapped.yPct, 0);
});

test('pickSpriteForProject assigns domain-appropriate animated Claude sprites', () => {
  assert.equal(pickSpriteForProject({ title: 'SurveySenseAI', tech: ['LangGraph', 'FAISS'] }), 'nodes');
  assert.equal(pickSpriteForProject({ title: 'Fraud Detection V2', tech: ['PyTorch', 'MLflow'] }), 'sphere');
  assert.equal(pickSpriteForProject({ title: 'VigyBag', tech: ['Commerce APIs'] }), 'rosette');
  assert.equal(resolveSpriteSpec('unknown').id, 'nodes');
});
