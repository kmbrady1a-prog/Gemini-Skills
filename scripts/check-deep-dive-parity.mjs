#!/usr/bin/env node
/**
 * Deterministic invariant & content-parity validator for the Technical Deep Dive (Part 1).
 *
 * Modes:
 *   node scripts/check-deep-dive-parity.mjs --sync-bundle [--md-path <file>]
 *     Generates docs/deep-dive-md.js (window.FLOW_DEEP_DIVE_MD) directly from
 *     docs/deep-dive-front-doors-rules-enforcement.md with normalized LF endings.
 *
 *   node scripts/check-deep-dive-parity.mjs --md-only [--md-path <file>]
 *     Validates docs/deep-dive-front-doors-rules-enforcement.md against DIVE-REQ-01,
 *     DIVE-REQ-03 (.md Series Roadmap), DIVE-NFR-01 (3-tier honesty & failure boundaries),
 *     DIVE-NFR-02 (all 9 HTTP-verified citations, zero discarded redirect URLs), and
 *     GFM pipe-table column integrity.
 *
 *   node scripts/check-deep-dive-parity.mjs [--full]
 *     Runs all --md-only checks PLUS verifies exact bundle sync with docs/deep-dive-md.js
 *     (window.FLOW_DEEP_DIVE_MD) and dataset parity with docs/deep-dive.js (DIVE-REQ-05).
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const args = process.argv.slice(2);
const syncBundle = args.includes('--sync-bundle');
const mdOnly = args.includes('--md-only');
const mdPathIdx = args.indexOf('--md-path');
const mdRelPath = mdPathIdx >= 0 && args[mdPathIdx + 1]
  ? args[mdPathIdx + 1]
  : 'docs/deep-dive-front-doors-rules-enforcement.md';

if (syncBundle) {
  const srcFull = path.resolve(ROOT, mdRelPath);
  if (!fs.existsSync(srcFull)) {
    console.error(`[FAIL] Cannot sync bundle: ${mdRelPath} does not exist.`);
    process.exit(1);
  }
  const normMd = fs.readFileSync(srcFull, 'utf8').replace(/\r\n/g, '\n');
  const outRel = 'docs/deep-dive-md.js';
  const outFull = path.resolve(ROOT, outRel);
  const content = `// Generated from ${mdRelPath} — do not hand-edit.\nwindow.FLOW_DEEP_DIVE_MD = ${JSON.stringify(normMd)};\n`;
  fs.writeFileSync(outFull, content, 'utf8');
  console.log(`[OK] Synced ${outRel} from ${mdRelPath} (${normMd.length} chars).`);
  process.exit(0);
}

const REQUIRED_URLS = [
  'https://arxiv.org/abs/2602.11988',
  'https://www.anthropic.com/research/effective-context-engineering-for-ai-agents',
  'https://openai.com/index/harness-engineering/',
  'https://martinfowler.com/articles/harness-engineering.html',
  'https://www.thoughtworks.com/radar/techniques/codebase-cognitive-debt',
  'https://arxiv.org/abs/2603.17973',
  'https://code.claude.com/docs/en/hooks',
  'https://metr.org/blog/2025-06-05-recent-reward-hacking/',
  'https://cognition.com/blog/dont-build-multi-agents',
];

const BANNED_URLS = [
  'cursor.com/blog/hooks-for-security-and-platform-teams',
  'cursor.com/docs/agent/hooks',
  'anthropic.com/engineering/effective-context-engineering-for-ai-agents',
  'docs.claude.com/en/docs/claude-code/hooks',
];

const NINE_FLOW_SKILLS = [
  '/flow-discuss-design',
  '/flow-spec-check',
  '/flow-project-map',
  '/flow-plan',
  '/flow-research-resolve',
  '/flow-debug',
  '/flow-refactor-audit',
  '/flow-security-audit',
  '/flow-qa',
];

const SEVEN_MODEL_DECISION_RULES = [
  'day-0-greenfield.md',
  'shared-code-buckets.md',
  'storage-data-integrity.md',
  'ui-screens-and-debug-ids.md',
  'test-quality.md',
  'receiving-code-review.md',
  'reliability-loop.md',
];

const THREE_IMPORTED_PLUGINS = [
  'deep-research',
  'gemini-frontend-design',
  'floorplan',
];

const ALLOWED_ENFORCEMENT_TIERS = new Set([
  'Hard Mechanical',
  'Human / Zero-History Gate',
  'Probabilistic Prompt',
]);

const ALLOWED_ROADMAP_STATUSES = new Set([
  'Live on This Page',
  'Live Dedicated Page',
  'Upcoming Installment',
]);

const TEN_ROADMAP_PARTS = [
  'Part 1',
  'Part 2',
  'Part 3',
  'Part 4',
  'Part 5',
  'Part 6',
  'Part 7',
  'Part 8',
  'Part 9',
  'Part 10',
];

const CORE_COUNT_ASSERTIONS = [
  ['7 shared-code rule buckets (shared-code-buckets.md)', /\b7\b[^\n]{0,90}shared-code-buckets\.md|shared-code-buckets\.md[^\n]{0,90}\b7\b/i],
  ['8 showcase Front-Door areas / Area #8 Config & Flags', /(?:#8|Area\s+#8|\b8\b[^\n]{0,60}(?:showcase|Front-Door|areas))/i],
  ['4 always-on AGENTS.md files', /(?:\b4\b|`4`|only 4)[^\n]{0,60}(?:plugins|always-on|plain-Markdown)?[^\n]{0,40}AGENTS\.md/i],
  ['7 model_decision topic rules', /(?:\b7\b|`7`)[^\n]{0,70}(?:Progressive-Disclosure|on-demand|topic|`?model_decision`?)/i],
  ['5 zero-rule /flow-* skills', /(?:\b5\b|`5`)[^\n]{0,70}(?:`?\/flow-\*`?\s+skills|of\s+9\s+skills)/i],
  ['9 /flow-* skills', /(?:\b9\b|`9`)\s+`?\/flow-\*`?\s+skills/i],
];

const failures = [];
function fail(breakName, detail) {
  failures.push(`[FAIL] ${breakName}: ${detail}`);
}

function splitGfmRow(line) {
  const trimmed = line.trim();
  if (!trimmed.startsWith('|') || !trimmed.endsWith('|')) return null;
  const inner = trimmed.slice(1, -1);
  const cells = [];
  let cur = '';
  for (let i = 0; i < inner.length; i++) {
    if (inner[i] === '\\' && i + 1 < inner.length && inner[i + 1] === '|') {
      cur += '|';
      i++;
    } else if (inner[i] === '|') {
      cells.push(cur.trim());
      cur = '';
    } else {
      cur += inner[i];
    }
  }
  cells.push(cur.trim());
  return cells;
}

function stripMdFormatting(text) {
  return text
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .trim();
}

function extractGfmTables(rawMd) {
  const lines = rawMd.split(/\r?\n/);
  const tables = [];
  let inFence = false;
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      i++;
      continue;
    }
    if (!inFence && line.trim().startsWith('|') && i + 1 < lines.length) {
      const headerCells = splitGfmRow(line);
      const sepCells = splitGfmRow(lines[i + 1]);
      const isSep = sepCells
        && headerCells
        && sepCells.length === headerCells.length
        && sepCells.every((c) => /^:?-{3,}:?$/.test(c));
      if (headerCells && isSep) {
        const startLine = i + 1;
        const rows = [];
        let j = i + 2;
        while (j < lines.length && !/^\s*```/.test(lines[j]) && lines[j].trim().startsWith('|')) {
          const rowCells = splitGfmRow(lines[j]);
          rows.push({ lineNumber: j + 1, raw: lines[j], cells: rowCells });
          j++;
        }
        tables.push({ startLine, headers: headerCells, rows });
        i = j;
        continue;
      }
    }
    i++;
  }
  return tables;
}

// 1. Canonical Markdown checks
const mdFullPath = path.resolve(ROOT, mdRelPath);
if (!fs.existsSync(mdFullPath)) {
  fail(
    'Missing canonical Markdown deep dive',
    `Expected file at ${mdRelPath} does not exist on disk`
  );
  console.error(failures.join('\n'));
  process.exit(1);
}

const rawMd = fs.readFileSync(mdFullPath, 'utf8');

// 1a. External URLs (all 9 required, 0 banned/redirected)
for (const url of REQUIRED_URLS) {
  if (!rawMd.includes(url)) {
    fail('Missing verified Section 5 citation URL in Markdown', url);
  }
}
for (const badUrl of BANNED_URLS) {
  if (rawMd.includes(badUrl)) {
    fail('Discarded or redirected citation URL leaked into Markdown', badUrl);
  }
}

// 1b. Placeholder dead-link ban
if (/\]\(\s*#\s*\)/.test(rawMd) || /href\s*=\s*["']#["']/i.test(rawMd)) {
  fail('Dead placeholder link detected in Markdown', 'Found ](#) or href="#"');
}

// 1c. Canonical suite enumerations & reconciled anchors (SC-01)
if (!/Section\s+1,\s*Path\s+A,\s*step\s+3/i.test(rawMd)) {
  fail(
    'Missing exact /flow-debug bypass check anchor',
    'Expected "Section 1, Path A, step 3" in Markdown'
  );
}
if (/§\s*1\.3\b/.test(rawMd)) {
  fail(
    'Bogus section anchor §1.3 present in Markdown',
    '/flow-debug SKILL.md has no §1.3 heading; cite Section 1, Path A, step 3'
  );
}
for (const [countLabel, countRegex] of CORE_COUNT_ASSERTIONS) {
  if (!countRegex.test(rawMd)) {
    fail('Missing or drifted core suite count in Markdown', countLabel);
  }
}
for (const skill of NINE_FLOW_SKILLS) {
  if (!rawMd.includes(skill)) {
    fail('Missing /flow-* skill identifier in Markdown', skill);
  }
}
for (const ruleFile of SEVEN_MODEL_DECISION_RULES) {
  if (!rawMd.includes(ruleFile)) {
    fail('Missing model_decision topic rule filename in Markdown', ruleFile);
  }
}
for (const imported of THREE_IMPORTED_PLUGINS) {
  if (!rawMd.includes(imported)) {
    fail('Missing imported zero-rule plugin reference in Markdown', imported);
  }
}

const REQUIRED_TOKENS = [
  ['ESLint import boundary rule', 'no-restricted-imports'],
  ['ESLint global boundary rule', 'no-restricted-globals'],
  ['Python Ruff banned-api rule', 'TID251'],
  ['Kotlin Detekt boundary rule', 'ForbiddenImport'],
  ['Dart/Flutter boundary unit test', 'flutter_test'],
  ['Brownfield adoption pattern', 'Scoped Ratchet'],
  ['Local save guard script', 'scripts/save-guard.sh'],
  ['Zero-dep JS map freshness recipe', 'check-map.mjs'],
  ['Save guard hook marker', '# >>> flow save-guard >>>'],
  ['Off-index before-snapshot Git ref', 'refs/flow/before/'],
  ['Tests-red baseline Git ref', 'refs/flow/tests-red/'],
  ['Skill TDD pressure-test playbook', 'docs/skill-tdd-playbook.md'],
  ['Internal research baseline cross-reference', 'docs/vibe-coding-research.md'],
];
for (const [label, token] of REQUIRED_TOKENS) {
  if (!rawMd.includes(token)) {
    fail(`Missing ${label} in Markdown`, `Expected token "${token}"`);
  }
}

// Non-AST disclosure (inline domain math & visual literals)
if (!/inline\s+(domain|business)\s+math/i.test(rawMd) || !/(hardcoded|magic)\s+(visual|theme|color|#hex)/i.test(rawMd)) {
  fail(
    'Missing honest non-AST linter boundary disclosure',
    'Markdown must explicitly disclose inline domain/business math and hardcoded visual/theme literals as workflow/audit-enforced rather than AST-linter-enforced'
  );
}

// 1d. GFM table structural integrity across all tables
const tables = extractGfmTables(rawMd);
if (tables.length < 3) {
  fail(
    'Insufficient structured GFM tables in Markdown',
    `Expected >= 3 GFM tables (Enforcement Matrix, External Evidence, Series Roadmap); found ${tables.length}`
  );
}
for (const tbl of tables) {
  const expectedCols = tbl.headers.length;
  for (const row of tbl.rows) {
    if (!row.cells || row.cells.length !== expectedCols) {
      fail(
        'Broken GFM pipe-table column count (unescaped "|" or malformed row)',
        `Table at line ${tbl.startLine} expects ${expectedCols} columns, but line ${row.lineNumber} has ${row.cells ? row.cells.length : 0}`
      );
    }
  }
}

// 1e. Enforcement Matrix table validation (DIVE-NFR-01)
const matrixTable = tables.find((t) => {
  const norm = t.headers.map((h) => stripMdFormatting(h).toLowerCase());
  return norm.some((h) => h.includes('tier')) && norm.some((h) => h.includes('failure') || h.includes('bypass'));
});
if (!matrixTable) {
  fail(
    'Missing 3-Tier Enforcement Matrix GFM table in Markdown',
    'No table found with "Tier" and "Failure / Bypass Boundary" columns'
  );
} else {
  const normHeaders = matrixTable.headers.map((h) => stripMdFormatting(h).toLowerCase());
  const tierIdx = normHeaders.findIndex((h) => h.includes('tier'));
  const boundaryIdx = normHeaders.findIndex((h) => h.includes('failure') || h.includes('bypass'));
  if (matrixTable.rows.length < 8) {
    fail(
      'Enforcement Matrix table too small',
      `Expected >= 8 mechanisms across the 4 lifecycle layers; found ${matrixTable.rows.length}`
    );
  }
  const seenTiers = new Set();
  for (const row of matrixTable.rows) {
    if (!row.cells || row.cells.length !== matrixTable.headers.length) continue;
    const tierVal = stripMdFormatting(row.cells[tierIdx]);
    const boundaryVal = stripMdFormatting(row.cells[boundaryIdx]);
    if (!ALLOWED_ENFORCEMENT_TIERS.has(tierVal)) {
      fail(
        'Invalid enforcement tier enum in Enforcement Matrix',
        `Line ${row.lineNumber} has "${tierVal}" (allowed: ${Array.from(ALLOWED_ENFORCEMENT_TIERS).join(' | ')})`
      );
    } else {
      seenTiers.add(tierVal);
    }
    if (!boundaryVal || boundaryVal.length < 15 || /^(none|n\/a|-|tbd)$/i.test(boundaryVal)) {
      fail(
        'Empty or evasive failure boundary in Enforcement Matrix',
        `Line ${row.lineNumber} must state a concrete failure/bypass boundary (>= 15 chars), got "${boundaryVal}"`
      );
    }
  }
  for (const reqTier of ALLOWED_ENFORCEMENT_TIERS) {
    if (!seenTiers.has(reqTier)) {
      fail('Enforcement Matrix omits required tier category', `Tier "${reqTier}" never appears`);
    }
  }
}

// 1f. Adversarial Bypass Walkthroughs (>= 5 distinct traces)
const traceMatches = rawMd.match(/^#{3,4}\s+Trace\s+\d+\b/gm) || [];
if (traceMatches.length < 5) {
  fail(
    'Fewer than 5 Adversarial Bypass Walkthrough headings in Markdown',
    `Expected >= 5 "### Trace N" / "#### Trace N" sections; found ${traceMatches.length}`
  );
}

// 1g. Compact 10-Row Series Roadmap Table (DIVE-REQ-03)
const roadmapTable = tables.find((t) => {
  const norm = t.headers.map((h) => stripMdFormatting(h).toLowerCase());
  return norm.some((h) => h.includes('status')) && norm.some((h) => h.includes('installment') || h.includes('part') || h.includes('order'));
});
if (!roadmapTable) {
  fail(
    'Missing Series Roadmap GFM table in Markdown',
    'No table found with "Order / Part / Installment" and "Status" columns'
  );
} else {
  if (roadmapTable.rows.length !== 10) {
    fail(
      'Series Roadmap table row count mismatch',
      `Expected exactly 10 rows (Part 1 + 9 /flow-* skills); found ${roadmapTable.rows.length}`
    );
  }
  const normHeaders = roadmapTable.headers.map((h) => stripMdFormatting(h).toLowerCase());
  const statusIdx = normHeaders.findIndex((h) => h.includes('status'));
  const joinedRows = roadmapTable.rows.map((r) => r.raw).join('\n');
  for (const partId of TEN_ROADMAP_PARTS) {
    if (!joinedRows.includes(partId)) {
      fail('Series Roadmap table omits installment identifier', partId);
    }
  }
  for (const skill of NINE_FLOW_SKILLS) {
    if (!joinedRows.includes(skill)) {
      fail('Series Roadmap table omits /flow-* skill', skill);
    }
  }
  for (const row of roadmapTable.rows) {
    if (!row.cells || row.cells.length !== roadmapTable.headers.length) continue;
    const rawStatusCell = row.cells[statusIdx];
    const cleanStatus = stripMdFormatting(rawStatusCell.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1'));
    if (!ALLOWED_ROADMAP_STATUSES.has(cleanStatus)) {
      fail(
        'Invalid Series Roadmap status value',
        `Line ${row.lineNumber} has "${cleanStatus}" (allowed: ${Array.from(ALLOWED_ROADMAP_STATUSES).join(' | ')})`
      );
    }
    if (row.raw.includes('/flow-security-audit') && !row.raw.includes('./security.html')) {
      fail(
        'Series Roadmap /flow-security-audit row missing ./security.html link',
        `Line ${row.lineNumber}`
      );
    }
  }
}

// 2. Full .md <-> .js parity checks (Cycle 2 default mode)
if (!mdOnly) {
  const bundleRel = 'docs/deep-dive-md.js';
  const pageJsRel = 'docs/deep-dive.js';
  const bundleFull = path.resolve(ROOT, bundleRel);
  const pageJsFull = path.resolve(ROOT, pageJsRel);

  if (!fs.existsSync(bundleFull)) {
    fail('Missing offline Markdown bundle script', `${bundleRel} not found on disk`);
  } else {
    const bundleCode = fs.readFileSync(bundleFull, 'utf8');
    // Static zero-eval parsing: allow only optional leading comments + window.FLOW_DEEP_DIVE_MD = "...";
    const stripped = bundleCode.replace(/^\s*(?:\/\/[^\r\n]*\r?\n|\/\*[\s\S]*?\*\/\s*)*/, '').trim();
    const assignMatch = stripped.match(/^window\.FLOW_DEEP_DIVE_MD\s*=\s*("(?:\\.|[^"\\])*")\s*;?\s*$/);
    if (!assignMatch) {
      fail(
        'Unsafe or malformed docs/deep-dive-md.js bundle format',
        `${bundleRel} must consist strictly of optional comments + window.FLOW_DEEP_DIVE_MD = <JSON string literal>; (no executable statements)`
      );
    } else {
      try {
        const bundledMd = JSON.parse(assignMatch[1]);
        const normDisk = rawMd.replace(/\r\n/g, '\n');
        const normBundle = typeof bundledMd === 'string' ? bundledMd.replace(/\r\n/g, '\n') : '';
        if (normBundle !== normDisk) {
          fail(
            'Drift between canonical .md and docs/deep-dive-md.js bundle',
            `window.FLOW_DEEP_DIVE_MD (${normBundle.length} chars) !== ${mdRelPath} (${normDisk.length} chars)`
          );
        }
      } catch (err) {
        fail('Invalid JSON string literal in docs/deep-dive-md.js', err.message);
      }
    }
  }

  if (!fs.existsSync(pageJsFull)) {
    fail('Missing interactive page controller script', `${pageJsRel} not found on disk`);
  } else {
    const pageJs = fs.readFileSync(pageJsFull, 'utf8');
    for (const url of REQUIRED_URLS) {
      if (!pageJs.includes(url)) {
        fail('Citation URL drift between Markdown and docs/deep-dive.js', `Missing ${url} in ${pageJsRel}`);
      }
    }
    for (const badUrl of BANNED_URLS) {
      if (pageJs.includes(badUrl)) {
        fail('Discarded/redirected URL present in docs/deep-dive.js', badUrl);
      }
    }
    for (const [countLabel, countRegex] of CORE_COUNT_ASSERTIONS) {
      if (!countRegex.test(pageJs)) {
        fail('Core suite count drift in docs/deep-dive.js', `Missing ${countLabel} in ${pageJsRel}`);
      }
    }
    for (const ruleFile of SEVEN_MODEL_DECISION_RULES) {
      if (!pageJs.includes(ruleFile)) {
        fail('model_decision rule drift in docs/deep-dive.js', `Missing ${ruleFile} in ${pageJsRel}`);
      }
    }
    for (const partId of TEN_ROADMAP_PARTS) {
      if (!pageJs.includes(partId)) {
        fail('Series Roadmap installment identifier drift in docs/deep-dive.js', `Missing ${partId} in ${pageJsRel}`);
      }
    }
    for (const skill of NINE_FLOW_SKILLS) {
      if (!pageJs.includes(skill)) {
        fail('Series Roadmap / skill drift in docs/deep-dive.js', `Missing ${skill} in ${pageJsRel}`);
      }
    }
    for (const statusLabel of ALLOWED_ROADMAP_STATUSES) {
      if (!pageJs.includes(statusLabel)) {
        fail('Series Roadmap status label drift in docs/deep-dive.js', `Missing "${statusLabel}" in ${pageJsRel}`);
      }
    }
    if (!pageJs.includes('./security.html')) {
      fail('Series Roadmap link missing in docs/deep-dive.js', 'Expected ./security.html for /flow-security-audit');
    }
    for (const tier of ALLOWED_ENFORCEMENT_TIERS) {
      if (!pageJs.includes(tier)) {
        fail('Enforcement tier drift in docs/deep-dive.js', `Missing tier "${tier}"`);
      }
    }
    const REQUIRED_STACK_TABS = [
      'TS / ESLint',
      'Python / Ruff',
      'Kotlin / Detekt',
      'Dart / Generic Test',
      'save-guard.sh',
      'check-map.mjs',
    ];
    for (const tab of REQUIRED_STACK_TABS) {
      if (!pageJs.includes(tab)) {
        fail('Missing required stack tab in docs/deep-dive.js', tab);
      }
    }
  }
}

if (failures.length > 0) {
  console.error(failures.join('\n'));
  console.error(`\nDeep-dive parity & invariant check FAILED with ${failures.length} issue(s).`);
  process.exit(1);
}

console.log(
  `[OK] Deep-dive parity & invariant check PASSED (${mdOnly ? '--md-only' : '--full'}: ${REQUIRED_URLS.length} verified URLs, ${tables.length} GFM tables, ${traceMatches.length} adversarial traces, 10 roadmap rows).`
);
process.exit(0);
