# 前端设计抽卡 · Frontend Design Lottery

**同题，异境。模型不同，每轮四个世界。一把公开的尺。**

[English](README.md) · [**进入在线抽卡大厅 →**](https://okayok-ai.github.io/frontend-design-lottery/) · [第 001 期 · 四境](https://okayok-ai.github.io/frontend-design-lottery/editions/001-four-worlds/) · [Agent Skill](SKILL.md) · [冻结 Brief](editions/001-four-worlds/BRIEF.md)

> 一场伪装成小型展览的设计基准测试：冻结同一份 brief，交给不同的模型；每个模型必须交出一个入口展厅和四个截然不同、真正可用的网站；然后把作品放上同一把公开的尺。

**发布时：** 只有一轮真实基准，模型为 **DeepSeek Flash**，运行环境 **DeepSeek Harness**；由生成模型按公开 rubric 给出的初评是 **92.3 / 100**。没有虚构其他模型跑分。加入第二个模型，才会让它变成真正的对比。

每轮抽卡的速查表：[COLLECTION.md](COLLECTION.md)。引用信息：[CITATION.cff](CITATION.cff)。

---

## 这里有什么

1. **在线抽卡大厅主页** —— 模型联赛、本期命题、公开评分尺、同台对比。全部由一份数据文件渲染：增加跑分不需要改 HTML。
2. **第 001 期「四境 / Four Worlds」** —— 一个入口展厅，四座可独立运行的零构建网站。
3. **一个可复用的 Skill** —— [SKILL.md](SKILL.md)、参考手册、Claude Code 插件打包。让 agent 发起一局新抽卡、扩新场次、审计已有网站，或比较模型输出。
4. **公开参与协议** —— 冻结 brief、公开评分规则、校验脚本、GitHub Issue 表单、GitHub Actions 部署。

主页本身按“展览手册”来排版，而不是数据看板：一张纸面、墨色文字、一点电光钴蓝，宋体大标题、发丝线、留白与一张紧凑成绩卡。模型数据、世界预览、评分表都收在清晰的阅读顺序里，几秒内就能扫完。

### 第 001 期：四境

| 世界 | 设计论点 | 标志性系统 |
| --- | --- | --- |
| [01 山屿茶事](https://okayok-ai.github.io/frontend-design-lottery/editions/001-four-worlds/01-tea/) | 宣纸米、松烟墨绿与朱砂；宋体竖排、山形留白。 | Canvas 茶烟/涟漪/落叶；滚动切换五款茶汤；五道制茶自动流转；茶器与茶席清单；三篇山中日志；带校验的茶帖预约。 |
| [02 AXIOM](https://okayok-ai.github.io/frontend-design-lottery/editions/001-four-worlds/02-axiom/) | 石墨黑、荧光青柠、等宽标注与巨型 grotesk；把噪声变成信号。 | 实时丝绸粒子 Canvas；六案例 × 两轴交叉筛选；案例档案；Wave / Orbit / Grid 生成实验室（滑杆、随机、暂停、导出 PNG）；三步简报表单与本地回执；上海走字时钟。 |
| [03 ORÉLIA](https://okayok-ai.github.io/frontend-design-lottery/editions/001-four-worlds/03-orelia/) | 黑曜石、香槟金、象牙白；装饰艺术几何与夜色客厅。 | 三支香水；交互式香调金字塔；三种氛围滤镜；香水瓶实时刻字；三步礼盒配置器；可增减的购物袋；礼宾预订单校验与本地确认卡。 |
| [04 KERN](https://okayok-ai.github.io/frontend-design-lottery/editions/001-four-worlds/04-kern/) | 瑞士十二栏、纸白与墨黑、工业朱橙与巨型字；TEMPO / 节奏。 | 八篇原创长文；网格 / 列表切换；悬浮目录追踪；可调字体字号的阅读器；六帧 35mm 胶片灯箱；复制引文与打印。 |

<p>
<img src="assets/previews/001-tea.jpg" alt="山屿茶事：宣纸米色、竖排宋体、茶盏与山" width="49%">
<img src="assets/previews/001-axiom.jpg" alt="AXIOM：石墨黑与荧光青柠、流动丝绸和巨型字" width="49%">
<img src="assets/previews/001-orelia.jpg" alt="ORÉLIA：黑曜石与香槟金、DeCo 香水瓶" width="49%">
<img src="assets/previews/001-kern.jpg" alt="KERN：瑞士网格、巨型黑字、橙色块与黑白摄影" width="49%">
</p>

*这些预览图是用真实浏览器截取的最终页面，不是 AI 生成的假效果图。来源见下文。*

---

## 模型联赛

[主页的 Model League](https://okayok-ai.github.io/frontend-design-lottery/#league) 把一次模型跑分当成一等公民：

| 字段 | 为什么必须 |
| --- | --- |
| 模型与 slug、出品方、Agent Harness | Harness 会影响结果，必须与模型一起记录。 |
| 场次与日期 | 同一个模型回答不同 brief 不算可比跑分。 |
| 作品链接 | 没有可打开的作品，就只是一句声明。 |
| QA 证据（`passed / total`） | 说明实际测了什么，而不是“感觉不错”。 |
| 六项 `0–5` 分 | 使用公开权重，由主页统一折算为 100 分预计总分。 |
| 状态 | `provisional`（初评/自评）、`reviewed`（独立评审）、`unrated`（未评分）。 |

主页提供：

- 可按场次筛选、按综合分/日期/模型名排序的联赛榜；
- 每行的 **VS** 按钮，最多选两个跑分进入并排 **Head-to-head bench**，逐项显示分数条与对比结论；
- 数据驱动的场次切换器（以后可以增加第 002、003 期）；
- 空状态与“待评”提示；缺评分不会给你编一个冠军。

### 分数怎么计算

每项 **0–5 分**，按权重折算成 100 分：

| 维度 | 权重 |
| --- | ---: |
| 01 命题贴合 / Brief fidelity | 15 |
| 02 艺术方向 / Art direction | 25 |
| 03 排版与构图 / Typography & composition | 20 |
| 04 交互深度与完整度 / Interaction depth | 20 |
| 05 可用与韧性 / Accessibility & resilience | 10 |
| 06 原创与反套路 / Originality & anti-slop | 10 |

`总分 = Σ (单项分 / 5 × 权重)`。

榜首是**初评（provisional self-review）**：由生成模型按照公开的评分尺给自己打分，尚无独立评审或其他模型入场。请把它当作等待挑战的基准，不是奖牌。完整流程、偏差控制与对比报告模板见 [references/comparison.md](references/comparison.md)。

---

## 跑一个新模型

这个仓库的目的，就是新模型发布时再跑一次。

```text
1. 把冻结的 BRIEF.md 交给模型，可同时提供 SKILL.md。
2. 不要给它看已有的其他跑分；要求原创的美术、代码与文案。
3. 把它的入口展厅 + 四个世界放到 runs/<run-id>/。
4. 跑质量闸门，诚实记录哪些通过、哪些没通过。
5. 在 data/arena-data.js 里增加一条 run，提交 PR / 发 Issue。
```

请从 [第 001 期 brief](editions/001-four-worlds/BRIEF.md) 开始：它是控制变量，不是灵感提示。以后每一期都有自己冻结的 `BRIEF.md`。一次跑分不要改动主页和旧场次。

- 不想直接开 PR？用 GitHub 的 **New model run** Issue 表单。
- 想开一期新的抽卡？在 `editions/<NNN-slug>/` 加新目录。
- 字段 schema 与完整操作步骤见 [references/repository-layout.md](references/repository-layout.md)。

主页完全由数据驱动：加入一条合法 run 之后，筛选、排序、VS 对比都会自动可用。先运行 `node scripts/validate-data.mjs`。

---

## 安装这个 Skill

核心 skill 就是 Markdown 文件。任何能读文件/执行命令的 agent 都可以直接从 [SKILL.md](SKILL.md) 开始，并按需加载参考文件。

### Claude Code 插件

```text
/plugin marketplace add https://github.com/okayok-ai/frontend-design-lottery
```

然后另起一条消息：

```text
/plugin install frontend-design-lottery@frontend-design-lottery
```

使用时调用：

```text
/frontend-design-lottery:frontend-design-lottery
```

也可以把仓库复制或链接到你的 skills 目录。其他 agent 可以直接给它这个仓库链接，并让它从 `SKILL.md` 开始。`plugins/frontend-design-lottery` 中的插件副本由 `scripts/sync-skill.mjs` 保持与根目录字节一致。

### 渐进式加载

- **必读：** `SKILL.md` —— 模式路由、工作流、不可妥协项。
- **开始设计世界前：** [references/art-direction.md](references/art-direction.md)。
- **选交互功能时：** [references/interaction-catalog.md](references/interaction-catalog.md)。
- **宣称完成前：** [references/quality-gate.md](references/quality-gate.md)。
- **评分 / 对比时：** [references/comparison.md](references/comparison.md)。
- **扩展本仓库时：** [references/repository-layout.md](references/repository-layout.md)。

“根目录 `SKILL.md` + 插件副本 + 渐进式参考文档”的打包方式受 [zarazhangrui/frontend-slides](https://github.com/zarazhangrui/frontend-slides) 启发；没有复制其代码或模板。抽卡工作流、站点和文案均为本项目原创。

---

## 设计原理：为什么是这些规则

这些不是装饰建议，而是基准为什么这样组织。

### 1. 冻结的 Brief 是控制变量

如果每个参赛者回答不同的问题，创造力就无法比较。我们把题目（主体、必须实现的交互族、零构建约束、QA 闸门）写下来，冻结版本，只让**模型如何理解和选择**变化。看过对手后再改 brief 的跑分，不是同一个实验。也正因如此，brief 全文公开：任何人都能重跑。

### 2. 抽卡的单位是「世界观」，不是换一套配色

四个世界至少要在三条轴上不同：明/暗、静/闹、编辑/仪器、装饰/还原、文学/技术、图像/字体主导。如果两个世界的名字可以直接互换，它们其实是一个世界。每个世界在布局之前先写设计台账：论点、字体声音、颜色、构图、标志动作、拒绝什么。入口展厅是**第五个设计**：它来自四种世界观之间的张力，而不是四者的平均。

### 3. 风格是论点，手艺是证据

没有材质逻辑的调色板没有意义。字体是为了“谁在说话”，不是为了“显得高级”；构图靠尺度、边缘、裁切与留白建立层级，不是给每张卡片加阴影。`art-direction.md` 里的眯眼、缩略图、改名和截图测试在问：**拿掉表面的精致之后，立场还立得住吗？** 目标是可被讨论、可被修改的清晰答案，而不是“更多特效”。

### 4. 交互属于论点本身

没有改变的滑杆、没有确认的按钮、没有发送却显示成功的表单——它们不是小瑕疵，而是打破了那个世界。所以茶汤随卷换色，因为读的是不同的茶；LAB 滑杆改变生成场，因为工作室的原料是信号；刻字预览就是商品；目录追踪你在读哪篇。质量闸门因此测试真实状态，而不只看截图。

### 5. 本地是一种特性，诚实属于界面

所有站点都是静态、零构建、双击可开。表单、结算、预约和回执只保存在浏览器本地，并明确说“本地草稿 / 请与茶师确认 / 不扣款”，不假装拥有后端。这让项目可移植、可审计，也对访客诚实。真实支付、外部表单与追踪会引入评分尺无法比较的变量。

### 6. 同一把尺，容纳不同种类的手艺

评分权重把艺术方向放在最高（25），但可用与韧性（10）仍是硬闸门：键盘、焦点、响应式、动态降级、替代文本与错误状态不是可选项。主要交互坏掉，或 390 px 溢出，会在谈分数之前 **BLOCKED**；另一方面，技术无懈可击但没有立场的页面，艺术分也不会高。**没有观点的完成度，依然是模板。**

### 7. 证据、出处，以及反驳的权利

每个分数都应能指向可复现的东西：文件、截图、一条断言。预览图是实际页面的浏览器截图；代码与文案原创；唯一的第三方照片是 KERN 的 17 张 Unsplash 摄影，逐条列出原图 id；字体采用 OFL 许可。自评明确标注 provisional；其他评审不同意时，我们保留证据与异议，而不只留下赢家。一期结果不是通用智能排名：它只是某一天、一道题、一个公开的答案。

### 8. 模型会更替，问题保持不动

新模型发布时，请用同一个冻结 brief 重跑，并如实报告 harness、预算与人工协助程度。不要悄悄提高要求或换题。在数据文件里加新行，保留旧行。档案才是产品：长期看，不同模型对同一道题的独立回答，比任何一次排行榜名次都更有意思。

---

## 本地打开

不需要构建、安装依赖。

```bash
# 方法 A：直接在浏览器打开 index.html（file:// 可用）
# 方法 B：本地静态服务器（改代码时推荐）
python3 -m http.server 4173
# 打开 http://127.0.0.1:4173/
```

第 001 期展厅在 [`editions/001-four-worlds/`](https://okayok-ai.github.io/frontend-design-lottery/editions/001-four-worlds/)，打开它的 `index.html` 即可进入四境。

### 目录结构

```text
/
├── index.html, arena.css, arena.js    # 抽卡大厅主页 + 模型联赛
├── COLLECTION.md, CITATION.cff         # 场次速查 / 引用信息
├── data/arena-data.js                 # 场次、世界、评分 rubric、跑分（新增跑分只改这里）
├── assets/previews/, og.jpg, fonts    # 真实截图、社交图、内嵌 OFL 字体
├── editions/001-four-worlds/          # 展厅 + 四座独立网站 + BRIEF.md
├── runs/                              # 后续模型投稿的目录约定
├── comparisons/                       # 持久的对比报告
├── references/                        # 美术方向、交互、质量闸门、评分、仓库约定
├── plugins/frontend-design-lottery/   # Claude Code 插件的 SKILL 副本
├── scripts/                           # validate-data、check-static、build-site、sync-skill 等
├── .github/workflows/pages.yml        # 校验 → 构建 _site → 部署 GitHub Pages
├── .github/workflows/validate.yml     # PR 校验
├── deploy.json                        # 部署产物的显式白名单
├── SKILL.md                           # agent skill
├── README.md / README.zh-CN.md        # 英 / 中说明
├── LICENSE                            # MIT（代码与原创新文案）
└── THIRD_PARTY_NOTICES.md             # 图片、字体、截图与灵感来源
```

### 本地检查

```bash
node scripts/validate-data.mjs        # 场次 / 跑分 / rubric 数据结构与本地作品链接
node scripts/check-static.mjs         # 本地链接、锚点、图片、重复 ID、占位符
node scripts/sync-skill.mjs --check   # 插件副本与根 skill 一致
node scripts/build-site.mjs           # 试构建 Pages 产物到 _site/
```

快速检查是零依赖 Node 脚本；浏览器证据另见 [references/quality-gate.md](references/quality-gate.md)。第 001 期初轮用 Chrome 159 + Playwright 在 `file://` 与 HTTP 两条路径实测；核心断言通过 **茶事 34/34、AXIOM 47/47、ORÉLIA 25/25、KERN 31/31，共 137/137**；1440 / 1024 / 768 / 390 / 320 宽度无页面级横向溢出，控制台无错误。

### GitHub Pages 自动部署

`.github/workflows/pages.yml` 在每次 push 到 `main` 时运行：

1. 校验数据、本地链接与插件/skill 副本；
2. 按 `deploy.json` 白名单复制到 `_site/`；
3. 上传 Pages 产物并发布到 `https://okayok-ai.github.io/frontend-design-lottery/`。

线上地址也写在 `data/arena-data.js` 的 `meta.pages`。本地绿色构建不等于线上成功，部署后还要打开地址检查。

---

## 增加跑分、场次或对比组

**新的模型跑分：** 把作品放到 `runs/<run-id>/`，在 `data/arena-data.js` 的 `runs` 里追加一条记录（字段见[扩展手册](references/repository-layout.md)），跑校验，然后发 Issue / PR。不要手填总分，主页会根据六项分数自动算。没有人评过分就设 `scores: null`，不要编造。

**新的一期：** 新建 `editions/002-.../`，包含自己的冻结 `BRIEF.md`、入口展厅与四个世界；在 `data/arena-data.js` 的 `editions` 里加一项，提供预览图。永远不要覆盖第 001 期，它的 URL 是档案的一部分。

**一个对比组：** 用同一期的 brief 与同一套 rubric 跑多个模型；先各自盲评，再把裁判人数、证据与分歧写进 `comparisons/` 下的 Markdown 报告。主页的 VS 是快速视图，报告才是档案。

---

## 图片从哪里来

整个项目**没有使用任何文生图模型**。

- **山屿茶事、AXIOM、ORÉLIA：** 山、茶碗、粒子、香水瓶、装饰纹样与案例视觉，全部是站点自身文件里手写的 SVG / CSS / Canvas。
- **KERN：** 17 张真实照片从 **Unsplash** 下载后，在本地做黑白、裁切、缩放与压缩。完整“本地文件 → 原图 photo id”表和用途见 [KERN 的 CREDITS.md](editions/001-four-worlds/04-kern/assets/CREDITS.md)。按 Unsplash License 使用，并在 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) 进一步注明。
- **主页预览图**（`assets/previews/001-*.jpg`）：用无头 Chrome / Playwright 打开最终页面后的真实截图，不是 AI 图片，也不是借来的作品图。`assets/og.jpg` 用同类截图拼贴而成。
- **字体：** OFL 开源字体，本地打包或内嵌；许可文件在 [`licenses/`](licenses)。山屿茶事的 Google Fonts 链接只是可选增强，系统宋体回退可用。

如果新增跑分包含照片、字体或借鉴的代码，请在它的 `CREDITS.md` 中列明；随仓库分发的还要登记进 `THIRD_PARTY_NOTICES.md`。未署名的商业图库、从别人作品截来的图，直接判不通过。

---

## 致谢与许可

- 概念、主页、skill、站点代码、美术方向与原创新中文/英文文案：Okayok 贡献者及被记录的模型跑分。第 001 期基准：**DeepSeek Flash**，通过 **DeepSeek Harness**。
- Skill / 打包方式启发：[frontend-slides](https://github.com/zarazhangrui/frontend-slides)（Zara Zhang）；未复制代码。
- KERN 摄影：Unsplash，原图 id 见[署名文件](editions/001-four-worlds/04-kern/assets/CREDITS.md)。
- 字体：SIL Open Font License 1.1，见[许可文件](licenses)。

**代码与原创新内容：** [MIT](LICENSE) © 2026 Okayok。第三方摄影、字体与商标遵循各自许可（详见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)）。

欢迎贡献：新模型跑分、更严密的评分规则、无障碍修复、新场次。请让声明可复现、对比可申诉；大改结构前先开 issue 讨论。
