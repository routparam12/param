const BLOCKED_EXACT_PATHS = new Set([
  '/server.js',
  '/server-utils.js',
  '/server-utils.test.js',
  '/projects-utils.test.js',
  '/craft-section.test.js',
  '/bottom-sections.test.js',
  '/package.json',
  '/package-lock.json',
  '/metadata.json',
]);

const BLOCKED_PREFIXES = [
  '/.git',
  '/.github',
  '/.playwright-cli',
  '/.aistudio',
  '/node_modules',
  '/scripts',
];

const RESUME_ALIAS_PATHS = new Set([
  '/Paramjeet_rout(01).pdf',
  '/Paramjeet_Rout_Resume.pdf',
]);

/**
 * Normalizes a URL pathname and checks whether it is allowed to be served publicly.
 * Blocks server files, package metadata, dotfiles, scripts, and traversal attempts.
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

  // Block hidden files/directories anywhere in path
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
 * Maps legacy resume filenames referenced in the portfolio HTML to the PDF in the repository.
 */
export function resolveResumeAlias(rawPathname) {
  if (typeof rawPathname !== 'string') return null;
  if (RESUME_ALIAS_PATHS.has(rawPathname)) {
    return 'Paramjeet(01).pdf';
  }
  return null;
}
