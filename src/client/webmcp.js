/**
 * Client-side WebMCP browser tool registration (Agent-Native convention).
 * Exposes all read-only portfolio actions via both `navigator.modelContext`
 * and `document.modelContext` so any browser-resident AI agent inspecting this
 * portfolio can discover and invoke Paramjeet's exact portfolio actions directly.
 */

function createLocalModelContextPolyfill() {
  const registeredTools = new Map();

  return {
    registerTool(tool) {
      if (!tool || typeof tool.name !== 'string') return;
      registeredTools.set(tool.name, tool);
    },
    unregisterTool(name) {
      registeredTools.delete(name);
    },
    listTools() {
      return Array.from(registeredTools.values()).map((tool) => ({
        name: tool.name,
        description: tool.description,
        inputSchema: tool.inputSchema,
        annotations: tool.annotations,
      }));
    },
    async callTool(name, input = {}) {
      const tool = registeredTools.get(name);
      if (!tool || typeof tool.execute !== 'function') {
        throw new Error(`WebMCP tool not found: ${name}`);
      }
      return tool.execute(input);
    },
  };
}

function getOrCreateModelContextTargets() {
  const targets = [];

  if (typeof navigator !== 'undefined' && navigator.modelContext && typeof navigator.modelContext.registerTool === 'function') {
    targets.push(navigator.modelContext);
  }

  if (typeof document !== 'undefined') {
    if (!document.modelContext || typeof document.modelContext.registerTool !== 'function') {
      document.modelContext = createLocalModelContextPolyfill();
    }
    if (!targets.includes(document.modelContext)) {
      targets.push(document.modelContext);
    }
  }

  return targets;
}

async function initPortfolioWebMcp() {
  const targets = getOrCreateModelContextTargets();
  if (!targets.length) return;
  if (typeof window !== 'undefined' && window.location.hostname.endsWith('.github.io')) {
    return;
  }

  const siteBase = new URL('../../', import.meta.url);

  try {
    const res = await fetch(new URL('.well-known/mcp.json', siteBase), {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return;
    const catalog = await res.json();
    const tools = Array.isArray(catalog?.tools) ? catalog.tools : [];

    for (const tool of tools) {
      const toolDefinition = {
        name: tool.name,
        description: tool.description,
        inputSchema: tool.inputSchema || { type: 'object', properties: {} },
        annotations: {
          title: tool.title || tool.name,
          readOnlyHint: true,
        },
        async execute(args = {}) {
          const response = await fetch(
            new URL(`mcp/tool/${encodeURIComponent(tool.name)}`, siteBase),
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(args && typeof args === 'object' ? args : {}),
            },
          );
          const payload = await response.json();
          if (!response.ok || payload?.ok === false) {
            throw new Error(payload?.error || `Action ${tool.name} failed.`);
          }
          return payload.structuredContent ?? payload;
        },
      };

      for (const target of targets) {
        try {
          target.registerTool(toolDefinition);
        } catch {
          // Ignore duplicate registration across hot or partial reloads
        }
      }
    }
  } catch {
    // Keep normal portfolio UX completely unaffected if network/fetch is unavailable
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initPortfolioWebMcp);
} else {
  initPortfolioWebMcp();
}
