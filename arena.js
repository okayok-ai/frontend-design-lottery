/* ==========================================================================
   FRONTEND DESIGN LOTTERY — arena interactions
   No dependencies. Reads window.LOTTERY_ARENA from data/arena-data.js.
   Views: hero summary · edition selector · model league · head-to-head.
   QA hook: window.LotteryArena.setData(nextData) re-renders from any valid data.
   ========================================================================== */
(() => {
  'use strict';

  let data = window.LOTTERY_ARENA || { meta: {}, editions: [], rubric: [], runs: [] };
  data.meta = data.meta || {};
  data.editions = data.editions || [];
  data.rubric = data.rubric || [];
  data.runs = data.runs || [];

  const $ = (selector, context) => (context || document).querySelector(selector);
  const $$ = (selector, context) => Array.from((context || document).querySelectorAll(selector));
  const number = (value, fallback = 0) => (Number.isFinite(Number(value)) ? Number(value) : fallback);
  const pad2 = (value) => String(value).padStart(2, '0');
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, (char) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);
  }
  function attr(value) { return esc(value); }
  function dashDate(value) { return String(value || '').replace(/-/g, '.'); }
  function text(el, value) { if (el) el.textContent = value == null ? '' : String(value); }
  function linkHref(value) {
    if (!value) return '#';
    return /^https?:\/\//i.test(value) ? value : value;
  }
  function repoFile(path) {
    if (!path) return data.meta.repo || '#';
    return /^https?:\/\//i.test(path) ? path : `${data.meta.repo || ''}/blob/main/${path}`;
  }
  function editionById(id) { return data.editions.find((edition) => edition.id === id) || null; }
  function runById(id) { return data.runs.find((run) => run.id === id) || null; }
  function initials(name) {
    const words = String(name || '?').trim().split(/[\s_-]+/).filter(Boolean);
    if (!words.length) return '??';
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  function weightTotal() { return data.rubric.reduce((sum, item) => sum + number(item.weight), 0); }

  function runScore(run) {
    if (!run || !run.scores) return null;
    const total = weightTotal();
    if (!total) return null;
    let sum = 0;
    let used = 0;
    data.rubric.forEach((criterion) => {
      const raw = Number(run.scores[criterion.id]);
      if (Number.isFinite(raw)) {
        sum += clamp(raw, 0, 5) * number(criterion.weight);
        used += number(criterion.weight);
      }
    });
    if (!used) return null;
    return (sum / used) * 20;
  }
  function scoreLabel(run) { const score = runScore(run); return score == null ? '—' : score.toFixed(1); }
  function statusLabel(run) {
    if (run.status === 'provisional') return 'PROVISIONAL · 初评';
    if (run.status === 'reviewed') return 'REVIEWED · 已评';
    return run.status ? String(run.status).toUpperCase() : 'UNRATED · 待评';
  }
  function dateCompare(a, b) { return String(b.date || '').localeCompare(String(a.date || '')); }
  function scoreCompare(a, b) {
    const sa = runScore(a); const sb = runScore(b);
    if (sa == null && sb == null) return 0;
    if (sa == null) return 1;
    if (sb == null) return -1;
    return sb - sa;
  }

  const state = { edition: null, filter: 'all', sort: 'score', compare: [] };
  let pendingCompareMessage = '';

  function resetState() {
    state.edition = data.editions.length ? data.editions[0].id : null;
    state.filter = 'all';
    state.sort = 'score';
    state.compare = [];
    pendingCompareMessage = '';
  }

  /* ======================================================================
     HERO
     ====================================================================== */

  function renderHero() {
    const runs = data.runs;
    const editions = data.editions;
    const models = new Set(runs.map((run) => run.modelSlug || String(run.model || '').toLowerCase())).size;
    const worlds = editions.reduce((sum, edition) => sum + (edition.worlds || []).length, 0);
    const checks = runs.reduce((sum, run) => sum + number(run.qa && run.qa.passed), 0);
    text($('#statModels'), pad2(models));
    text($('#statRuns'), pad2(runs.length));
    text($('#statWorlds'), pad2(worlds));
    text($('#statChecks'), checks.toLocaleString('en-US'));
    text($('#ledgerStatus'), data.meta.status || 'OPEN CALL');
    text($('#ledgerUpdated'), dashDate(data.meta.updated) || '—');

    const first = editions[0];
    if (first) {
      [ $('#heroEditionLink'), $('#ledgerEditionLink') ].forEach((link) => {
        if (link) link.setAttribute('href', linkHref(first.href));
      });
    }

    const ranked = runs.filter((run) => runScore(run) != null).sort(scoreCompare);
    const leader = ranked[0];
    if (leader) {
      const score = runScore(leader);
      text($('#leaderName'), leader.model || 'Untitled model');
      text($('#leaderMeta'), `${leader.provider || 'Unknown'} · ${leader.harness || '—'}`);
      text($('#leaderScore'), score.toFixed(1));
      const bar = $('#leaderBar');
      if (bar) {
        bar.style.width = '0%';
        window.requestAnimationFrame(() => {
          bar.style.width = `${clamp(score, 0, 100).toFixed(1)}%`;
        });
      }
      text($('#leaderNote'), leader.note || '');
      text($('#ledgerUpdated'), dashDate(leader.date || data.meta.updated) || '—');
    } else {
      text($('#leaderName'), runs.length ? 'Awaiting score' : 'Awaiting first run');
      text($('#leaderMeta'), '还没有提交评分');
      text($('#leaderScore'), '—');
      text($('#leaderNote'), '选择一份 brief，让第一个模型交卷。');
      const bar = $('#leaderBar'); if (bar) bar.style.width = '0%';
    }
  }

  /* ======================================================================
     EDITION
     ====================================================================== */

  function worldCardMarkup(world, index) {
    const style = [
      `--w-surface:${attr(world.surface || '#e8e2d6')}`,
      `--w-ink:${attr(world.ink || '#0c0e0c')}`,
      `--w-accent:${attr(world.accent || '#203dff')}`,
      `--w-accent-ink:${attr(world.accentInk || '#ffffff')}`
    ].join(';');
    const tags = (world.tags || []).map((tag) => `<li>${esc(tag)}</li>`).join('');
    return `
      <article class="world-card" data-world="${attr(world.id)}" style="${style}">
        <a class="world-card__link" href="${attr(linkHref(world.href))}" aria-label="进入 ${attr(world.no)} ${attr(world.name)}，${attr(world.role)}">
          <span class="world-card__media">
            <img src="${attr(world.image)}" alt="${attr(world.alt || world.name)}" width="1440" height="900" loading="${index < 2 ? 'eager' : 'lazy'}" decoding="async">
            <span class="world-card__no" aria-hidden="true">${esc(world.no)}</span>
            <span class="world-card__open" aria-hidden="true">OPEN <i>↗</i></span>
          </span>
          <div class="world-card__body">
            <div class="world-card__meta"><span>${esc(world.en)}</span><span>${esc(world.role)}</span></div>
            <h3 class="world-card__name">${esc(world.name)}</h3>
            <p class="world-card__line">${esc(world.line)}</p>
            <ul class="world-card__tags" aria-label="特色：${esc((world.tags || []).join('、'))}">${tags}</ul>
          </div>
        </a>
      </article>`;
  }

  function renderEditionSwitch() {
    const host = $('#editionSwitch');
    if (!host) return;
    if (data.editions.length < 2) {
      host.hidden = true;
      host.innerHTML = '';
      return;
    }
    host.hidden = false;
    host.innerHTML = data.editions.map((edition) => `
      <button class="edition-tab" type="button" data-edition="${attr(edition.id)}" aria-pressed="${edition.id === state.edition}">
        <span>${esc(edition.no)}</span>${esc(edition.title)} / ${esc(edition.titleEn)}
      </button>`).join('');
  }

  function renderEdition() {
    const edition = editionById(state.edition) || data.editions[0];
    if (!edition) return;
    state.edition = edition.id;

    text($('#editionHeadlineA'), edition.headlineA || edition.title);
    text($('#editionHeadlineB'), edition.headlineB || edition.titleEn);
    text($('#editionSummary'), edition.summary || '');
    text($('#editionThesis'), edition.thesis || '');
    text($('#editionLabel'), `${edition.label || 'VOL. ' + edition.no} / ${edition.title}`);
    text($('#editionDate'), dashDate(edition.date) || '—');
    const brief = $('#editionBrief');
    if (brief) {
      brief.setAttribute('href', repoFile(edition.brief));
      brief.setAttribute('target', '_blank');
      brief.setAttribute('rel', 'noopener noreferrer');
    }
    const enter = $('#editionEnter');
    if (enter) enter.setAttribute('href', linkHref(edition.href));
    const enterBrief = $('#enterBriefLink');
    if (enterBrief) {
      enterBrief.setAttribute('href', repoFile(edition.brief));
      enterBrief.setAttribute('target', '_blank');
      enterBrief.setAttribute('rel', 'noopener noreferrer');
    }
    const grid = $('#worldGrid');
    if (grid) {
      grid.innerHTML = (edition.worlds || []).map(worldCardMarkup).join('');
      grid.style.setProperty('--world-count', String((edition.worlds || []).length));
    }
    const runs = data.runs.filter((run) => run.edition === edition.id);
    const author = $('#editionAuthor');
    if (author) {
      if (runs.length) {
        runs.sort(scoreCompare);
        const top = runs[0];
        const more = runs.length > 1 ? ` <span>·</span> 等 ${runs.length} 个跑分` : '';
        author.innerHTML = `本期交卷：<strong>${esc(top.model || 'Untitled model')}</strong> <span>·</span> ${esc(dashDate(top.date))}${more}`;
      } else {
        author.textContent = '本期尚无跑分，等待第一个模型交卷。';
      }
    }
    if (data.editions.length > 1) {
      $$('[data-edition]', $('#editionSwitch')).forEach((button) => {
        button.setAttribute('aria-pressed', String(button.dataset.edition === state.edition));
      });
    }
  }

  /* ======================================================================
     LEAGUE
     ====================================================================== */

  function renderEditionOptions() {
    const select = $('#editionFilter');
    if (!select) return;
    select.innerHTML = '<option value="all">全部场次</option>' + data.editions.map((edition) =>
      `<option value="${attr(edition.id)}">${esc(edition.no)} · ${esc(edition.title)}</option>`
    ).join('');
    select.value = data.editions.some((edition) => edition.id === state.filter) ? state.filter : 'all';
    state.filter = select.value;
  }

  function rankMap() {
    const map = new Map();
    let rank = 0;
    data.runs.slice().sort(scoreCompare).forEach((run) => {
      if (runScore(run) != null) { rank += 1; map.set(run.id, rank); }
    });
    return map;
  }

  function leagueRowMarkup(run, rank, edition) {
    const score = runScore(run);
    const qaPassed = number(run.qa && run.qa.passed);
    const qaTotal = number(run.qa && run.qa.total);
    const qaPct = qaTotal > 0 ? clamp((qaPassed / qaTotal) * 100, 0, 100) : 0;
    const selected = state.compare.includes(run.id);
    const editionLabel = edition ? `${edition.label || edition.no} · ${edition.title}` : '—';
    const runBadge = run.badge ? `<span class="run-badge">${esc(run.badge)}</span>` : '';
    const scoreState = score == null ? 'AWAITING REVIEW' : statusLabel(run);
    return `
      <div class="league-row" role="row" data-run="${attr(run.id)}">
        <div class="l-cell l-cell--pick" role="cell">
          <button class="compare-btn" type="button" data-compare-id="${attr(run.id)}" aria-pressed="${selected}" aria-label="${attr(selected ? '从同台对比移除 ' : '将 ') + attr(run.model || 'Untitled model') + attr(selected ? '' : ' 加入同台对比')}"></button>
        </div>
        <div class="l-cell l-cell--rank" role="cell" aria-label="排名 ${rank == null ? '暂无' : rank}">${rank == null ? '—' : pad2(rank)}</div>
        <div class="l-cell l-cell--model" role="cell">
          <span class="run-avatar" aria-hidden="true">${esc(initials(run.model))}</span>
          <div class="run-main">
            <div class="run-model"><strong>${esc(run.model || 'Untitled model')}</strong>${runBadge}</div>
            <div class="run-sub">${esc(run.provider || 'Unknown')} · ${esc(run.harness || '—')}</div>
          </div>
        </div>
        <div class="l-cell l-cell--edition" role="cell">
          <span class="run-edition">${esc(editionLabel)}</span>
          <span class="run-date">${esc(dashDate(run.date))}</span>
        </div>
        <div class="l-cell l-cell--qa" role="cell">
          <span class="run-qa">${qaTotal > 0 ? `${qaPassed} / ${qaTotal}` : '—'}</span>
          <span class="qa-track" aria-hidden="true"><i style="width:${qaPct.toFixed(1)}%"></i></span>
        </div>
        <div class="l-cell l-cell--score" role="cell">
          <span class="run-score"><b>${scoreLabel(run)}</b>${score == null ? '' : '<span>/ 100</span>'}</span>
          <span class="run-score-state">${esc(scoreState)}</span>
        </div>
        <div class="l-cell l-cell--link" role="cell"><a href="${attr(linkHref(run.artifact || '#'))}">进入作品 <span aria-hidden="true">↗</span></a></div>
      </div>`;
  }

  function renderLeague() {
    const body = $('#leagueBody');
    const table = $('#leagueTable');
    const empty = $('#leagueEmpty');
    if (!body) return;

    let visible = data.runs.filter((run) => state.filter === 'all' || run.edition === state.filter);
    const visibleIds = new Set(visible.map((run) => run.id));
    state.compare = state.compare.filter((id) => visibleIds.has(id));

    if (state.sort === 'score') {
      visible = visible.slice().sort((a, b) => scoreCompare(a, b) || dateCompare(a, b) || String(a.model || '').localeCompare(String(b.model || '')));
    } else if (state.sort === 'date') {
      visible = visible.slice().sort((a, b) => dateCompare(a, b) || scoreCompare(a, b));
    } else {
      visible = visible.slice().sort((a, b) => String(a.model || '').localeCompare(String(b.model || '')));
    }

    const ranks = rankMap();
    body.innerHTML = visible.map((run) => leagueRowMarkup(run, ranks.get(run.id), editionById(run.edition))).join('');
    if (table) table.hidden = visible.length === 0;
    if (empty) empty.hidden = visible.length !== 0;

    text($('#leagueTotal'), pad2(data.runs.length));
    text($('#leagueModels'), pad2(new Set(data.runs.map((run) => run.modelSlug || String(run.model || '').toLowerCase())).size));
    text($('#leagueUpdated'), `UPDATED ${dashDate(data.meta.updated) || '—'}`);

    // Rows are re-created by filters/sort; keep their VS buttons in sync.
    $$('[data-compare-id]', body).forEach((button) => {
      const selected = state.compare.includes(button.dataset.compareId);
      button.setAttribute('aria-pressed', String(selected));
    });
    renderBench();
  }

  function syncCompareButtons() {
    $$('[data-compare-id]').forEach((button) => {
      const selected = state.compare.includes(button.dataset.compareId);
      const run = runById(button.dataset.compareId);
      button.setAttribute('aria-pressed', String(selected));
      button.setAttribute('aria-label', `${selected ? '从同台对比移除 ' : '将 '}${run ? run.model || 'Untitled model' : '这个跑分'}${selected ? '' : ' 加入同台对比'}`);
    });
  }

  function compareToggle(id) {
    const index = state.compare.indexOf(id);
    pendingCompareMessage = '';
    if (index >= 0) {
      state.compare.splice(index, 1);
    } else {
      if (state.compare.length >= 2) {
        const removed = runById(state.compare.shift());
        pendingCompareMessage = `最多同时对比 2 个跑分，已移除较早的 ${removed ? removed.model : '选择'}。`;
      }
      state.compare.push(id);
    }
    syncCompareButtons();
    renderBench();
  }

  function benchCardMarkup(run, slot, other, slotOther) {
    const score = runScore(run);
    const otherScore = other ? runScore(other) : null;
    const criteria = data.rubric.map((criterion) => {
      const value = run.scores ? Number(run.scores[criterion.id]) : NaN;
      const otherValue = other && other.scores ? Number(other.scores[criterion.id]) : NaN;
      const hasValue = Number.isFinite(value);
      const higher = other && Number.isFinite(otherValue) && hasValue && value > otherValue;
      const width = hasValue ? clamp(value / 5 * 100, 0, 100) : 0;
      return `
        <li class="crit-row${higher ? ' is-higher' : ''}">
          <span class="crit-name">${esc(criterion.name)}<small>${esc(criterion.en)} · ${number(criterion.weight)}%</small></span>
          <span class="crit-bar" aria-hidden="true"><i style="width:${width.toFixed(1)}%"></i></span>
          <span class="crit-val">${hasValue ? value.toFixed(1) : '—'}</span>
        </li>`;
    }).join('');
    return `
      <article class="bench-card" data-run="${attr(run.id)}">
        <header class="bench-card__head">
          <span aria-hidden="true">${slot}</span>
          <div class="bench-card__id"><strong>${esc(run.model || 'Untitled model')}</strong><span>${esc(run.provider || 'Unknown')} · ${esc(run.harness || '—')}</span></div>
          <button class="bench-remove" type="button" data-compare-remove="${attr(run.id)}" aria-label="从对比中移除 ${attr(run.model || 'Untitled model')}">×</button>
        </header>
        <div class="bench-total"><span>${esc(score == null ? '待评 / AWAITING' : statusLabel(run))}</span><strong>${scoreLabel(run)}${score == null ? '' : '<small>/100</small>'}</strong></div>
        <ul class="bench-criteria">${criteria}</ul>
        ${run.note ? `<p class="bench-note">${esc(run.note)}</p>` : ''}
        <div class="bench-card__foot"><a href="${attr(linkHref(run.artifact || '#'))}">进入作品 <span aria-hidden="true">↗</span></a><span>${esc(dashDate(run.date))} · QA ${number(run.qa && run.qa.passed)}/${number(run.qa && run.qa.total)}</span></div>
      </article>`;
  }

  function benchEmptyMarkup(slot) {
    return `<div class="bench-empty"><div><strong>${slot} / 空位</strong><span>在榜上点「VS」选择跑分。<br>两个跑分会在这里逐项对照。</span></div></div>`;
  }

  function renderBench() {
    const host = $('#compareBench');
    const status = $('#compareStatus');
    const clear = $('#clearCompare');
    if (!host) return;

    const selected = state.compare.map(runById).filter(Boolean);
    if (clear) clear.disabled = selected.length === 0;

    let message;
    if (!selected.length) message = '在榜上点「VS」选择两个跑分。';
    else if (selected.length === 1) message = `已选 1 / 2：${selected[0].model || 'Untitled model'}。再选择 1 个跑分。`;
    else message = `已选 2 / 2：${selected[0].model || 'Untitled model'} vs ${selected[1].model || 'Untitled model'}。逐项结果如下。`;
    if (pendingCompareMessage) message = `${pendingCompareMessage} ${message}`;
    text(status, message);

    if (!selected.length) {
      host.innerHTML = benchEmptyMarkup('A') + benchEmptyMarkup('B');
      return;
    }
    if (selected.length === 1) {
      host.innerHTML = benchCardMarkup(selected[0], 'A', null) + benchEmptyMarkup('B');
      return;
    }

    const a = selected[0]; const b = selected[1];
    const sa = runScore(a); const sb = runScore(b);
    let verdict;
    if (sa == null && sb == null) {
      verdict = `${a.model || 'A'} 与 ${b.model || 'B'} 都还没有完整评分，先看证据与作品。`;
    } else if (sa == null) {
      verdict = `${a.model || 'A'} 尚无完整评分；${b.model || 'B'} 初评为 ${sb.toFixed(1)} 分。补齐评分后再比较。`;
    } else if (sb == null) {
      verdict = `${b.model || 'B'} 尚无完整评分；${a.model || 'A'} 初评为 ${sa.toFixed(1)} 分。补齐评分后再比较。`;
    } else {
      const diff = sa - sb;
      const lead = Math.abs(diff) < 0.05 ? '综合分持平' : `${diff > 0 ? (a.model || 'A') : (b.model || 'B')} 以 ${Math.abs(diff).toFixed(1)} 分领先`;
      let winsA = 0; let winsB = 0;
      data.rubric.forEach((criterion) => {
        const va = Number(a.scores && a.scores[criterion.id]);
        const vb = Number(b.scores && b.scores[criterion.id]);
        if (Number.isFinite(va) && Number.isFinite(vb)) {
          if (va > vb) winsA += 1;
          else if (vb > va) winsB += 1;
        }
      });
      verdict = `${lead}。分项领先：A ${winsA} 项 / B ${winsB} 项。`;
    }
    host.innerHTML = benchCardMarkup(a, 'A', b, 'B') + benchCardMarkup(b, 'B', a, 'A') +
      `<div class="bench-verdict"><span>VERDICT / 对比结论</span><p>${esc(verdict)}</p></div>`;
  }

  /* ======================================================================
     RUBRIC
     ====================================================================== */

  function renderRubric() {
    const list = $('#rubricList');
    if (!list) return;
    list.innerHTML = data.rubric.map((criterion) => `
      <li class="rubric-row">
        <span class="rubric-row__no" aria-hidden="true">${esc(criterion.no)}</span>
        <span class="rubric-row__name"><strong>${esc(criterion.name)}</strong><small>${esc(criterion.en)}</small></span>
        <span class="rubric-row__weight"><b>${number(criterion.weight)}</b><small>PTS</small></span>
        <p class="rubric-row__q">${esc(criterion.question)}</p>
      </li>`).join('');
  }

  /* ======================================================================
     EVENTS
     ====================================================================== */

  function closeMenu() {
    const head = $('#siteHead');
    const button = $('#menuBtn');
    if (!head || !button) return;
    head.classList.remove('is-open');
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-label', '打开导航菜单');
    document.body.classList.remove('menu-open');
  }

  function initMenus() {
    const head = $('#siteHead');
    const button = $('#menuBtn');
    const nav = $('#mainNav');
    if (!head || !button || !nav) return;

    button.addEventListener('click', () => {
      const open = !head.classList.contains('is-open');
      head.classList.toggle('is-open', open);
      button.setAttribute('aria-expanded', String(open));
      button.setAttribute('aria-label', open ? '关闭导航菜单' : '打开导航菜单');
      document.body.classList.toggle('menu-open', open);
      if (open) {
        const first = $('a', nav);
        if (first) first.focus({ preventScroll: true });
      }
    });
    nav.addEventListener('click', (event) => {
      if (event.target.closest && event.target.closest('a')) closeMenu();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && head.classList.contains('is-open')) {
        closeMenu();
        button.focus({ preventScroll: true });
      }
    });
    document.addEventListener('click', (event) => {
      if (head.classList.contains('is-open') && !event.target.closest('.site-head')) closeMenu();
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 960) closeMenu();
    });
  }

  function initHeaderState() {
    const navLinks = $$('[data-nav]');
    const sectionIds = ['edition', 'league', 'rubric', 'enter'];
    const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);
    let ticking = false;

    function update() {
      ticking = false;
      const head = $('#siteHead');
      if (head) head.classList.toggle('is-scrolled', window.scrollY > 14);
      const line = window.innerHeight * 0.36;
      let active = '';
      sections.forEach((section) => { if (section.getBoundingClientRect().top <= line) active = section.id; });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8) active = 'enter';
      navLinks.forEach((link) => {
        const on = link.dataset.nav === active;
        link.classList.toggle('is-current', on);
        if (on) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }
    function request() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    update();
  }

  function initLeagueEvents() {
    const editionFilter = $('#editionFilter');
    const sortSelect = $('#sortSelect');
    if (editionFilter) editionFilter.addEventListener('change', () => {
      state.filter = editionFilter.value;
      renderLeague();
    });
    if (sortSelect) sortSelect.addEventListener('change', () => {
      state.sort = sortSelect.value;
      renderLeague();
    });
    const body = $('#leagueBody');
    if (body) body.addEventListener('click', (event) => {
      const button = event.target.closest && event.target.closest('[data-compare-id]');
      if (button) compareToggle(button.dataset.compareId);
    });
    const bench = $('#compareBench');
    if (bench) bench.addEventListener('click', (event) => {
      const button = event.target.closest && event.target.closest('[data-compare-remove]');
      if (button) compareToggle(button.dataset.compareRemove);
    });
    const clear = $('#clearCompare');
    if (clear) clear.addEventListener('click', () => {
      state.compare = [];
      pendingCompareMessage = '';
      syncCompareButtons();
      renderBench();
    });
    const emptyReset = $('#emptyReset');
    if (emptyReset) emptyReset.addEventListener('click', () => {
      state.filter = 'all';
      if (editionFilter) editionFilter.value = 'all';
      renderLeague();
    });
    const editionSwitch = $('#editionSwitch');
    if (editionSwitch) editionSwitch.addEventListener('click', (event) => {
      const button = event.target.closest && event.target.closest('[data-edition]');
      if (!button) return;
      state.edition = button.dataset.edition;
      renderEdition();
      $$('[data-edition]', editionSwitch).forEach((item) => {
        item.setAttribute('aria-pressed', String(item.dataset.edition === state.edition));
      });
    });
  }

  /* ======================================================================
     DATA API + BOOT
     ====================================================================== */

  function renderAll() {
    renderHero();
    renderEditionOptions();
    renderEditionSwitch();
    renderEdition();
    const sortSelect = $('#sortSelect');
    if (sortSelect) sortSelect.value = state.sort;
    renderLeague();
    renderRubric();
  }

  function normalizeData(nextData) {
    if (!nextData || typeof nextData !== 'object') return { meta: {}, editions: [], rubric: [], runs: [] };
    const normalized = {
      meta: nextData.meta || {},
      editions: Array.isArray(nextData.editions) ? nextData.editions : [],
      rubric: Array.isArray(nextData.rubric) ? nextData.rubric : [],
      runs: Array.isArray(nextData.runs) ? nextData.runs : []
    };
    return normalized;
  }

  function setData(nextData) {
    data = normalizeData(nextData);
    resetState();
    renderAll();
  }

  function boot() {
    resetState();
    renderAll();
    initMenus();
    initHeaderState();
    initLeagueEvents();
    const sortSelect = $('#sortSelect');
    if (sortSelect) sortSelect.value = state.sort;
    const editionFilter = $('#editionFilter');
    if (editionFilter) editionFilter.value = state.filter;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  // Public, minimal QA / preview API. Not required by the page itself.
  window.LotteryArena = {
    setData,
    getData: () => data,
    getState: () => ({ edition: state.edition, filter: state.filter, sort: state.sort, compare: state.compare.slice() }),
    scoreOf: runScore
  };
})();
