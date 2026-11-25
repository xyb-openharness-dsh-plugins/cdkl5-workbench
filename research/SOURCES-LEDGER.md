# CDKL5 缺乏症 · 来源账本（S 编号）

> 本文件是 `docs/USER-RESEARCH.md`、`research/PRIMER-DRAFT.md`、`prototypes/v0.1/primer-data.js`
> 三处引用的**唯一编号源**。任何一句"依据某文件"的写法，都必须能在这里找到对应的 S 号。
>
> **核实方式**：S01 / S04 / S05 / S06 / S08 / S09 由本机在 2026-11-25 联网取回（HTTP 状态与
> `content-type` 实测，见文末「实测记录」）；S02 / S03 / S07 / S10 / S11 未取得原件或只取到
> 二次来源，逐条写明。**没打开过的不写"已核对"**。

## 0. 编号总表

| S 号 | 机构 / 出处 | 文件（全名） | 版本 / 年 | 原件状态 | 类型 `kind` | 链接 |
|---|---|---|---|---|---|---|
| **S01** | 国家卫生健康委办公厅 | 《软骨发育不全等 86 个罕见病病种诊疗指南（2025 年版）》· 第 11 章「细胞周期蛋白依赖性激酶样 5 缺乏症」（目录载起始页 60，正文印刷页 60–62） | 国卫办医政函〔2025〕252 号；成文 2025-06-17；公布 2025-07-10 | **原件已取得**（15 611 195 B PDF，已抽取第 11 章原文） | `pdf` | https://www.gov.cn/zhengce/zhengceku/202507/P020250710595668350272.pdf |
| **S02** | 国家卫生健康委等 6 部门 | 《第二批罕见病目录》·「CDKL5 缺乏症 / CDKL5-deficiency disorder」**序号 11** | 国卫医政发〔2023〕26 号；2023-09-18 | **未取得原件**（官网通知页对脚本返回 412，浏览器或可开） | 官方入口页 `hub`（`entry: true`） | https://www.nhc.gov.cn/yzygj/c100068/202309/f82fb440d84e4414b3609df76bc6001d.shtml |
| **S03** | 中国抗癫痫协会创新与转化专业委员会、中华医学会儿科学分会罕见病学组、中华医学会儿科学分会神经学组 | 《类细胞周期蛋白依赖性蛋白激酶 5 缺乏症诊断与治疗的中国专家共识》（癫痫杂志 2024;10(6):467-477；DOI 10.7507/2096-0247.202408008） | 2024 | **未取得原件**（期刊站点对脚本返回 403；卷期页码据 PubMed/期刊引注二次来源） | 二次来源 | https://english.wcjm.org/article/10.7507/2096-0247.202408008 |
| **S04** | Amin S, Monaghan M, Aledo-Serrano Á, … Benke TA（国际共识组） | International Consensus Recommendations for the Assessment and Management of Individuals With CDKL5 Deficiency Disorder（Front Neurol 2022;13:874695；PMID 35795799） | 2022-06-20 | **原件已取得**（PMC 全文页，HTTP 200） | `fulltext` | https://pmc.ncbi.nlm.nih.gov/articles/PMC9251467/ |
| **S05** | NCBI GeneReviews（Benke TA, Demarest S, Angione K, et al.） | CDKL5 Deficiency Disorder（NBK602610；PMID 38603524） | 2024-04-11 | **原件已取得**（HTTP 200） | `fulltext` | https://www.ncbi.nlm.nih.gov/books/NBK602610/ |
| **S06** | Leonard H, Downs J, Benke TA, Swanson L, Olson H, Demarest S | CDKL5 deficiency disorder: clinical features, diagnosis, and management（Lancet Neurol 2022;21(6):563-576；PMID 35483386） | 2022-06 | **原件已取得**（PMC 全文页，HTTP 200） | `fulltext` | https://pmc.ncbi.nlm.nih.gov/articles/PMC9788833/ |
| **S07** | 美国 FDA（Marinus Pharmaceuticals 公告转述） | ZTALMY（ganaxolone / 加那索龙）口服混悬液首次获批，适应症：2 岁及以上 CDKL5 缺乏症相关癫痫发作 | 2022-03-18 | **未取得原件**（FDA 原始批件页未存档） | 二次来源 | https://www.drugs.com/history/ztalmy.html |
| **S08** | 国家医疗保障局 | 《2025 年国家医保药品目录调整申报材料》（申报编号 YPSW202500423，含该药在中国的批准信息：2024-07 上市、国药准字 HJ20240071、≥2 岁 CDKL5 缺乏症相关癫痫发作） | 2025 | **原件已取得**（1 808 726 B PDF，`application/pdf`） | `pdf` | https://www.nhsa.gov.cn/attach/Ypsn2025/YPSW202500423/YPSW202500423.pdf |
| **S09** | ClinicalTrials.gov（美国 NLM） | 条件检索 `cond=CDKL5` 的自采快照：总数 103 条；阶段分布 早期 I 期 1 / I 期 13 / II 期 19 / III 期 27 / IV 期 5（其余未标注阶段） | 检索执行日 **2026-11-25** | **自采快照**（原件为第三方数据库，本台只存结果） | `registry`（自采快照） | https://clinicaltrials.gov/search?cond=CDKL5 |
| **S10** | 北京协和医院（受国家卫生健康委委托牵头编写） | 《国家卫生健康委发布我国第二批罕见病诊疗指南，86 种罕见病规范化诊疗有据可依》 | 2025-07-11 | **未取得原件**（新闻页，非指南本体） | 二次来源 | https://www.pumch.cn/detail/42283.html |
| **S11** | PMC 综述（Benke 等，CDKL5 Deficiency Disorder: Pathophysiology, Clinical Manifestations, and Lessons Learned） | 文中「2020 CDD received ICD-10 code designation G40.42」 | 2024 | **未取得原件**（综述全文页可读，编码本身未向 CMS 原件核对） | 二次来源 | https://pmc.ncbi.nlm.nih.gov/articles/PMC11426386/ |

## 1. 逐条说明（含"我到底看到了什么"）

### S01 · 2025 版国家诊疗指南（本仓最高优先级来源）

- **拿到了什么**：整本 PDF，517 页。用 `pypdf` 抽取第 64–66 页（PDF 页码）＝ 印刷页 60–62，
  即第 11 章「细胞周期蛋白依赖性激酶样 5 缺乏症」全文（概述 / 病因和流行病学 / 临床表现 /
  辅助检查 / 诊断 / 鉴别诊断 / 治疗 / 遗传咨询 / 诊疗流程（图 11-1）/ 参考文献 5 条）。
- **目录核对**：PDF 目录页写「11. 细胞周期蛋白依赖性激酶样 5 缺乏症 …… 60」，
  与任务给的「#60」一致 —— **#60 是目录载起始页，章号是第 11 章**。本仓文档一律写
  「第 11 章（目录载起始页 60）」，不写"第 60 章"。
- **可引用的硬事实**（全部来自该章原文，本仓只做转述、不复制正文段落）：
  1. 病名与性质：CDKL5 缺乏症（CDKL5 deficiency disorder，CDD），婴儿期起病的严重且罕见的
     X 连锁显性遗传病；特点为早发难以控制的癫痫发作与严重神经发育障碍；早发难治性癫痫是核心症状。
  2. 病因：定位于 Xp22 的 *CDKL5* 基因突变或缺失；基因约 240 kb、24 个外显子、编码 1030 个氨基酸。
  3. 流行病学：发病率 1/(40 000～60 000) 活产儿；X 连锁显性遗传；女性与男性患者比例 4∶1。
  4. 癫痫：中位起病年龄 6 周，90% 在 3 个月以内起病；分三个阶段（早发癫痫阶段 / 癫痫性脑病伴
     强直与痉挛发作 / 多灶性与肌阵挛性癫痫）；大多数每日均有发作，不到半数曾出现 ≥2 个月无发作期。
  5. 发育：起病时头围正常、后出现小头畸形；**皮质性视觉受损，常缺乏眼神交流、追视不佳**；
     广泛肌张力低下；最终能独立行走和说单字/词的患者**不足四分之一**；可伴运动障碍。
  6. 治疗（原文口径）：以对症治疗为主，特别是控制癫痫发作 —— 抗癫痫药物治疗（按发作类型选药）、
     药物难治性癫痫可用生酮饮食与迷走神经刺激（VNS）、运动障碍可考虑相应药物；
     针对病因的蛋白补偿疗法与基因治疗在研，且"有效性、安全性及伦理问题存在争议"；
     并强调综合长程管理（康复、心理与照护者教育）。
  7. 遗传咨询：多为新发突变，也可遗传自生殖细胞嵌合突变的父母；父母未检出时因生殖细胞嵌合，
     仍无法完全排除下一代发病可能。
- **本仓引用边界**：只引用"指南把什么列为条目"，**不引用其治疗推荐、不引用药名剂量到全景段**。

### S02 · 第二批罕见病目录（病种身份的官方出处）

- 序号 **11**、中文名「CDKL5 缺乏症」、英文名「CDKL5-deficiency disorder」，2023-09-18 公布，
  文号国卫医政发〔2023〕26 号 —— 序号与文号在两处独立检索结果里一致（政府网站转载版与
  龙胜县卫健局转载版）。
- **原件状态**：本机脚本访问 `nhc.gov.cn` 通知页返回 **HTTP 412**（反爬）。因此本仓**不写"已取得原件"**，
  按 36 号 §2.5 记为「官方入口页」（`entry: true` + `kind: 'hub'` + note 说明需自行在浏览器打开）。

### S03 · 中国专家共识（国内最新的诊疗共识）

- 存在的证据：期刊引注（癫痫杂志 2024;10(6):467-477）+ 中华医学会儿科学分会两个学组署名。
- **未取得原件**：`english.wcjm.org` 的 DOI 页对脚本返回 **HTTP 403**。因此本仓只写"存在、卷期页码据
  二次来源"，**不引用其推荐意见原文**（包括"加那索龙证据等级 1 级、推荐强度 A"这类判断 ——
  那属于第 ③ 层，本台不生成）。

### S04 · 2022 国际共识（评估与管理）

- PMC 全文可读（HTTP 200）。本仓只用它支撑一句事实：**CDD 的评估需要覆盖癫痫、发育、视觉、
  睡眠、胃肠、骨科等多系统**这一"分系统随访"的结构 —— 这与本台"分轨记录"的产品形态对应。
- 不引用其具体处置建议。

### S05 · GeneReviews（自然史与遗传背景）

- 可读（HTTP 200）。支撑：CDD 是发育性癫痫性脑病（DEE），临床特征为严重的早发难治性癫痫
  以及运动、认知、视觉、自主神经方面的异常；可见舞蹈、肌张力障碍与刻板的手/腿动作。

### S06 · Lancet Neurol 综述（临床特征与诊断治疗）

- 可读（HTTP 200）。支撑：CDD 于 2004 年被确认为独立疾病实体，此前被视为 Rett 综合征的变异型；
  现归入发育性癫痫性脑病。

### S07 · FDA 批准（2022-03-18）

- **未取得 FDA 原始批件页**，只取到药品批准史页（drugs.com）与厂商公告的转述，两处日期一致
  （2022-03-18，适应症 2 岁及以上 CDD 相关癫痫发作）。本仓按"未取得原件，据二次来源"记账。

### S08 · 国家医保局申报材料（中国批准信息的可点原件）

- 可读 PDF（1 808 726 B，`application/pdf`）。其中"临床指南/诊疗规范推荐情况"一节写明：
  该药已获 FDA 与 EMA 批准用于 CDD 相关癫痫发作，**2024 年获得中国药品监督管理局批准**用于
  ≥2 岁患者；并给出口服混悬液的批准文号 **国药准字 HJ20240071**、中国大陆首次上市时间 **2024-07**。
- **口径纪律**：这是一份**医保申报材料**（厂商报送），不是 NMPA 批件本体。本仓写
  「据国家医保局公示的申报材料」，**不写"已核 NMPA 批件"**，批件号原始文件标注为"未向 NMPA 原件核对"。

### S09 · 在研登记自采快照（趋势段的第 3 类白名单事实）

- 检索式（可复算）：`https://clinicaltrials.gov/api/v2/studies?query.cond=CDKL5&countTotal=true`，
  执行日 **2026-11-25**，返回 `totalCount = 103`；阶段过滤分别取 `AREA[Phase]PHASE1/PHASE2/PHASE3/PHASE4/EARLY_PHASE1`。
- **只报数量与阶段分布**，不报"即将上市"，不把条数当疗效证据。合计 65 条带阶段、38 条未标注阶段。

### S10 · 协和医院新闻（指南的编写主体与结构）

- 只支撑一句事实：该指南覆盖《第二批罕见病目录》86 个病种，由协和医院与中国罕见病联盟牵头、
  130 余位医生参与编写；对每个病种「从病因和流行病学、临床表现、诊断和鉴别诊断、治疗、诊疗流程等方面」
  总结。**新闻页不是指南本体**，故记二次来源。

### S11 · ICD-10-CM G40.42

- 综述原文写「2020 CDD received ICD-10 code designation G40.42」。本仓**不写 ICD-11 编码**
  （未取得 WHO 原件，也没有可靠镜像可核），只写 ICD-10-CM 这一个已发生的编码事实，并标明"据二次来源"。

## 2. 明确"没有"的东西（缺口登记）

| 缺口 | 说明 |
|---|---|
| 没有指南第 11 章之外的官方中文文件 | 本仓未检索到 CDD 的独立中文指南；国家层面只有上述 86 病种指南的第 11 章 + 专家共识 |
| 没有 NMPA 批件原件 | 只有医保申报材料里的转述；批件号 HJ20240071 未向 NMPA 原件核对 |
| 没有 FDA 批件原件 | 只有二次来源（批准史页 / 厂商公告） |
| 没有 Orphanet 条目页正文 | `orpha.net` 的疾病页对脚本返回 JS 挑战页（5 351 B，标题「Vérification de la connexion…」），**未取得内容，故全仓不引用 Orphanet** |
| 没有 ICD-11 编码 | 未取得 WHO 原件，不猜 |
| 没有真实患者/家属访谈 | **0 访谈**，见 `docs/USER-RESEARCH.md` §0 |
| 没有中文版发育里程碑常模 | 本仓不引用任何"发育商/量表评分"，因此也不需要常模；这是刻意的边界，不是缺口 |

## 3. 实测记录（2026-11-25，本机执行）

```
HEAD/GET 实测（PowerShell Invoke-WebRequest，UA 为 Chrome/131）：
https://www.gov.cn/zhengce/zhengceku/202507/P020250710595668350272.pdf  200  application/pdf  15 611 195 B
https://www.nhsa.gov.cn/attach/Ypsn2025/YPSW202500423/YPSW202500423.pdf 200  application/pdf   1 808 726 B
https://pmc.ncbi.nlm.nih.gov/articles/PMC9251467/                       200  (HTML)
https://www.ncbi.nlm.nih.gov/books/NBK602610/                           200  (HTML)
https://pmc.ncbi.nlm.nih.gov/articles/PMC9788833/                       200  (HTML)
https://www.orpha.net/en/disease/detail/505652                          200  text/html 5 351 B → JS 挑战页，判为不可用
https://www.nhc.gov.cn/yzygj/c100068/202309/f82fb440d84e4414b3609df76bc6001d.shtml  412（反爬）
https://english.wcjm.org/article/10.7507/2096-0247.202408008             403（反爬）

ClinicalTrials.gov API v2（当日）：
query.cond=CDKL5                                  → totalCount 103
+ AREA[Phase]PHASE1                               → 13
+ AREA[Phase]PHASE2                               → 19
+ AREA[Phase]PHASE3                               → 27
+ AREA[Phase]PHASE4                               → 5
+ AREA[Phase]EARLY_PHASE1                         → 1
```

> 说明：412 / 403 记「未取得原件」，不记「死链」—— 浏览器里可能正常打开，脚本被拦是另一回事。
> 这一条口径与 36 号 §2.5 的 `L11` 一致（403/429/5xx 报 WARN，不算通过，需人工点开）。
