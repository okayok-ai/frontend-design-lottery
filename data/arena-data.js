/* ==========================================================================
   FRONTEND DESIGN LOTTERY — public arena data
   --------------------------------------------------------------------------
   This is the only file most future runs need to edit.

   • Add an object to `runs` for a new model/run.
     Required: id, edition, date, model, provider, harness, scores.
     `scores` uses the six ids in `rubric`; each value is 0–5.
     `qa` is your own evidence count: { passed, total }.
     `artifact` is a link relative to the repo root (or an https URL).
   • Add an object to `editions` for a new lottery edition, with `worlds`.
   • `editions[0]` is the featured edition on the homepage.
   • After editing, run: node scripts/validate-data.mjs
   ========================================================================== */
window.LOTTERY_ARENA = {
  meta: {
    season: "2026",
    seasonLabel: "SEASON 01",
    status: "OPEN CALL",
    updated: "2026-12-19",
    repo: "https://github.com/okayok-ai/frontend-design-lottery",
    repoLabel: "okayok-ai/frontend-design-lottery",
    pages: "https://okayok-ai.github.io/frontend-design-lottery/",
    submitIssue: "https://github.com/okayok-ai/frontend-design-lottery/issues/new?template=new-run.yml",
    rubricDoc: "https://github.com/okayok-ai/frontend-design-lottery/blob/main/references/comparison.md",
    skillDoc: "https://github.com/okayok-ai/frontend-design-lottery/blob/main/SKILL.md"
  },

  editions: [
    {
      id: "001-four-worlds",
      no: "001",
      title: "四境",
      titleEn: "FOUR WORLDS",
      date: "2026-12-19",
      status: "live",
      label: "VOL. 01",
      href: "editions/001-four-worlds/index.html",
      brief: "editions/001-four-worlds/BRIEF.md",
      headlineA: "一题四境，",
      headlineB: "四种不和解的美。",
      thesis: "一扇展厅，四种不和解的美。",
      summary: "同一道命题，四个独立的世界：宣纸与松烟、荧光与噪声、黑曜石与香槟金、十二栏与工业橙。它们不是四套配色，而是四套从字体、版式、动效到功能都各自成立的网站。",
      note: "每一境都能单独双击运行。总展厅负责把四境放进同一扇门。",
      worlds: [
        {
          id: "tea",
          no: "01",
          name: "山屿茶事",
          en: "SHANYU TEA HOUSE",
          role: "东方静奢茶事",
          line: "宣纸为席，松烟作墨。五款茶在滚动里换汤，五道工序在时间里轮转。",
          tags: ["滚动换汤", "五道工艺", "茶帖预约"],
          href: "editions/001-four-worlds/01-tea/index.html",
          image: "assets/previews/001-tea.jpg",
          alt: "山屿茶事首页：宣纸米色背景、竖排宋体标题、茶盏与层叠远山",
          accent: "#b33b27",
          accentInk: "#f7efe0",
          surface: "#e8ddc8",
          ink: "#17352c"
        },
        {
          id: "axiom",
          no: "02",
          name: "AXIOM",
          en: "SIGNAL OVER NOISE",
          role: "暗黑未来主义数字工作室",
          line: "把噪声压成信号。实时荧光丝绸、六个案例与一座可以亲手调频的 LAB。",
          tags: ["实时丝绸", "双轴筛选", "Canvas LAB"],
          href: "editions/001-four-worlds/02-axiom/index.html",
          image: "assets/previews/001-axiom.jpg",
          alt: "AXIOM 首页：石墨黑背景、荧光青柠大字与流动丝绸粒子",
          accent: "#d9ff43",
          accentInk: "#071006",
          surface: "#090c09",
          ink: "#f1f6e3"
        },
        {
          id: "orelia",
          no: "03",
          name: "ORÉLIA",
          en: "L’ART DU PARFUM",
          role: "装饰艺术高级香氛",
          line: "黑曜石上的金色几何。三支香、一座可逐层拆开的香调金字塔，和一只等你刻字的瓶。",
          tags: ["刻字瓶身", "香调金字塔", "礼盒预订单"],
          href: "editions/001-four-worlds/03-orelia/index.html",
          image: "assets/previews/001-orelia.jpg",
          alt: "ORÉLIA 首页：黑曜石与香槟金、装饰艺术建筑花纹与琥珀色香水瓶",
          accent: "#c8a76a",
          accentInk: "#120d08",
          surface: "#0a0806",
          ink: "#e8d4aa"
        },
        {
          id: "kern",
          no: "04",
          name: "KERN",
          en: "TEMPO / 节奏",
          role: "瑞士编辑风格独立杂志",
          line: "把城市排进十二栏。粗黑字、工业橙、八篇长文与六帧等待被放大的胶片。",
          tags: ["悬浮目录", "字体调节", "胶片灯箱"],
          href: "editions/001-four-worlds/04-kern/index.html",
          image: "assets/previews/001-kern.jpg",
          alt: "KERN 首页：瑞士网格、巨型黑色 KERN 标题、工业橙几何与城市黑白照片",
          accent: "#ff3b12",
          accentInk: "#0c0d0b",
          surface: "#efebe2",
          ink: "#0c0d0b"
        }
      ]
    }
  ],

  /* Six criteria, weights sum to 100. Each score is 0–5. */
  rubric: [
    {
      id: "brief",
      no: "01",
      name: "命题贴合",
      en: "BRIEF FIDELITY",
      weight: 15,
      question: "是否把同一份命题的约束、气质与功能变成作品的一部分，而不是自由发挥？"
    },
    {
      id: "art",
      no: "02",
      name: "艺术方向",
      en: "ART DIRECTION",
      weight: 25,
      question: "是否有一套不可替换的视觉论点：颜色、字体、材质、构图与情绪是否一致且有记忆点？"
    },
    {
      id: "type",
      no: "03",
      name: "排版与构图",
      en: "TYPOGRAPHY & COMPOSITION",
      weight: 20,
      question: "层级、留白、节奏与细节的完成度。缩小、眯眼、换掉标题之后，它还成不成立？"
    },
    {
      id: "interaction",
      no: "04",
      name: "交互深度",
      en: "INTERACTION & DEPTH",
      weight: 20,
      question: "互动是否承载内容？是否有真实状态、反馈、错误分支与可重复使用的完整流程？"
    },
    {
      id: "resilience",
      no: "05",
      name: "可用与韧性",
      en: "ACCESSIBILITY & RESILIENCE",
      weight: 10,
      question: "键盘、焦点、错误、移动端、降级动效、file:// 与断网情境下，是否仍然可用？"
    },
    {
      id: "originality",
      no: "06",
      name: "原创与反套路",
      en: "ORIGINALITY & ANTI-SLOP",
      weight: 10,
      question: "是否避开模板化的 AI 审美与克隆式布局，给出只属于这个命题的答案？"
    }
  ],

  /* New runs go here. Append or prepend — the arena sorts by score/date. */
  runs: [
    {
      id: "run-001-deepseek-flash",
      edition: "001-four-worlds",
      date: "2026-12-19",
      model: "DeepSeek Flash",
      modelSlug: "deepseek-flash",
      provider: "DeepSeek",
      harness: "DeepSeek Harness",
      kind: "baseline",
      status: "provisional",
      badge: "BASELINE / 首轮基准",
      artifact: "editions/001-four-worlds/index.html",
      qa: { passed: 137, total: 137 },
      scores: {
        brief: 4.6,
        art: 4.7,
        type: 4.5,
        interaction: 4.8,
        resilience: 4.4,
        originality: 4.5
      },
      note: "首轮基准由本轮生成模型按公开评分尺自评，等待其他模型入场后转入盲审。",
      credits: "设计、编码与自检：DeepSeek Flash · DeepSeek Harness"
    }
  ]
};
