import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ActionNotFoundError,
  ActionValidationError,
  executeAction,
  listActionDescriptors,
} from '../actions/index.js';
import {
  buildAgentCard,
  buildMcpCatalog,
  handleA2AJsonRpc,
  handleMcpJsonRpc,
} from '../src/server/agent-native.js';
import { renderLlmsFullTxt, renderLlmsTxt } from '../src/data/portfolio-data.js';

test('listActionDescriptors exposes all 7 read-only portfolio actions', () => {
  const descriptors = listActionDescriptors('https://paramjeet.example');
  const names = descriptors.map((d) => d.name);
  assert.deepEqual(names, [
    'get-profile',
    'list-projects',
    'get-project',
    'get-experience',
    'get-skills',
    'get-contact',
    'ask-portfolio',
  ]);
  for (const desc of descriptors) {
    assert.equal(desc.readOnly, true);
    assert.equal(desc.authRequired, false);
  }
});

test('list-projects returns all 16 projects with SurveySenseAI #1, live demos next, and Learning-with-Bittu removed', async () => {
  const all = await executeAction('list-projects', {});
  assert.equal(all.totalPortfolioProjects, 16);
  assert.equal(all.returned, 16);
  assert.equal(all.projects[0].rank, 1);
  assert.match(all.projects[0].title, /SurveySenseAI/i);
  assert.equal(all.projects[1].hasLiveDemo, true);
  assert.ok(!all.projects.some((p) => /^learning-with-bittu$/i.test(p.title)));
  assert.ok(all.projects.some((p) => /^machinelearning-with-bittu$/i.test(p.title)));

  const liveOnly = await executeAction('list-projects', { liveOnly: true });
  assert.equal(liveOnly.returned, 7);
  assert.ok(liveOnly.projects.every((p) => Boolean(p.liveUrl)));
});

test('get-project resolves SurveySenseAI and PaperShield cleanly', async () => {
  const s = await executeAction('get-project', { query: 'SurveySenseAI' });
  assert.equal(s.found, true);
  assert.equal(s.project.rank, 1);
  assert.match(s.project.githubUrl, /Dora\.ChatBot/);

  const ps = await executeAction('get-project', { id: 'papershield' });
  assert.equal(ps.found, true);
  assert.match(ps.project.liveUrl, /vercel\.app/);
});

test('input validation rejects invalid enums, unexpected keys, and unknown actions', async () => {
  await assert.rejects(
    () => executeAction('list-projects', { category: 'invalid-cat' }),
    ActionValidationError,
  );
  await assert.rejects(
    () => executeAction('get-profile', { injected: 'nope' }),
    ActionValidationError,
  );
  await assert.rejects(
    () => executeAction('delete-everything', {}),
    ActionNotFoundError,
  );
});

test('MCP JSON-RPC handles initialize, tools/list, tools/call, and resources/read', async () => {
  const ctx = { origin: 'https://paramjeet.example' };

  const initRes = await handleMcpJsonRpc({ jsonrpc: '2.0', id: 1, method: 'initialize' }, ctx);
  assert.equal(initRes.result.serverInfo.name, 'paramjeet-rout-portfolio');

  const listRes = await handleMcpJsonRpc({ jsonrpc: '2.0', id: 2, method: 'tools/list' }, ctx);
  assert.equal(listRes.result.tools.length, 7);

  const callRes = await handleMcpJsonRpc(
    {
      jsonrpc: '2.0',
      id: 3,
      method: 'tools/call',
      params: { name: 'get-experience', arguments: { company: 'Unimrkt' } },
    },
    ctx,
  );
  assert.equal(callRes.result.isError, false);
  assert.equal(callRes.result.structuredContent.roles.length, 1);
  assert.match(callRes.result.structuredContent.roles[0].organization, /Unimrkt/);

  const docRes = await handleMcpJsonRpc(
    {
      jsonrpc: '2.0',
      id: 4,
      method: 'resources/read',
      params: { uri: 'portfolio://llms.txt' },
    },
    ctx,
  );
  assert.match(docRes.result.contents[0].text, /Paramjeet Rout/);
});

test('A2A JSON-RPC handles message/send and explicit action calls', async () => {
  const ctx = { origin: 'https://paramjeet.example' };

  const qaRes = await handleA2AJsonRpc(
    {
      jsonrpc: '2.0',
      id: 'a2a-1',
      method: 'message/send',
      params: {
        message: {
          role: 'user',
          parts: [{ type: 'text', text: 'What live demo projects has Paramjeet built?' }],
        },
      },
    },
    ctx,
  );
  assert.equal(qaRes.result.status.state, 'completed');
  assert.match(qaRes.result.status.message.parts[0].text, /7 projects with live demos/i);

  const card = buildAgentCard('https://paramjeet.example');
  assert.equal(card.skills.length, 7);
  assert.equal(card.url, 'https://paramjeet.example/_agent-native/a2a');

  const catalog = buildMcpCatalog('https://paramjeet.example');
  assert.equal(catalog.tools.length, 7);
  assert.equal(catalog.mcpEndpoint, 'https://paramjeet.example/mcp');
});

test('llms.txt and llms-full.txt include exact portfolio facts and Agent-Native endpoints', () => {
  const brief = renderLlmsTxt('https://paramjeet.example');
  assert.match(brief, /Paramjeet Rout/);
  assert.match(brief, /SurveySenseAI/);
  assert.match(brief, /POST https:\/\/paramjeet\.example\/mcp/);
  assert.match(brief, /\/\.well-known\/agent-card\.json/);

  const full = renderLlmsFullTxt('https://paramjeet.example');
  assert.match(full, /All 16 Projects/);
  assert.match(full, /Full Tech Stack \(63 Technologies\)/);
  assert.match(full, /Unimrkt Response LLP/);
  assert.match(full, /Tech Mahindra/);
});
