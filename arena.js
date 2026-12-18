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
    if (run.status === 'provisional') return '初评';
    if (run.status === 'reviewed') return '已评';
    return '待评';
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
    return `
      <article class="world-card" data-world="${attr(world.id)}" style="${style}">
        <a class="world-card__link" href="${attr(linkHref(world.href))}" aria-label="进入 ${attr(world.no)} ${attr(world.name)}，${attr(world.role)}">
          <span class="world-card__media">
            <img src="${attr(world.image)}" alt="${attr(world.alt || world.name)}" width="1440" height="900" loading="${index < 2 ? 'eager' : 'lazy'}" decoding="async">
            <span class="world-card__no" aria-hidden="true">${esc(world.no)}</span>
            <span class="world-card__open" aria-hidden="true">↗</span>
          </span>
          <div class="world-card__body">
            <div class="world-card__meta"><span>${esc(world.en)}</span><span>${esc(world.role)}</span></div>
            <h3 class="world-card__name">${esc(world.name)}</h3>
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
    const field = $('#editionFilterField');
    if (field) field.hidden = data.editions.length < 2;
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
    const selected = state.compare.includes(run.id);
    const editionContext = data.editions.length > 1 && edition ? ` · ${edition.label || edition.no} ${edition.title}` : '';
    const scoreState = score == null ? '待评' : statusLabel(run);
    const qa = qaTotal > 0 ? `自检 ${qaPassed} / ${qaTotal}` : '未自检';
    const verdictLabel = score == null ? '待评' : `初评 ${score.toFixed(1)} 分`;
    return `
      <article class="league-row${selected ? ' is-selected' : ''}" data-run="${attr(run.id)}" aria-label="第 ${rank == null ? '—' : rank} 名，${attr(run.model || 'Untitled model')}，${verdictLabel}">
        <div class="l-cell l-cell--rank">${rank == null ? '—' : pad2(rank)}</div>
        <div class="l-cell l-cell--model">
          <h3 class="run-model">${esc(run.model || 'Untitled model')}</h3>
          <p class="run-sub">${esc(run.provider || 'Unknown')} · ${esc(run.harness || '—')}${esc(editionContext)} <i>·</i> ${qa}</p>
        </div>
        <div class="l-cell l-cell--score">
          <span class="run-score"><b>${scoreLabel(run)}</b>${score == null ? '' : '<span>/100</span>'}</span>
          <span class="run-score-state">${esc(scoreState)}</span>
        </div>
        <div class="l-cell l-cell--actions">
          <button class="compare-btn" type="button" data-compare-id="${attr(run.id)}" aria-pressed="${selected}" aria-label="${attr(selected ? '从同台对比移除 ' : '将 ') + attr(run.model || 'Untitled model') + attr(selected ? '' : ' 加入同台对比')}">对比</button>
          <a class="run-link" href="${attr(linkHref(run.artifact || '#'))}">进入作品 <span aria-hidden="true">↗</span></a>
        </div>
      </article>`;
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

    const tools = $('#leagueTools');
    if (tools) tools.hidden = data.runs.length < 2;
    text($('#leagueTotal'), pad2(data.runs.length));
    text($('#leagueModels'), pad2(new Set(data.runs.map((run) => run.modelSlug || String(run.model || '').toLowerCase())).size));
    text($('#leagueUpdated'), `更新于 ${dashDate(data.meta.updated) || '—'}`);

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

  function duelModelMarkup(run, slot) {
    const score = runScore(run);
    const qaPassed = number(run.qa && run.qa.passed);
    const qaTotal = number(run.qa && run.qa.total);
    return `
      <article class="duel-model" data-run="${attr(run.id)}">
        <div class="duel-model__top"><span class="duel-slot">${slot}</span><button class="duel-remove" type="button" data-compare-remove="${attr(run.id)}" aria-label="从对比中移除 ${attr(run.model || 'Untitled model')}">移除</button></div>
        <h3>${esc(run.model || 'Untitled model')}</h3>
        <p class="duel-meta">${esc(run.provider || 'Unknown')} · ${esc(run.harness || '—')} <i>·</i> ${esc(dashDate(run.date))}</p>
        <div class="duel-total"><strong>${scoreLabel(run)}</strong>${score == null ? '' : '<span>/100</span>'}<small>${esc(score == null ? '待评' : statusLabel(run))}</small></div>
        <p class="duel-model__foot"><a href="${attr(linkHref(run.artifact || '#'))}">进入作品 <span aria-hidden="true">↗</span></a><span>自检 ${qaPassed} / ${qaTotal}</span></p>
      </article>`;
  }

  function duelCriteriaMarkup(a, b) {
    return data.rubric.map((criterion) => {
      const av = a.scores ? Number(a.scores[criterion.id]) : NaN;
      const bv = b.scores ? Number(b.scores[criterion.id]) : NaN;
      const aHas = Number.isFinite(av);
      const bHas = Number.isFinite(bv);
      const aHigher = aHas && bHas && av > bv;
      const bHigher = aHas && bHas && bv > av;
      const cell = (value, has, higher, side) => `
        <div class="duel-cell${higher ? ' is-higher' : ''}" aria-label="${attr(side)}，${attr(criterion.name)}，${has ? value.toFixed(1) + ' 分' : '还没有评分'}">
          <span class="duel-value">${has ? value.toFixed(1) : '—'}</span>
          <span class="duel-track" aria-hidden="true"><i style="width:${has ? clamp(value / 5 * 100, 0, 100).toFixed(1) : 0}%"></i></span>
        </div>`;
      return `
        <li class="duel-row">
          <div class="duel-crit"><strong>${esc(criterion.name)}</strong><small>${number(criterion.weight)}%</small></div>
          ${cell(av, aHas, aHigher, 'A')}
          ${cell(bv, bHas, bHigher, 'B')}
        </li>`;
    }).join('');
  }

  function duelMarkup(a, b, verdict) {
    return `
      <div class="duel" role="group" aria-label="同台对比：${attr(a.model || 'A')} 与 ${attr(b.model || 'B')}">
        <div class="duel-head">
          <div class="duel-mark"><span class="duel-mark__vs" aria-hidden="true">VS</span><span>同台对比</span></div>
          ${duelModelMarkup(a, 'A')}
          ${duelModelMarkup(b, 'B')}
        </div>
        <ol class="duel-rows" aria-label="六项分项分数">${duelCriteriaMarkup(a, b)}</ol>
        <div class="duel-verdict"><span>对比结论</span><p>${esc(verdict)}</p></div>
      </div>`;
  }

  function renderBench() {
    const host = $('#compareBench');
    const status = $('#compareStatus');
    const clear = $('#clearCompare');
    if (!host) return;

    const selected = state.compare.map(runById).filter(Boolean);
    const complete = selected.length === 2;
    host.hidden = !complete;
    if (clear) {
      clear.disabled = selected.length === 0;
      clear.hidden = selected.length === 0;
    }

    let message;
    if (!selected.length) message = '在榜上点「对比」选择两个跑分。';
    else if (selected.length === 1) message = `已选 1 / 2：${selected[0].model || 'Untitled model'}。再选择 1 个跑分。`;
    else message = `已选 2 / 2：${selected[0].model || 'Untitled model'} 与 ${selected[1].model || 'Untitled model'}。逐项对照如下。`;
    if (pendingCompareMessage) message = `${pendingCompareMessage} ${message}`;
    text(status, message);

    if (!complete) {
      host.innerHTML = '';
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
    host.innerHTML = duelMarkup(a, b, verdict);
  }

  /* ======================================================================
     RUBRIC
     ====================================================================== */

  function renderRubric() {
    const list = $('#rubricList');
    if (!list) return;
    list.innerHTML = data.rubric.map((criterion) => `
      <li class="rubric-row">
        <span class="rubric-row__name"><strong>${esc(criterion.name)}</strong></span>
        <p class="rubric-row__q">${esc(criterion.question)}</p>
        <span class="rubric-row__weight"><b>${number(criterion.weight)}</b><small>%</small></span>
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
