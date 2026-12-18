/* AXIOM / site interactions
   Clock, mobile navigation, two-axis case filter, case drawer, local-only brief,
   receipt generation and shared toast helpers. No dependencies, no network. */
(function () {
  "use strict";

  var NS = window.AxiomSite = window.AxiomSite || {};
  var docEl = document.documentElement;
  var reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var pad2 = function (value) { return String(value).padStart(2, "0"); };
  var clamp = function (value, min, max) { return Math.min(max, Math.max(min, value)); };

  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function $all(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  /* ------------------------------------------------------------------------
     Toast
     ------------------------------------------------------------------------ */

  var toastEl = document.getElementById("toast");
  var toastTimer = 0;

  function toast(message, duration) {
    if (!toastEl) return;
    window.clearTimeout(toastTimer);
    toastEl.textContent = message;
    toastEl.hidden = false;
    toastTimer = window.setTimeout(function () {
      toastEl.hidden = true;
    }, duration || 2800);
  }

  NS.toast = toast;

  /* ------------------------------------------------------------------------
     Shanghai clock
     ------------------------------------------------------------------------ */

  var clockEl = document.getElementById("shanghaiClock");
  var clockFormatter = null;
  var clockTimer = 0;

  try {
    clockFormatter = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Shanghai",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23"
    });
  } catch (error) {
    clockFormatter = null;
  }

  function updateClock() {
    if (!clockEl) return;
    var now = new Date();
    var timeText = "";

    if (clockFormatter) {
      var parts = clockFormatter.formatToParts(now);
      var values = {};
      parts.forEach(function (part) {
        if (part.type !== "literal") values[part.type] = part.value;
      });
      timeText = (values.hour || "00") + ":" + (values.minute || "00") + ":" + (values.second || "00");
    } else {
      var shifted = new Date(now.getTime() + 8 * 60 * 60 * 1000);
      timeText = pad2(shifted.getUTCHours()) + ":" + pad2(shifted.getUTCMinutes()) + ":" + pad2(shifted.getUTCSeconds());
    }

    clockEl.textContent = timeText;
    clockEl.dateTime = now.toISOString();
    clockEl.title = "上海时间 " + timeText + " / UTC+8";
  }

  function scheduleClock() {
    window.clearTimeout(clockTimer);
    var delay = 1000 - (Date.now() % 1000) + 20;
    clockTimer = window.setTimeout(function () {
      updateClock();
      scheduleClock();
    }, delay);
  }

  updateClock();
  scheduleClock();
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) {
      updateClock();
      scheduleClock();
    }
  });

  /* ------------------------------------------------------------------------
     Header + mobile navigation
     ------------------------------------------------------------------------ */

  var header = document.getElementById("siteHeader");
  var menuToggle = document.getElementById("menuToggle");
  var primaryNav = document.getElementById("primaryNav");
  var menuOpen = false;
  var menuFocusTimer = 0;
  var desktopQuery = window.matchMedia("(min-width: 981px)");

  function menuFocusable() {
    if (!header) return [];
    return $all(".brand, .primary-nav a, #menuToggle", header).filter(function (element) {
      return element.offsetParent !== null || element === menuToggle;
    });
  }

  function setMenuOpen(next, returnFocus) {
    if (!menuToggle || !header) return;
    menuOpen = Boolean(next);
    document.body.classList.toggle("menu-open", menuOpen);
    header.classList.toggle("is-menu-open", menuOpen);
    menuToggle.setAttribute("aria-expanded", menuOpen ? "true" : "false");
    menuToggle.setAttribute("aria-label", menuOpen ? "关闭导航菜单" : "打开导航菜单");
    var menuText = $(".menu-text", menuToggle);
    if (menuText) menuText.textContent = menuOpen ? "CLOSE" : "MENU";

    window.clearTimeout(menuFocusTimer);
    if (menuOpen) {
      var firstLink = $("a", primaryNav);
      menuFocusTimer = window.setTimeout(function () {
        if (menuOpen && firstLink) firstLink.focus({ preventScroll: true });
      }, 70);
    } else if (returnFocus) {
      menuToggle.focus({ preventScroll: true });
    }
  }

  function closeMenu(returnFocus) {
    if (menuOpen) setMenuOpen(false, Boolean(returnFocus));
  }

  if (menuToggle && header) {
    menuToggle.addEventListener("click", function () {
      setMenuOpen(!menuOpen, false);
    });

    header.addEventListener("click", function (event) {
      var link = event.target.closest("a");
      if (link && menuOpen) closeMenu(false);
    });

    document.addEventListener("keydown", function (event) {
      if (!menuOpen) return;
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu(true);
        return;
      }
      if (event.key !== "Tab") return;
      var focusable = menuFocusable();
      if (!focusable.length) return;
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      var active = document.activeElement;

      if (!header.contains(active)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    });

    if (desktopQuery.addEventListener) {
      desktopQuery.addEventListener("change", function (event) {
        if (event.matches) closeMenu(false);
      });
    } else if (desktopQuery.addListener) {
      desktopQuery.addListener(function (event) {
        if (event.matches) closeMenu(false);
      });
    }
  }

  /* ------------------------------------------------------------------------
     Shared DOM helpers
     ------------------------------------------------------------------------ */

  function node(tag, className, text) {
    var element = document.createElement(tag);
    if (className) element.className = className;
    if (typeof text === "string") element.textContent = text;
    return element;
  }

  function padIndex(number) {
    return String(number).padStart(2, "0");
  }

  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ------------------------------------------------------------------------
     Work filter — two independent axes, AND logic
     ------------------------------------------------------------------------ */

  var filterState = { discipline: "all", market: "all" };
  var projects = $all(".project");
  var projectList = document.getElementById("projectList");
  var workEmpty = document.getElementById("workEmpty");
  var resultCount = document.getElementById("resultCount");
  var filterLogicText = document.getElementById("filterLogicText");
  var filterReset = document.getElementById("filterReset");
  var emptyReset = document.getElementById("emptyReset");

  var filterLabels = {
    discipline: {
      all: "全部学科",
      brand: "品牌识别",
      digital: "数字体验",
      spatial: "空间叙事"
    },
    market: {
      all: "全部市场",
      cn: "中国",
      apac: "亚太",
      eu: "欧洲",
      global: "国际"
    }
  };

  function applyFilters() {
    var visible = 0;

    projects.forEach(function (project) {
      var match =
        (filterState.discipline === "all" || project.dataset.discipline === filterState.discipline) &&
        (filterState.market === "all" || project.dataset.market === filterState.market);
      project.hidden = !match;
      if (match) visible += 1;
    });

    if (resultCount) resultCount.textContent = padIndex(visible);
    if (filterLogicText) {
      filterLogicText.textContent =
        filterLabels.discipline[filterState.discipline] + " × " + filterLabels.market[filterState.market];
    }

    $all(".filter-chip").forEach(function (chip) {
      var group = chip.closest("[data-filter-group]");
      if (!group) return;
      var groupName = group.dataset.filterGroup;
      chip.setAttribute("aria-pressed", chip.dataset.value === filterState[groupName] ? "true" : "false");
    });

    if (projectList) projectList.hidden = visible === 0;
    if (workEmpty) workEmpty.hidden = visible !== 0;
  }

  function resetFilters(focusForEmpty) {
    filterState.discipline = "all";
    filterState.market = "all";
    applyFilters();
    if (focusForEmpty) {
      var firstChip = $('[data-filter-group="discipline"] .filter-chip');
      if (firstChip) firstChip.focus();
    }
  }

  $all("[data-filter-group]").forEach(function (group) {
    group.addEventListener("click", function (event) {
      var chip = event.target.closest(".filter-chip");
      if (!chip) return;
      var groupName = group.dataset.filterGroup;
      filterState[groupName] = chip.dataset.value;
      applyFilters();
    });
  });

  if (filterReset) {
    filterReset.addEventListener("click", function () {
      resetFilters(false);
    });
  }

  if (emptyReset) {
    emptyReset.addEventListener("click", function () {
      resetFilters(true);
    });
  }

  applyFilters();

  /* ------------------------------------------------------------------------
     Case files + accessible drawer
     ------------------------------------------------------------------------ */

  var CASES = [
    {
      id: "echo-sea",
      num: "01",
      en: "ECHO SEA",
      cn: "回声之海",
      client: "回声海洋研究所",
      disciplineLabel: "BRAND IDENTITY / 品牌识别",
      field: "海洋文化机构 / 公共展览",
      year: "2026",
      marketLabel: "中国 / CN",
      desc: "把 11,034 米深处的声呐数据，翻译成一套会呼吸的海洋文化品牌系统。",
      context: "回声海洋研究所收藏着过去四十年的深海声呐记录，却始终没有一套能让公众“听见”其价值的视觉语言。新馆开幕前，他们需要摆脱科普机构的刻板形象，成为一座面向未来的海洋文化地标。",
      challenge: "如何在严谨的科学数据与强烈的情感体验之间找到平衡？品牌还要同时适用于展厅、出版物、社交媒体与文创零售，在每个触点上保持清晰的辨识度。",
      approach: [
        "以“深度”而非“海洋蓝”作为核心符号：用同心声呐波纹构建可变标识。",
        "把实测水深数据转译为字体尺度、网格节奏与动态参数，建立从海报到屏幕的开放系统。",
        "与声音艺术家共同设计四段环境声，让视觉纹路与听觉频率一一对应。"
      ],
      outcomes: [
        { value: "+212%", label: "开幕季到馆人数同比" },
        { value: "38 家", label: "媒体报道 / 首月" },
        { value: "4.8×", label: "社交内容自发分享提升" }
      ],
      scope: ["品牌策略", "视觉识别", "动态标识", "声音设计", "展览导视"],
      credits: "创意总监 / 林屿；品牌设计 / 周霁、Mara Voss；声音设计 / 潜流工作室；动态开发 / 唐未"
    },
    {
      id: "night-archive",
      num: "02",
      en: "NIGHT ARCHIVE",
      cn: "夜行档案",
      client: "夜行出版社",
      disciplineLabel: "DIGITAL EXPERIENCE / 数字体验",
      field: "独立出版 / 城市文化",
      year: "2025",
      marketLabel: "亚太 / APAC",
      desc: "为午夜写作者建造的一座非线性数字档案馆——每一条阅读路径，都不重复。",
      context: "夜行出版社三十年来只做一件事：出版那些在白天很难被归类的声音。面对纸质读者老化，他们希望把庞大而松散的目录，变成一座可探索、可收藏的线上档案馆。",
      challenge: "档案不是电商列表。访客需要在没有明确目标时也能被内容吸引，同时编辑团队要能低成本地持续更新，而不是每发一篇文章都依赖开发排期。",
      approach: [
        "放弃“首页—栏目—文章”的树状结构，设计以时间、情绪与地理为坐标的三轴漫游界面。",
        "为每篇文章生成独特的“夜行卡”：摘录、时长、关联声音与可拖动书签。",
        "开发轻量级编辑后台与自动排版规则，让新内容在 15 分钟内上线。"
      ],
      outcomes: [
        { value: "7.4 分钟", label: "平均停留时长" },
        { value: "+186%", label: "数字订阅转化" },
        { value: "62%", label: "回访读者占比" }
      ],
      scope: ["内容策略", "UX / UI", "设计系统", "创意开发"],
      credits: "创意指导 / 沈未；体验设计 / 许拓、Ada Lin；技术 / 零度前端小组；摄影 / 陈默"
    },
    {
      id: "zero-garden",
      num: "03",
      en: "ZERO GARDEN",
      cn: "零度花园",
      client: "零度植物实验室",
      disciplineLabel: "SPATIAL NARRATIVE / 空间叙事",
      field: "生物科技 / 未来零售",
      year: "2026",
      marketLabel: "欧洲 / EU",
      desc: "一座没有土壤的花园。用雾、光与数据，为植物实验室造一个可被观看的生长现场。",
      context: "零度植物实验室研发无土栽培技术，却很难让投资人与公众直观理解“零度”究竟意味着什么。他们租下柏林一座旧印刷厂，希望做一个兼具实验室与零售功能的旗舰空间。",
      challenge: "在 280 平方米的狭长空间内，同时容纳科研流程、产品体验与高频零售，还要让“无土”成为可感知的空间叙事，而不是一句墙上的标语。",
      approach: [
        "以“雾”作为核心材料：入口的湿度感应雾幕随人流改变密度，模糊实验室与展厅的边界。",
        "用可循环铝型材搭建模块化生长塔，所有节点可拆解、重装为货架或座椅。",
        "设计一套基于植物生长阶段的导视编码：数字越大，意味着越接近收获。"
      ],
      outcomes: [
        { value: "21 天", label: "开幕展预约售罄" },
        { value: "+64%", label: "进店转化率提升" },
        { value: "92%", label: "材料可回收率" }
      ],
      scope: ["空间概念", "展陈设计", "导视系统", "交互装置"],
      credits: "空间设计 / 顾原野；装置开发 / 低地工作室；灯光 / 陆一川；项目管理 / 林澄"
    },
    {
      id: "velocity-cult",
      num: "04",
      en: "VELOCITY CULT",
      cn: "速度迷信",
      client: "方舟机车 ARK MOTOR",
      disciplineLabel: "DIGITAL LAUNCH / 数字体验",
      field: "高性能机车 / 新品发布",
      year: "2024",
      marketLabel: "中国 / CN",
      desc: "把新车的 2.7 秒加速，做成一场在浏览器里就能听见的发布体验。",
      context: "方舟机车推出首款电动性能摩托，需要在不办大型线下发布会的情况下，让核心车迷感受到产品最原始的加速冲动，并完成预订。",
      challenge: "性能参数冷冰冰，竞品都在堆叠数据。我们需要在不夸大、不造作的前提下，把“快”翻译成情绪，并让预约流程毫不打断体验。",
      approach: [
        "以转速表为叙事主轴：滚动即提速，每一段内容对应一个转速区间。",
        "用 Web Audio 合成随滚动变化的电机声场；无声模式同样保留完整节奏。",
        "将预订入口嵌入体验末段，配置选择即时反馈，三步完成锁单。"
      ],
      outcomes: [
        { value: "41,208", label: "发布周体验人次" },
        { value: "2.7 秒", label: "页面内加速叙事峰值" },
        { value: "3,600+", label: "48 小时意向锁单" }
      ],
      scope: ["发布策略", "交互体验", "动态设计", "前端开发"],
      credits: "创意总监 / 贺川；互动设计 / 江野、Rin Okafor；动态 / 林木；开发 / 脉冲小组"
    },
    {
      id: "off-band",
      num: "05",
      en: "OFF-BAND 97.3",
      cn: "异频电台",
      client: "异频文化",
      disciplineLabel: "BRAND IDENTITY / 品牌识别",
      field: "独立音乐 / 文化厂牌",
      year: "2025",
      marketLabel: "亚太 / APAC",
      desc: "为一座只播“不该被播出的声音”的电台，设计一套会走音的视觉识别。",
      context: "异频电台从一间地下录音棚起步，十年间成为亚太独立音乐的重要据点。迁入新址后，它需要在保留野生感的同时，建立可被合作的品牌秩序。",
      challenge: "“反主流”容易沦为一种廉价姿态。如何让品牌既保有粗粝的独立精神，又能让赞助商、场地与乐迷都感到信任？",
      approach: [
        "从调频偏移中提取视觉规则：所有标志、标题与网格都沿 97.3 的刻度被轻微“拉偏”。",
        "不做固定标志，而是一组可随节目频率实时变形的字标生成器。",
        "用单色与荧光纸的强对比构建物料系统，让 DIY 精神来自材料，而不是做旧滤镜。"
      ],
      outcomes: [
        { value: "3.1×", label: "年度会员增长" },
        { value: "57 场", label: "新空间首年演出" },
        { value: "19 城", label: "联名巡演覆盖" }
      ],
      scope: ["品牌策略", "视觉识别", "动态系统", "周边延展"],
      credits: "创意指导 / 南风；识别设计 / 林渡、Momo Sasaki；动态 / 磁带工作室；文字 / 周游"
    },
    {
      id: "salt-light",
      num: "06",
      en: "SALT & LIGHT",
      cn: "盐与光",
      client: "嵊泗盐场",
      disciplineLabel: "SPATIAL NARRATIVE / 空间叙事",
      field: "地域文旅 / 国际巡展",
      year: "2024",
      marketLabel: "国际 / GLOBAL",
      desc: "把一座百年盐场的风、潮汐与白色晶体，折叠成一座会反光的海边展厅。",
      context: "嵊泗盐场拥有百年晒盐历史，但传统观光模式难以吸引年轻游客。当地希望把一座废弃仓库改造成展示盐业文化的窗口，并带动本地餐饮与手作销售。",
      challenge: "仓库位于潮间带，潮湿、高盐、强反光。设计既要抵抗环境，又要把这些限制转化为空间最难忘的部分。",
      approach: [
        "以盐田的方格为原型，用镜面不锈钢与回收瓦楞板构建可翻转的展墙系统。",
        "入口设置一条“潮汐时间”光廊，灯光颜色与当日潮位数据同步。",
        "把盐工的口述史印在可触摸的盐砖表面，让展览信息成为建筑的一部分。"
      ],
      outcomes: [
        { value: "+128%", label: "过夜游客增长" },
        { value: "14 家", label: "本地商户入驻" },
        { value: "2024", label: "Architizer A+ 入围" }
      ],
      scope: ["空间概念", "展陈设计", "品牌视觉", "导视系统"],
      credits: "空间设计 / 顾原野；品牌视觉 / 叶青；灯光 / 陆一川；结构顾问 / 土木合集"
    }
  ];

  var caseDialog = document.getElementById("caseDialog");
  var caseClose = document.getElementById("caseClose");
  var caseScroll = document.getElementById("caseScroll");
  var caseArt = document.getElementById("caseArt");
  var caseDialogIndex = document.getElementById("caseDialogIndex");
  var caseDialogMeta = document.getElementById("caseDialogMeta");
  var caseTitle = document.getElementById("caseTitle");
  var caseIntro = document.getElementById("caseIntro");
  var caseMeta = document.getElementById("caseMeta");
  var caseContext = document.getElementById("caseContext");
  var caseChallenge = document.getElementById("caseChallenge");
  var caseApproach = document.getElementById("caseApproach");
  var caseOutcomes = document.getElementById("caseOutcomes");
  var caseScope = document.getElementById("caseScope");
  var caseCredits = document.getElementById("caseCredits");
  var casePrev = document.getElementById("casePrev");
  var caseNext = document.getElementById("caseNext");
  var casePrevName = document.getElementById("casePrevName");
  var caseNextName = document.getElementById("caseNextName");
  var casePagerCount = document.getElementById("casePagerCount");
  var caseAnnouncer = document.getElementById("caseAnnouncer");
  var currentCase = 0;
  var lastCaseOpener = null;
  var caseDialogOpen = false;

  function cloneArtwork(source, caseId) {
    var clone = source.cloneNode(true);
    var idMap = {};
    var idNodes = Array.prototype.slice.call(clone.querySelectorAll("[id]"));

    idNodes.forEach(function (element, index) {
      var oldId = element.id;
      var newId = "detail-" + caseId + "-" + index + "-" + oldId;
      idMap[oldId] = newId;
      element.id = newId;
    });

    clone.querySelectorAll("*").forEach(function (element) {
      Array.prototype.slice.call(element.attributes).forEach(function (attribute) {
        var value = attribute.value;
        if (!value || value.indexOf("#") === -1) return;
        value = value.replace(/url\(#([^)]+)\)/g, function (match, id) {
          return idMap[id] ? "url(#" + idMap[id] + ")" : match;
        });
        if ((attribute.name === "href" || attribute.name === "xlink:href") && value.charAt(0) === "#") {
          var targetId = value.slice(1);
          if (idMap[targetId]) value = "#" + idMap[targetId];
        }
        attribute.value = value;
      });
    });

    clone.classList.remove("project-svg");
    clone.setAttribute("aria-hidden", "true");
    clone.setAttribute("focusable", "false");
    return clone;
  }

  function populateCase(index) {
    var item = CASES[index];
    if (!item) return;
    currentCase = index;
    var prev = CASES[(index - 1 + CASES.length) % CASES.length];
    var next = CASES[(index + 1) % CASES.length];
    var sourceArticle = document.querySelector('.project[data-case="' + item.id + '"]');
    var sourceSvg = sourceArticle ? sourceArticle.querySelector(".project-svg") : null;

    if (caseDialogIndex) caseDialogIndex.textContent = item.num;
    if (caseDialogMeta) caseDialogMeta.textContent = item.disciplineLabel;
    if (caseArt) {
      caseArt.replaceChildren();
      if (sourceSvg) caseArt.appendChild(cloneArtwork(sourceSvg, item.id));
    }

    if (caseTitle) {
      caseTitle.replaceChildren();
      caseTitle.appendChild(node("span", "case-title-en", item.en));
      caseTitle.appendChild(node("span", "case-title-cn", item.cn));
    }
    if (caseIntro) caseIntro.textContent = item.desc;
    if (caseContext) caseContext.textContent = item.context;
    if (caseChallenge) caseChallenge.textContent = item.challenge;

    if (caseMeta) {
      caseMeta.replaceChildren();
      [
        ["YEAR / MARKET", item.year + " · " + item.marketLabel],
        ["CLIENT / 客户", item.client],
        ["FIELD / 领域", item.field]
      ].forEach(function (entry) {
        var wrap = node("div");
        wrap.appendChild(node("dt", "", entry[0]));
        wrap.appendChild(node("dd", "", entry[1]));
        caseMeta.appendChild(wrap);
      });
    }

    if (caseApproach) {
      caseApproach.replaceChildren();
      item.approach.forEach(function (text) {
        caseApproach.appendChild(node("li", "", text));
      });
    }

    if (caseOutcomes) {
      caseOutcomes.replaceChildren();
      item.outcomes.forEach(function (outcome) {
        var wrap = node("div", "outcome");
        wrap.appendChild(node("strong", "", outcome.value));
        wrap.appendChild(node("span", "", outcome.label));
        caseOutcomes.appendChild(wrap);
      });
    }

    if (caseScope) {
      caseScope.replaceChildren();
      item.scope.forEach(function (scope) {
        caseScope.appendChild(node("li", "", scope));
      });
    }

    if (caseCredits) caseCredits.textContent = item.credits;
    if (casePrevName) casePrevName.textContent = prev.cn + " " + prev.en;
    if (caseNextName) caseNextName.textContent = next.cn + " " + next.en;
    if (casePrev) casePrev.setAttribute("aria-label", "上一个案例：" + prev.cn + " " + prev.en);
    if (caseNext) caseNext.setAttribute("aria-label", "下一个案例：" + next.cn + " " + next.en);
    if (casePagerCount) casePagerCount.textContent = padIndex(index + 1) + " / " + padIndex(CASES.length);
    if (caseAnnouncer) caseAnnouncer.textContent = "案例 " + item.num + " / " + padIndex(CASES.length) + "：" + item.cn + " " + item.en;
    if (caseScroll) caseScroll.scrollTop = 0;
  }

  function openCase(id, opener) {
    if (!caseDialog) return;
    var index = CASES.findIndex(function (item) { return item.id === id; });
    if (index === -1) return;

    lastCaseOpener = opener || document.activeElement;
    populateCase(index);
    caseDialogOpen = true;
    docEl.classList.add("modal-open");

    if (!caseDialog.open) {
      if (typeof caseDialog.showModal === "function") caseDialog.showModal();
      else caseDialog.setAttribute("open", "");
    }

    window.requestAnimationFrame(function () {
      if (caseClose && caseDialog.open) caseClose.focus({ preventScroll: true });
    });
  }

  function closeCase() {
    if (!caseDialog) return;
    if (caseDialog.open) {
      if (typeof caseDialog.close === "function") caseDialog.close();
      else caseDialog.removeAttribute("open");
    }
  }

  function stepCase(direction) {
    if (!caseDialogOpen) return;
    var nextIndex = (currentCase + direction + CASES.length) % CASES.length;
    populateCase(nextIndex);
  }

  function cleanupCaseDialog() {
    if (!caseDialogOpen && !docEl.classList.contains("modal-open")) return;
    caseDialogOpen = false;
    docEl.classList.remove("modal-open");
    if (caseArt) caseArt.replaceChildren();
    var opener = lastCaseOpener;
    lastCaseOpener = null;
    if (opener && typeof opener.focus === "function") {
      opener.focus({ preventScroll: true });
    }
  }

  document.addEventListener("click", function (event) {
    var trigger = event.target.closest("[data-open-case]");
    if (!trigger) return;
    openCase(trigger.dataset.openCase, trigger);
  });

  if (caseDialog) {
    if (caseClose) caseClose.addEventListener("click", closeCase);
    if (casePrev) casePrev.addEventListener("click", function () { stepCase(-1); });
    if (caseNext) caseNext.addEventListener("click", function () { stepCase(1); });

    // Close on a backdrop press (pointerdown) so fast clicks cannot race the
    // browser's native backdrop light-dismiss. Keep click too for synthetic/keyboard
    // activation paths.
    caseDialog.addEventListener("pointerdown", function (event) {
      if (event.target === caseDialog) closeCase();
    });

    caseDialog.addEventListener("click", function (event) {
      if (event.target === caseDialog) closeCase();
    });

    caseDialog.addEventListener("keydown", function (event) {
      if (event.key === "Tab") {
        var dialogFocusable = $all("button:not([disabled]), a[href], input, select, textarea, [tabindex]:not([tabindex='-1'])", caseDialog).filter(function (element) {
          return element.offsetParent !== null;
        });
        if (!dialogFocusable.length) return;
        var dialogFirst = dialogFocusable[0];
        var dialogLast = dialogFocusable[dialogFocusable.length - 1];
        var dialogActive = document.activeElement;
        if (event.shiftKey && (dialogActive === dialogFirst || !caseDialog.contains(dialogActive))) {
          event.preventDefault();
          dialogLast.focus();
        } else if (!event.shiftKey && dialogActive === dialogLast) {
          event.preventDefault();
          dialogFirst.focus();
        }
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        stepCase(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        stepCase(1);
      }
    });

    caseDialog.addEventListener("close", cleanupCaseDialog);
    caseDialog.addEventListener("toggle", function () {
      if (!caseDialog.open) cleanupCaseDialog();
    });

    // Safety net: keep Tab inside the modal even if focus briefly lands on body.
    document.addEventListener("keydown", function (event) {
      if (!caseDialogOpen || event.key !== "Tab") return;
      var focusable = $all("button:not([disabled]), a[href], input, select, textarea, [tabindex]:not([tabindex='-1'])", caseDialog).filter(function (element) {
        return element.offsetParent !== null;
      });
      if (!focusable.length) return;
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (!caseDialog.contains(document.activeElement)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Brief: 3 steps, inline validation, live summary, local receipt
     ------------------------------------------------------------------------ */

  var briefForm = document.getElementById("briefForm");
  var briefReceipt = document.getElementById("briefReceipt");
  var briefProgress = document.getElementById("briefProgress");
  var briefStepIndicators = $all(".brief-step");
  var briefStepPanels = $all(".brief-step-panel");
  var briefProgressFill = document.getElementById("briefProgressFill");
  var briefStepLabel = document.getElementById("briefStepLabel");
  var briefProgressLabel = document.getElementById("briefProgressLabel");
  var briefStepStatus = document.getElementById("briefStepStatus");
  var briefBack = document.getElementById("briefBack");
  var briefNext = document.getElementById("briefNext");
  var briefSubmit = document.getElementById("briefSubmit");
  var briefActionHint = document.getElementById("briefActionHint");
  var briefFields = {
    projectCompany: document.getElementById("projectCompany"),
    description: document.getElementById("description"),
    budget: document.getElementById("budget"),
    contactName: document.getElementById("contactName"),
    email: document.getElementById("email")
  };
  var descriptionCount = document.getElementById("descriptionCount");
  var summaryDescriptionCount = document.getElementById("summaryDescriptionCount");
  var receiptRef = document.getElementById("receiptRef");
  var receiptNotice = document.getElementById("receiptNotice");
  var receiptList = document.getElementById("receiptList");
  var receiptRestart = document.getElementById("receiptRestart");

  var SERVICE_LABELS = {
    brand: "品牌策略与识别",
    digital: "数字体验与产品",
    spatial: "空间叙事与展陈",
    motion: "动态与创意技术"
  };

  var stepMeta = {
    1: { label: "1 / 3", title: "项目与目标", fill: "33.333%", status: "第 1 步，共 3 步：项目与目标", hint: "约 3 分钟 · 无任何外发" },
    2: { label: "2 / 3", title: "范围与预算", fill: "66.666%", status: "第 2 步，共 3 步：范围、预算与时间线", hint: "下一步：留下联系方式" },
    3: { label: "3 / 3", title: "联系与确认", fill: "100%", status: "第 3 步，共 3 步：联系与确认", hint: "提交后仅记录在本机" }
  };

  var briefState = { step: 1, currentRef: "" };
  var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var stepFieldNames = {
    1: ["projectCompany", "description"],
    2: ["services", "budget", "timeline"],
    3: ["contactName", "email"]
  };

  function fieldByName(name) {
    if (!briefForm) return null;
    return briefForm.querySelector('[data-field="' + name + '"]');
  }

  function fieldsInStep(step) {
    return stepFieldNames[step].map(fieldByName).filter(Boolean);
  }

  function setFieldError(name, message) {
    var field = fieldByName(name);
    if (!field) return;
    var error = field.querySelector(".field-error");
    field.classList.add("is-invalid");
    if (error) {
      error.textContent = message;
      error.hidden = false;
    }
    $all("input, select, textarea", field).forEach(function (control) {
      control.setAttribute("aria-invalid", "true");
    });
  }

  function clearFieldError(name) {
    var field = fieldByName(name);
    if (!field) return;
    var error = field.querySelector(".field-error");
    field.classList.remove("is-invalid");
    if (error) {
      error.hidden = true;
      error.textContent = "";
    }
    $all("input, select, textarea", field).forEach(function (control) {
      control.removeAttribute("aria-invalid");
    });
  }

  function clearAllErrors() {
    Object.keys(stepFieldNames).forEach(function (step) {
      stepFieldNames[step].forEach(clearFieldError);
    });
  }

  $all(".field-error").forEach(function (error) {
    error.setAttribute("role", "alert");
  });

  function trimmedValue(control) {
    return control ? String(control.value || "").trim() : "";
  }

  function descriptionLength() {
    return Array.from(trimmedValue(briefFields.description)).length;
  }

  function getBriefValues() {
    var serviceInputs = $all('input[name="services"]:checked', briefForm);
    var serviceValues = serviceInputs.map(function (input) { return input.value; });
    return {
      projectCompany: trimmedValue(briefFields.projectCompany),
      description: trimmedValue(briefFields.description),
      serviceValues: serviceValues,
      services: serviceValues.map(function (value) { return SERVICE_LABELS[value] || value; }),
      budget: trimmedValue(briefFields.budget),
      timeline: trimmedValue($('input[name="timeline"]:checked', briefForm)),
      contactName: trimmedValue(briefFields.contactName),
      email: trimmedValue(briefFields.email)
    };
  }

  function setSummaryValue(name, text, empty) {
    var element = $('[data-summary="' + name + '"]');
    if (!element) return;
    element.textContent = text;
    element.classList.toggle("is-empty", Boolean(empty));
  }

  function updateSummary() {
    if (!briefForm) return;
    var values = getBriefValues();
    var count = descriptionLength();

    setSummaryValue("projectCompany", values.projectCompany || "尚未填写", !values.projectCompany);
    setSummaryValue("services", values.services.length ? values.services.join("、") : "尚未选择", !values.services.length);
    setSummaryValue("budget", values.budget || "尚未选择", !values.budget);
    setSummaryValue("timeline", values.timeline || "尚未选择", !values.timeline);
    setSummaryValue("contactName", values.contactName || "尚未填写", !values.contactName);
    setSummaryValue("email", values.email || "尚未填写", !values.email);
    setSummaryValue("description", values.description || "还没有描述。写下你真正想解决的问题。", !values.description);

    if (descriptionCount) {
      descriptionCount.textContent = count + " / 20+ 字";
      descriptionCount.classList.toggle("is-valid", count >= 20);
    }
    if (summaryDescriptionCount) summaryDescriptionCount.textContent = count + " 字";
  }

  function collectStepErrors(step) {
    var firstInvalid = null;

    fieldsInStep(step).forEach(clearFieldError);

    function fail(name, message, focusControl) {
      setFieldError(name, message);
      if (!firstInvalid) {
        firstInvalid = focusControl || briefForm.querySelector('[data-field="' + name + '"] input, [data-field="' + name + '"] select, [data-field="' + name + '"] textarea');
      }
    }

    if (step === 1) {
      if (!trimmedValue(briefFields.projectCompany)) {
        fail("projectCompany", "请填写项目或公司名称。", briefFields.projectCompany);
      }

      var count = descriptionLength();
      if (count === 0) {
        fail("description", "请填写项目描述，至少 20 个字。", briefFields.description);
      } else if (count < 20) {
        fail("description", "项目描述还差 " + (20 - count) + " 个字（至少 20 个字）。", briefFields.description);
      }
    }

    if (step === 2) {
      var serviceInputs = $all('input[name="services"]', briefForm);
      var checkedServices = serviceInputs.filter(function (input) { return input.checked; });
      if (!checkedServices.length) {
        fail("services", "请至少选择一项服务。", serviceInputs[0]);
      }
      if (!trimmedValue(briefFields.budget)) {
        fail("budget", "请选择预算区间。", briefFields.budget);
      }
      var timelineInputs = $all('input[name="timeline"]', briefForm);
      var checkedTimeline = timelineInputs.filter(function (input) { return input.checked; });
      if (!checkedTimeline.length) {
        fail("timeline", "请选择期望的时间线。", timelineInputs[0]);
      }
    }

    if (step === 3) {
      if (!trimmedValue(briefFields.contactName)) {
        fail("contactName", "请填写联系人姓名。", briefFields.contactName);
      }
      var email = trimmedValue(briefFields.email);
      if (!email) {
        fail("email", "请填写邮箱地址。", briefFields.email);
      } else if (!EMAIL_PATTERN.test(email)) {
        fail("email", "邮箱格式不正确，请检查后重试（例如 name@company.com）。", briefFields.email);
      }
    }

    return { valid: !firstInvalid, firstInvalid: firstInvalid };
  }

  function validateStep(step) {
    var result = collectStepErrors(step);
    if (!result.valid && result.firstInvalid) result.firstInvalid.focus();
    return result.valid;
  }

  function showStep(step, moveFocus) {
    step = clamp(step, 1, 3);
    briefState.step = step;
    var meta = stepMeta[step];

    briefStepPanels.forEach(function (panel) {
      panel.hidden = Number(panel.dataset.stepPanel) !== step;
    });

    briefStepIndicators.forEach(function (indicator) {
      var indicatorStep = Number(indicator.dataset.stepIndicator);
      indicator.classList.toggle("is-active", indicatorStep === step);
      indicator.classList.toggle("is-done", indicatorStep < step);
      if (indicatorStep === step) indicator.setAttribute("aria-current", "step");
      else indicator.removeAttribute("aria-current");
    });

    if (briefProgressFill) briefProgressFill.style.width = meta.fill;
    if (briefStepLabel) briefStepLabel.textContent = meta.label;
    if (briefProgressLabel) briefProgressLabel.textContent = meta.title;
    if (briefStepStatus) briefStepStatus.textContent = meta.status;
    if (briefActionHint) briefActionHint.textContent = meta.hint;
    if (briefBack) briefBack.disabled = step === 1;
    if (briefNext) briefNext.hidden = step === 3;
    if (briefSubmit) briefSubmit.hidden = step !== 3;

    if (moveFocus) {
      var panel = briefStepPanels[step - 1];
      if (panel) {
        var firstControl = panel.querySelector("input:not([type='hidden']), select, textarea");
        if (firstControl) firstControl.focus();
      }
    }
  }

  function createReference() {
    var shanghaiNow = new Date(Date.now() + 8 * 60 * 60 * 1000);
    var day = String(shanghaiNow.getUTCFullYear()).slice(-2) + pad2(shanghaiNow.getUTCMonth() + 1) + pad2(shanghaiNow.getUTCDate());
    var alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    var suffix = "";
    if (window.crypto && typeof window.crypto.getRandomValues === "function") {
      var bytes = new Uint8Array(4);
      window.crypto.getRandomValues(bytes);
      for (var i = 0; i < bytes.length; i++) suffix += alphabet[bytes[i] % alphabet.length];
    } else {
      for (var j = 0; j < 4; j++) suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
    return "AXM-" + day + "-" + suffix;
  }

  function formatShanghaiTimestamp(date) {
    try {
      return new Intl.DateTimeFormat("zh-CN", {
        timeZone: "Asia/Shanghai",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hourCycle: "h23"
      }).format(date);
    } catch (error) {
      return date.toISOString();
    }
  }

  function saveBriefRecord(record) {
    try {
      var key = "axiomBriefs.v1";
      var existing = [];
      var raw = window.localStorage.getItem(key);
      if (raw) {
        try {
          existing = JSON.parse(raw);
        } catch (parseError) {
          existing = [];
        }
      }
      if (!Array.isArray(existing)) existing = [];
      existing.push(record);
      window.localStorage.setItem(key, JSON.stringify(existing.slice(-30)));
      return true;
    } catch (error) {
      return false;
    }
  }

  function fillReceipt(record, saved) {
    if (receiptRef) receiptRef.textContent = record.ref;
    if (receiptNotice) {
      if (saved) {
        receiptNotice.replaceChildren();
        receiptNotice.appendChild(node("strong", "", "这只是本地记录。"));
        receiptNotice.appendChild(document.createTextNode(" 内容已写入本机浏览器存储（localStorage），没有发送任何邮件，也没有上传到服务器。"));
      } else {
        receiptNotice.replaceChildren();
        receiptNotice.appendChild(node("strong", "", "仅本次页面内有效。"));
        receiptNotice.appendChild(document.createTextNode(" 当前浏览器不允许本地持久存储，所以这份回执没有被保存；同样没有发送邮件，也没有上传到服务器。"));
      }
    }

    if (receiptList) {
      receiptList.replaceChildren();
      var rows = [
        ["PROJECT / 项目", record.projectCompany],
        ["SERVICES / 服务", record.services.join("、")],
        ["BUDGET / 预算", record.budget],
        ["TIMELINE / 时间线", record.timeline],
        ["CONTACT / 联系人", record.contactName],
        ["EMAIL / 邮箱", record.email],
        ["DESCRIPTION / 项目描述", record.description],
        ["RECORDED / 记录时间", record.createdAtShanghai + "（上海时间）"]
      ];
      rows.forEach(function (row) {
        var wrap = node("div");
        wrap.appendChild(node("dt", "", row[0]));
        wrap.appendChild(node("dd", "", row[1]));
        receiptList.appendChild(wrap);
      });
    }
  }

  function finishBrief() {
    var values = getBriefValues();
    var now = new Date();
    var record = {
      ref: createReference(),
      createdAt: now.toISOString(),
      createdAtShanghai: formatShanghaiTimestamp(now),
      projectCompany: values.projectCompany,
      services: values.services,
      serviceValues: values.serviceValues,
      budget: values.budget,
      timeline: values.timeline,
      contactName: values.contactName,
      email: values.email,
      description: values.description
    };

    briefState.currentRef = record.ref;
    var saved = saveBriefRecord(record);
    fillReceipt(record, saved);

    if (briefForm) briefForm.hidden = true;
    if (briefReceipt) {
      briefReceipt.hidden = false;
      briefReceipt.focus({ preventScroll: true });
      briefReceipt.scrollIntoView({
        behavior: reduceQuery.matches ? "auto" : "smooth",
        block: "start"
      });
    }

    if (briefStepStatus) {
      briefStepStatus.textContent = "简报已记录，回执编号 " + record.ref + "。仅保存在本机浏览器。";
    }
  }

  function restartBrief() {
    if (briefForm) {
      briefForm.reset();
      briefForm.hidden = false;
    }
    if (briefReceipt) briefReceipt.hidden = true;
    briefState.currentRef = "";
    clearAllErrors();
    updateSummary();
    showStep(1, false);
    if (briefFields.projectCompany) briefFields.projectCompany.focus();
  }

  if (briefForm) {
    briefForm.addEventListener("submit", function (event) {
      event.preventDefault();

      if (briefState.step < 3) {
        if (validateStep(briefState.step)) showStep(briefState.step + 1, true);
        return;
      }

      var results = [collectStepErrors(1), collectStepErrors(2), collectStepErrors(3)];
      var firstBadIndex = results.findIndex(function (result) { return !result.valid; });

      if (firstBadIndex !== -1) {
        var badStep = firstBadIndex + 1;
        if (briefState.step !== badStep) showStep(badStep, false);
        if (results[firstBadIndex].firstInvalid) results[firstBadIndex].firstInvalid.focus();
        if (briefStepStatus) briefStepStatus.textContent = "无法提交：请先修正标红的字段。";
        return;
      }

      finishBrief();
    });

    briefForm.addEventListener("input", function (event) {
      var field = event.target.closest ? event.target.closest(".field") : null;
      if (field && field.dataset.field) clearFieldError(field.dataset.field);
      updateSummary();
    });

    briefForm.addEventListener("change", function (event) {
      var field = event.target.closest ? event.target.closest(".field") : null;
      if (field && field.dataset.field) clearFieldError(field.dataset.field);
      updateSummary();
    });

    if (briefNext) {
      briefNext.addEventListener("click", function () {
        if (!validateStep(briefState.step)) return;
        showStep(briefState.step + 1, true);
      });
    }

    if (briefBack) {
      briefBack.addEventListener("click", function () {
        if (briefState.step > 1) showStep(briefState.step - 1, true);
      });
    }
  }

  if (receiptRestart) receiptRestart.addEventListener("click", restartBrief);

  updateSummary();
  if (briefForm) showStep(1, false);
})();
