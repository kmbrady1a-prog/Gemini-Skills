(function () {
  'use strict';

  var PATHS = [
    {
      id: 'antigravity',
      shortLabel: 'Google Antigravity (Native)',
      title: 'Native Plugin Sync & Validation (Windows / macOS / Linux)',
      when: 'Best when: You run Google Antigravity IDE or the agy CLI',
      accentVar: 'var(--stage-1)',
      summary: 'Clone workFlow-Skills, sync the 9 /flow-* plugins as a set (plus the 3 imported plugins) into ~/.gemini/config/plugins/ with staging-atomic swaps, and verify SHA-256 parity.',
      note: 'Install the 9 /flow-* skills as a set so shared gate, Slice #0, and reliability-loop rules resolve (+ 3 optional imported plugins)',
      steps: [
        'Clone the repository locally from GitHub.',
        'Run scripts/sync-plugins.ps1 -Direction PushToGlobal (or copy all 9 plugins/flow-* folders as a set to ~/.gemini/config/plugins/ on macOS/Linux).',
        'Run scripts/validate-suite.ps1 -CheckGlobalParity to confirm manifests, <= 40-line AGENTS.md rules, <= 180-char model_decision rules, case-exact PROJECT_MAP.md paths/omissions, and SHA-256 parity.',
        'Open any project in Antigravity and type /flow- in chat to launch /flow-project-map, /flow-discuss-design, or /flow-plan.'
      ]
    },
    {
      id: 'other-agents',
      shortLabel: 'Other Agents (Claude, Codex, Cursor...)',
      title: 'Agent-Driven Import & Native Conversion Prompt',
      when: 'Best when: You use Claude Code, Codex CLI, Cursor, Windsurf, OpenCode, or Cline',
      accentVar: 'var(--stage-2)',
      summary: 'Keep the repo clean and paste one harness-agnostic prompt so your target coding agent converts the 9 /flow-* workflows into its own native format.',
      note: 'Preserves Plan Approval Gates, Floor Guard, Front Doors, and zero-history isolation without Antigravity tool bloat',
      steps: [
        'Copy the universal conversion prompt below and paste it into your coding agent.',
        'Answer its two setup questions (global vs. project install, and whether Firebase/Firestore is in scope).',
        'Let the agent merge the 4 core rules, convert conditional rules, and map Antigravity primitives (ask_question, exit_plan_mode, invoke_subagent) to its native tools.',
        'Review its post-conversion verification summary and start with /flow-project-map or /flow-plan.'
      ]
    }
  ];

  var AGY_COMMANDS = [
    {
      title: '1. Clone the repository',
      meta: 'Run once in your projects folder',
      code: 'git clone https://github.com/kmbrady1a-prog/workFlow-Skills.git\ncd workFlow-Skills'
    },
    {
      title: '2. Push plugins to global Antigravity config (Windows)',
      meta: 'Staging-atomic sync to ~/.gemini/config/plugins/',
      code: 'powershell -ExecutionPolicy Bypass -File .\\scripts\\sync-plugins.ps1 -Direction PushToGlobal'
    },
    {
      title: '3. Verify manifests, rule caps, and global parity',
      meta: 'Confirms file sets and SHA-256 hashes match',
      code: 'powershell -ExecutionPolicy Bypass -File .\\scripts\\validate-suite.ps1 -CheckGlobalParity'
    },
    {
      title: '4. Optional: Pull live edits or clean legacy folders',
      meta: 'Use PullFromGlobal before committing global tweaks',
      code: 'powershell -ExecutionPolicy Bypass -File .\\scripts\\sync-plugins.ps1 -Direction PullFromGlobal'
    }
  ];

  var MAPPING_ROWS = [
    { layer: '1. Package & Skill Layout', agy: 'plugins/flow-*/ (plugin.json, assets/logo.svg, skills/flow-*/)', target: 'Drop plugin.json, logos, and sync scripts; move SKILL.md + references/ into native skills/commands directory.' },
    { layer: '2. Always-On Rules', agy: '4 compact rules/AGENTS.md files (5 plugins ship zero rules)', target: 'Keep 5 plugins zero-rule; merge the 4 AGENTS.md files into CLAUDE.md, AGENTS.md, or .cursor/rules/.' },
    { layer: '3. Conditional Topic Rules', agy: '7 trigger: model_decision rules (4 in flow-refactor-audit/rules/, 3 in flow-spec-check/rules/)', target: 'Map to native path/glob rules or load on demand from references/.' },
    { layer: '4. Project Context Kit & Logs', agy: 'GEMINI.md (<= 120 lines) + docs/PROJECT_MAP.md (<= 200 lines) + mechanical-checks.md + backlog-template.md + release-check.md', target: 'Rename GEMINI.md to native root file (e.g. CLAUDE.md / AGENTS.md) while keeping PROJECT_MAP.md, sub-maps, save-guard/map recipes, BACKLOG/RUNBOOK templates, and docs/lessons.md intact.' },
    { layer: '5. Tools, Plan Gate & Subagents', agy: 'ask_question, exit_plan_mode, appDataDir, invoke_subagent (flash/inherit), firestore-rules-author', target: 'Translate to native interactive questions, Plan Mode, local scratch reports, subagent tiers, and web/browser tools.' },
    { layer: '6. Operational Hygiene & Check', agy: 'Gemini prompt-caching tips + validate-suite.ps1', target: 'Strip Antigravity-only CLI/caching notes, verify all local paths resolve, and confirm zero unmapped tool names remain.' }
  ];

  var UNIVERSAL_PROMPT = [
    'I want to port the `/flow-*` engineering workflow suite from the `workFlow-Skills` repository (currently built for Google Antigravity / Gemini) into your native agent/IDE environment.',
    '',
    'First, locate or clone the `workFlow-Skills` repository (`https://github.com/kmbrady1a-prog/workFlow-Skills` if not already local), inspect `README.md`, `docs/PROJECT_MAP.md`, and the 9 `plugins/flow-*/` directories (`flow-project-map`, `flow-discuss-design`, `flow-spec-check`, `flow-plan`, `flow-debug`, `flow-research-resolve`, `flow-refactor-audit`, `flow-security-audit`, `flow-qa`). *(Ignore `scripts/`, `docs/*.html`, and the 3 non-`flow-*` imported plugins unless I ask for them.)*',
    '',
    'Before making changes, inspect your own harness capabilities and ask me briefly:',
    '1. Whether to install globally (user-wide) or locally in a specific project.',
    '2. Whether I use Firebase/Firestore (so you know whether to keep or strip Firestore/emulator overlays and `firestore-rules-author` delegation).',
    '',
    'Then convert all 9 `/flow-*` plugins as a set into your native format using these exact mapping rules, preserving all engineering guardrails, read-only gates, verification rules, and subagent isolation:',
    '',
    '1. **Package & Skill Discovery Layout**',
    '   - Drop Antigravity-only packaging (`plugin.json`, `assets/logo.svg`, `~/.gemini/config/plugins/`, and `scripts/sync-plugins.ps1` / `validate-suite.ps1`).',
    '   - Move each `plugins/flow-*/skills/flow-*/` folder (`SKILL.md` + `references/`) into your native skills/commands directory, preserving `/flow-*` slash-command or skill invocation names and progressive-disclosure links to `references/*.md`.',
    '',
    '2. **Always-On & Conditional Rules**',
    '   - Five plugins (`flow-plan`, `flow-debug`, `flow-qa`, `flow-discuss-design`, `flow-security-audit`) have **zero** always-on rules: keep them that way so baseline context stays lean.',
    '   - Merge the 4 always-on rule files (`plugins/flow-project-map/rules/AGENTS.md`, `plugins/flow-spec-check/rules/AGENTS.md`, `plugins/flow-research-resolve/rules/AGENTS.md`, `plugins/flow-refactor-audit/rules/AGENTS.md`) into your native global/project instruction file (e.g., `CLAUDE.md`, `AGENTS.md`, `.cursor/rules/`, etc.), keeping each section ultra-lean.',
    '   - Convert the 7 Antigravity `trigger: model_decision` rules—4 in `plugins/flow-refactor-audit/rules/` (`day-0-greenfield.md`, `shared-code-buckets.md`, `storage-data-integrity.md`, `ui-screens-and-debug-ids.md`) and 3 in `plugins/flow-spec-check/rules/` (`test-quality.md`, `receiving-code-review.md`, `reliability-loop.md`)—into your harness\'s conditional/glob-triggered rules, or move them into each skill\'s `references/` loaded on demand if your harness has no topic-triggered rules.',
    '',
    '3. **Project Context File (`GEMINI.md` -> Native Equivalent)**',
    '   - Update `/flow-project-map`, its templates (`plugins/flow-project-map/skills/flow-project-map/references/gemini-template.md`), and all rule/skill references from `GEMINI.md` to your harness\'s native project instruction filename (or `AGENTS.md` if supported).',
    '   - Keep `docs/PROJECT_MAP.md` (`SCR-001`+ screen IDs, shared Front-Door table, `"Read ONLY When..."` Smart Doc Index, and `docs/maps/<domain>.md` sub-maps), `plugins/flow-project-map/skills/flow-project-map/references/{mechanical-checks,backlog-template,readiness-ledger}.md`, `plugins/flow-qa/skills/flow-qa/references/release-check.md`, `scripts/save-guard.sh`, `docs/BACKLOG.md`, `docs/lessons.md`, `docs/RUNBOOK.md`, `docs/CHANGELOG.md`, and the `<= 120` / `<= 200` line caps intact.',
    '',
    '4. **Antigravity-Specific Tools, Paths & Handshakes**',
    '   Translate every Antigravity primitive in `SKILL.md`, `references/`, and `rules/` to your native equivalent (or a clear plain-text fallback):',
    '   - `ask_question` -> your interactive user-choice tool, or numbered plain-text options in chat (never invent an `"Other"` option if your UI adds one automatically).',
    '   - `<appDataDir>/brain/<conversation-id>/implementation_plan.md` + `ArtifactMetadata` (`UserFacing`, `RequestFeedback`) + `exit_plan_mode` ("Artifact-Only" handoff) -> your native Plan Mode and plan file, or a dedicated gitignored/scratch plan path (e.g., `.agent-plans/implementation_plan.md`) while keeping the hard rule: **no workspace file edits or mutating commands before explicit `Approve`**.',
    '   - `<appDataDir>/brain/<conversation-id>/*_report.md` (used by `flow-spec-check`, `flow-refactor-audit`, `flow-security-audit`, `flow-qa`, `flow-discuss-design`) -> a clean local report path (or direct chat output + optional saved report).',
    '   - `invoke_subagent` (`research`, `self`, `browser`) + `Model: "flash"` / `"inherit"` -> your native subagent/task mechanism. Preserve read-only and zero-history isolation (for Goldfish, Red-Team, and Doubt reviewers), keep embedded risk-zone `/flow-spec-check` Mode 3 reviews on `"inherit"` or stronger (never a weaker tier), and map `"flash"` to your fast/cheap model tier (or `"inherit"` if your harness has no tier parameter). If your harness lacks subagents, replace those steps with explicit sequential/isolated self-review passes and note the limitation.',
    '   - Plain-Git reliability recipes (`refs/flow/before/*`, `refs/flow/tests-red/*`, `ready-*` / `live-*` release tags, `hotfix/*`, and `scripts/save-guard.sh` inside `# >>> flow save-guard >>>` markers) -> preserve verbatim as shell/Git steps.',
    '   - `firestore-rules-author` -> if Firebase is in scope, map to a dedicated Firestore rules specialist agent/skill in your environment (or explicitly allow direct rules review using a strict checklist if no subagent exists); if Firebase is out of scope, leave Firebase overlays optional/omitted.',
    '   - `search_web` & `browser` / `chrome-devtools` -> your native web search tool and browser/Playwright tool (or manual/CLI fallback if unavailable).',
    '',
    '5. **Remove Gemini/Antigravity-Specific Operational Notes**',
    '   - Strip references to Gemini prompt caching, `Flash`/`Pro`/Orchestrator model tiers, `antigravity` CLI commands, and Windows PowerShell plugin sync.',
    '',
    '6. **Verify Before Finishing**',
    '   - Confirm all internal file/reference links in the converted `SKILL.md` and rule files resolve on disk.',
    '   - Confirm no leftover Antigravity-only tool names (`ask_question`, `exit_plan_mode`, `invoke_subagent`, `appDataDir`, `ArtifactMetadata`, `model_decision`) remain unmapped.',
    '   - Summarize what was installed where, any capabilities your harness lacks (e.g., subagent isolation or browser tooling), and how to invoke `/flow-plan`, `/flow-debug`, and `/flow-project-map`.'
  ].join('\n');

  var activeMode = 0;
  var copyTimers = new WeakMap();

  function byId(id) { return document.getElementById(id); }
  function clearNode(node) { while (node.firstChild) node.removeChild(node.firstChild); }
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function copyText(text, btn, defaultLabel) {
    function setFeedback(label, isOk) {
      var prev = copyTimers.get(btn);
      if (prev) clearTimeout(prev);
      btn.textContent = label;
      btn.classList.toggle('is-copied', isOk);
      copyTimers.set(btn, setTimeout(function () {
        btn.textContent = defaultLabel;
        btn.classList.remove('is-copied');
        copyTimers.delete(btn);
      }, 1800));
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { setFeedback('Copied', true); }, function () { fallbackCopy(text, setFeedback); });
    } else {
      fallbackCopy(text, setFeedback);
    }
  }

  function fallbackCopy(text, done) {
    var ta = el('textarea');
    ta.value = text; ta.setAttribute('readonly', '');
    ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { var ok = document.execCommand('copy'); done(ok ? 'Copied' : 'Copy failed', ok); }
    catch (e) { done('Copy failed', false); }
    document.body.removeChild(ta);
  }

  function buildCopyCard(title, metaText, codeText, btnLabel) {
    var card = el('article', 'prompt-item');
    var head = el('div', 'prompt-head');
    var meta = el('div');
    meta.appendChild(el('h3', '', title));
    meta.appendChild(el('p', 'prompt-meta', metaText));
    var btn = el('button', 'copy-btn', btnLabel);
    btn.type = 'button';
    btn.addEventListener('click', function () { copyText(codeText, btn, btnLabel); });
    head.appendChild(meta);
    head.appendChild(btn);
    var pre = el('pre', 'prompt-pre');
    pre.appendChild(el('code', '', codeText));
    card.appendChild(head);
    card.appendChild(pre);
    return card;
  }

  function renderWorkbench() {
    var tabs = byId('install-mode-tabs');
    clearNode(tabs);
    PATHS.forEach(function (p, idx) {
      var btn = el('button', 'seg-btn', p.shortLabel);
      btn.type = 'button';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', idx === activeMode ? 'true' : 'false');
      btn.addEventListener('click', function () { activeMode = idx; renderWorkbench(); });
      tabs.appendChild(btn);
    });

    var cur = PATHS[activeMode];
    var panel = byId('install-mode-panel');
    clearNode(panel);
    var left = el('div');
    var bar = el('div', 'stage-bar');
    bar.style.background = cur.accentVar;
    left.appendChild(bar);
    left.appendChild(el('p', 'stage-when', cur.when));
    left.appendChild(el('h3', '', cur.title));
    left.appendChild(el('p', 'muted', cur.summary));
    left.appendChild(el('p', 'stage-skills', cur.note));

    var right = el('div');
    var ol = el('ol', 'stage-steps');
    cur.steps.forEach(function (s) { ol.appendChild(el('li', '', s)); });
    right.appendChild(ol);
    panel.appendChild(left);
    panel.appendChild(right);
  }

  function renderStatic() {
    var cmdGrid = byId('agy-commands-grid');
    clearNode(cmdGrid);
    AGY_COMMANDS.forEach(function (c) {
      cmdGrid.appendChild(buildCopyCard(c.title, c.meta, c.code, 'Copy command'));
    });

    var tbody = byId('mapping-tbody');
    clearNode(tbody);
    MAPPING_ROWS.forEach(function (r) {
      var tr = el('tr');
      var td1 = el('td'); td1.appendChild(el('strong', '', r.layer));
      tr.appendChild(td1);
      tr.appendChild(el('td', '', r.agy));
      tr.appendChild(el('td', '', r.target));
      tbody.appendChild(tr);
    });

    var slot = byId('conversion-prompt-slot');
    clearNode(slot);
    slot.appendChild(buildCopyCard(
      'Universal Agent Import & Conversion Prompt',
      'Works with Claude Code, Codex CLI, Cursor, Windsurf, OpenCode, or Cline',
      UNIVERSAL_PROMPT,
      'Copy prompt'
    ));
  }

  function bindChrome() {
    var header = byId('site-header');
    function onScroll() { header.classList.toggle('is-scrolled', window.scrollY > 12); }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    var toggle = byId('nav-toggle');
    var drawer = byId('mobile-drawer');
    function closeDrawer() { drawer.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); }
    toggle.addEventListener('click', function () {
      var open = drawer.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    drawer.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', closeDrawer); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) closeDrawer();
    });
  }

  renderWorkbench();
  renderStatic();
  bindChrome();
})();
