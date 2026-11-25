# 硬约束 → 可验证动作（2026-11-25）

> 本文件把本批交付的每条硬约束映射到**一条命令或一次实测**，供 `check-conformance.mjs` 的
> `docs/强约束` 项与人工验收核对。**没有命令或实测支撑的，写"未验证"并给原因，不写"已遵守"。**

| # | 硬约束（原话） | 验证动作（可复算） | 结果 |
|---|---|---|---|
| 1 | 不做诊断/处置 | `node scripts/probe-cdkl5-cdp.mjs` → **D1/D2/D3**（面板无 `<select>`、无 radio、发作表单无分型词）+ `node scripts/check-wording.mjs .`（8 条禁词 0 命中） | 通过 |
| 2 | 禁词：建议治疗 / 可能复发 / 可以停药 / 无需就医 / 治愈率 | `node scripts/check-wording.mjs .` → 扫描 `prototypes/`、`lib/`、`public/` 共 4 个文件、8 条规则，**0 命中**；另以 ripgrep 搜全仓：5 个词**只在"禁词表本身"里出现**（`prompts/ZERO-TO-DEV.md`、`scripts/check-wording.mjs`、本文件、`docs/BRIEF.md` 的约束条目），**患者可见面（`prototypes/`）0 处** | 通过 |
| 3 | 固定出口「这一句需要问你的医生」 | `node scripts/probe-cdkl5-cdp.mjs` → **X1/X2**（②③④ 页各一处）+ **P6**（概要页）+ **D18**（用药页）+ **D22**（摘要末尾） | 通过 |
| 4 | 不复制指南正文；只引用病种名/目录编号/指南版本 | `research/SOURCES-LEDGER.md` §1 逐条登记"拿到了什么、只引用哪一层"；`primer-data.js` 里所有事实句均可回指 S01–S11；正文段落未整段搬运（只做条目级转述） | 通过（人工核对） |
| 5 | 演示数据虚构标注 | 页面横幅 `演示数据` chip + `demo-data.js` 文件头声明 + `primer-data.js` 不含患者数据；CDP **B2**（两套档案来自 `CDKL5_DEMO`） | 通过 |
| 6 | 无网络请求 | `node scripts/probe-cdkl5-cdp.mjs` → **B6**（首屏 3 条请求全部 `file:` / `data:`，外部 0 条）+ **Z1**（全程 5 条，外部 0 条，走 CDP `Network.requestWillBeSent`） | 通过 |
| 7 | 无本机绝对路径 / token | `node scripts/check-workbench-package.mjs .` + `node scripts/check-placeholder-free.mjs .`（随包 20 个文件占位符 0）；另人工扫 `prototypes/`、`docs/`、`research/`、`scripts/probe-cdkl5-cdp.mjs` | 通过（`scripts/probe-*` 内含 `ROOT` 解析，不含硬编码盘符） |
| 8 | 不许改 `scripts/` 下任何已有门禁 | `scripts/` 下**只新增** `probe-cdkl5-cdp.mjs`，其余 30 个文件未改；该探针**未接入** `npm run check` 链（`package.json` 的 `check` 脚本原样） | 通过 |
| 9 | 单文件原型：`import=0` / `fetch=0` / 无外链 / `file://` 可开 | `node scripts/probe-cdkl5-cdp.mjs` 首次导航即 `file://` 成功（**B1** bootstrap 通过）；DOM 里无 `<script type="module">`、无 `fetch(` 调用；**B6/Z1** 零外链 | 通过 |
| 10 | 浏览器层必须实测 | `node scripts/probe-cdkl5-cdp.mjs` → **96 条断言全过**；`chrome --headless=new --dump-dom` → 133,567 字符 DOM | 通过 |
| 11 | 390/1440 无横向溢出 | CDP **W1/W2**：6 个页签 ×2 档，`scrollWidth === clientWidth` | 通过 |
| 12 | 翻面矩形不变 | CDP **M5**（翻面前后 rect 完全一致，286px）/ **M6**（matrix3d） | 通过 |
| 13 | 单点不连线 | CDP **L1/L2**（档案 A 的单点序列背面写「暂不连线」）+ **C4**（图上写明只画点不连线） | 通过 |
| 14 | 主题 ≥2 套 + 大字 + 减少动效 | CDP **S2**（3 套）/ **S6**（--tz 1→1.15，正文 16→18.4px）/ **S7–S9**（reduce 下 transition 0s、dashoffset 0） | 通过 |
| 15 | 版本 chip | CDP **V1/V2/V3**：`v0.1.0`，首屏可见，顶栏与页脚同源；`node scripts/check-version-literal.mjs` | 通过 |
| 16 | 两套档案切换不串档 | CDP **R1–R6**（A/B 换档、翻面状态不跨档、顶栏同步） | 通过 |
| 17 | 整页视图 history 双入口 | CDP **P4/P5/P9/P10/P11/P12/P13** | 通过 |
| 18 | 疾病概要四段 + 来源链接语义 | `node scripts/check-primer-links.mjs` → **52 项结构，49 通过，0 失败**（含 L13 出血口与口径） | 通过 |
| 19 | G2 未签不得写业务实现 | `docs/ACCEPTANCE.md` §1 分层结论 L6–L8 全部「未验证/未签」；仓内无 `public/`、无 service/DB 代码 | 通过 |
| 20 | 装机验收 | **未验证**：未打包、未安装、未在 DSH Desktop 加载 | 未验证 |
