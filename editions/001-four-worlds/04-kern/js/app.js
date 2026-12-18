/* KERN Nº 07 — interaction layer
   Vanilla ES6, no dependencies, no network access required. */
(function () {
  'use strict';

  var data = window.KERN_DATA || { articles: [], films: [], issue: {} };
  var articles = data.articles || [];
  var films = data.films || [];
  var issue = data.issue || {};
  var docEl = document.documentElement;

  function $(selector, ctx) { return (ctx || document).querySelector(selector); }
  function $$(selector, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(selector)); }
  function pad2(n) { return String(n).padStart(2, '0'); }
  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
    });
  }
  function clamp(n, min, max) { return Math.min(max, Math.max(min, n)); }
  function prefersReduced() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  function motionBehavior() { return prefersReduced() ? 'auto' : 'smooth'; }

  var store = {
    get: function (key, fallback) {
      try {
        var raw = window.localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (err) { return fallback; }
    },
    set: function (key, value) {
      try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (err) { /* storage may be unavailable on file:// */ }
    }
  };

  function setHash(hash) {
    try {
      var url = hash ? ('#' + hash) : window.location.href.split('#')[0];
      window.history.replaceState(null, '', url);
    } catch (err) { /* history can be restricted on file:// */ }
  }

  /* -----------------------------------------------------------------------
     Story index: render, sort, grid/list view
     ----------------------------------------------------------------------- */
  var storyIndex = $('#storyIndex');
  var sortSelect = $('#storySort');
  var sortInfo = $('#storySortInfo');
  var indexAnnouncer = $('#indexAnnouncer');
  var cardNodes = {};
  var sortCopy = {
    'order': '刊序 01—08',
    'read-asc': '时长 短 → 长',
    'read-desc': '时长 长 → 短'
  };
  var state = {
    view: 'grid',
    sort: 'order',
    type: { font: 'sans', size: 18, leading: 1.9 }
  };

  function storyCardMarkup(a) {
    var section = a.featured ? ('COVER STORY / ' + a.section) : a.section;
    return [
      '<article class="story-card" id="story-', a.id, '" data-story="', a.id, '" data-minutes="', a.read, '">',
        '<a class="story-card__link" href="#story-', a.id, '" data-open-story="', a.id, '">',
          '<div class="story-card__top">',
            '<span class="story-card__num">', a.id, '</span>',
            '<span class="story-card__section">', escapeHtml(section), ' / ', escapeHtml(a.sectionZh),
              a.featured ? ' <span class="story-card__flag">封面</span>' : '',
            '</span>',
            '<span class="story-card__time">', a.read, ' MIN</span>',
          '</div>',
          '<figure class="story-card__media">',
            '<img src="', a.image, '" alt="', escapeHtml(a.imageAlt), '" width="1200" height="800" loading="lazy" decoding="async">',
          '</figure>',
          '<div class="story-card__content">',
            '<h3 class="story-card__title">', escapeHtml(a.title), '</h3>',
            '<p class="story-card__dek">', escapeHtml(a.dek), '</p>',
          '</div>',
          '<div class="story-card__byline">',
            '<span class="story-card__author">', escapeHtml(a.author), '</span>',
            '<span class="story-card__date">', escapeHtml(a.date), '</span>',
            '<span class="story-card__more">阅读全文 <span aria-hidden="true">→</span></span>',
          '</div>',
        '</a>',
      '</article>'
    ].join('');
  }

  function renderStories() {
    storyIndex.innerHTML = '';
    var host = document.createElement('div');
    host.innerHTML = articles.map(storyCardMarkup).join('');
    while (host.firstChild) storyIndex.appendChild(host.firstChild);
    $$('.story-card', storyIndex).forEach(function (card) {
      cardNodes[card.dataset.story] = card;
    });
    $('#storyCount').textContent = pad2(articles.length) + ' / ' + pad2(articles.length) + ' 篇';
  }

  function sortedArticles(mode) {
    var list = articles.slice();
    if (mode === 'read-asc' || mode === 'read-desc') {
      var direction = mode === 'read-asc' ? 1 : -1;
      list.sort(function (a, b) {
        return direction * (a.read - b.read) || (Number(a.id) - Number(b.id));
      });
    } else {
      list.sort(function (a, b) { return Number(a.id) - Number(b.id); });
    }
    return list;
  }

  function applySort(mode, announce) {
    if (!sortCopy[mode]) mode = 'order';
    state.sort = mode;
    sortedArticles(mode).forEach(function (a) {
      if (cardNodes[a.id]) storyIndex.appendChild(cardNodes[a.id]);
    });
    if (sortSelect) sortSelect.value = mode;
    if (sortInfo) sortInfo.textContent = sortCopy[mode];
    store.set('kern:index-sort', mode);
    if (announce && indexAnnouncer) {
      indexAnnouncer.textContent = '已重新排序：' + sortCopy[mode] + '，共 ' + articles.length + ' 篇。';
    }
    if (typeof updateScrollState === 'function') updateScrollState();
  }

  function applyView(view, announce) {
    if (view !== 'list') view = 'grid';
    state.view = view;
    storyIndex.dataset.view = view;
    $$('[data-view-btn]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.dataset.viewBtn === view));
    });
    store.set('kern:index-view', view);
    if (announce && indexAnnouncer) {
      indexAnnouncer.textContent = view === 'grid'
        ? '已切换为网格视图：图片、标题与摘要并列呈现。'
        : '已切换为列表视图：大标题、编号与刊记信息按行排列。';
    }
    if (typeof updateScrollState === 'function') updateScrollState();
  }

  function initIndex() {
    renderStories();

    var savedView = store.get('kern:index-view', 'grid');
    applyView(savedView === 'list' ? 'list' : 'grid', false);

    var savedSort = store.get('kern:index-sort', 'order');
    applySort(sortCopy[savedSort] ? savedSort : 'order', false);

    $$('[data-view-btn]').forEach(function (btn) {
      btn.addEventListener('click', function () { applyView(btn.dataset.viewBtn, true); });
    });
    if (sortSelect) {
      sortSelect.addEventListener('change', function () { applySort(sortSelect.value, true); });
    }
  }

  /* -----------------------------------------------------------------------
     Floating table of contents + progress
     ----------------------------------------------------------------------- */
  var tocProgress = $('#tocProgress');
  var tocProgressBar = $('#tocProgressBar');
  var tocProgressPct = $('#tocProgressPct');
  var tocCurrent = $('#tocCurrent');
  var tocToggleCount = $('#tocToggleCount');
  var tocSheetPct = $('#tocSheetPct');
  var tocSheetBar = $('#tocSheetBar');
  var activeTocId = null;
  var tocManualId = null;
  var tocManualSeen = false;

  function buildToc() {
    var markup = articles.map(function (a) {
      return [
        '<li>',
          '<a class="toc-link" href="#story-', a.id, '" data-toc-story="', a.id, '">',
            '<span class="toc__num">', a.id, '</span>',
            '<span class="toc__title">', escapeHtml(a.title), '</span>',
            '<span class="toc__sec">', escapeHtml(a.section), '</span>',
          '</a>',
        '</li>'
      ].join('');
    }).join('');
    var railList = $('#tocList');
    var sheetList = $('#tocSheetList');
    if (railList) railList.innerHTML = markup;
    if (sheetList) sheetList.innerHTML = markup;
  }

  function setActiveToc(id) {
    if (activeTocId === id) return;
    activeTocId = id;
    $$('[data-toc-story]').forEach(function (link) {
      var on = link.dataset.tocStory === id;
      link.classList.toggle('is-active', on);
      if (on) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    var label = id || '00';
    if (tocCurrent) tocCurrent.textContent = label;
    if (tocToggleCount) tocToggleCount.textContent = label;
  }

  function updateScrollState() {
    var y = window.scrollY || window.pageYOffset || 0;
    var max = docEl.scrollHeight - window.innerHeight;
    var pct = max > 0 ? clamp(Math.round((y / max) * 100), 0, 100) : 0;

    if (tocProgressBar) tocProgressBar.style.width = pct + '%';
    if (tocProgressPct) tocProgressPct.textContent = pct + '%';
    if (tocProgress) tocProgress.setAttribute('aria-valuenow', String(pct));
    if (tocSheetBar) tocSheetBar.style.width = pct + '%';
    if (tocSheetPct) tocSheetPct.textContent = pct + '%';

    var focusLine = window.innerHeight * 0.38;
    var indexRect = storyIndex.getBoundingClientRect();
    var active = null;
    if (indexRect.top <= focusLine && indexRect.bottom >= focusLine) {
      // A TOC click names one story inside a row. Keep that choice highlighted
      // while its card is still in view; ordinary scrolling resumes row tracking.
      var manualCard = tocManualId ? document.getElementById('story-' + tocManualId) : null;
      if (manualCard) {
        var manualRect = manualCard.getBoundingClientRect();
        if (manualRect.top <= focusLine && manualRect.bottom >= 0) {
          active = tocManualId;
          tocManualSeen = true;
        } else if (tocManualSeen) {
          // Only release the choice once its card has arrived and then left.
          tocManualId = null;
          tocManualSeen = false;
        }
      }
      if (!active) {
        var cards = $$('.story-card', storyIndex);
        var lastRowTop = null;
        for (var i = 0; i < cards.length; i += 1) {
          var rect = cards[i].getBoundingClientRect();
          if (rect.top > focusLine) break;
          // In the multi-column grid several stories share one row. Mark the
          // first story of the active row, never an arbitrary later column.
          if (lastRowTop === null || Math.abs(rect.top - lastRowTop) > 8) {
            active = cards[i].dataset.story;
            lastRowTop = rect.top;
          }
        }
      }
    }
    setActiveToc(active);
  }

  var scrollTicking = false;
  function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(function () {
      updateScrollState();
      scrollTicking = false;
    });
  }

  function initToc() {
    buildToc();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    updateScrollState();
  }

  function scrollToStory(id, moveFocus) {
    var card = document.getElementById('story-' + id);
    if (!card) return;
    tocManualId = id;
    tocManualSeen = false;
    setActiveToc(id);
    card.scrollIntoView({ behavior: motionBehavior(), block: 'start' });
    if (moveFocus) {
      window.setTimeout(function () {
        var link = $('.story-card__link', card);
        if (link) link.focus({ preventScroll: true });
        updateScrollState();
      }, prefersReduced() ? 0 : 560);
    }
  }

  /* -----------------------------------------------------------------------
     Generic dialog helpers
     ----------------------------------------------------------------------- */
  function syncScrollLock() {
    var anyOpen = !!document.querySelector('dialog[open]');
    docEl.classList.toggle('modal-open', anyOpen);
  }
  function finishDialogClose(dialog) {
    syncScrollLock();
    if (dialog === reader) finishReaderClose();
    else if (dialog === lightbox) finishLightboxClose();
    else if (dialog === tocSheet && tocToggle) tocToggle.setAttribute('aria-expanded', 'false');
    else if (dialog === mobileMenu && menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
  }
  function closeDialog(dialog) {
    if (!dialog || !dialog.open) return;
    dialog.close();
    // Some browsers defer the native `close` event; clean up immediately too
    // so scroll lock and aria-expanded can never be left behind.
    finishDialogClose(dialog);
  }
  $$('dialog').forEach(function (dialog) {
    dialog.addEventListener('close', function () { finishDialogClose(dialog); });
    dialog.addEventListener('cancel', function (e) {
      e.preventDefault();
      closeDialog(dialog);
    });
  });

  /* -----------------------------------------------------------------------
     Article reader
     ----------------------------------------------------------------------- */
  var reader = $('#reader');
  var readerCanvas = $('#readerCanvas');
  var readerLive = $('#readerLive');
  var readerClose = $('#readerClose');
  var readerPrev = $('#readerPrev');
  var readerNext = $('#readerNext');
  var readerPrevTitle = $('#readerPrevTitle');
  var readerNextTitle = $('#readerNextTitle');
  var readerTrigger = null;
  var readerIndex = -1;

  var fontVars = {
    sans: 'var(--font-sans-zh)',
    serif: 'var(--font-serif-zh)',
    mono: 'var(--font-mono)'
  };
  var fontLabels = { sans: '无衬线', serif: '宋体', mono: '等宽' };
  var defaultType = { font: 'sans', size: 18, leading: 1.9 };

  function loadTypePrefs() {
    var raw = store.get('kern:reader-type', null);
    var next = { font: defaultType.font, size: defaultType.size, leading: defaultType.leading };
    if (raw && typeof raw === 'object') {
      if (raw.font === 'sans' || raw.font === 'serif' || raw.font === 'mono') next.font = raw.font;
      var size = Number(raw.size);
      if (!isNaN(size)) next.size = clamp(Math.round(size), 15, 26);
      var leading = Number(raw.leading);
      if (!isNaN(leading)) next.leading = clamp(Math.round(leading * 20) / 20, 1.6, 2.2);
    }
    state.type = next;
  }

  function applyTypePrefs() {
    var type = state.type;
    if (!reader) return;
    reader.style.setProperty('--reader-font', fontVars[type.font] || fontVars.sans);
    reader.style.setProperty('--reader-size', type.size + 'px');
    reader.style.setProperty('--reader-leading', Number(type.leading).toFixed(2));

    $$('.font-btn', reader).forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.dataset.fontChoice === type.font));
    });
    var sizeInput = $('#fontSizeRange');
    var lineInput = $('#lineHeightRange');
    var sizeOut = $('#fontSizeOutput');
    var lineOut = $('#lineHeightOutput');
    if (sizeInput) sizeInput.value = String(type.size);
    if (lineInput) lineInput.value = String(type.leading);
    if (sizeOut) sizeOut.textContent = type.size + ' px';
    if (lineOut) lineOut.textContent = Number(type.leading).toFixed(2);
  }

  function saveTypePrefs() {
    store.set('kern:reader-type', state.type);
  }

  function inlineText(text, articleId) {
    var safe = escapeHtml(text);
    return safe.replace(/\{\{(\d+)\}\}/g, function (match, n) {
      return '<sup class="fn-ref"><a id="fnref-' + articleId + '-' + n + '" href="#fn-' + articleId + '-' + n +
        '" aria-label="参见脚注 ' + n + '">' + n + '</a></sup>';
    });
  }

  function readerBlockMarkup(block, index, articleId) {
    if (block.type === 'h2') return '<h2 class="reader__h2">' + escapeHtml(block.text) + '</h2>';
    if (block.type === 'quote') {
      return '<blockquote class="reader__quote"><p>' + inlineText(block.text, articleId) + '</p>' +
        (block.cite ? '<cite>' + escapeHtml(block.cite) + '</cite>' : '') + '</blockquote>';
    }
    return '<p' + (index === 0 ? ' class="reader__lede"' : '') + '>' + inlineText(block.text, articleId) + '</p>';
  }

  function readerMarkup(a) {
    var blocks = a.body.map(function (block, index) {
      return readerBlockMarkup(block, index, a.id);
    }).join('\n');

    var notes = '';
    if (a.footnotes && a.footnotes.length) {
      notes = '<section class="reader__notes" aria-label="注释">' +
        '<h2 class="reader__notes-title">注释 / NOTES</h2><ol>' +
        a.footnotes.map(function (note, i) {
          var num = i + 1;
          return '<li id="fn-' + a.id + '-' + num + '"><span>' + escapeHtml(note) + '</span> ' +
            '<a class="fn-back" href="#fnref-' + a.id + '-' + num + '" aria-label="返回正文中的脚注 ' + num + ' 标记">↩</a></li>';
        }).join('') + '</ol></section>';
    }

    return [
      '<div class="reader__layout">',
        '<aside class="reader__side" aria-label="文章信息">',
          '<p class="eyebrow">ARTICLE / ', a.id, '—08</p>',
          '<p class="reader__side-num" aria-hidden="true">', a.id, '</p>',
          '<dl class="reader__facts">',
            '<div><dt>栏目 / SECTION</dt><dd>', escapeHtml(a.section), ' / ', escapeHtml(a.sectionZh), '</dd></div>',
            '<div><dt>作者 / WRITER</dt><dd>', escapeHtml(a.author), '</dd></div>',
            '<div><dt>日期 / DATE</dt><dd>', escapeHtml(a.date), '</dd></div>',
            '<div><dt>时长 / READ</dt><dd>', a.read, ' 分钟</dd></div>',
          '</dl>',
          '<p class="reader__side-issue">KERN Nº 07<br>TEMPO / 节奏</p>',
        '</aside>',
        '<article class="reader__article">',
          '<header class="reader__header">',
            '<p class="reader__kicker">', a.featured ? 'COVER STORY / 封面专题' : 'FEATURE / 专题', ' — ', escapeHtml(a.section), ' / ', escapeHtml(a.sectionZh), '</p>',
            '<h2 class="reader__title" id="readerTitle" tabindex="-1">', escapeHtml(a.title), '</h2>',
            '<p class="reader__entitle" lang="en">', escapeHtml(a.enTitle), '</p>',
            '<p class="reader__dek" id="readerDek">', escapeHtml(a.dek), '</p>',
            '<div class="reader__byline">',
              '<span>文 / ', escapeHtml(a.author), '</span>',
              '<span>', escapeHtml(a.authorRole), '</span>',
              '<span>', escapeHtml(a.date), '</span>',
              '<span>', a.read, ' 分钟阅读</span>',
            '</div>',
          '</header>',
          '<figure class="reader__figure">',
            '<img src="', a.image, '" alt="', escapeHtml(a.imageAlt), '" width="1200" height="800" fetchpriority="high">',
            '<figcaption><span>', escapeHtml(a.imageCaption), '</span><span>', escapeHtml(a.imageCredit), '</span></figcaption>',
          '</figure>',
          '<div class="reader__body" id="readerBody">', blocks, '</div>',
          notes,
          '<footer class="reader__end"><span class="reader__end-mark" aria-hidden="true">■</span><span>KERN Nº 07 — TEMPO / 节奏 · 文章 ', a.id, ' / 08</span></footer>',
        '</article>',
      '</div>'
    ].join('');
  }

  function updateReaderPager() {
    if (!articles.length) return;
    var prev = articles[(readerIndex - 1 + articles.length) % articles.length];
    var next = articles[(readerIndex + 1) % articles.length];
    if (readerPrevTitle) readerPrevTitle.textContent = prev.title;
    if (readerNextTitle) readerNextTitle.textContent = next.title;
    if (readerPrev) readerPrev.setAttribute('aria-label', '上一篇：' + prev.title);
    if (readerNext) readerNext.setAttribute('aria-label', '下一篇：' + next.title);
  }

  function renderReader(id) {
    var idx = articles.findIndex(function (a) { return a.id === id; });
    if (idx < 0) return false;
    readerIndex = idx;
    var a = articles[idx];
    readerCanvas.innerHTML = readerMarkup(a);
    applyTypePrefs();
    updateReaderPager();
    return true;
  }

  function openReader(id, trigger) {
    var idx = articles.findIndex(function (a) { return a.id === id; });
    if (idx < 0) return;
    var wasOpen = reader.open;
    if (!wasOpen) readerTrigger = trigger || document.activeElement;
    if (!renderReader(id)) return;
    if (!wasOpen) {
      reader.showModal();
      syncScrollLock();
    }
    reader.scrollTop = 0;
    setHash('read-' + id);
    var a = articles[idx];
    if (readerLive) readerLive.textContent = '已打开第 ' + a.id + ' 篇：' + a.title + '，' + a.read + ' 分钟阅读。';
    reader.scrollTop = 0;
    var title = $('#readerTitle');
    if (title) title.focus({ preventScroll: true });
    // Focusing the new headline can trigger browser scroll-into-view on a
    // freshly replaced article; reset once more after that focus lands.
    reader.scrollTop = 0;
    window.setTimeout(function () { reader.scrollTop = 0; }, 0);
  }

  function finishReaderClose() {
    if (reader.open) return;
    syncScrollLock();
    var wasReadHash = /^#read-\d{2}$/.test(window.location.hash);
    if (wasReadHash) setHash('');
    var fallback = readerIndex >= 0 ? $('#story-' + articles[readerIndex].id + ' .story-card__link') : null;
    var trigger = readerTrigger;
    readerTrigger = null;
    readerIndex = -1;
    if (trigger && document.contains(trigger)) {
      try { trigger.focus({ preventScroll: true }); } catch (err) { /* non-focusable trigger */ }
    } else if (fallback) {
      try { fallback.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
    }
  }

  function closeReader() {
    if (reader.open) closeDialog(reader);
    else finishReaderClose();
  }

  function initReader() {
    loadTypePrefs();
    applyTypePrefs();

    readerClose.addEventListener('click', closeReader);

    $('#typeReset').addEventListener('click', function () {
      state.type = { font: defaultType.font, size: defaultType.size, leading: defaultType.leading };
      applyTypePrefs();
      saveTypePrefs();
      readerLive.textContent = '已重置阅读排版：无衬线，18 像素，行高 1.90。';
    });

    $$('.font-btn', reader).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var choice = btn.dataset.fontChoice;
        if (!fontVars[choice]) return;
        state.type.font = choice;
        applyTypePrefs();
        saveTypePrefs();
        readerLive.textContent = '正文字体已切换为' + fontLabels[choice] + '。';
      });
    });

    var sizeInput = $('#fontSizeRange');
    var lineInput = $('#lineHeightRange');
    sizeInput.addEventListener('input', function () {
      state.type.size = clamp(Math.round(Number(sizeInput.value)), 15, 26);
      applyTypePrefs();
      saveTypePrefs();
      readerLive.textContent = '正文字号 ' + state.type.size + ' 像素。';
    });
    lineInput.addEventListener('input', function () {
      state.type.leading = clamp(Math.round(Number(lineInput.value) * 20) / 20, 1.6, 2.2);
      applyTypePrefs();
      saveTypePrefs();
      readerLive.textContent = '正文行高 ' + Number(state.type.leading).toFixed(2) + '。';
    });

    readerPrev.addEventListener('click', function () {
      if (readerIndex < 0 || !articles.length) return;
      var prev = articles[(readerIndex - 1 + articles.length) % articles.length];
      openReader(prev.id, null);
    });
    readerNext.addEventListener('click', function () {
      if (readerIndex < 0 || !articles.length) return;
      var next = articles[(readerIndex + 1) % articles.length];
      openReader(next.id, null);
    });

    reader.addEventListener('click', function (e) {
      if (e.target === reader) { closeReader(); return; }
      var fnLink = e.target.closest ? e.target.closest('a[href^="#fn"]') : null;
      if (fnLink) {
        e.preventDefault();
        var target = reader.querySelector(fnLink.getAttribute('href'));
        if (target) {
          target.scrollIntoView({ behavior: motionBehavior(), block: 'center' });
          if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
          target.focus({ preventScroll: true });
        }
      }
    });

  }

  /* -----------------------------------------------------------------------
     Film study: grid + lightbox
     ----------------------------------------------------------------------- */
  var filmGrid = $('#filmGrid');
  var lightbox = $('#lightbox');
  var lightboxImage = $('#lightboxImage');
  var lightboxTitle = $('#lightboxTitle');
  var lightboxCaption = $('#lightboxCaption');
  var lightboxMeta = $('#lightboxMeta');
  var lightboxNum = $('#lightboxNum');
  var lightboxCount = $('#lightboxCount');
  var lightboxStrip = $('#lightboxStrip');
  var lightboxTrigger = null;
  var filmIndex = 0;

  function renderFilms() {
    if (!filmGrid) return;
    filmGrid.innerHTML = films.map(function (film, i) {
      var num = pad2(i + 1);
      return [
        '<button type="button" class="film-frame" data-lightbox-index="', i, '" aria-label="打开第 ', num, ' 帧：', escapeHtml(film.title), '。', escapeHtml(film.caption), '">',
          '<span class="film-frame__img" data-edge="', escapeHtml(film.edge), '">',
            '<img src="', film.image, '" alt="', escapeHtml(film.alt), '" width="1200" height="800" loading="lazy" decoding="async">',
          '</span>',
          '<span class="film-frame__caption">',
            '<span class="film-frame__num" aria-hidden="true">', num, '</span>',
            '<span class="film-frame__text">',
              '<span class="film-frame__title">', escapeHtml(film.title), '</span>',
              '<span class="film-frame__dek">', escapeHtml(film.caption), '</span>',
            '</span>',
            '<span class="film-frame__open" aria-hidden="true">展开 <span>↗</span></span>',
          '</span>',
        '</button>'
      ].join('');
    }).join('');

    if (lightboxStrip) {
      lightboxStrip.innerHTML = films.map(function (film, i) {
        var num = pad2(i + 1);
        return '<button type="button" class="lightbox__thumb" data-lightbox-thumb="' + i + '" aria-label="查看第 ' + num + ' 帧：' + escapeHtml(film.title) + '">' +
          '<img src="' + film.image + '" alt="" width="120" height="80" loading="lazy" decoding="async">' +
          '<span aria-hidden="true">' + num + '</span></button>';
      }).join('');
    }
  }

  function setFilm(i) {
    if (!films.length) return;
    filmIndex = (i + films.length) % films.length;
    var film = films[filmIndex];
    var num = pad2(filmIndex + 1);
    lightboxImage.src = film.image;
    lightboxImage.alt = film.alt;
    lightboxTitle.textContent = film.title;
    lightboxCaption.textContent = film.caption;
    lightboxMeta.textContent = film.meta;
    lightboxNum.textContent = num;
    lightboxCount.textContent = num + ' / ' + pad2(films.length);

    $$('[data-lightbox-thumb]', lightboxStrip).forEach(function (btn) {
      var on = Number(btn.dataset.lightboxThumb) === filmIndex;
      btn.classList.toggle('is-active', on);
      if (on) btn.setAttribute('aria-current', 'true');
      else btn.removeAttribute('aria-current');
    });
    var activeThumb = $('.lightbox__thumb.is-active', lightboxStrip);
    if (activeThumb && activeThumb.scrollIntoView) {
      activeThumb.scrollIntoView({ block: 'nearest', inline: 'center' });
    }

    // Warm the adjacent frames so arrow navigation never lands on a blank frame.
    [-1, 1].forEach(function (delta) {
      var neighbor = films[(filmIndex + delta + films.length) % films.length];
      if (neighbor) {
        var preload = new Image();
        preload.src = neighbor.image;
      }
    });
  }

  function openLightbox(i, trigger) {
    if (!films.length) return;
    lightboxTrigger = trigger || document.activeElement;
    setFilm(i);
    if (!lightbox.open) {
      lightbox.showModal();
      syncScrollLock();
    }
    window.requestAnimationFrame(function () {
      var closeBtn = $('#lightboxClose');
      if (closeBtn) closeBtn.focus({ preventScroll: true });
    });
  }

  function finishLightboxClose() {
    if (lightbox.open) return;
    syncScrollLock();
    var trigger = lightboxTrigger;
    lightboxTrigger = null;
    if (trigger && document.contains(trigger)) {
      try { trigger.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
    }
  }

  function closeLightbox() {
    if (lightbox.open) closeDialog(lightbox);
    else finishLightboxClose();
  }

  function initLightbox() {
    renderFilms();
    if (!lightbox || !filmGrid) return;

    filmGrid.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('[data-lightbox-index]') : null;
      if (!btn) return;
      openLightbox(Number(btn.dataset.lightboxIndex), btn);
    });

    lightboxStrip.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('[data-lightbox-thumb]') : null;
      if (!btn) return;
      setFilm(Number(btn.dataset.lightboxThumb));
    });

    $('#lightboxClose').addEventListener('click', closeLightbox);
    $('#lightboxPrev').addEventListener('click', function () { setFilm(filmIndex - 1); });
    $('#lightboxNext').addEventListener('click', function () { setFilm(filmIndex + 1); });

    lightbox.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); setFilm(filmIndex + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); setFilm(filmIndex - 1); }
    });

    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox || e.target === $('#lightboxStage')) closeLightbox();
    });

  }

  /* -----------------------------------------------------------------------
     Mobile menu + TOC sheet
     ----------------------------------------------------------------------- */
  var mobileMenu = $('#mobileMenu');
  var menuToggle = $('#menuToggle');
  var tocSheet = $('#tocSheet');
  var tocToggle = $('#tocToggle');

  function initDialogs() {
    if (menuToggle && mobileMenu) {
      menuToggle.addEventListener('click', function () {
        if (!mobileMenu.open) {
          mobileMenu.showModal();
          syncScrollLock();
          menuToggle.setAttribute('aria-expanded', 'true');
        }
      });
      $('#menuClose').addEventListener('click', function () { closeDialog(mobileMenu); });
      mobileMenu.addEventListener('click', function (e) {
        if (e.target === mobileMenu) closeDialog(mobileMenu);
      });
    }

    if (tocToggle && tocSheet) {
      tocToggle.addEventListener('click', function () {
        if (!tocSheet.open) {
          updateScrollState();
          tocSheet.showModal();
          syncScrollLock();
          tocToggle.setAttribute('aria-expanded', 'true');
        }
      });
      $('#tocSheetClose').addEventListener('click', function () { closeDialog(tocSheet); });
      tocSheet.addEventListener('click', function (e) {
        if (e.target === tocSheet) closeDialog(tocSheet);
      });
    }
  }

  /* -----------------------------------------------------------------------
     Delegated anchor / opener handling
     ----------------------------------------------------------------------- */
  function initDelegates() {
    document.addEventListener('click', function (e) {
      if (!e.target.closest) return;

      var storyOpener = e.target.closest('[data-open-story]');
      if (storyOpener) {
        e.preventDefault();
        openReader(storyOpener.dataset.openStory, storyOpener);
        return;
      }

      var tocLink = e.target.closest('[data-toc-story]');
      if (tocLink) {
        e.preventDefault();
        var id = tocLink.dataset.tocStory;
        if (tocLink.closest('#tocSheet')) {
          closeDialog(tocSheet);
          window.setTimeout(function () { scrollToStory(id, true); }, 60);
        } else {
          scrollToStory(id, true);
        }
        return;
      }

      var anchor = e.target.closest('a[href^="#"]');
      if (!anchor || anchor.closest('.reader')) return;
      var inOverlayNav = anchor.closest('#mobileMenu, #tocSheet');
      if (inOverlayNav) {
        var href = anchor.getAttribute('href');
        var dlg = anchor.closest('dialog');
        if (href && href.length > 1 && dlg) {
          var target = document.getElementById(href.slice(1));
          e.preventDefault();
          closeDialog(dlg);
          if (target) {
            window.setTimeout(function () {
              target.scrollIntoView({ behavior: motionBehavior(), block: 'start' });
              updateScrollState();
            }, 60);
          }
        }
      }
    });
  }

  /* -----------------------------------------------------------------------
     Colophon: copy citation + print
     ----------------------------------------------------------------------- */
  function copyText(text) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, text.length);
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      document.body.removeChild(ta);
      return ok;
    }

    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(fallback);
    }
    return Promise.resolve(fallback());
  }

  function initColophon() {
    var copyBtn = $('#copyCitation');
    var printBtn = $('#printIssue');
    var status = $('#copyStatus');
    var citationEl = $('#issueCitation p');
    var citation = (citationEl ? citationEl.textContent : issue.citation || '').trim();
    var originalMarkup = copyBtn ? copyBtn.innerHTML : '';
    var resetTimer = null;

    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var label = copyBtn.innerHTML;
        copyText(citation).then(function (ok) {
          if (ok) {
            copyBtn.innerHTML = '已复制 <span>COPIED</span>';
            copyBtn.classList.add('is-copied');
            if (status) {
              status.textContent = '已复制本期引文 — 可直接粘贴至参考文献、邮件或笔记。';
              status.dataset.state = 'success';
            }
            if (resetTimer) window.clearTimeout(resetTimer);
            resetTimer = window.setTimeout(function () {
              copyBtn.innerHTML = originalMarkup || label;
              copyBtn.classList.remove('is-copied');
            }, 4000);
          } else {
            if (status) {
              status.textContent = '自动复制未成功。请选中上方“建议引文”后手动复制。';
              status.dataset.state = 'error';
            }
            copyBtn.innerHTML = originalMarkup || label;
          }
        });
      });
    }

    if (printBtn) {
      printBtn.addEventListener('click', function () { window.print(); });
    }
  }

  /* -----------------------------------------------------------------------
     Scroll reveals — content stays visible with reduced motion or no IO
     ----------------------------------------------------------------------- */
  function initReveals() {
    var items = $$('.reveal');
    if (!items.length) return;
    if (prefersReduced() || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { observer.observe(el); });
  }

  /* -----------------------------------------------------------------------
     Deep links + boot
     ----------------------------------------------------------------------- */
  function initHashRoute() {
    var readMatch = window.location.hash.match(/^#read-(\d{2})$/);
    if (readMatch) {
      window.setTimeout(function () { openReader(readMatch[1], null); }, 80);
      return;
    }
    var storyMatch = window.location.hash.match(/^#story-(\d{2})$/);
    if (storyMatch) {
      window.setTimeout(function () {
        var card = document.getElementById('story-' + storyMatch[1]);
        if (card) {
          card.scrollIntoView({ block: 'start' });
          updateScrollState();
        }
      }, 50);
    }
  }

  function init() {
    initIndex();
    initToc();
    initDialogs();
    initReader();
    initLightbox();
    initDelegates();
    initColophon();
    initReveals();
    initHashRoute();
    updateScrollState();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
