/**
 * Kinetic sprite-sheet animator for official Claude animated glyph assets
 * (1152x1088, 18 columns x 17 rows = 306 sequential 64x64 frames).
 *
 * Uses CSS mask-image + percentage mask-position so every sprite scales cleanly
 * to any size and inherits theme colors automatically in dark and light modes.
 */

export const CLAUDE_SPRITE_REGISTRY = Object.freeze({
  nodes: {
    id: 'nodes',
    src: 'public/assets/claude/sprite-nodes.png',
    sourceUrl: 'https://assets.claude.com/aaea5abf73d358dcf70e5504a1eb5178128b502f.png',
    cols: 18,
    rows: 17,
    frames: 306,
    fps: 24,
    stillFrame: 54,
    label: 'Animated neural nodes topology glyph',
  },
  rosette: {
    id: 'rosette',
    src: 'public/assets/claude/sprite-rosette.png',
    sourceUrl: 'https://assets.claude.com/663211028c156bfbdf1a963f81356ffdea0bae52.png',
    cols: 18,
    rows: 17,
    frames: 306,
    fps: 24,
    stillFrame: 0,
    label: 'Animated geometric rosette loop glyph',
  },
  sphere: {
    id: 'sphere',
    src: 'public/assets/claude/sprite-sphere.png',
    sourceUrl: 'https://assets.claude.com/44f89b7d9602fc7e20aa5ad68cce5b2113b9708e.png',
    cols: 18,
    rows: 17,
    frames: 306,
    fps: 24,
    stillFrame: 150,
    label: 'Animated 3D particle lattice sphere glyph',
  },
});

export function resolveSpriteSpec(name) {
  const key = String(name || 'nodes').trim().toLowerCase();
  return CLAUDE_SPRITE_REGISTRY[key] || CLAUDE_SPRITE_REGISTRY.nodes;
}

/**
 * Computes exact CSS percentage mask-position for a sprite sheet frame.
 * For mask-size (cols * 100)% (rows * 100)%, column c maps to c / (cols - 1) * 100%.
 */
export function computeSpriteFramePosition(frameIndex, cols = 18, rows = 17) {
  const total = Math.max(1, cols * rows);
  const safeIdx = ((Math.floor(frameIndex) % total) + total) % total;
  const col = safeIdx % cols;
  const row = Math.floor(safeIdx / cols);
  const xPct = cols > 1 ? (col / (cols - 1)) * 100 : 0;
  const yPct = rows > 1 ? (row / (rows - 1)) * 100 : 0;
  return {
    frame: safeIdx,
    col,
    row,
    xPct: Number(xPct.toFixed(4)),
    yPct: Number(yPct.toFixed(4)),
    cssPosition: `${xPct.toFixed(4)}% ${yPct.toFixed(4)}%`,
  };
}

/**
 * Picks the most fitting Claude animated sprite for a project based on its domain.
 */
export function pickSpriteForProject(project) {
  const text = `${project?.title || ''} ${project?.badge || ''} ${(project?.tech || []).join(' ')}`.toLowerCase();
  if (/\b(rag|langgraph|langchain|agent|llm|chatbot|gemini|llamaindex|openai|surveysense|nyay)\b/.test(text)) {
    return 'nodes';
  }
  if (/\b(ml|pytorch|fraud|yolo|vision|face|classification|sorting|searching|scikit|machine|prism|fine-tuning|vector|faiss)\b/.test(text)) {
    return 'sphere';
  }
  return 'rosette';
}

const activeInstances = new Map();
let rafId = null;
let sharedObserver = null;
let domObserver = null;

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function applyFrame(el, spec, frameIndex) {
  const pos = computeSpriteFramePosition(frameIndex, spec.cols, spec.rows);
  el.style.maskPosition = pos.cssPosition;
  el.style.webkitMaskPosition = pos.cssPosition;
}

function stepLoop(now) {
  let hasRunning = false;
  for (const [el, state] of activeInstances.entries()) {
    if (!el.isConnected) {
      activeInstances.delete(el);
      continue;
    }
    if (!state.visible) continue;
    hasRunning = true;
    const elapsedSec = (now - state.startTime) / 1000;
    const frame = Math.floor(elapsedSec * state.fps + state.phaseOffset) % state.spec.frames;
    if (frame !== state.lastFrame) {
      state.lastFrame = frame;
      applyFrame(el, state.spec, frame);
    }
  }
  if (hasRunning) {
    rafId = window.requestAnimationFrame(stepLoop);
  } else {
    rafId = null;
  }
}

function ensureLoopRunning() {
  if (rafId === null && typeof window !== 'undefined' && !prefersReducedMotion()) {
    rafId = window.requestAnimationFrame(stepLoop);
  }
}

function ensureIntersectionObserver() {
  if (sharedObserver || typeof IntersectionObserver === 'undefined') return sharedObserver;
  sharedObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const state = activeInstances.get(entry.target);
        if (!state) continue;
        state.visible = entry.isIntersecting;
        if (state.visible) {
          ensureLoopRunning();
        }
      }
    },
    { rootMargin: '120px 0px' },
  );
  return sharedObserver;
}

export function mountClaudeSprite(el) {
  if (!el || typeof window === 'undefined') return;
  const spriteName = el.getAttribute('data-claude-sprite') || 'nodes';
  const spec = resolveSpriteSpec(spriteName);
  const existing = activeInstances.get(el);
  if (existing && existing.spec.id === spec.id) return;

  const customFps = Number(el.getAttribute('data-claude-fps'));
  const fps = Number.isFinite(customFps) && customFps > 0 ? Math.min(60, customFps) : spec.fps;
  const phaseAttr = Number(el.getAttribute('data-claude-phase'));
  const phaseOffset = Number.isFinite(phaseAttr) ? phaseAttr : 0;

  const resolvedSrc = new URL(`../../${spec.src.replace(/^\//, '')}`, import.meta.url).href;
  const maskUrl = `url("${resolvedSrc}")`;
  el.style.maskImage = maskUrl;
  el.style.webkitMaskImage = maskUrl;
  el.style.maskSize = `${spec.cols * 100}% ${spec.rows * 100}%`;
  el.style.webkitMaskSize = `${spec.cols * 100}% ${spec.rows * 100}%`;
  el.style.maskRepeat = 'no-repeat';
  el.style.webkitMaskRepeat = 'no-repeat';

  const reduced = prefersReducedMotion();
  applyFrame(el, spec, reduced ? spec.stillFrame : phaseOffset);

  const state = {
    spec,
    fps,
    phaseOffset,
    startTime: performance.now(),
    lastFrame: -1,
    visible: true,
  };
  activeInstances.set(el, state);

  if (!reduced) {
    const observer = ensureIntersectionObserver();
    if (observer) {
      observer.observe(el);
    }
    ensureLoopRunning();
  }
}

export function initClaudeSprites(root = typeof document !== 'undefined' ? document : null) {
  if (!root || typeof window === 'undefined') return;
  const nodes = root.querySelectorAll('[data-claude-sprite]');
  nodes.forEach((node) => mountClaudeSprite(node));
}

function watchDynamicSprites() {
  if (domObserver || typeof MutationObserver === 'undefined' || !document.body) return;
  domObserver = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.type === 'attributes' && m.target?.hasAttribute?.('data-claude-sprite')) {
        mountClaudeSprite(m.target);
      } else if (m.type === 'childList') {
        for (const added of m.addedNodes) {
          if (added.nodeType !== 1) continue;
          if (added.hasAttribute?.('data-claude-sprite')) {
            mountClaudeSprite(added);
          }
          if (added.querySelectorAll) {
            added.querySelectorAll('[data-claude-sprite]').forEach((child) => mountClaudeSprite(child));
          }
        }
      }
    }
  });
  domObserver.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['data-claude-sprite'],
  });
}

if (typeof document !== 'undefined') {
  const boot = () => {
    initClaudeSprites(document);
    watchDynamicSprites();
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
}
