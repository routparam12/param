/**
 * Agent-Native Cloud Protocol Adapter for Express.
 * Exposes the shared actions/ registry across every Agent-Native surface:
 *   - Discovery: /.well-known/mcp.json, /.well-known/agent-card.json, /.well-known/agent.json, /llms.txt, /llms-full.txt
 *   - HTTP Actions API: GET /actions, GET|POST /actions/:name, GET|POST /_agent-native/actions/:name
 *   - Remote MCP Server: POST /mcp (Streamable HTTP JSON-RPC 2.0) & POST /mcp/tool/:name
 *   - A2A Protocol: POST /_agent-native/a2a & POST /a2a (JSON-RPC 2.0)
 */

import crypto from 'node:crypto';
import express from 'express';
import {
  ACTIONS,
  ActionNotFoundError,
  ActionValidationError,
  executeAction,
  listActionDescriptors,
} from '../../actions/index.js';
import { PROFILE, renderLlmsFullTxt, renderLlmsTxt } from '../data/portfolio-data.js';

const SERVER_INFO = {
  name: 'paramjeet-rout-portfolio',
  version: '1.0.0',
};

const MCP_PROTOCOL_VERSION = '2025-03-26';

export function getRequestOrigin(req) {
  const proto = String(req.headers['x-forwarded-proto'] || req.protocol || 'http')
    .split(',')[0]
    .trim();
  const host = String(req.headers['x-forwarded-host'] || req.get('host') || 'localhost:3000')
    .split(',')[0]
    .trim();
  return `${proto}://${host}`;
}

export function buildMcpCatalog(origin = '') {
  const base = origin.replace(/\/$/, '');
  return {
    schemaVersion: '1.0',
    protocol: 'agent-native-mcp-catalog',
    server: SERVER_INFO,
    description:
      'Fetch-first Agent-Native tool catalog for Paramjeet Rout’s portfolio. All actions are read-only and return verified portfolio facts.',
    mcpEndpoint: base ? `${base}/mcp` : '/mcp',
    a2aEndpoint: base ? `${base}/_agent-native/a2a` : '/_agent-native/a2a',
    agentCardUrl: base ? `${base}/.well-known/agent-card.json` : '/.well-known/agent-card.json',
    llmsTxtUrl: base ? `${base}/llms.txt` : '/llms.txt',
    authRequired: false,
    tools: listActionDescriptors(origin).map((desc) => ({
      name: desc.name,
      title: desc.title,
      description: desc.description,
      readOnly: desc.readOnly,
      authRequired: false,
      endpoint: base ? `${base}${desc.mcpToolPath}` : desc.mcpToolPath,
      method: 'POST',
      inputSchema: desc.inputSchema,
    })),
  };
}

export function buildAgentCard(origin = '') {
  const base = origin.replace(/\/$/, '');
  return {
    name: 'Paramjeet Rout Portfolio Agent',
    description:
      'Verified Agent-Native interface for Paramjeet Rout (Data Scientist — GenAI & ML Systems). Query exact profile info, all 17 prioritized projects (SurveySenseAI #1 + 8 live demos), work experience, 63-tech stack, and contact details.',
    version: SERVER_INFO.version,
    url: base ? `${base}/_agent-native/a2a` : '/_agent-native/a2a',
    documentationUrl: base ? `${base}/llms.txt` : '/llms.txt',
    provider: {
      organization: PROFILE.name,
      url: PROFILE.links.github,
    },
    capabilities: {
      streaming: false,
      pushNotifications: false,
      stateTransitionHistory: false,
    },
    defaultInputModes: ['text', 'application/json'],
    defaultOutputModes: ['text', 'application/json'],
    authentication: {
      schemes: ['none'],
    },
    endpoints: {
      a2a: base ? `${base}/_agent-native/a2a` : '/_agent-native/a2a',
      a2aLegacy: base ? `${base}/a2a` : '/a2a',
      mcp: base ? `${base}/mcp` : '/mcp',
      mcpCatalog: base ? `${base}/.well-known/mcp.json` : '/.well-known/mcp.json',
      actions: base ? `${base}/actions` : '/actions',
      llmsTxt: base ? `${base}/llms.txt` : '/llms.txt',
    },
    skills: ACTIONS.map((action) => ({
      id: action.name,
      name: action.title,
      description: action.description,
      tags: action.tags || [],
      examples: action.examples || [],
      inputModes: ['text', 'application/json'],
      outputModes: ['application/json', 'text'],
    })),
  };
}

/**
 * Handles an MCP JSON-RPC 2.0 request object (pure function for easy unit testing).
 */
export async function handleMcpJsonRpc(payload, context = {}) {
  const { jsonrpc, id = null, method, params = {} } = payload || {};
  if (jsonrpc !== '2.0' || typeof method !== 'string') {
    return {
      jsonrpc: '2.0',
      id,
      error: { code: -32600, message: 'Invalid JSON-RPC 2.0 request.' },
    };
  }

  const origin = context.origin || '';

  if (method === 'initialize') {
    return {
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: MCP_PROTOCOL_VERSION,
        capabilities: {
          tools: { listChanged: false },
          resources: { subscribe: false, listChanged: false },
        },
        serverInfo: SERVER_INFO,
        instructions:
          'Use these read-only tools to retrieve exact, verified facts about Paramjeet Rout’s profile, 17 prioritized projects, experience, tech stack, and contact details.',
      },
    };
  }

  if (method === 'notifications/initialized') {
    return null;
  }

  if (method === 'ping') {
    return { jsonrpc: '2.0', id, result: {} };
  }

  if (method === 'tools/list') {
    return {
      jsonrpc: '2.0',
      id,
      result: {
        tools: ACTIONS.map((action) => ({
          name: action.name,
          description: action.description,
          inputSchema: action.inputSchema,
          annotations: {
            title: action.title,
            readOnlyHint: true,
            destructiveHint: false,
            idempotentHint: true,
            openWorldHint: false,
          },
        })),
      },
    };
  }

  if (method === 'tools/call') {
    const toolName = params?.name;
    const args = params?.arguments || {};
    try {
      const result = await executeAction(toolName, args, context);
      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
          structuredContent: result,
          isError: false,
        },
      };
    } catch (err) {
      if (err instanceof ActionNotFoundError) {
        return {
          jsonrpc: '2.0',
          id,
          error: { code: -32601, message: err.message },
        };
      }
      if (err instanceof ActionValidationError) {
        return {
          jsonrpc: '2.0',
          id,
          error: { code: -32602, message: err.message },
        };
      }
      return {
        jsonrpc: '2.0',
        id,
        error: { code: -32603, message: 'Internal action execution error.' },
      };
    }
  }

  if (method === 'resources/list') {
    return {
      jsonrpc: '2.0',
      id,
      result: {
        resources: [
          {
            uri: 'portfolio://llms.txt',
            name: 'Portfolio Summary (llms.txt)',
            mimeType: 'text/markdown',
            description: 'Concise Agent-Native summary of Paramjeet Rout’s portfolio and endpoints.',
          },
          {
            uri: 'portfolio://llms-full.txt',
            name: 'Complete Portfolio Dossier (llms-full.txt)',
            mimeType: 'text/markdown',
            description: 'Complete verified record of profile, experience, all 17 projects, 63 skills, and FAQ.',
          },
        ],
      },
    };
  }

  if (method === 'resources/read') {
    const uri = params?.uri;
    if (uri === 'portfolio://llms.txt') {
      return {
        jsonrpc: '2.0',
        id,
        result: {
          contents: [{ uri, mimeType: 'text/markdown', text: renderLlmsTxt(origin) }],
        },
      };
    }
    if (uri === 'portfolio://llms-full.txt') {
      return {
        jsonrpc: '2.0',
        id,
        result: {
          contents: [{ uri, mimeType: 'text/markdown', text: renderLlmsFullTxt(origin) }],
        },
      };
    }
    return {
      jsonrpc: '2.0',
      id,
      error: { code: -32602, message: `Unknown resource URI: ${String(uri || '')}` },
    };
  }

  return {
    jsonrpc: '2.0',
    id,
    error: { code: -32601, message: `Method not found: ${method}` },
  };
}

/**
 * Extracts text or explicit action invocation from an A2A message payload.
 */
function parseA2AMessage(params = {}) {
  const message = params.message || params;
  const parts = Array.isArray(message?.parts) ? message.parts : [];
  let text = '';
  let dataPart = null;

  for (const part of parts) {
    if (part?.type === 'data' && part.data && typeof part.data === 'object') {
      dataPart = part.data;
    } else if (typeof part?.text === 'string' && part.text.trim()) {
      text = text ? `${text}\n${part.text.trim()}` : part.text.trim();
    }
  }

  if (!text && typeof message?.text === 'string') {
    text = message.text.trim();
  }

  return { text, dataPart, taskId: params.id || message?.taskId || `task_${crypto.randomUUID()}` };
}

/**
 * Handles an A2A JSON-RPC 2.0 request (message/send, tasks/send, agent/authenticatedExtendedCard).
 */
export async function handleA2AJsonRpc(payload, context = {}) {
  const { jsonrpc, id = null, method, params = {} } = payload || {};
  if (jsonrpc !== '2.0' || typeof method !== 'string') {
    return {
      jsonrpc: '2.0',
      id,
      error: { code: -32600, message: 'Invalid JSON-RPC 2.0 request.' },
    };
  }

  if (method === 'agent/authenticatedExtendedCard' || method === 'agent/card') {
    return {
      jsonrpc: '2.0',
      id,
      result: buildAgentCard(context.origin || ''),
    };
  }

  if (method === 'message/send' || method === 'tasks/send') {
    const { text, dataPart, taskId } = parseA2AMessage(params);
    try {
      let actionName = 'ask-portfolio';
      let actionInput = {};

      if (dataPart?.action && typeof dataPart.action === 'string') {
        actionName = dataPart.action;
        actionInput = dataPart.input || dataPart.arguments || {};
      } else if (text) {
        actionName = 'ask-portfolio';
        actionInput = { question: text };
      } else {
        actionName = 'get-profile';
        actionInput = {};
      }

      const result = await executeAction(actionName, actionInput, context);
      const summaryText =
        typeof result?.answer === 'string' ? result.answer : JSON.stringify(result, null, 2);

      return {
        jsonrpc: '2.0',
        id,
        result: {
          id: taskId,
          status: {
            state: 'completed',
            timestamp: new Date().toISOString(),
            message: {
              role: 'agent',
              parts: [
                { type: 'text', text: summaryText },
                { type: 'data', data: result },
              ],
            },
          },
          artifacts: [
            {
              name: actionName,
              parts: [
                { type: 'text', text: summaryText },
                { type: 'data', data: result },
              ],
            },
          ],
        },
      };
    } catch (err) {
      if (err instanceof ActionNotFoundError) {
        return { jsonrpc: '2.0', id, error: { code: -32601, message: err.message } };
      }
      if (err instanceof ActionValidationError) {
        return { jsonrpc: '2.0', id, error: { code: -32602, message: err.message } };
      }
      return { jsonrpc: '2.0', id, error: { code: -32603, message: 'Internal A2A execution error.' } };
    }
  }

  return {
    jsonrpc: '2.0',
    id,
    error: { code: -32601, message: `Unsupported A2A method: ${method}` },
  };
}

/**
 * Creates the Express router exposing all Agent-Native Cloud endpoints.
 */
export function createAgentNativeRouter() {
  const router = express.Router();
  const jsonParser = express.json({ limit: '32kb' });

  // Attach helpful discovery Link headers on root document requests
  router.use((req, res, next) => {
    if (req.method === 'GET' && (req.path === '/' || req.path === '/index.html')) {
      res.setHeader(
        'Link',
        [
          '</llms.txt>; rel="alternate"; type="text/markdown"',
          '</.well-known/agent-card.json>; rel="agent-card"; type="application/json"',
          '</.well-known/mcp.json>; rel="mcp-catalog"; type="application/json"',
        ].join(', '),
      );
    }
    next();
  });

  // 1. Agent-Native Discovery Documents
  router.get('/.well-known/mcp.json', (req, res) => {
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.json(buildMcpCatalog(getRequestOrigin(req)));
  });

  router.get(['/.well-known/agent-card.json', '/.well-known/agent.json'], (req, res) => {
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.json(buildAgentCard(getRequestOrigin(req)));
  });

  router.get('/llms.txt', (req, res) => {
    res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.send(renderLlmsTxt(getRequestOrigin(req)));
  });

  router.get('/llms-full.txt', (req, res) => {
    res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.send(renderLlmsFullTxt(getRequestOrigin(req)));
  });

  // 2. HTTP Actions API
  router.get(['/actions', '/_agent-native/actions'], (req, res) => {
    res.json({
      server: SERVER_INFO,
      actions: listActionDescriptors(getRequestOrigin(req)),
    });
  });

  const handleActionHttp = async (req, res) => {
    const input = req.method === 'GET' ? req.query : req.body || {};
    try {
      const result = await executeAction(req.params.name, input, {
        origin: getRequestOrigin(req),
      });
      res.json({ ok: true, action: req.params.name, result });
    } catch (err) {
      if (err instanceof ActionNotFoundError || err instanceof ActionValidationError) {
        return res.status(err.statusCode).json({ ok: false, error: err.message });
      }
      return res.status(500).json({ ok: false, error: 'Internal action error.' });
    }
  };

  router.get(['/actions/:name', '/_agent-native/actions/:name'], handleActionHttp);
  router.post(['/actions/:name', '/_agent-native/actions/:name'], jsonParser, handleActionHttp);

  // 3. Remote MCP Server (Streamable HTTP JSON-RPC 2.0 + Fetch-first /mcp/tool/:name)
  router.get('/mcp', (req, res) => {
    res.json(buildMcpCatalog(getRequestOrigin(req)));
  });

  router.post('/mcp', jsonParser, async (req, res) => {
    const context = { origin: getRequestOrigin(req) };
    if (Array.isArray(req.body)) {
      if (req.body.length > 20) {
        return res.status(400).json({ error: 'Batch size exceeds limit of 20.' });
      }
      const responses = (await Promise.all(req.body.map((item) => handleMcpJsonRpc(item, context)))).filter(Boolean);
      return res.json(responses);
    }
    const response = await handleMcpJsonRpc(req.body, context);
    if (response === null) {
      return res.status(202).end();
    }
    return res.json(response);
  });

  router.post('/mcp/tool/:name', jsonParser, async (req, res) => {
    const args = req.body && typeof req.body === 'object' ? req.body.arguments || req.body : {};
    try {
      const result = await executeAction(req.params.name, args, {
        origin: getRequestOrigin(req),
      });
      return res.json({
        ok: true,
        tool: req.params.name,
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        structuredContent: result,
      });
    } catch (err) {
      if (err instanceof ActionNotFoundError || err instanceof ActionValidationError) {
        return res.status(err.statusCode).json({ ok: false, error: err.message });
      }
      return res.status(500).json({ ok: false, error: 'Internal tool error.' });
    }
  });

  // 4. A2A Protocol (JSON-RPC 2.0)
  router.post(['/_agent-native/a2a', '/a2a'], jsonParser, async (req, res) => {
    const response = await handleA2AJsonRpc(req.body, {
      origin: getRequestOrigin(req),
    });
    return res.json(response);
  });

  // Handle malformed JSON payloads safely without leaking stack traces
  router.use((err, _req, res, next) => {
    if (err && err.type === 'entity.parse.failed') {
      return res.status(400).json({ ok: false, error: 'Invalid JSON request body.' });
    }
    if (err && err.type === 'entity.too.large') {
      return res.status(413).json({ ok: false, error: 'Request payload too large.' });
    }
    return next(err);
  });

  return router;
}
