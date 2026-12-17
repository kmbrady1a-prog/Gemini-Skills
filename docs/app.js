(function () {
  'use strict';

  var D = window.FLOW_SITE_DATA;
  if (!D) return;

  var SPEC_BASE = 'https://github.com/kmbrady1a-prog/Gemini-Skills/blob/main/';
  var state = { stageIndex: 0, vibeIndex: 0, chartIndex: 0, promptGroup: 'all', lightboxOpen: false, playbookStatus: 'closed' };
  var lastFocusedEl = null;
  var playbookAbort = null;
  var copyTimers = new WeakMap();

  function byId(id) { return document.getElementById(id); }
  function clearNode(node) { while (node.firstChild) node.removeChild(node.firstChild); }
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }
  function extLink(href, label, className) {
    var a = el('a', className || '', label);
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener';
    return a;
  }
  function renderSegTabs(container, items, isActive, getLabel, onPick) {
    clearNode(container);
    items.forEach(function (item, idx) {
      var btn = el('button', 'seg-btn', getLabel(item));
      btn.type = 'button';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', isActive(item, idx) ? 'true' : 'false');
      btn.addEventListener('click', function () { onPick(item, idx); });
      container.appendChild(btn);
    });
  }

  function renderStagePanel(container, stage) {
    clearNode(container);
    var left = el('div');
    var bar = el('div', 'stage-bar');
    bar.style.background = stage.accentVar;
    left.appendChild(bar);
    left.appendChild(el('p', 'stage-when', stage.when));
    left.appendChild(el('h3', '', stage.title));
    left.appendChild(el('p', 'muted', stage.summary));
    left.appendChild(el('p', 'stage-skills', stage.skills.join('  ·  ')));

    var right = el('div');
    var ol = el('ol', 'stage-steps');
    stage.steps.forEach(function (stepText) { ol.appendChild(el('li', '', stepText)); });
    right.appendChild(ol);
    container.appendChild(left);
    container.appendChild(right);
  }

  function syncAllStageViews() {
    var tabs = byId('workflow-stage-tabs');
    var panel = byId('workflow-stage-panel');
    if (!tabs || !panel) return;
    renderSegTabs(tabs, D.STAGES, function (_, i) { return i === state.stageIndex; },
      function (s) { return s.shortLabel; },
      function (_, i) { state.stageIndex = i; syncAllStageViews(); });
    renderStagePanel(panel, D.STAGES[state.stageIndex]);
  }

  function renderVibeComparator() {
    renderSegTabs(byId('vibe-tabs'), D.VIBE_COMPARISONS, function (_, i) { return i === state.vibeIndex; },
      function (c) { return c.label; },
      function (_, i) { state.vibeIndex = i; renderVibeComparator(); });
    var cur = D.VIBE_COMPARISONS[state.vibeIndex];
    byId('vibe-summary').textContent = cur.summary;
    byId('vibe-bad-title').textContent = cur.vibeTitle;
    byId('vibe-bad-code').textContent = cur.vibeCode;
    byId('vibe-bad-cost').textContent = cur.vibeCost;
    byId('vibe-good-title').textContent = cur.flowTitle;
    byId('vibe-good-code').textContent = cur.flowCode;
    byId('vibe-good-benefit').textContent = cur.flowBenefit;
  }

  function renderVibeFailuresAndResearch() {
    var list = byId('vibe-failure-list');
    clearNode(list);
    D.VIBE_FAILURE_MODES.forEach(function (item) {
      var row = el('div', 'failure-row');
      var c1 = el('div'); c1.appendChild(el('h3', '', item.title)); c1.appendChild(el('p', 'muted', item.symptom));
      var c2 = el('div'); c2.appendChild(el('h3', '', 'Cost in production')); c2.appendChild(el('p', 'muted', item.impact));
      var c3 = el('div'); c3.appendChild(el('h3', '', 'How /flow-* curbs and catches it')); c3.appendChild(el('p', '', item.mitigation));
      row.appendChild(c1); row.appendChild(c2); row.appendChild(c3);
      list.appendChild(row);
    });

    var ext = D.RESEARCH_EXTENSION;
    var slot = byId('research-evidence-slot');
    if (!ext || (!ext.docPath && (!ext.findings || ext.findings.length === 0))) {
      slot.hidden = true;
      return;
    }
    slot.hidden = false;
    byId('research-slot-title').textContent = ext.docTitle || 'Deep Research Findings';
    byId('research-slot-intro').textContent = ext.intro || '';
    var ul = byId('research-slot-list');
    clearNode(ul);
    (ext.findings || []).forEach(function (f) {
      var li = el('li');
      li.appendChild(el('strong', '', f.claim + ' '));
      if (f.sourceUrl) li.appendChild(extLink(f.sourceUrl, '(' + (f.sourceLabel || 'Source') + ')'));
      if (f.mitigation) li.appendChild(document.createTextNode(' Countermeasure: ' + f.mitigation));
      ul.appendChild(li);
    });
    var caveatEl = byId('research-slot-caveat');
    if (caveatEl) caveatEl.textContent = ext.caveat || '';
    var linkWrap = byId('research-slot-link-wrap');
    clearNode(linkWrap);
    linkWrap.hidden = !(ext.docPath || ext.repoUrl);
    if (ext.docPath) {
      var readBtn = el('button', 'btn-primary', 'Read full research report');
      readBtn.type = 'button';
      readBtn.addEventListener('click', function () {
        openMarkdownModal('Why Vibe Coding Breaks Apps (2024 to 2026 Research)', ext.docPath, 'vibe-coding-research.md', this);
      });
      linkWrap.appendChild(readBtn);
    }
    if (ext.repoUrl) linkWrap.appendChild(extLink(ext.repoUrl, 'View report in GitHub repo', 'btn-secondary'));
  }

  function renderFrontDoorsAndRules() {
    var fdGrid = byId('front-doors-grid');
    clearNode(fdGrid);
    D.FRONT_DOORS.forEach(function (fd) {
      var item = el('article', 'flat-item');
      item.appendChild(el('h3', '', fd.title));
      item.appendChild(el('p', 'small muted', 'Examples: ' + fd.examples));
      item.appendChild(el('p', '', fd.why));
      fdGrid.appendChild(item);
    });

    var backbone = byId('rules-backbone');
    clearNode(backbone);
    var colLeft = el('div');
    colLeft.appendChild(el('h3', '', 'Four always-on global rules (<= 40 lines each)'));
    var ulLeft = el('ul');
    D.GLOBAL_RULES.alwaysOn.forEach(function (r) {
      var li = el('li');
      li.appendChild(el('strong', '', r.role + ' '));
      li.appendChild(el('code', '', r.plugin));
      li.appendChild(document.createTextNode(': ' + r.detail));
      ulLeft.appendChild(li);
    });
    colLeft.appendChild(ulLeft);

    var colRight = el('div');
    colRight.appendChild(el('h3', '', 'Seven on-demand topic rules (model_decision)'));
    var ulRight = el('ul');
    D.GLOBAL_RULES.onDemand.forEach(function (r) {
      var li = el('li');
      li.appendChild(el('code', '', r.file));
      li.appendChild(document.createTextNode(' (' + r.trigger + '): ' + r.detail));
      ulRight.appendChild(li);
    });
    colRight.appendChild(ulRight);
    colRight.appendChild(el('p', 'small muted', 'Five plugins (flow-plan, flow-debug, flow-qa, flow-discuss-design, flow-security-audit) plus all three imported plugins carry zero always-on rules.'));
    backbone.appendChild(colLeft);
    backbone.appendChild(colRight);

    var tbody = byId('enforcement-tbody');
    clearNode(tbody);
    D.ENFORCEMENT_LAYERS.forEach(function (row) {
      var tr = el('tr');
      var td1 = el('td'); td1.appendChild(el('strong', '', row.layer));
      tr.appendChild(td1);
      tr.appendChild(el('td', '', row.how));
      tr.appendChild(el('td', '', row.reliability));
      tbody.appendChild(tr);
    });

    var tokenGrid = byId('token-grid');
    clearNode(tokenGrid);
    D.TOKEN_LAYERS.forEach(function (tl) {
      var item = el('article', 'flat-item');
      item.appendChild(el('h3', '', tl.title));
      item.appendChild(el('p', '', tl.detail));
      tokenGrid.appendChild(item);
    });
  }

  function renderSkillsAndImports() {
    var relGrid = byId('reliability-grid');
    if (relGrid && D.RELIABILITY_PILLARS) {
      clearNode(relGrid);
      D.RELIABILITY_PILLARS.forEach(function (rp) {
        var card = el('article', 'flat-item');
        card.appendChild(el('h3', '', rp.title));
        card.appendChild(el('p', '', rp.detail));
        relGrid.appendChild(card);
      });
    }

    var tbody = byId('skills-tbody');
    clearNode(tbody);
    D.SKILLS_CATALOG.forEach(function (sk) {
      var tr = el('tr');
      var td1 = el('td');
      var a = extLink(SPEC_BASE + sk.spec, '');
      a.appendChild(el('code', '', sk.command));
      td1.appendChild(a);
      tr.appendChild(td1);
      tr.appendChild(el('td', '', sk.role));
      tr.appendChild(el('td', '', sk.modes));
      tr.appendChild(el('td', '', sk.rules));
      tbody.appendChild(tr);
    });

    var impGrid = byId('imported-grid');
    clearNode(impGrid);
    D.IMPORTED_PLUGINS.forEach(function (p) {
      var item = el('article', 'flat-item');
      var h3 = el('h3');
      h3.appendChild(el('code', '', p.command));
      h3.appendChild(document.createTextNode(' (' + p.source + ', ' + p.license + ')'));
      item.appendChild(h3);
      item.appendChild(el('p', '', p.role));
      impGrid.appendChild(item);
    });
  }

  function renderFlowcharts() {
    renderSegTabs(byId('chart-tabs'), D.FLOWCHARTS, function (_, i) { return i === state.chartIndex; },
      function (c) { return c.tabLabel; },
      function (_, i) { state.chartIndex = i; renderFlowcharts(); });
    var cur = D.FLOWCHARTS[state.chartIndex];
    var img = byId('chart-preview-img');
    img.src = cur.src;
    img.alt = cur.alt;
    byId('chart-preview-title').textContent = cur.title;
    byId('chart-preview-caption').textContent = cur.caption;
    byId('chart-raw-link').href = cur.src;
  }

  function stepChart(delta) {
    state.chartIndex = (state.chartIndex + delta + D.FLOWCHARTS.length) % D.FLOWCHARTS.length;
    renderFlowcharts();
    updateLightboxContent();
  }

  function copyText(text, btn) {
    function setFeedback(label, isOk) {
      var prev = copyTimers.get(btn);
      if (prev) clearTimeout(prev);
      btn.textContent = label;
      btn.classList.toggle('is-copied', isOk);
      copyTimers.set(btn, setTimeout(function () {
        btn.textContent = 'Copy prompt';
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

  function renderPrompts() {
    var groups = [
      { id: 'all', label: 'All Prompts' },
      { id: 'kickoff', label: 'Stage 1: Kickoff' },
      { id: 'daily', label: 'Stage 2: Daily Slices & Lock-In' },
      { id: 'debug', label: 'Debug & Trace' },
      { id: 'audit', label: 'Stages 3 & 4: Audits' }
    ];
    renderSegTabs(byId('prompt-filter-tabs'), groups, function (g) { return g.id === state.promptGroup; },
      function (g) { return g.label; },
      function (g) { state.promptGroup = g.id; renderPrompts(); });

    var grid = byId('prompt-grid');
    clearNode(grid);
    D.PLAYBOOK_PROMPTS.filter(function (p) {
      return state.promptGroup === 'all' || p.group === state.promptGroup;
    }).forEach(function (p) {
      var card = el('article', 'prompt-item');
      var head = el('div', 'prompt-head');
      var meta = el('div');
      meta.appendChild(el('h3', '', p.title));
      meta.appendChild(el('p', 'prompt-meta', p.command + ' | ' + p.when));
      var btn = el('button', 'copy-btn', 'Copy prompt');
      btn.type = 'button';
      btn.addEventListener('click', function () { copyText(p.prompt, btn); });
      head.appendChild(meta); head.appendChild(btn);
      var pre = el('pre', 'prompt-pre'); pre.appendChild(el('code', '', p.prompt));
      card.appendChild(head); card.appendChild(pre);
      grid.appendChild(card);
    });
  }

  function renderCredits() {
    var grid = byId('credits-grid');
    clearNode(grid);
    D.CREDITS.forEach(function (c) {
      var item = el('article', 'flat-item');
      item.appendChild(el('h3', '', c.name + ' (' + c.license + ')'));
      item.appendChild(el('p', 'small muted', c.category + ' · ' + c.repo));
      item.appendChild(el('p', '', c.contribution));
      var linkP = el('p', 'small'); linkP.style.marginTop = '0.6rem';
      linkP.appendChild(extLink(c.url, 'Visit source'));
      item.appendChild(linkP);
      grid.appendChild(item);
    });
  }

  function openLightbox(triggerEl) {
    lastFocusedEl = triggerEl || document.activeElement;
    state.lightboxOpen = true;
    updateLightboxContent();
    byId('chart-lightbox').hidden = false;
    document.body.classList.add('modal-open');
    byId('lightbox-close').focus();
  }

  function updateLightboxContent() {
    var c = D.FLOWCHARTS[state.chartIndex];
    byId('lightbox-title').textContent = c.title;
    var img = byId('lightbox-img');
    img.src = c.src; img.alt = c.alt;
  }

  function closeLightbox() {
    if (!state.lightboxOpen) return;
    state.lightboxOpen = false;
    byId('chart-lightbox').hidden = true;
    document.body.classList.remove('modal-open');
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') lastFocusedEl.focus();
  }

  function renderMarkdownSafe(text, container) {
    clearNode(container);
    var inCode = false, codeLines = [], activeList = null;
    text.replace(/\r\n/g, '\n').split('\n').forEach(function (line) {
      if (line.indexOf('```') === 0) {
        activeList = null;
        if (!inCode) { inCode = true; codeLines = []; }
        else { var pre = el('pre'); pre.appendChild(el('code', '', codeLines.join('\n'))); container.appendChild(pre); inCode = false; }
        return;
      }
      if (inCode) { codeLines.push(line); return; }
      if (/^#{1,3}\s+/.test(line)) {
        activeList = null;
        var level = line.match(/^(#{1,3})/)[1].length;
        container.appendChild(el(level <= 2 ? 'h2' : 'h3', '', line.replace(/^#{1,3}\s+/, '')));
        return;
      }
      if (/^[-*]\s+/.test(line)) {
        if (!activeList || activeList.tagName !== 'UL') { activeList = el('ul'); container.appendChild(activeList); }
        activeList.appendChild(el('li', '', line.replace(/^[-*]\s+/, '')));
        return;
      }
      if (/^\d+\.\s+/.test(line)) {
        if (!activeList || activeList.tagName !== 'OL') { activeList = el('ol'); container.appendChild(activeList); }
        activeList.appendChild(el('li', '', line.replace(/^\d+\.\s+/, '')));
        return;
      }
      if (line.trim() === '' || line.trim() === '---') { activeList = null; return; }
      activeList = null;
      container.appendChild(el('p', '', line));
    });
  }

  function openMarkdownModal(title, docUrl, downloadName, triggerEl) {
    lastFocusedEl = triggerEl || document.activeElement;
    if (playbookAbort) playbookAbort.abort();
    playbookAbort = new AbortController();
    state.playbookStatus = 'loading';
    byId('playbook-modal-title').textContent = title;
    var dl = byId('playbook-download-link');
    if (dl) {
      dl.href = docUrl;
      dl.setAttribute('download', downloadName);
    }
    var body = byId('playbook-modal-body');
    clearNode(body);
    body.appendChild(el('p', 'muted', 'Loading document...'));
    byId('playbook-modal').hidden = false;
    document.body.classList.add('modal-open');
    byId('playbook-close').focus();

    fetch(docUrl, { signal: playbookAbort.signal })
      .then(function (res) { if (!res.ok) throw new Error('HTTP ' + res.status); return res.text(); })
      .then(function (md) {
        if (state.playbookStatus === 'closed') return;
        state.playbookStatus = 'ready';
        renderMarkdownSafe(md, body);
      })
      .catch(function (err) {
        if (err && err.name === 'AbortError') return;
        state.playbookStatus = 'error';
        clearNode(body);
        body.appendChild(el('p', '', 'Unable to load the Markdown file inline in this browser context.'));
        body.appendChild(extLink(docUrl, 'Open Markdown file directly', 'btn-primary'));
      });
  }

  function closePlaybookModal() {
    if (state.playbookStatus === 'closed') return;
    state.playbookStatus = 'closed';
    if (playbookAbort) { playbookAbort.abort(); playbookAbort = null; }
    byId('playbook-modal').hidden = true;
    document.body.classList.remove('modal-open');
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') lastFocusedEl.focus();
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

    byId('chart-preview-trigger').addEventListener('click', function () { openLightbox(this); });
    byId('chart-preview-trigger').addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(this); }
    });
    byId('chart-zoom-btn').addEventListener('click', function () { openLightbox(this); });
    byId('lightbox-close').addEventListener('click', closeLightbox);
    byId('lightbox-prev').addEventListener('click', function () { stepChart(-1); });
    byId('lightbox-next').addEventListener('click', function () { stepChart(1); });
    byId('chart-lightbox').addEventListener('click', function (e) { if (e.target === this) closeLightbox(); });

    byId('open-playbook-btn').addEventListener('click', function () {
      openMarkdownModal('AI Development Playbook and Copy-Paste Prompts', './ai-development-playbook.md', 'AI_Development_Playbook_and_Prompts.md', this);
    });
    byId('playbook-close').addEventListener('click', closePlaybookModal);
    byId('playbook-modal').addEventListener('click', function (e) { if (e.target === this) closePlaybookModal(); });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (state.lightboxOpen) closeLightbox();
        if (state.playbookStatus !== 'closed') closePlaybookModal();
        if (drawer.classList.contains('is-open')) closeDrawer();
      } else if (state.lightboxOpen && e.key === 'ArrowLeft') {
        stepChart(-1);
      } else if (state.lightboxOpen && e.key === 'ArrowRight') {
        stepChart(1);
      }
    });
  }

  syncAllStageViews();
  renderVibeComparator();
  renderVibeFailuresAndResearch();
  renderFrontDoorsAndRules();
  renderSkillsAndImports();
  renderFlowcharts();
  renderPrompts();
  renderCredits();
  bindChrome();
})();
