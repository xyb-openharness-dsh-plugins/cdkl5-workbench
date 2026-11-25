# 里程碑证据（M0–M2）

> 规范：`AGENTS.md` §「证据要求与测试用例」。**没有证据，不算完成。**
> 每条登记：①交付物；②验证命令与**关键输出原文**；③未验证项及原因。
> 环境：Windows 10（i5-10200H / 64 GB）｜Node **v24.22.1**｜npm **11.18.0**｜
> Chrome `C:\Program Files\Google\Chrome\Application\chrome.exe`（headless=new）｜
> **本目录不是 git 仓库**（`git status` → `fatal: not a git repository`），故无 commit 号；本轮未获授权做 commit/push。

## M0 · 骨架与基线

| 项 | 内容 |
|---|---|
| 交付物 | 由 starter 生成的骨架（`dsh/`、`lib/`、`assets/`、`scripts/`、`docs/`、`templates/`）；`package.json` v0.1.0；`VERSION` 0.1.0 |
| 验证命令 | `npm run check` |
| 关键输出 | **EXIT=0**；`✓ 随包文件占位符 = 0（扫描 20 个文件 / 5 条模式）`；`✓ 患者可见文案红线：扫描 1 个文件，8 条禁词规则，0 命中`（原型落地前） |
| 未验证 | 装机（未打包） |

## M1 · 调研与 G1 草案

| 项 | 内容 |
|---|---|
| 交付物 | `docs/USER-RESEARCH.md`（**§0 零访谈声明** + E1–E5 五层证据 + 6 条缺口）；`docs/BRIEF.md`（代表谁/核心场景/三条差异/成功判据/三层边界/8 条硬约束）；`docs/SCENARIOS.md`（**S1–S6 本期 + S7–S9 明确不做**，含角色×场景矩阵与模块对应表）；`docs/DIFF-MATRIX.md`（**4 条**，每条带反面判据与断言编号）；`docs/SPEC.md`（G1 草案，含 ADR-1/2/3 与 §9 边界清单，**登记治疗全景取"非肿瘤第二句"**）；`research/PRIMER-DRAFT.md`（36 号四段）；`research/SOURCES-LEDGER.md`（**S01–S11**，逐条实测可达性） |
| 验证方式 | 来源可达性实测（见下）+ 每条需求回指 S 号（USER-RESEARCH §3 表格） |
| 关键输出（来源实测，2026-11-25 本机） | `gov.cn` 指南 PDF：**200 / application/pdf / 15 611 195 B**；`nhsa.gov.cn` 申报材料 PDF：**200 / application/pdf / 1 808 726 B**；`PMC9251467` 200；`NBK602610` 200；`PMC9788833` 200；`orpha.net/…/505652` **200 但为 JS 挑战页（5 351 B，title「Vérification de la connexion…」）→ 判不可用、全仓不引用**；`nhc.gov.cn` 目录页 **412**；`english.wcjm.org` DOI 页 **403** |
| 关键输出（指南原文核对） | 整本 PDF **517 页**；`pypdf` 抽取 PDF 第 **64–66** 页 = 印刷页 **60–62**，即第 11 章全文（概述/病因和流行病学/临床表现/辅助检查/诊断/鉴别诊断/治疗/遗传咨询/诊疗流程（图 11-1）/参考文献 5 条）；**目录页写「11. 细胞周期蛋白依赖性激酶样 5 缺乏症 …… 60」→ 章号 11、起始页 60**（任务给的「#60」= 页码，不是章号） |
| 关键输出（在研登记快照） | `clinicaltrials.gov/api/v2/studies?query.cond=CDKL5&countTotal=true` → **totalCount 103**；分阶段：PHASE1 13 / PHASE2 19 / PHASE3 27 / PHASE4 5 / EARLY_PHASE1 1（合计 65，38 条未标注） |
| 未验证 | G1 未签（无用户确认）；0 访谈（不假装有） |

## M2 · 单文件可交互原型

| 项 | 内容 |
|---|---|
| 交付物 | `prototypes/v0.1/index.html`（141,605 B / 2,357 行，sha256 前 24 位 `f661ec690420dfd85b62037d`）；`prototypes/v0.1/demo-data.js`（31,263 B / 374 行，`28abe37bdc850c42b2b85cee`）；`prototypes/v0.1/primer-data.js`（23,082 B / 304 行，`24138f11e7f4a7991ee6eec8`）；`scripts/probe-cdkl5-cdp.mjs`（新增独立探针，**未接入 check 链**） |
| 结构 | 看板 + 5 个业务页签（共 6 个 `.tab`）；指标卡 3D 翻面；一图秀（**两条独立泳道 A/B**）；整页视图（概要/设置/记录详情/来源详情）；全局设置（主题 3 套 / 字号 3 档 / 动效 2 档）；版本 chip ×2 |

### 命令 1 — `npm run check`

```
（输出末尾）
✓ 随包文件占位符 = 0（扫描 20 个文件 / 5 条模式）
✓ 患者可见文案红线：扫描 4 个文件，8 条禁词规则，0 命中
SKIP ui-parity：还没有 prototypes/v0.2 或 public/（M0 骨架阶段）；M5 移植出开发版后本闸门自动生效
✓ 路由前缀同源：M0 骨架阶段（尚未拆分 lib/identity.js / src/client.js），跳过
EXIT=0
```
另含 5 条 SKIP（资料目录 / 临床试验 / 患者档案 / schema / ui-parity），原因均为「该能力尚未实现或未到阶段」，
**SKIP 不算通过**，逐条见 `docs/ACCEPTANCE.md` §3。

### 命令 2 — `npm run audit:loop`

```
✓ agent-pane-contract / ✓ assertion-strength / ✓ choice-limit / ✓ derivative-leftovers
✓ host-contract / ✓ placeholder-free / ✓ primer-links / ✓ probe-coverage
✓ route-prefix / ✓ smoke-activate / ✓ static-refs / ✓ trial-matching
✓ version-literal / ✓ wording / ✓ workbench-package
· data-dir / · patient-create / · schema-words / · trial-chain / · trial-snapshot / · ui-parity（6 项 skip）

15 pass / 6 skip / 0 fail（共 21）
EXIT=0
```

### 命令 3 — `node scripts/check-primer-links.mjs`

```
PASS  L7 definition.sources[0]（国家卫生健康委办公厅） kind=pdf
PASS  L1 definition.sources[0]（国家卫生健康委办公厅） ✓
…
PASS  L12 evidence.table[1] 官方入口页 ✓        ← 第二批目录（官网 412 → 官方入口页，不是"已取得"）
PASS  L8 evidence.table[2] 未取得原件·二次来源可点 ✓  ← 中国专家共识（403）
PASS  L8 evidence.table[6] 未取得原件·二次来源可点 ✓  ← FDA 批件（二次来源）
PASS  L7 evidence.table[8] kind=registry
PASS  L13 landscape 固定出口 ✓

✓ 链接断言：52 项结构 + 未联网，49 通过，0 失败
EXIT=0
```
（52 项里 3 项无断言输出 = `nolink` 之外的 `original` 缺省行，不参与判定；总数与通过数以脚本自报为准。）

### 命令 4 — `node scripts/probe-cdkl5-cdp.mjs`（浏览器层，新增探针）

```
✓ CDP 断言：96 条，96 通过，0 失败
EXIT=0
```
分组与关键数字（全部来自实跑输出）：

| 组 | 断言数 | 关键输出原文 |
|---|---|---|
| B 装载/零外链 | 6 | `零外链：3 条请求全部是 file:// 或 data:（外部请求 0 条）`；`两套合成档案在数据里（2 套）`；`发育里程碑目录 12 条` |
| V 版本/页签 | 5 | `版本 chip 在首屏可见`；`顶栏与页脚版本 chip 同源（v0.1.0）`；`页签 6 项：看板 + 5 个业务页签` |
| T 三轨（DIFF-1） | 4 | `三轨计数与数据层一致（发作 4 / 呼吸 2 / 夜间觉醒 1）`；`三个计数不是同一个数字`；`页面上没有「异常事件总数 / 合计」这类合并文案` |
| M 翻面卡（24 号） | 9 | `翻面前后卡片 rect 完全一致（固定高度 286px）`；`翻面走 matrix3d 旋转`；`翻一张不影响其他卡` |
| L 单点/泳道 | 4 | `档案 A 里存在"只有 1 次记录"的卡`；`关掉泳道后所有 path 的 d 完全不变` |
| C 一图秀（16 号） | 9 | `两条泳道各自有刻度（泳道 A 23 处 / 泳道 B 36 处）`；`X 轴有 3 个刻度`；`曲线路径 2 条且 d 属性非空` |
| D 差异反面判据 | 23 | `整个面板没有 <select>、没有 radio`；`三态之和（12）= 目录条数（12）`；`切一条为「丢失」后计数随之变化（4 → 5）`；`用药调整史 4 条`；`④ 页没有剂量数字`；`下载是真 txt（data:text/plain · cdkl5-visit-prep-demo.txt）`；`摘要已生成（1370 字）` |
| X 固定出口 | 2 | `② 页 / ③④⑤ 页都有固定出口` |
| P 整页视图（32/36 号） | 13 | `面板高度 868px ≥ 视口 90%`；`打开时压了一条 history（2 → 3）`；`「返回」与「关闭」是两个独立入口`；`关闭后焦点回到触发按钮（#btn-primer）`；`关闭后主页滚动位置不变（420）`；`Esc 只退一层（深 2 → 深 1）` |
| S 设置 | 10 | `主题 ≥2 套（实际 3 套）`；`切到夜色后背景色变了（rgb(250, 247, 240) → rgb(18, 25, 23)）`；`大字生效：--tz 1 → 1.15，正文 16px → 18.4px`；`减少动效下曲线直接给终态（stroke-dashoffset = 0px）` |
| W 两档无溢出 | 2 | `390 宽：6 个页签 scrollWidth 都等于 clientWidth`；`1440 宽：…（primer=1440/1440）` |
| N 页签内容/异常 | 2 | `6 个页签都有实质内容（最少 396 字）`；`整轮没有未捕获的页面脚本异常` |
| R 两档档案 | 6 | `切到档案 A 后没有任何卡处于翻面态`；`档案 A 的三轨计数与三态计数可读（2/1/1 · 已获得 6）` |
| Z 二次零外链 | 1 | `全程零外链（5 条请求，外部 0 条）` |

**探针自身的反向对照**：`node scripts/probe-cdkl5-cdp.mjs --self-test` → 4 条 fixture，其中
「假条件 / 零值 / 空字符串」三条**必须报红**，实跑全部报红（`✓ self-test：4 条反向对照跑完`,
EXIT=0）。这条是防"只报绿的闸门"。

### 命令 5 — DOM dump（浏览器层第二份证据）

```
chrome --headless=new --dump-dom "file:///…/prototypes/v0.1/index.html"   → EXIT=0
DOM = 150 775 B / 133 567 字符
含 .tab = 6 个；ver-chip-top = true；「泳道 A」= true；「三轨并置」= true；「这一句需要问你的医生」= true
```

### 命令 6 — `npm run audit`（家族 conformance，M2 阶段基线）

```
28/38 通过 · 8 失败 · 2 待人工      EXIT=1
```
**这 8 条失败全部是 M3–M5 里程碑项**（缺 `public/` 外壳入口、`lib/client.js` 尚在自绘业务卡片、
缺 `prototypes/v0.2` 基线、缺 `freeze-contract.md`、缺 `docs/DEV-REQUIREMENTS-*.md`（本轮已补，
下次跑会变）等）。同批样板 `alagille-workbench` 在同一脚本下也是 **28/38 + 完全相同的 8 条**。
**不把这条写成"通过"** —— 它是待办清单，不是交付证据。

## 未验证项（本轮明确没做的）

| ID | 项 | 原因 |
|---|---|---|
| U1 | 打包 / 装机 / DSH Desktop 真机加载 | 本轮只到 M2；未获授权做装机，也不该在 G2 未签时装机 |
| U2 | 真实持久化（SQLite/JSON）、PDF 报告导入、试验匹配、AI 解读 | 未实现，UI 上也没有假装可点 |
| U3 | 疾病概要 P9 排版对齐（正文/列表/来源行右边界极差 ≤2px，三档宽度） | 该条需逐元素量 rect 极差；本轮 CDP 未实现该测量 → 记**未验证**，不写通过 |
| U4 | `probe-disease-primer.mjs` / `probe-page-view.mjs` 家族探针 | 需要 puppeteer-core，本仓未安装；裸跑以退出码 2 失败关闭。等价的 P1–P13 由本仓探针覆盖，但**不等于**跑了那两个探针 |
| U5 | 真实家长访谈 / 可用性测试 | 0 次（`docs/USER-RESEARCH.md` §0） |
| U6 | 独立模型 design review | 未调用，`docs/DESIGN-REVIEW.md` 保持 pending |
| U7 | G1 / G2 / G3 签认 | 全未签；本轮只交付"可打开可点击"的原型 |
| U8 | Safari / Firefox 交叉验证、真实触控手势 | 只在本机 Chrome headless 上实测 |

## 产物卫生（T1 清扫）

- 本轮临时产物：`%TEMP%\cdkl5-pdf\{guide2025.pdf, chapter.txt, *.py}`（指南抽取用）、
  `%TEMP%\cdkl5-dom.html`（DOM dump）、`%TEMP%\cdkl5-final\*.log`（命令日志）、
  `%TEMP%\cdkl5-inline.js`（语法检查中间件）。**均在系统临时目录，不在仓内**；
  仓内无测试残留、无 `*.bak`、无截图噪音。
- 为抽取指南原文临时装了 `pypdf 7.1.1` 到 `%TEMP%\cdkl5-pdf\lib`（`--target`，未污染运行时环境）。
- 运行数据：无（本原型不写盘）。
