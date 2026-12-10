import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const HTML_FILES = [
  'index.html',
  'about.html',
  'projects.html',
  'case-study-surveysense.html',
  'case-study-fraud-detection.html',
  'case-study-plantscientist.html',
  'case-study-oltp-olap.html',
];

const read = (relPath) => fs.readFileSync(new URL(`./${relPath}`, import.meta.url), 'utf8');
const indexHtml = read('index.html');
const styleCss = read('style.css');

test('Two font families only (Inter and JetBrains Mono) across all pages and CSS', () => {
  for (const file of HTML_FILES) {
    const html = read(file);
    assert.match(html, /family=Inter:wght@400;500;600&family=JetBrains\+Mono:wght@400;500/, `${file} must load Inter and JetBrains Mono`);
    for (const banned of ['Plus+Jakarta', 'DM+Sans', 'IBM+Plex', 'Newsreader', 'Syne', 'Oswald']) {
      assert.equal(html.includes(banned), false, `${file} must not load banned font ${banned}`);
    }
  }
  assert.match(styleCss, /--font-sans:\s*"Inter"/);
  assert.match(styleCss, /--font-mono:\s*"JetBrains Mono"/);
  assert.doesNotMatch(styleCss, /serif-mode|Plus Jakarta Sans|DM Sans|IBM Plex Mono|Newsreader|Syne/);
});

test('Removed AI-slop elements, eyebrows, marquee, browser frames, quote card, and duplicate CTAs', () => {
  const forbiddenPatterns = [
    /claude-asset\.png/,
    /id="font-toggle"/,
    /craft-section\.js/,
    /projects-showcase\.js/,
    /ps-macbook/,
    /ps-browser-frame/,
    /exp-kpi-grid/,
    /SECTION 02 \/\//,
    /03 · EXPERIENCE \/\//,
    /01 \/ /,
    /The Invisible Work That Matters/,
    /Builder First, Analyst Always/,
    /Say Hello/,
    /Let’s Connect|Let's Connect/,
    /Let’s talk|Let's talk/,
    /title=".*Preview/i,
  ];
  for (const pattern of forbiddenPatterns) {
    assert.doesNotMatch(indexHtml, pattern, `Unexpected removed pattern matched in index.html: ${pattern}`);
  }
  assert.doesNotMatch(styleCss, /claude-asset\.png|marquee|ps-macbook/);
});

test('Homepage follows requested section order, primary title, proof points, and unique non-repeated metrics', () => {
  assert.match(indexHtml, /Data Scientist — GenAI &amp; ML Systems/);
  assert.match(indexHtml, /Data Scientist building production GenAI and ML systems\./);

  const sectionOrder = [
    'id="top"',
    'id="work"',
    'id="experience"',
    'id="skills"',
    'id="writing"',
    'id="mentorship"',
    'id="faq"',
    'id="contact"',
  ];
  let prevIdx = -1;
  for (const marker of sectionOrder) {
    const idx = indexHtml.indexOf(marker);
    assert.ok(idx > prevIdx, `Expected ${marker} after previous section`);
    prevIdx = idx;
  }

  // Ensure key metrics appear at most once on index.html (no metric repetition)
  const uniqueMetrics = ['0.82 PR-AUC', '0.61 rule baseline', '3-min incremental', '~30% less manual reporting', '88% accuracy', '4 hours to 1 hour'];
  for (const metric of uniqueMetrics) {
    const count = indexHtml.split(metric).length - 1;
    assert.equal(count, 1, `Expected metric "${metric}" to appear exactly once on index.html, found ${count}`);
  }
});

test('Zero em-dashes in body prose copy across homepage and case studies', () => {
  for (const file of HTML_FILES) {
    const html = read(file);
    // Strip the single explicit primary title string allowed in CONTEXT ("Data Scientist — GenAI &amp; ML Systems")
    const withoutTitle = html.replace(/Data Scientist — GenAI (&amp;|&) ML Systems/g, '');
    const mainMatch = withoutTitle.match(/<main[\s\S]*?<\/main>/);
    assert.ok(mainMatch, `${file} must have a <main> landmark`);
    assert.equal(mainMatch[0].includes('—'), false, `${file} contains an em-dash in <main> body copy`);
  }
});

test('All four dedicated case studies exist with the six required sections', () => {
  const caseFiles = [
    'case-study-surveysense.html',
    'case-study-fraud-detection.html',
    'case-study-plantscientist.html',
    'case-study-oltp-olap.html',
  ];
  const requiredHeadings = [
    '<h2>Problem</h2>',
    '<h2>Constraints</h2>',
    '<h2>Architecture</h2>',
    '<h2>What I built</h2>',
    '<h2>Evaluation and results</h2>',
    '<h2>What I would do next</h2>',
  ];

  for (const file of caseFiles) {
    assert.ok(indexHtml.includes(`href="${file}"`), `index.html should link to ${file}`);
    const content = read(file);
    for (const heading of requiredHeadings) {
      assert.ok(content.includes(heading), `${file} missing required section ${heading}`);
    }
  }
});

test('Contact links, resume links, X handle, Substack posts, and single copyright footer are valid', () => {
  assert.match(indexHtml, /href="Paramjeet_rout\(01\)\.pdf"/);
  assert.match(indexHtml, /mailto:routparamjeet@gmail\.com/);
  assert.match(indexHtml, /https:\/\/github\.com\/routparam12/);
  assert.match(indexHtml, /https:\/\/www\.linkedin\.com\/in\/paramjeet-rout2026/);
  assert.match(indexHtml, /https:\/\/substack\.com\/@paramjeetrout/);
  assert.match(indexHtml, /https:\/\/x\.com\/Paramjeet_r/);
  assert.match(indexHtml, /paramjeetrout\.substack\.com\/p\//);

  const copyrightMatches = indexHtml.match(/© 2026 Paramjeet Rout/g) || [];
  assert.equal(copyrightMatches.length, 1, `Expected 1 copyright line on index.html, found ${copyrightMatches.length}`);
});
