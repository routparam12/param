import path from 'node:path';

const BLOCKED_EXACT_PATHS = new Set([
  '/server.js',
  '/package.json',
  '/package-lock.json',
  '/bun.lock',
  '/metadata.json',
  '/readme.md',
  '/data/portfolio-sync.json',
]);

const BLOCKED_PREFIXES = [
  '/.git',
  '/.github',
  '/.playwright-cli',
  '/.aistudio',
  '/node_modules',
  '/scripts',
  '/tests',
  '/actions',
  '/src/server',
];

const RESUME_ALIAS_PATHS = new Set([
  '/Paramjeet_rout(01).pdf',
  '/Paramjeet_Rout_Resume.pdf',
  '/Paramjeet(01).pdf',
]);

const CASE_STUDY_FILES = new Set([
  '/case-study-surveysense.html',
  '/case-study-fraud-detection.html',
  '/case-study-plantscientist.html',
  '/case-study-oltp-olap.html',
]);

const LEGACY_ASSET_ALIASES = new Map([
  ['/style.css', 'src/styles/style.css'],
  ['/theme.js', 'src/client/theme.js'],
  ['/craft-section.js', 'src/client/craft-section.js'],
  ['/projects-showcase.js', 'src/client/projects-showcase.js'],
  ['/projects-utils.js', 'src/client/projects-utils.js'],
]);

/**
 * Normalizes a URL pathname and checks whether it is allowed to be served publicly.
 * Blocks server files, action definitions, tests, package metadata, dotfiles, scripts, and traversal attempts.
 */
export function isPublicAssetPath(rawPathname) {
  if (typeof rawPathname !== 'string' || !rawPathname.startsWith('/')) {
    return false;
  }

  let decoded;
  try {
    decoded = decodeURIComponent(rawPathname);
  } catch {
    return false;
  }

  if (decoded.includes('\0') || decoded.includes('\\') || decoded.includes('..')) {
    return false;
  }

  const normalized = decoded.replace(/\/{2,}/g, '/');
  const lower = normalized.toLowerCase();

  // Block hidden files/directories anywhere in path (well-known agent endpoints are routed explicitly before static)
  if (normalized.split('/').some((segment) => segment.startsWith('.'))) {
    return false;
  }

  if (BLOCKED_EXACT_PATHS.has(lower)) {
    return false;
  }

  for (const prefix of BLOCKED_PREFIXES) {
    if (lower === prefix || lower.startsWith(`${prefix}/`)) {
      return false;
    }
  }

  return true;
}

/**
 * Maps legacy resume filenames referenced in portfolio HTML to the canonical PDF under public/.
 */
export function resolveResumeAlias(rawPathname) {
  if (typeof rawPathname !== 'string') return null;
  if (RESUME_ALIAS_PATHS.has(rawPathname)) {
    return 'public/Paramjeet(01).pdf';
  }
  return null;
}

/**
 * Maps root-level case study URLs and legacy asset paths to their clean reorganized locations.
 */
export function resolveLegacyPageOrAsset(rawPathname) {
  if (typeof rawPathname !== 'string') return null;
  if (CASE_STUDY_FILES.has(rawPathname)) {
    return `pages/case-studies${rawPathname}`;
  }
  if (LEGACY_ASSET_ALIASES.has(rawPathname)) {
    return LEGACY_ASSET_ALIASES.get(rawPathname);
  }
  return null;
}

/**
 * Safely resolves a relative file path inside baseDir and enforces strict directory confinement.
 */
export function resolveSafeFilePath(baseDir, relativePath) {
  const resolvedBase = path.resolve(baseDir);
  const resolvedTarget = path.resolve(resolvedBase, relativePath);
  if (!resolvedTarget.startsWith(`${resolvedBase}${path.sep}`)) {
    return null;
  }
  return resolvedTarget;
}
