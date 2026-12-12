/**
 * Agent-Native shared action registry and validator.
 * Every surface (HTTP API, MCP Server, A2A Protocol, and browser WebMCP)
 * dispatches through this single registry so behavior and validation stay identical.
 */

import getProfile from './get-profile.js';
import listProjects from './list-projects.js';
import getProject from './get-project.js';
import getExperience from './get-experience.js';
import getSkills from './get-skills.js';
import getContact from './get-contact.js';
import askPortfolio from './ask-portfolio.js';

export const ACTIONS = [
  getProfile,
  listProjects,
  getProject,
  getExperience,
  getSkills,
  getContact,
  askPortfolio,
];

export const ACTION_MAP = new Map(ACTIONS.map((action) => [action.name, action]));

export class ActionValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ActionValidationError';
    this.statusCode = 400;
  }
}

export class ActionNotFoundError extends Error {
  constructor(name) {
    super(`Unknown action: ${name}`);
    this.name = 'ActionNotFoundError';
    this.statusCode = 404;
  }
}

/**
 * Coerces and strictly validates untrusted input against an action's JSON Schema.
 */
export function validateActionInput(action, rawInput = {}) {
  const schema = action.inputSchema || { type: 'object', properties: {} };
  if (rawInput !== null && rawInput !== undefined && (typeof rawInput !== 'object' || Array.isArray(rawInput))) {
    throw new ActionValidationError('Action input must be a JSON object.');
  }

  const inputObj = rawInput && typeof rawInput === 'object' ? rawInput : {};
  const props = schema.properties || {};
  const required = Array.isArray(schema.required) ? schema.required : [];
  const validated = {};

  if (schema.additionalProperties === false) {
    for (const key of Object.keys(inputObj)) {
      if (!(key in props)) {
        throw new ActionValidationError(`Unexpected parameter: "${key}".`);
      }
    }
  }

  for (const [key, rule] of Object.entries(props)) {
    const rawVal = inputObj[key];
    if (rawVal === undefined || rawVal === null || rawVal === '') {
      if (required.includes(key)) {
        throw new ActionValidationError(`Missing required parameter: "${key}".`);
      }
      continue;
    }

    if (rule.type === 'string') {
      const strVal = String(rawVal).trim();
      if (rule.minLength && strVal.length < rule.minLength) {
        throw new ActionValidationError(`Parameter "${key}" must be at least ${rule.minLength} character(s).`);
      }
      if (rule.maxLength && strVal.length > rule.maxLength) {
        throw new ActionValidationError(`Parameter "${key}" exceeds max length of ${rule.maxLength}.`);
      }
      if (Array.isArray(rule.enum) && !rule.enum.includes(strVal)) {
        throw new ActionValidationError(`Parameter "${key}" must be one of: ${rule.enum.join(', ')}.`);
      }
      validated[key] = strVal;
    } else if (rule.type === 'boolean') {
      if (typeof rawVal === 'boolean') {
        validated[key] = rawVal;
      } else if (rawVal === 'true' || rawVal === '1') {
        validated[key] = true;
      } else if (rawVal === 'false' || rawVal === '0') {
        validated[key] = false;
      } else {
        throw new ActionValidationError(`Parameter "${key}" must be a boolean.`);
      }
    } else if (rule.type === 'integer') {
      const num = typeof rawVal === 'number' ? rawVal : Number(rawVal);
      if (!Number.isInteger(num)) {
        throw new ActionValidationError(`Parameter "${key}" must be an integer.`);
      }
      if (typeof rule.minimum === 'number' && num < rule.minimum) {
        throw new ActionValidationError(`Parameter "${key}" must be >= ${rule.minimum}.`);
      }
      if (typeof rule.maximum === 'number' && num > rule.maximum) {
        throw new ActionValidationError(`Parameter "${key}" must be <= ${rule.maximum}.`);
      }
      validated[key] = num;
    }
  }

  return validated;
}

/**
 * Returns serializable metadata for every registered action.
 */
export function listActionDescriptors(origin = '') {
  const base = origin.replace(/\/$/, '');
  return ACTIONS.map((action) => ({
    name: action.name,
    title: action.title,
    description: action.description,
    readOnly: action.readOnly !== false,
    authRequired: false,
    http: {
      method: action.http?.method || 'POST',
      path: `/actions/${action.name}`,
      url: base ? `${base}/actions/${action.name}` : `/actions/${action.name}`,
    },
    mcpToolPath: `/mcp/tool/${action.name}`,
    tags: action.tags || [],
    examples: action.examples || [],
    inputSchema: action.inputSchema,
  }));
}

/**
 * Validates input and invokes a named action from the shared registry.
 */
export async function executeAction(name, rawInput = {}, context = {}) {
  const actionName = String(name || '').trim();
  const action = ACTION_MAP.get(actionName);
  if (!action) {
    throw new ActionNotFoundError(actionName);
  }
  const validatedInput = validateActionInput(action, rawInput);
  return action.run(validatedInput, context);
}
