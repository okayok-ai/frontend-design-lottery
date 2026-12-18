/* ==========================================================================
   山屿茶事 · SHANYU TEA HOUSE
   Vanilla ES6 — no dependencies, no build step, file:// friendly
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------ helpers ------------------------------ */

  const $ = function (selector, root) { return (root || document).querySelector(selector); };
  const $$ = function (selector, root) { return Array.prototype.slice.call((root || document).querySelectorAll(selector)); };
  const pad2 = function (n) { return String(n).padStart(2, '0'); };
  const clamp = function (n, min, max) { return Math.max(min, Math.min(max, n)); };
  const money = function (n) { return '¥' + Number(n).toLocaleString('zh-CN'); };
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = function () { return motionQuery.matches; };

  function onMediaChange(query, callback) {
    if (query.addEventListener) query.addEventListener('change', callback);
    else if (query.addListener) query.addListener(callback);
  }

  const store = {
    get: function (key, fallback) {
      try {
        const raw = window.localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (error) {
        return fallback;
      }
    },
    set: function (key, value) {
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch (error) {
        return false;
      }
    }
  };

  const PRODUCTS = {
    teapot: { name: '青岚 · 柴烧提梁壶', shortName: '柴烧提梁壶', material: '岩矿陶 · 松柴落灰', price: 1280 },
    cup: { name: '月白 · 敛口杯', shortName: '月白敛口杯', material: '高白泥 · 月白釉', price: 260 },
    pitcher: { name: '澄心 · 公道杯', shortName: '澄心公道杯', material: '手工吹制琉璃', price: 380 },
    scoop: { name: '听松 · 乌木茶则', shortName: '乌木茶则', material: '老乌木 · 手作打磨', price: 320 },
    tray: { name: '溪石 · 胡桃木茶盘', shortName: '胡桃木茶盘', material: '整木挖制 · 天然生漆', price: 860 }
  };
  const PRODUCT_ORDER = ['teapot', 'cup', 'pitcher', 'scoop', 'tray'];
  const CART_KEY = 'shanyu-tea-cart-v1';
  const BOOKINGS_KEY = 'shanyu-tea-bookings-v1';

  const TEAS = [
    {
      name: '明前龙井', en: 'PRE-QINGMING LONGJING', ordinal: '壹',
      region: '浙江 · 杭州 · 狮峰山', altitude: '280 m · 群体种',
      roast: '手工辉锅 · 文火收香', notes: '嫩栗 · 炒豆 · 清兰 · 回甘',
      liquor: '汤色 · 杏黄明净',
      note: '清明前七日，只取一芽一叶初展。入口是鲜嫩栗仁、微火炒豆与一缕清兰，回甘里带着山泉的凉。',
      price: 168, unit: '泡', swatch: '#c9943e', colors: ['#f0c977', '#c38a3f', '#7b4b22']
    },
    {
      name: '福鼎白毫', en: 'FUDING SILVER NEEDLE', ordinal: '贰',
      region: '福建 · 福鼎 · 太姥山', altitude: '620 m · 头春单芽',
      roast: '日光萎凋 · 不炒不揉', notes: '槐花 · 蜜露 · 毫香 · 清甜',
      liquor: '汤色 · 浅杏黄',
      note: '只取肥壮单芽，薄摊竹匾，借太姥山晨光与海风萎凋。不炒不揉，是最接近一片叶子本来样子的茶。',
      price: 148, unit: '泡', swatch: '#dfc37c', colors: ['#faf0cf', '#dfc98e', '#a88a4e']
    },
    {
      name: '武夷肉桂', en: 'WUYI ROCK OOLONG', ordinal: '叁',
      region: '福建 · 武夷山 · 慧苑坑', altitude: '360 m · 正岩老丛',
      roast: '荔枝炭焙 · 三道文火', notes: '桂皮 · 熟果 · 兰底 · 岩韵',
      liquor: '汤色 · 橙红透亮',
      note: '正岩坑涧，日照短，苔藓厚。五月采开面三叶，荔枝炭三道文火，退火三月方出窖；桂皮辛香里藏着山场的清凉。',
      price: 228, unit: '泡', swatch: '#b05f2a', colors: ['#edb073', '#bb682f', '#783416']
    },
    {
      name: '凤凰单丛', en: 'PHOENIX DANCONG', ordinal: '肆',
      region: '广东 · 潮州 · 乌岽山', altitude: '1,080 m · 蜜兰香单株',
      roast: '炭焙两次 · 退火一季', notes: '蜜兰 · 山韵 · 杏仁 · 喉甘',
      liquor: '汤色 · 金黄澄澈',
      note: '乌岽村的老茶树，单株采摘、单株制作，一树一味。沸水高冲，蜜兰香先起，随后是海拔千米的清冷山韵。',
      price: 198, unit: '泡', swatch: '#d19a3e', colors: ['#f6d38c', '#ce9739', '#8e5a1e']
    },
    {
      name: '古树熟普', en: "ANCIENT TREE RIPE PU'ER", ordinal: '伍',
      region: '云南 · 西双版纳 · 勐海', altitude: '1,600 m · 古树春料',
      roast: '渥堆发酵 · 干仓陈化', notes: '枣香 · 糯甜 · 木质 · 稠滑',
      liquor: '汤色 · 琥珀酒红',
      note: '百年古树春料，小堆离地发酵，入陶缸在昆明干仓静放七年。茶汤稠滑，有红枣煮水的温甜，也有老木与糯米的沉静。',
      price: 238, unit: '泡', swatch: '#792e20', colors: ['#b8634d', '#7a2f21', '#3d1510']
    }
  ];

  const ESSAYS = [
    {
      title: '雨落梅家坞',
      date: '2026-04-18',
      category: '山居 · 春雨',
      author: '沈知白',
      readTime: '6 分钟',
      standfirst: '暮春的雨落在梅家坞，先打湿瓦檐，再顺着茶山的等高线慢慢往下走。',
      quote: '同一泡茶，晴天喝是一种样子，雨天喝又是另一种样子。',
      quoteAfter: 2,
      paragraphs: [
        '暮春的雨来得很轻。清晨推开木门，石阶上只有一层薄薄的湿，远处的茶山被云雾含住，像一幅还没有完全展开的横卷。檐水一滴一滴落在青石上，声音不大，却把整座院子衬得格外安静。',
        '这样的天气不适宜出门，倒正适合吃茶。我们在廊下生了小炭炉，取一泡去年的明前龙井。水刚起蟹眼，便离火稍晾，待那口锐气收一收，再沿着碗壁缓缓注下。干茶的嫩栗香被热气一托，立刻在潮湿的空气里散开，带着一点刚割过的青草味。',
        '第一水鲜，第二水润，到了第三水，茶汤里竟浮出淡淡的兰气。平日匆忙时不容易察觉的味道，在雨声里变得清晰。做茶的人常说“看天做青”，其实吃茶也一样：同一泡茶，晴天喝是一种样子，雨天喝又是另一种样子。水、器、气候，还有坐在对面的人，都在一盏茶里。',
        '雨势密起来，瓦檐汇成细流。院里的老桂树被洗得发亮，叶尖托着水珠，偶尔落下一滴，正打在石臼边缘。朋友说，这样的天气像极了小时候外婆家的下午：大人不说话，小孩也不闹，只有炉子上的水壶轻轻响着。',
        '我们续到第五水，茶味渐渐淡了，只剩清甜。炭火也矮下去，露出灰白的炭衣。没有人急着收盏，好像这雨若一直下，我们便可以一直坐下去。',
        '后来雨停了。云从茶山腰间退开，露出一条清晰的山脊。我们把微凉的茶底倒进花盆，收拾茶具，忽然觉得这一个上午什么也没做，却像是从山里带回了一点什么。也许所谓“偷得浮生半日闲”，并不是真的偷到了时间，而是终于肯让一段时间什么也不换。'
      ]
    },
    {
      title: '一盏单丛里的雾',
      date: '2026-07-09',
      category: '茶事 · 山韵',
      author: '林见山',
      readTime: '5 分钟',
      standfirst: '乌岽的雾是有重量的。它落在肩上，落在茶树上，也落进一盏单丛的蜜兰香里。',
      quote: '单丛的好不在香得凶，而在香过之后，还有山韵留下来。',
      quoteAfter: 3,
      paragraphs: [
        '去乌岽那天，车沿着盘山路往上，雾越来越浓。到了海拔一千米的地方，前面十米之外便只见白。茶农老柯站在路口等我们，裤脚湿了一半，手里拎着一只竹篮，说：“先不急看茶，雾散了再说，山会自己打开。”',
        '我们坐在他家老屋的门槛上等。屋檐下晾着一排刚采的单丛鲜叶，叶片边缘已经泛出淡淡的红。老柯说，摇青要摇三遍，每一遍之间都要等，等叶子的香气从青草味走到花香。他伸出手掌让我闻，掌心里留着一种像蜜又像兰的气味，很淡，却清楚。',
        '雾到近午才散开，山一层一层亮起来。远处的乌岽村像被谁搁在山脊上，屋顶是黑的，茶垄是青的。老柯带我们去看那几棵老茶树。树并不高，枝干弯曲，树皮上长着青苔，他说其中一棵是蜜兰香单株，树龄过百年，一年只做几斤茶。',
        '回到屋里，老柯用盖碗泡了新茶。水刚一落下去，蜜兰香便扑上来，像有人把一朵刚开的兰花放在你鼻尖。茶汤金黄，入口很亮，随后是一点杏仁似的微苦，走到喉咙又慢慢回甘。他说，单丛的好不在“香得凶”，而在香过之后，还有山韵留下来。',
        '我问他，山韵到底是什么。他笑了一下，说：“就是雾的味道。”见我不解，又补了一句：“你坐得够久，喝得够慢，就晓得了。”那天下午我们哪儿也没去，就坐在门口，一泡一泡地喝。山风从茶垄间吹过来，带着潮湿的草木气。',
        '离开时，老柯把一小包茶塞进我包里。车下到半山，雾已经没了，太阳照在车窗上。我忽然想起他说的“山会自己打开”，回程的路上才明白：山并没有打开什么，它只是耐心地等雾过去。茶也一样，它把一整座山的雾、雨和日光都收在叶子里，等一壶热水，才肯慢慢说出来。'
      ]
    },
    {
      title: '围炉记',
      date: '2026-12-06',
      category: '四时 · 冬藏',
      author: '周砚秋',
      readTime: '7 分钟',
      standfirst: '落了第一场霜，茶室的炉子就点起来了。围炉不必说话，听水声，看炭火，就很好。',
      quote: '围炉的妙处，在于它让等待变得有滋味。',
      quoteAfter: 2,
      paragraphs: [
        '大雪前后，杭州落了第一场霜。清晨打开院门，石阶边的苔藓白了一层。这样的天气，茶室里的炭炉便有了道理。我们翻出去年晒好的橄榄炭，在炉膛里码成小小的井字，用松针引火。火苗先舔上炭角，过了一会儿，炭身才透出暗红。',
        '炉上架着铁壶，壶里的水是从后山接来的山泉。等水的时候，我们在炉边放了两只橘子。果皮被炭火一烘，屋里便多了一层清苦的甜。有人说起今年春茶的收成，有人讲起小时候用煤球炉烤年糕的旧事，话都不多，像窗外的雨，落一阵，停一阵。',
        '水开时，铁壶盖被蒸汽顶得轻轻作响。我取了一泡古树熟普，先用沸水醒过两道，再投进紫砂壶里。茶汤出来是沉沉的酒红，第一口有枣香，第二口便觉出糯米汤似的稠滑。炭火的热从脚边升起来，和茶汤里的暖意叠在一起，叫人一时懒懒地不想动弹。',
        '围炉的妙处，在于它让等待变得有滋味。水要慢慢烧，茶要一泡一泡地出，橘子要烤到皮上起泡才好吃。平日被我们省掉的那些“中间过程”，这一刻全回来了：炭从黑到红，水从静到响，茶从浓到淡。',
        '天黑得早，五点多钟，窗外已经暗了。炉火把每个人的脸映得柔和，影子落在墙上，很长，也很安静。有客人问，茶室为什么不放音乐。我想了想，说，炉火有声音，水有声音，茶也有声音，留给这些声音一点位置，就好了。',
        '散席时，炭火还剩一点温。我把壶里最后一水茶倒进公道杯，大家分着喝了。味道已经很淡，只有一点木香和甜。可就是这最后一口，让整个晚上显得完满。炉子会冷，茶会凉，但围坐过的这一刻，会在往后的冬天里被反复想起。'
      ]
    }
  ];

  /* ------------------------------ page shells ------------------------------ */

  const header = $('#site-header');
  const main = $('#main');
  const footer = $('#site-footer');
  const cartToggle = $('#cart-toggle');
  const cartCountEl = $('#cart-count');
  const menuToggle = $('#menu-toggle');
  const mobileMenu = $('#mobile-menu');
  const cartLayer = $('#cart-layer');
  const readerLayer = $('#reader-layer');
  const toast = $('#toast');

  let activeLayer = null;
  let activeLayerTrigger = null;
  let layerCloseTimer = 0;
  let menuOpen = false;

  function updatePageInert() {
    const layerOpen = !!activeLayer;
    if (header) header.inert = layerOpen;
    if (main) main.inert = layerOpen || menuOpen;
    if (footer) footer.inert = layerOpen || menuOpen;
  }

  function isVisibleFocusable(el) {
    if (!el || el.disabled) return false;
    if (el.closest('[hidden]')) return false;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;
    const style = window.getComputedStyle(el);
    return style.visibility !== 'hidden' && style.display !== 'none';
  }

  const FOCUSABLE_SELECTOR = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  function getFocusable(root) {
    return $$(FOCUSABLE_SELECTOR, root).filter(isVisibleFocusable);
  }

  function trapInList(event, list) {
    if (!list.length) {
      event.preventDefault();
      return;
    }
    const first = list[0];
    const last = list[list.length - 1];
    const current = document.activeElement;
    const inside = list.indexOf(current) !== -1;
    if (event.shiftKey) {
      if (!inside || current === first) {
        event.preventDefault();
        last.focus();
      }
    } else if (!inside || current === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /* ------------------------------ mobile menu ------------------------------ */

  function openMobileMenu() {
    if (menuOpen || activeLayer) return;
    menuOpen = true;
    mobileMenu.hidden = false;
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', '关闭菜单');
    header.classList.add('menu-open');
    document.documentElement.classList.add('menu-open');
    updatePageInert();
  }

  function closeMobileMenu(restoreFocus) {
    if (!menuOpen) return;
    menuOpen = false;
    mobileMenu.hidden = true;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', '打开菜单');
    header.classList.remove('menu-open');
    document.documentElement.classList.remove('menu-open');
    updatePageInert();
    if (restoreFocus !== false) {
      try { menuToggle.focus({ preventScroll: true }); } catch (error) { menuToggle.focus(); }
    }
  }

  function initMobileMenu() {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.addEventListener('click', function () {
      if (menuOpen) closeMobileMenu(true);
      else openMobileMenu();
    });
    mobileMenu.addEventListener('click', function (event) {
      const link = event.target.closest('a[href]');
      if (link) closeMobileMenu(false);
    });
    document.addEventListener('keydown', function (event) {
      if (!menuOpen) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMobileMenu(true);
      } else if (event.key === 'Tab') {
        const list = getFocusable(header).concat(getFocusable(mobileMenu));
        trapInList(event, list);
      }
    });
    const desktop = window.matchMedia('(min-width: 961px)');
    onMediaChange(desktop, function (event) {
      if (event.matches) closeMobileMenu(false);
    });
  }

  /* ------------------------------ modal layers ------------------------------ */

  function hideLayerNow(layer) {
    if (!layer) return;
    layer.classList.remove('is-open');
    layer.hidden = true;
    layer.setAttribute('aria-hidden', 'true');
    layer.setAttribute('inert', '');
    if (layer === cartLayer && cartToggle) cartToggle.setAttribute('aria-expanded', 'false');
  }

  function openLayer(layer, trigger) {
    if (!layer || activeLayer === layer) return;
    if (activeLayer) {
      clearTimeout(layerCloseTimer);
      activeLayerTrigger = null;
      hideLayerNow(activeLayer);
      activeLayer = null;
    }
    if (menuOpen) closeMobileMenu(false);
    clearTimeout(layerCloseTimer);

    activeLayerTrigger = trigger || document.activeElement;
    layer.hidden = false;
    layer.removeAttribute('inert');
    layer.setAttribute('aria-hidden', 'false');

    const scrollbar = Math.max(0, window.innerWidth - document.documentElement.clientWidth);
    document.documentElement.style.setProperty('--scrollbar-w', scrollbar + 'px');
    document.documentElement.classList.add('has-layer');
    activeLayer = layer;
    updatePageInert();

    if (layer === cartLayer && cartToggle) cartToggle.setAttribute('aria-expanded', 'true');

    // force a reflow so the entrance transition always plays after [hidden] is removed
    void layer.offsetWidth;
    layer.classList.add('is-open');

    const focusables = getFocusable(layer);
    const target = focusables[0] || layer.querySelector('.cart-drawer, .reader-book') || layer;
    window.requestAnimationFrame(function () {
      if (activeLayer !== layer) return;
      try { target.focus({ preventScroll: true }); } catch (error) { target.focus(); }
    });
  }

  function closeLayer(layer, restoreFocus) {
    if (!layer || activeLayer !== layer) return;
    clearTimeout(layerCloseTimer);
    activeLayer = null;
    layer.classList.remove('is-open');
    layer.setAttribute('inert', '');
    if (layer === cartLayer && cartToggle) cartToggle.setAttribute('aria-expanded', 'false');
    document.documentElement.classList.remove('has-layer');
    document.documentElement.style.removeProperty('--scrollbar-w');
    updatePageInert();

    const previous = activeLayerTrigger;
    activeLayerTrigger = null;
    if (restoreFocus !== false && previous && typeof previous.focus === 'function' && document.documentElement.contains(previous)) {
      window.requestAnimationFrame(function () {
        try { previous.focus({ preventScroll: true }); } catch (error) { previous.focus(); }
      });
    }

    layerCloseTimer = window.setTimeout(function () {
      if (activeLayer === layer) return;
      layer.hidden = true;
      layer.setAttribute('aria-hidden', 'true');
      layer.removeAttribute('inert');
    }, 300);
  }

  function initLayerControls() {
    document.addEventListener('keydown', function (event) {
      if (!activeLayer) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        closeLayer(activeLayer);
      } else if (event.key === 'Tab') {
        trapInList(event, getFocusable(activeLayer));
      }
    });

    if (cartLayer) {
      cartLayer.addEventListener('click', function (event) {
        if (event.target.hasAttribute && event.target.hasAttribute('data-cart-close')) closeLayer(cartLayer);
      });
    }
    if (readerLayer) {
      readerLayer.addEventListener('click', function (event) {
        if (event.target.hasAttribute && event.target.hasAttribute('data-reader-close')) closeLayer(readerLayer);
      });
    }
  }

  /* ------------------------------ header state / reveal ------------------------------ */

  function initHeaderChrome() {
    let ticking = false;
    function updateHeader() {
      ticking = false;
      header.classList.toggle('is-scrolled', window.scrollY > 24);
    }
    window.addEventListener('scroll', function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateHeader);
      }
    }, { passive: true });
    updateHeader();

    if (!('IntersectionObserver' in window)) return;
    const ids = ['teas', 'craft', 'ware', 'journal', 'reserve'];
    const links = {};
    $$('.site-nav .nav-link').forEach(function (link) {
      links[link.getAttribute('href').slice(1)] = link;
    });
    const visible = new Set();
    let lastActive = null;

    function paintNav() {
      let active = null;
      ids.forEach(function (id) { if (visible.has(id)) active = id; });
      if (active === lastActive) return;
      lastActive = active;
      Object.keys(links).forEach(function (id) {
        if (id === active) links[id].setAttribute('aria-current', 'location');
        else links[id].removeAttribute('aria-current');
      });
    }

    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) visible.add(entry.target.id);
        else visible.delete(entry.target.id);
      });
      paintNav();
    }, { rootMargin: '-43% 0px -52% 0px', threshold: 0 });
    ids.forEach(function (id) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });
  }

  function initReveal() {
    const items = $$('.reveal');
    if (!items.length) return;
    if (reduced() || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -5% 0px' });
    items.forEach(function (el) { observer.observe(el); });
  }

  /* ------------------------------ hero parallax ------------------------------ */

  function initHeroParallax() {
    const hero = $('#top');
    if (!hero) return;
    const layers = $$('.hero-layer', hero);
    if (!layers.length) return;
    let px = 0;
    let py = 0;
    let raf = 0;

    function apply() {
      raf = 0;
      if (reduced()) {
        layers.forEach(function (layer) { layer.style.transform = ''; });
        return;
      }
      const heroHeight = hero.offsetHeight || 1;
      const scroll = clamp(window.scrollY, 0, heroHeight);
      layers.forEach(function (layer) {
        const depth = parseFloat(layer.dataset.depth || '1');
        const x = px * depth * 18;
        const y = py * depth * 10 + scroll * depth * 0.055;
        layer.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0)';
      });
    }

    function schedule() {
      if (!raf) raf = window.requestAnimationFrame(apply);
    }

    hero.addEventListener('pointermove', function (event) {
      if (reduced() || event.pointerType === 'touch') return;
      const rect = hero.getBoundingClientRect();
      px = clamp(((event.clientX - rect.left) / rect.width - 0.5) * 2, -1, 1);
      py = clamp(((event.clientY - rect.top) / rect.height - 0.5) * 2, -1, 1);
      schedule();
    }, { passive: true });

    hero.addEventListener('pointerleave', function () {
      px = 0;
      py = 0;
      schedule();
    });

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    onMediaChange(motionQuery, function () {
      if (reduced()) {
        if (raf) {
          window.cancelAnimationFrame(raf);
          raf = 0;
        }
        layers.forEach(function (layer) { layer.style.transform = ''; });
      } else {
        schedule();
      }
    });
  }

  /* ------------------------------ hero canvas ------------------------------ */

  function initHeroCanvas() {
    const canvas = $('#hero-canvas');
    const hero = $('#top');
    const vessel = $('#hero-vessel');
    const marker = $('#hero-steam-origin');
    if (!canvas || !hero || !vessel || !marker) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let origin = { x: 0, y: 0 };
    let liquid = { rx: 0, ry: 0 };
    let inView = true;
    let rafId = 0;
    let lastTime = 0;
    let spawnAcc = 0;
    let rippleAcc = 0;
    let particles = [];
    let ripples = [];

    const sprite = document.createElement('canvas');
    sprite.width = 96;
    sprite.height = 96;
    const sctx = sprite.getContext('2d');
    if (sctx) {
      const gradient = sctx.createRadialGradient(48, 48, 0, 48, 48, 48);
      gradient.addColorStop(0, 'rgba(255,251,242,0.92)');
      gradient.addColorStop(0.35, 'rgba(253,247,235,0.46)');
      gradient.addColorStop(0.7, 'rgba(250,243,229,0.15)');
      gradient.addColorStop(1, 'rgba(248,240,225,0)');
      sctx.fillStyle = gradient;
      sctx.fillRect(0, 0, 96, 96);
    }

    function scale() {
      return clamp(width / 640, 0.55, 1.3);
    }

    function measure() {
      const canvasRect = canvas.getBoundingClientRect();
      const markerRect = marker.getBoundingClientRect();
      const vesselRect = vessel.getBoundingClientRect();
      origin.x = markerRect.left + markerRect.width / 2 - canvasRect.left;
      origin.y = markerRect.top + markerRect.height / 2 - canvasRect.top;
      liquid.rx = vesselRect.width * 207 / 640;
      liquid.ry = vesselRect.width * 43 / 640;
    }

    function spawnParticle(particle) {
      const s = scale();
      particle.x = origin.x + (Math.random() - 0.5) * liquid.rx * 1.15;
      particle.y = origin.y + (Math.random() - 0.5) * Math.max(5, liquid.ry * 0.35);
      particle.age = 0;
      particle.life = 3.4 + Math.random() * 2.6;
      particle.rise = (26 + Math.random() * 24) * s;
      particle.size = (18 + Math.random() * 25) * s;
      particle.phase = Math.random() * Math.PI * 2;
      particle.drift = (6 + Math.random() * 12) * s;
      particle.swirl = (Math.random() - 0.5) * 18 * s;
    }

    function seed() {
      particles = [];
      for (let i = 0; i < 26; i += 1) {
        const particle = {};
        spawnParticle(particle);
        particle.age = Math.random() * particle.life * 0.82;
        particles.push(particle);
      }
      ripples = [{
        ox: (Math.random() - 0.5) * liquid.rx * 0.22,
        age: 0.55,
        life: 3.1,
        maxR: liquid.rx * (0.28 + Math.random() * 0.22)
      }];
      spawnAcc = 0;
      rippleAcc = 0;
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      if (w === width && h === height && nextDpr === dpr) {
        measure();
        return false;
      }
      width = w;
      height = h;
      dpr = nextDpr;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      measure();
      seed();
      renderStatic();
      return true;
    }

    function paintRipples() {
      if (liquid.rx < 2 || liquid.ry < 1) return;
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(origin.x, origin.y, liquid.rx, liquid.ry, 0, 0, Math.PI * 2);
      ctx.clip();
      ripples.forEach(function (ring) {
        const t = ring.age / ring.life;
        if (t <= 0 || t >= 1) return;
        const r = Math.max(0.5, ring.maxR * t);
        const centerY = origin.y + Math.sin(t * 2.6 + 1) * 2.2;
        const ratio = liquid.ry / liquid.rx;
        ctx.beginPath();
        ctx.ellipse(origin.x + ring.ox, centerY, r, r * ratio, 0, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,244,219,' + ((1 - t) * (1 - t) * 0.44).toFixed(3) + ')';
        ctx.lineWidth = 1.15;
        ctx.stroke();
        if (t < 0.55) {
          ctx.beginPath();
          ctx.ellipse(origin.x + ring.ox, centerY, r * 0.78, r * 0.78 * ratio, 0, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(255,244,219,' + ((1 - t) * 0.18).toFixed(3) + ')';
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      });
      ctx.restore();
    }

    function paintSteam() {
      if (!sprite.width) return;
      particles.forEach(function (particle) {
        const t = particle.age / particle.life;
        if (t <= 0 || t >= 1) return;
        const r = particle.size * (0.45 + t * 0.85);
        const x = particle.x + Math.sin(particle.age * 1.15 + particle.phase) * particle.drift * (0.3 + t) + particle.swirl * t;
        const y = particle.y - particle.rise * t;
        const alpha = Math.pow(Math.sin(Math.PI * Math.min(1, t)), 1.25) * 0.6;
        ctx.globalAlpha = alpha;
        ctx.drawImage(sprite, x - r, y - r, r * 2, r * 2);
      });
      ctx.globalAlpha = 1;
    }

    function renderStatic() {
      if (!width || !height) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      if (liquid.rx < 2 || liquid.ry < 1) return;

      ctx.save();
      ctx.beginPath();
      ctx.ellipse(origin.x, origin.y, liquid.rx, liquid.ry, 0, 0, Math.PI * 2);
      ctx.clip();
      [0.29, 0.52, 0.74].forEach(function (f, index) {
        ctx.beginPath();
        ctx.ellipse(origin.x, origin.y, liquid.rx * f, liquid.ry * f, 0, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,244,219,' + (0.32 - index * 0.08).toFixed(2) + ')';
        ctx.lineWidth = 1;
        ctx.stroke();
      });
      ctx.restore();

      const s = scale();
      const puffs = [
        [-0.27, 0.42, 0.38, 0.30], [0.02, 0.54, 0.46, 0.34], [0.29, 0.37, 0.36, 0.28],
        [-0.1, 0.31, 0.3, 0.24], [0.15, 0.23, 0.26, 0.22], [-0.34, 0.23, 0.2, 0.16],
        [0.35, 0.19, 0.18, 0.15]
      ];
      puffs.forEach(function (puff) {
        const r = puff[2] * 76 * s;
        const x = origin.x + liquid.rx * puff[0];
        const y = origin.y - liquid.rx * puff[1] * 0.66;
        ctx.globalAlpha = puff[3];
        ctx.drawImage(sprite, x - r, y - r, r * 2, r * 2);
      });
      ctx.globalAlpha = 1;
    }

    function frame(now) {
      rafId = 0;
      if (!inView || reduced() || document.hidden) return;
      if (!lastTime) lastTime = now;
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      spawnAcc += dt * 6.2;
      while (spawnAcc >= 1) {
        spawnAcc -= 1;
        if (particles.length < 44) {
          const particle = {};
          spawnParticle(particle);
          particles.push(particle);
        }
      }
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        particles[i].age += dt;
        if (particles[i].age >= particles[i].life) particles.splice(i, 1);
      }
      rippleAcc += dt;
      if (rippleAcc >= 1.5) {
        rippleAcc -= 1.5;
        if (ripples.length < 5) {
          ripples.push({
            ox: (Math.random() - 0.5) * liquid.rx * 0.45,
            age: 0,
            life: 2.9 + Math.random() * 0.9,
            maxR: liquid.rx * (0.26 + Math.random() * 0.24)
          });
        }
      }
      for (let j = ripples.length - 1; j >= 0; j -= 1) {
        ripples[j].age += dt;
        if (ripples[j].age >= ripples[j].life) ripples.splice(j, 1);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      paintRipples();
      paintSteam();
      rafId = window.requestAnimationFrame(frame);
    }

    function start() {
      if (rafId || !inView || reduced() || document.hidden) return;
      lastTime = 0;
      rafId = window.requestAnimationFrame(frame);
    }

    function stop() {
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = 0;
      lastTime = 0;
    }

    function setInView(value) {
      if (inView === value) return;
      inView = value;
      if (inView) {
        if (reduced()) renderStatic();
        else start();
      } else {
        stop();
      }
    }

    resize();
    renderStatic();
    start();

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) { setInView(entry.isIntersecting); });
      }, { threshold: 0.02 });
      observer.observe(hero);
    }

    if ('ResizeObserver' in window) {
      const resizeObserver = new ResizeObserver(function () {
        const changed = resize();
        if (!changed) measure();
        if (reduced()) renderStatic();
        else if (inView) start();
      });
      resizeObserver.observe(hero);
      resizeObserver.observe(vessel);
    }
    window.addEventListener('resize', function () {
      resize();
      if (reduced()) renderStatic();
    });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop();
      else if (inView && !reduced()) start();
    });

    onMediaChange(motionQuery, function () {
      if (reduced()) {
        stop();
        renderStatic();
      } else {
        start();
      }
    });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        measure();
        renderStatic();
        if (!reduced() && inView) start();
      });
    }
  }

  /* ------------------------------ 01 teas ------------------------------ */

  function initTeas() {
    const stage = $('#tea-stage');
    if (!stage) return;
    const entries = $$('.tea-entry', stage);
    const jumps = $$('.tea-jump', stage);
    const info = $('#tea-info');
    const live = $('#tea-live');
    const moonStops = [$('#tm-light'), $('#tm-mid'), $('#tm-edge')];
    const swatch = $('#tea-swatch');
    const fields = {
      ordinal: $('#tea-info-ordinal'),
      en: $('#tea-info-en'),
      name: $('#tea-info-name'),
      liquor: $('#tea-info-liquor'),
      note: $('#tea-info-note'),
      region: $('#tea-info-region'),
      altitude: $('#tea-info-altitude'),
      roast: $('#tea-info-roast'),
      notes: $('#tea-info-notes'),
      price: $('#tea-info-price')
    };
    let activeIndex = -1;
    let ticking = false;

    function setActive(index, announce) {
      const next = ((index % TEAS.length) + TEAS.length) % TEAS.length;
      if (next === activeIndex) return;
      activeIndex = next;
      const tea = TEAS[next];

      entries.forEach(function (entry, i) { entry.classList.toggle('is-active', i === next); });
      jumps.forEach(function (jump, i) {
        if (i === next) jump.setAttribute('aria-current', 'true');
        else jump.removeAttribute('aria-current');
      });

      if (fields.ordinal) fields.ordinal.textContent = tea.ordinal;
      if (fields.en) fields.en.textContent = tea.en;
      if (fields.name) fields.name.textContent = tea.name;
      if (fields.liquor) fields.liquor.textContent = tea.liquor;
      if (fields.note) fields.note.textContent = tea.note;
      if (fields.region) fields.region.textContent = tea.region;
      if (fields.altitude) fields.altitude.textContent = tea.altitude;
      if (fields.roast) fields.roast.textContent = tea.roast;
      if (fields.notes) fields.notes.textContent = tea.notes;
      if (fields.price) fields.price.innerHTML = '¥' + tea.price + ' <span>/ ' + tea.unit + '</span>';

      moonStops.forEach(function (stop, i) {
        if (stop) stop.style.stopColor = tea.colors[i];
      });
      if (swatch) swatch.style.backgroundColor = tea.swatch;
      stage.style.setProperty('--liquor', tea.swatch);

      if (info) {
        info.classList.remove('is-updating');
        void info.offsetWidth;
        info.classList.add('is-updating');
      }
      if (announce && live) live.textContent = '当前茶品：' + tea.name + '，' + tea.liquor + '。';
    }

    function updateFromScroll() {
      ticking = false;
      const stageRect = stage.getBoundingClientRect();
      if (stageRect.bottom < 80 || stageRect.top > window.innerHeight) return;
      const mid = window.innerHeight * 0.42;
      let index = 0;
      entries.forEach(function (entry, i) {
        if (entry.getBoundingClientRect().top <= mid) index = i;
      });
      setActive(index, true);
    }

    function requestUpdate() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(updateFromScroll);
    }

    jumps.forEach(function (jump) {
      jump.addEventListener('click', function () {
        const index = Number(jump.dataset.teaJump);
        if (!Number.isNaN(index)) setActive(index, false);
      });
    });

    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    window.addEventListener('hashchange', requestUpdate);
    setActive(0, false);
    updateFromScroll();
  }

  /* ------------------------------ 02 craft ------------------------------ */

  function initCraft() {
    const stage = $('#craft-stage');
    if (!stage) return;
    const steps = $$('.craft-step', stage);
    const panels = $$('.craft-panel', stage);
    const arts = $$('.craft-art', stage);
    if (!steps.length || !panels.length) return;

    const countEl = $('#craft-count');
    const nameEl = $('#craft-art-name');
    const progressEl = $('#craft-progress');
    const timeEl = $('#craft-time-label');
    const timerEl = $('#craft-timer');
    const statusEl = $('#craft-status');
    const pauseBtn = $('#craft-pause');
    const pauseLabel = $('#craft-pause-label');
    const pauseIcon = $('#craft-pause-icon');
    const prevBtn = $('#craft-prev');
    const nextBtn = $('#craft-next');

    const DURATION = 5000;
    let index = 0;
    let elapsed = 0;
    let last = window.performance.now();
    let rafId = 0;
    let inView = false;
    let hovered = false;
    let focusWithin = false;
    let focusOverride = false;
    let userPaused = false;
    let docHidden = document.hidden;
    let messageUntil = 0;

    function stepName(i) {
      const label = steps[i] && steps[i].querySelector('.craft-step__zh');
      return label ? label.textContent : '';
    }

    function running() {
      return inView && !hovered && !userPaused && !docHidden && (!focusWithin || focusOverride);
    }

    function setMessage(text, ms) {
      statusEl.textContent = text;
      messageUntil = window.performance.now() + (ms || 1500);
    }

    function defaultStatus() {
      if (userPaused) return '流转已暂停 · 按「继续流转」恢复';
      if (!inView) return '离开视野时自动暂停';
      if (docHidden) return '页面隐藏时自动暂停';
      if (hovered) return '指针停留时暂停 · 移开后继续';
      if (focusWithin && !focusOverride) return '键盘聚焦时暂停 · 移出焦点后继续';
      return '每五秒，流转至下一道工序';
    }

    function refreshStatus(now) {
      if (now < messageUntil) return;
      const text = defaultStatus();
      if (statusEl.textContent !== text) statusEl.textContent = text;
    }

    function setProgress() {
      const p = clamp(elapsed / DURATION, 0, 1);
      if (progressEl) progressEl.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      const seconds = (elapsed / 1000).toFixed(1);
      if (timeEl) timeEl.textContent = seconds + 's';
      if (timerEl) timerEl.setAttribute('aria-valuenow', seconds);
    }

    function render() {
      steps.forEach(function (step, i) {
        if (i === index) step.setAttribute('aria-current', 'step');
        else step.removeAttribute('aria-current');
      });
      panels.forEach(function (panel, i) { panel.hidden = i !== index; });
      arts.forEach(function (art, i) { art.classList.toggle('is-active', i === index); });
      if (countEl) countEl.textContent = pad2(index + 1);
      if (nameEl) nameEl.textContent = stepName(index);
      setProgress();
    }

    function goTo(i, options) {
      const opts = options || {};
      const length = steps.length;
      index = ((i % length) + length) % length;
      elapsed = 0;
      last = window.performance.now();
      render();
      const name = stepName(index);
      if (opts.manual) {
        focusOverride = false;
        setMessage('已选至「' + name + '」 · 计时已重置', 1800);
      } else if (opts.auto) {
        setMessage('已流转至「' + name + '」', 1400);
      }
    }

    function syncRunning() {
      stage.classList.toggle('is-paused', !running());
    }

    function frame(now) {
      rafId = 0;
      if (!inView) return;
      if (running()) {
        const dt = Math.min(80, Math.max(0, now - last));
        last = now;
        elapsed += dt;
        if (elapsed >= DURATION) goTo(index + 1, { auto: true });
        else setProgress();
      } else {
        last = now;
      }
      syncRunning();
      refreshStatus(now);
      rafId = window.requestAnimationFrame(frame);
    }

    function start() {
      if (rafId || !inView) return;
      last = window.performance.now();
      rafId = window.requestAnimationFrame(frame);
    }

    function stop() {
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = 0;
    }

    function setInView(value) {
      if (inView === value) return;
      inView = value;
      if (inView) start();
      else stop();
      syncRunning();
      messageUntil = 0;
      refreshStatus(window.performance.now());
    }

    function clearTransientStatus() {
      messageUntil = 0;
      refreshStatus(window.performance.now());
    }

    steps.forEach(function (step, i) {
      step.addEventListener('click', function () { goTo(i, { manual: true }); });
    });
    if (prevBtn) prevBtn.addEventListener('click', function () { goTo(index - 1, { manual: true }); });
    if (nextBtn) nextBtn.addEventListener('click', function () { goTo(index + 1, { manual: true }); });

    if (pauseBtn) {
      pauseBtn.addEventListener('click', function () {
        if (userPaused) {
          userPaused = false;
          focusOverride = true;
          pauseBtn.setAttribute('aria-pressed', 'false');
          if (pauseLabel) pauseLabel.textContent = '暂停流转';
          if (pauseIcon) pauseIcon.setAttribute('href', '#i-pause');
          syncRunning();
          setMessage('继续流转', 1300);
        } else {
          userPaused = true;
          focusOverride = false;
          pauseBtn.setAttribute('aria-pressed', 'true');
          if (pauseLabel) pauseLabel.textContent = '继续流转';
          if (pauseIcon) pauseIcon.setAttribute('href', '#i-play');
          syncRunning();
          setMessage('流转已暂停', 1500);
        }
      });
    }

    stage.addEventListener('pointerenter', function (event) {
      if (event.pointerType === 'touch') return;
      hovered = true;
      syncRunning();
      clearTransientStatus();
    });
    stage.addEventListener('pointerleave', function (event) {
      if (event.pointerType === 'touch') return;
      hovered = false;
      syncRunning();
      clearTransientStatus();
    });

    stage.addEventListener('focusin', function (event) {
      let focusVisible = false;
      try { focusVisible = !!event.target.matches(':focus-visible'); } catch (error) { focusVisible = true; }
      focusWithin = focusVisible && stage.contains(event.target);
      if (focusWithin) focusOverride = false;
      syncRunning();
      clearTransientStatus();
    });
    stage.addEventListener('focusout', function (event) {
      if (stage.contains(event.relatedTarget)) return;
      focusWithin = false;
      focusOverride = false;
      syncRunning();
      clearTransientStatus();
    });

    document.addEventListener('visibilitychange', function () {
      docHidden = document.hidden;
      if (docHidden) stop();
      else if (inView) start();
      syncRunning();
      clearTransientStatus();
    });

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) { setInView(entry.isIntersecting); });
      }, { threshold: 0.22 });
      observer.observe(stage);
    } else {
      setInView(true);
    }

    render();
    stage.classList.add('is-paused');
    refreshStatus(window.performance.now());
  }

  /* ------------------------------ 03 cart ------------------------------ */

  function initCart() {
    const drawer = cartLayer;
    if (!drawer) return;
    const closeBtn = $('#cart-close');
    const itemsEl = $('#cart-items');
    const emptyEl = $('#cart-empty');
    const emptySvg = emptyEl ? emptyEl.querySelector('svg') : null;
    const subtotalEl = $('#cart-subtotal');
    const clearBtn = $('#cart-clear');
    const statusEl = $('#cart-status');
    const browseBtn = $('#cart-browse');
    const addButtons = $$('[data-add]');

    let cart = {};
    const raw = store.get(CART_KEY, {});
    if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
      PRODUCT_ORDER.forEach(function (id) {
        const quantity = Number(raw[id]);
        if (Number.isInteger(quantity) && quantity > 0) cart[id] = Math.min(99, quantity);
      });
    }

    function totalCount() {
      return PRODUCT_ORDER.reduce(function (sum, id) { return sum + (cart[id] || 0); }, 0);
    }

    function subtotal() {
      return PRODUCT_ORDER.reduce(function (sum, id) { return sum + (cart[id] || 0) * PRODUCTS[id].price; }, 0);
    }

    function persist() {
      return store.set(CART_KEY, cart);
    }

    function announceCart(message) {
      if (statusEl) statusEl.textContent = message;
    }

    function showToast(message) {
      if (!toast) return;
      toast.textContent = message;
      toast.classList.add('is-visible');
      window.clearTimeout(showToast.timer);
      showToast.timer = window.setTimeout(function () { toast.classList.remove('is-visible'); }, 2400);
    }

    function makeItem(id, quantity, position) {
      const product = PRODUCTS[id];
      const row = document.createElement('div');
      row.className = 'cart-item';
      row.dataset.id = id;

      const ordinal = document.createElement('span');
      ordinal.className = 'cart-item__ordinal';
      ordinal.setAttribute('aria-hidden', 'true');
      ordinal.textContent = pad2(position + 1);

      const body = document.createElement('div');
      body.className = 'cart-item__main';

      const top = document.createElement('div');
      top.className = 'cart-item__top';
      const heading = document.createElement('h3');
      heading.textContent = product.name;
      const remove = document.createElement('button');
      remove.className = 'cart-item__remove';
      remove.type = 'button';
      remove.dataset.cartAction = 'remove';
      remove.setAttribute('aria-label', '从茶席清单移除' + product.name);
      remove.textContent = '移除';
      top.appendChild(heading);
      top.appendChild(remove);

      const material = document.createElement('p');
      material.className = 'cart-item__material';
      material.textContent = product.material + ' · ' + money(product.price) + ' / 件';

      const bottom = document.createElement('div');
      bottom.className = 'cart-item__bottom';
      const qty = document.createElement('div');
      qty.className = 'qty';
      qty.setAttribute('role', 'group');
      qty.setAttribute('aria-label', product.shortName + ' 数量');

      const dec = document.createElement('button');
      dec.className = 'qty-btn';
      dec.type = 'button';
      dec.dataset.cartAction = 'dec';
      dec.setAttribute('aria-label', '减少一件' + product.shortName);
      dec.textContent = '−';
      if (quantity <= 1) dec.disabled = true;

      const value = document.createElement('span');
      value.className = 'qty__value';
      value.textContent = String(quantity);
      value.setAttribute('aria-live', 'off');

      const inc = document.createElement('button');
      inc.className = 'qty-btn';
      inc.type = 'button';
      inc.dataset.cartAction = 'inc';
      inc.setAttribute('aria-label', '增加一件' + product.shortName);
      inc.textContent = '＋';
      if (quantity >= 99) inc.disabled = true;

      qty.appendChild(dec);
      qty.appendChild(value);
      qty.appendChild(inc);

      const price = document.createElement('span');
      price.className = 'cart-item__price';
      price.textContent = money(product.price * quantity);

      bottom.appendChild(qty);
      bottom.appendChild(price);
      body.appendChild(top);
      body.appendChild(material);
      body.appendChild(bottom);
      row.appendChild(ordinal);
      row.appendChild(body);
      return row;
    }

    function render(animateBadge) {
      const ids = PRODUCT_ORDER.filter(function (id) { return cart[id] > 0; });
      const isEmpty = ids.length === 0;
      const count = totalCount();

      itemsEl.textContent = '';
      ids.forEach(function (id, i) { itemsEl.appendChild(makeItem(id, cart[id], i)); });
      itemsEl.hidden = isEmpty;
      if (emptyEl) {
        emptyEl.hidden = !isEmpty;
        if (emptySvg) emptySvg.style.display = '';
      }
      if (clearBtn) clearBtn.disabled = isEmpty;
      if (subtotalEl) subtotalEl.textContent = money(subtotal());
      if (cartCountEl) cartCountEl.textContent = String(count);
      if (cartToggle) cartToggle.setAttribute('aria-label', '打开茶席清单，共 ' + count + ' 件器物');

      if (animateBadge && cartCountEl) {
        cartCountEl.classList.remove('is-bumped');
        void cartCountEl.offsetWidth;
        cartCountEl.classList.add('is-bumped');
      }
    }

    function setAddFeedback(button) {
      const label = button.querySelector('span');
      if (!label) return;
      window.clearTimeout(button._feedbackTimer);
      window.clearTimeout(button._leaveTimer);
      button.classList.add('is-added');
      label.textContent = '已列入茶席';
      button._feedbackTimer = window.setTimeout(function () {
        button.classList.remove('is-added');
        label.textContent = '加入茶席清单';
      }, 1900);
    }

    function focusCartControl(id, action) {
      const candidates = $$('[data-cart-action="' + action + '"]', itemsEl);
      for (let i = 0; i < candidates.length; i += 1) {
        const row = candidates[i].closest('.cart-item');
        if (row && row.dataset.id === id && !candidates[i].disabled) {
          candidates[i].focus({ preventScroll: true });
          return;
        }
      }
      const firstItem = $('.cart-item', itemsEl);
      if (firstItem) firstItem.querySelector('button').focus({ preventScroll: true });
      else if (closeBtn) closeBtn.focus({ preventScroll: true });
    }

    function changeQuantity(id, action) {
      if (!PRODUCTS[id] || !cart[id]) return;
      let message = '数量已更新';
      if (action === 'inc') {
        cart[id] = Math.min(99, cart[id] + 1);
        message = PRODUCTS[id].shortName + ' 数量已增至 ' + cart[id] + ' 件';
      } else if (action === 'dec') {
        if (cart[id] <= 1) return;
        cart[id] -= 1;
        message = PRODUCTS[id].shortName + ' 数量已减至 ' + cart[id] + ' 件';
      } else if (action === 'remove') {
        delete cart[id];
        message = '已从茶席清单移除 ' + PRODUCTS[id].name;
      }
      persist();
      render(true);
      announceCart(message);
      if (action === 'remove') {
        if (!totalCount() && closeBtn) closeBtn.focus({ preventScroll: true });
        else focusCartControl(id, 'remove');
      } else {
        focusCartControl(id, action);
      }
    }

    if (closeBtn) closeBtn.addEventListener('click', function () { closeLayer(drawer); });

    itemsEl.addEventListener('click', function (event) {
      const button = event.target.closest('button[data-cart-action]');
      if (!button || button.disabled) return;
      const row = button.closest('.cart-item');
      if (!row) return;
      changeQuantity(row.dataset.id, button.dataset.cartAction);
    });

    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        if (!totalCount()) return;
        cart = {};
        persist();
        render(true);
        announceCart('茶席清单已清空。');
        if (browseBtn) browseBtn.focus({ preventScroll: true });
        else if (closeBtn) closeBtn.focus({ preventScroll: true });
      });
    }

    if (browseBtn) {
      browseBtn.addEventListener('click', function () {
        closeLayer(drawer, false);
        const target = $('#ware');
        if (!target) return;
        window.setTimeout(function () {
          const top = target.getBoundingClientRect().top + window.scrollY - 74;
          window.scrollTo({ top: top, behavior: reduced() ? 'auto' : 'smooth' });
        }, 90);
      });
    }

    addButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        const id = button.dataset.add;
        if (!PRODUCTS[id]) return;
        cart[id] = Math.min(99, (cart[id] || 0) + 1);
        persist();
        render(true);
        setAddFeedback(button);
        showToast(PRODUCTS[id].name + ' 已列入茶席清单');
        announceCart(PRODUCTS[id].name + ' 已加入茶席清单，共 ' + totalCount() + ' 件器物。');
      });
    });

    if (cartToggle) {
      cartToggle.addEventListener('click', function () {
        if (activeLayer === drawer) closeLayer(drawer);
        else openLayer(drawer, cartToggle);
      });
    }

    render(false);
  }

  /* ------------------------------ 04 reader ------------------------------ */

  function initReader() {
    if (!readerLayer) return;
    const closeBtn = $('#reader-close');
    const scrollEl = $('#reader-scroll');
    const titleEl = $('#reader-title');
    const metaDate = $('#reader-date');
    const categoryEl = $('#reader-category');
    const authorEl = $('#reader-author');
    const authorEndEl = $('#reader-author-end');
    const readTimeEl = $('#reader-readtime');
    const standfirstEl = $('#reader-standfirst');
    const proseEl = $('#reader-prose');
    const counterEl = $('#reader-counter');
    const coverNumEl = $('#reader-cover-num');
    const coverVerticalEl = $('#reader-cover-vertical');
    const prevTitleEl = $('#reader-prev-title');
    const nextTitleEl = $('#reader-next-title');
    const prevBtn = $('#reader-prev');
    const nextBtn = $('#reader-next');
    const liveEl = $('#reader-live');
    const triggers = $$('[data-journal-open]');
    let current = 0;

    function renderArticle(index, announce) {
      const length = ESSAYS.length;
      current = ((index % length) + length) % length;
      const essay = ESSAYS[current];

      if (titleEl) titleEl.textContent = essay.title;
      if (categoryEl) categoryEl.textContent = essay.category;
      if (metaDate) {
        metaDate.textContent = essay.date.replace(/-/g, '.');
        metaDate.setAttribute('datetime', essay.date);
      }
      if (authorEl) authorEl.textContent = essay.author;
      if (authorEndEl) authorEndEl.textContent = essay.author;
      if (readTimeEl) readTimeEl.textContent = essay.readTime;
      if (standfirstEl) standfirstEl.textContent = essay.standfirst;
      if (counterEl) counterEl.textContent = pad2(current + 1) + ' / ' + pad2(length);
      if (coverNumEl) coverNumEl.textContent = pad2(current + 1);
      if (coverVerticalEl) coverVerticalEl.textContent = essay.title;

      const prev = ESSAYS[(current - 1 + length) % length];
      const next = ESSAYS[(current + 1) % length];
      if (prevTitleEl) prevTitleEl.textContent = prev.title;
      if (nextTitleEl) nextTitleEl.textContent = next.title;

      if (proseEl) {
        proseEl.textContent = '';
        essay.paragraphs.forEach(function (text, i) {
          const paragraph = document.createElement('p');
          paragraph.textContent = text;
          proseEl.appendChild(paragraph);
          if (i === essay.quoteAfter) {
            const quote = document.createElement('blockquote');
            quote.textContent = essay.quote;
            proseEl.appendChild(quote);
          }
        });
      }

      if (scrollEl) scrollEl.scrollTop = 0;
      if (announce && liveEl) liveEl.textContent = '已切换至《' + essay.title + '》，' + essay.category + '，' + essay.readTime + '。';
    }

    function openReader(index, trigger) {
      renderArticle(index, false);
      openLayer(readerLayer, trigger);
      if (scrollEl) scrollEl.scrollTop = 0;
    }

    triggers.forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        openReader(Number(trigger.dataset.journalOpen) || 0, trigger);
      });
    });

    if (closeBtn) closeBtn.addEventListener('click', function () { closeLayer(readerLayer); });
    if (prevBtn) prevBtn.addEventListener('click', function () { renderArticle(current - 1, true); });
    if (nextBtn) nextBtn.addEventListener('click', function () { renderArticle(current + 1, true); });

    renderArticle(0, false);
  }

  /* ------------------------------ 05 reservation ------------------------------ */

  function initBooking() {
    const form = $('#reserve-form');
    const formWrap = $('#reserve-form-wrap');
    const tieCard = $('#tie-card');
    if (!form || !formWrap || !tieCard) return;

    const formTitle = $('.reserve-form__title');
    const fields = {
      name: $('#res-name'),
      phone: $('#res-phone'),
      date: $('#res-date'),
      time: $('#res-time'),
      party: $('#res-party'),
      tea: $('#res-tea'),
      notes: $('#res-notes')
    };
    const order = ['name', 'phone', 'date', 'time', 'party', 'tea'];
    const notesUsed = $('#notes-used');
    const liveEl = $('#reserve-live');
    const tieCode = $('#tie-code');
    const tieName = $('#tie-name');
    const tieDate = $('#tie-date');
    const tieTime = $('#tie-time');
    const tieParty = $('#tie-party');
    const tieTea = $('#tie-tea');
    const tiePhone = $('#tie-phone');
    const tieNotes = $('#tie-notes');
    const tieIntro = $('.tie-card__intro');
    const copyBtn = $('#tie-copy');
    const copyLabel = copyBtn ? copyBtn.querySelector('span') : null;
    const printBtn = $('#tie-print');
    const newBtn = $('#tie-new');
    const copyStatus = $('#tie-copy-status');

    let attempted = false;
    let lastTieText = '';
    let copyResetTimer = 0;

    function todayISO() {
      const now = new Date();
      return now.getFullYear() + '-' + pad2(now.getMonth() + 1) + '-' + pad2(now.getDate());
    }

    function setMinDate() {
      if (fields.date) fields.date.min = todayISO();
    }

    function setError(name, message) {
      const input = fields[name];
      if (!input) return;
      const errorEl = $('#err-' + name);
      const field = input.closest('.field');
      if (message) {
        input.setAttribute('aria-invalid', 'true');
        if (errorEl) {
          errorEl.textContent = message;
          errorEl.hidden = false;
        }
        if (field) field.classList.add('has-error');
      } else {
        input.removeAttribute('aria-invalid');
        if (errorEl) {
          errorEl.textContent = '';
          errorEl.hidden = true;
        }
        if (field) field.classList.remove('has-error');
      }
    }

    function validateField(name) {
      const input = fields[name];
      if (!input) return true;
      const value = input.value;
      let message = '';

      if (name === 'name') {
        if (!value.trim()) message = '请留下您的称呼，方便我们备席。';
      } else if (name === 'phone') {
        const digits = value.replace(/[\s-]/g, '');
        if (!value.trim()) message = '请填写手机号码，便于茶帖确认。';
        else if (!/^1[3-9]\d{9}$/.test(digits)) message = '请填写 11 位中国大陆手机号码（可含空格或连字符）。';
      } else if (name === 'date') {
        if (!value) message = '请选择到访日期。';
        else if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) message = '请选择有效的到访日期。';
        else if (value < todayISO()) message = '到访日期需为今日或之后的日期。';
      } else if (name === 'time') {
        if (!value) message = '请选择到访时段。';
      } else if (name === 'party') {
        const number = Number(value);
        if (value === '' || !Number.isFinite(number)) message = '请填写入席人数。';
        else if (!Number.isInteger(number) || number < 1 || number > 12) message = '每席限 1–12 位；八位以上请致电安排包席。';
      } else if (name === 'tea') {
        if (!value) message = '请选择茶品或茶席。';
      }

      setError(name, message);
      return !message;
    }

    function formatDate(iso) {
      const parts = iso.split('-').map(Number);
      const date = new Date(parts[0], parts[1] - 1, parts[2]);
      const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
      return parts[0] + ' 年 ' + parts[1] + ' 月 ' + parts[2] + ' 日 · 周' + weekdays[date.getDay()];
    }

    function timeLabel(value) {
      const option = Array.prototype.slice.call(fields.time.options).filter(function (item) { return item.value === value; })[0];
      return option ? option.textContent.trim() : value;
    }

    function maskPhone(digits) {
      if (digits.length !== 11) return digits;
      return digits.slice(0, 3) + ' **** ' + digits.slice(-4);
    }

    function randomCode() {
      const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      let output = '';
      const values = new Uint32Array(6);
      if (window.crypto && window.crypto.getRandomValues) {
        window.crypto.getRandomValues(values);
      } else {
        for (let n = 0; n < values.length; n += 1) values[n] = Math.floor(Math.random() * 1000000000);
      }
      for (let i = 0; i < 6; i += 1) output += alphabet[values[i] % alphabet.length];
      return 'SY-' + output;
    }

    function getBookings() {
      const existing = store.get(BOOKINGS_KEY, []);
      return Array.isArray(existing) ? existing : [];
    }

    function uniqueCode() {
      const bookings = getBookings();
      const used = {};
      bookings.forEach(function (booking) { if (booking && booking.code) used[booking.code] = true; });
      let code = randomCode();
      let tries = 0;
      while (used[code] && tries < 12) {
        code = randomCode();
        tries += 1;
      }
      return code;
    }

    function buildTieText(booking) {
      return [
        '山屿茶事 · 茶帖',
        '帖号：' + booking.code,
        '邀约：' + booking.name,
        '到访：' + formatDate(booking.date) + ' · ' + booking.timeLabel,
        '人数：' + booking.party + ' 位',
        '茶席：' + booking.tea,
        '手机：' + maskPhone(booking.phone),
        '附言：' + (booking.notes || '无特别附言'),
        '',
        '此为预约意向记录，非实时确认。请致电 0571-8765 0216 与茶师确认席位。',
        '茶舍：杭州市西湖区梅灵南路 · 云栖里 17 号｜每日 10:00 — 21:00'
      ].join('\n');
    }

    function showTie(booking, stored) {
      if (tieCode) tieCode.textContent = booking.code;
      if (tieName) tieName.textContent = booking.name;
      if (tieDate) tieDate.textContent = formatDate(booking.date);
      if (tieTime) tieTime.textContent = booking.timeLabel;
      if (tieParty) tieParty.textContent = booking.party + ' 位';
      if (tieTea) tieTea.textContent = booking.tea;
      if (tiePhone) tiePhone.textContent = maskPhone(booking.phone);
      if (tieNotes) tieNotes.textContent = booking.notes || '无特别附言';
      if (tieIntro) {
        tieIntro.textContent = stored
          ? '预约意向已记录于本机。请保存茶帖，并致电茶舍确认席位与茶品；席位以茶师电话回复为准。'
          : '茶帖已生成。当前浏览器未能写入本机记录，请务必保存茶帖，并致电茶舍确认席位与茶品。';
      }
      lastTieText = buildTieText(booking);
      if (copyStatus) copyStatus.textContent = '';
      if (copyLabel) copyLabel.textContent = '复制茶帖';

      formWrap.hidden = true;
      tieCard.hidden = false;

      const targetTop = tieCard.getBoundingClientRect().top + window.scrollY - 86;
      window.scrollTo({ top: targetTop, behavior: reduced() ? 'auto' : 'smooth' });
      try { tieCard.focus({ preventScroll: true }); } catch (error) { tieCard.focus(); }
      if (liveEl) {
        liveEl.textContent = '茶帖已生成，帖号 ' + booking.code + '。' + (stored ? '预约意向已记录于本机。' : '请保存茶帖并致电茶舍确认。') + '请致电 0571 8765 0216 确认席位。';
      }
    }

    async function copyText(text) {
      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(text);
          return true;
        } catch (error) { /* fall back below */ }
      }
      try {
        const area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.top = '0';
        area.style.left = '-9999px';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.focus();
        area.select();
        area.setSelectionRange(0, area.value.length);
        const ok = document.execCommand('copy');
        area.remove();
        return ok;
      } catch (error) {
        return false;
      }
    }

    function selectTieText() {
      try {
        const range = document.createRange();
        range.selectNodeContents(tieCard);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
      } catch (error) { /* no selection API */ }
    }

    function resetToForm() {
      form.reset();
      attempted = false;
      order.forEach(function (name) { setError(name, ''); });
      setMinDate();
      if (notesUsed) notesUsed.textContent = '0';
      if (copyStatus) copyStatus.textContent = '';
      if (copyLabel) copyLabel.textContent = '复制茶帖';
      tieCard.hidden = true;
      formWrap.hidden = false;
      const top = formWrap.getBoundingClientRect().top + window.scrollY - 86;
      window.scrollTo({ top: top, behavior: reduced() ? 'auto' : 'smooth' });
      try { fields.name.focus({ preventScroll: true }); } catch (error) { fields.name.focus(); }
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      attempted = true;
      let firstInvalid = null;

      order.forEach(function (name) {
        const valid = validateField(name);
        if (!valid && !firstInvalid) firstInvalid = fields[name];
      });

      if (firstInvalid) {
        if (liveEl) liveEl.textContent = '请检查标注的茶席信息后再试。';
        try { firstInvalid.focus({ preventScroll: false }); } catch (error) { firstInvalid.focus(); }
        const field = firstInvalid.closest('.field');
        if (field) field.scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' });
        return;
      }

      const phoneDigits = fields.phone.value.replace(/[\s-]/g, '');
      const partyNumber = Number(fields.party.value);
      const booking = {
        code: uniqueCode(),
        name: fields.name.value.trim(),
        phone: phoneDigits,
        date: fields.date.value,
        time: fields.time.value,
        timeLabel: timeLabel(fields.time.value),
        party: partyNumber,
        tea: fields.tea.value,
        notes: fields.notes.value.trim().replace(/\r?\n+/g, ' '),
        createdAt: new Date().toISOString()
      };

      const bookings = getBookings();
      bookings.push(booking);
      const trimmed = bookings.slice(-60);
      const stored = store.set(BOOKINGS_KEY, trimmed);

      showTie(booking, stored);
    });

    order.forEach(function (name) {
      const input = fields[name];
      if (!input) return;
      const type = input.tagName === 'SELECT' || input.type === 'date' ? 'change' : 'input';
      input.addEventListener(type, function () {
        if (attempted || input.getAttribute('aria-invalid') === 'true') validateField(name);
      });
      input.addEventListener('blur', function () {
        if (attempted) validateField(name);
      });
    });

    if (fields.notes) {
      fields.notes.addEventListener('input', function () {
        if (notesUsed) notesUsed.textContent = String(fields.notes.value.length);
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener('click', async function () {
        if (!lastTieText) return;
        const ok = await copyText(lastTieText);
        window.clearTimeout(copyResetTimer);
        if (ok) {
          if (copyStatus) copyStatus.textContent = '茶帖内容已复制，可粘贴保存。';
          if (copyLabel) copyLabel.textContent = '已复制';
        } else {
          selectTieText();
          if (copyStatus) copyStatus.textContent = '未能自动复制，已为您选中茶帖文字，请按 Ctrl / ⌘ + C 复制。';
          if (copyLabel) copyLabel.textContent = '请手动复制';
        }
        try { copyBtn.focus({ preventScroll: true }); } catch (error) { /* ignore */ }
        copyResetTimer = window.setTimeout(function () {
          if (copyLabel) copyLabel.textContent = '复制茶帖';
        }, 2600);
      });
    }

    if (printBtn) {
      printBtn.addEventListener('click', function () {
        if (copyStatus) copyStatus.textContent = '已打开打印面板，可选择「打印」或「另存为 PDF」。';
        window.print();
      });
    }

    if (newBtn) newBtn.addEventListener('click', resetToForm);

    setMinDate();

    // keep a reservation live region on the form container for status feedback
    if (formTitle) formTitle.textContent = '请留下您的茶席意向';
  }

  /* ------------------------------ boot ------------------------------ */

  initMobileMenu();
  initLayerControls();
  initHeaderChrome();
  initReveal();
  initHeroParallax();
  initHeroCanvas();
  initTeas();
  initCraft();
  initCart();
  initReader();
  initBooking();
})();
