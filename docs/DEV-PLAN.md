# DEV-PLAN · 小激酶宝 Cdkl5Pal（CDKL5 缺乏症 R3 #11 家长代记工作台 · Issue #143 续建）

> **阶段定位**：M0–M2 已有孵化仓接管续建 → M3–M7 生产级工作台全量落地
> **上游继承**：保留既有 G1 草案（[BRIEF.md](./BRIEF.md)、[SPEC.md](./SPEC.md)、[SCHEMA.md](./SCHEMA.md)、[DIFF-MATRIX.md](./DIFF-MATRIX.md)）与 `prototypes/v0.1/` 原型精华（发作与呼吸/睡眠分轨记录无合计、发育里程碑三态不出发育商、视觉注视与手功能两栏并置联动、疾病概要四段同源）。
> **生产基线**：对齐 `alagille-workbench` / `vte-workbench` 架构（25 张 SQLite 表 · 9 大指标分组共 28 项指标 · 双患儿家长代记 Demo 画像 · `npm test` 16/16 + `npm run check` 25/25）。

---

## 1. 核心工程标识与边界约定

| 标识项 | 约定值 | 说明 |
|---|---|---|
| `API_PREFIX` | `'cdkl5'` | `/api/cdkl5/*` 全部后端路由前缀 |
| `PLUGIN_ID` | `'cdkl5-main'` | DSH 插件注册主 ID（`dsh/index.js`） |
| `DB_FILE` | `'cdkl5_workbench.sqlite'` | 本地 SQLite 数据库文件名 |
| `window.CDKL5_APP` | 全局命名空间 | 前端单页应用挂载对象 |
| 品牌名称 | **小激酶宝 Cdkl5Pal** | 原占位名小癫宝 CdklPal 已正式追认升级，面向患儿家长代记主体 |

### 家长代记视角与三层信息边界（继承 `docs/SPEC.md §4` 与 `docs/DIFF-MATRIX.md`）
1. **代记主体（Caregiver-Proxy）**：CDD 患儿因早发难治性癫痫与全面发育迟缓无法自主操作，由代记家长（如林妈妈、陈爸爸）记录日常发作、处方执行、喂养与观察原文。
2. **严格坚守三层信息边界（只做第 ① 层记录与第 ② 层解释，零第 ③ 层主观判断）**：
   - **CDKL5 X连锁基因档案**：仅原样抄录基因检测报告原文（变异外显子、c.DNA/p.蛋白位点、突变类型如错义/无义/移码/大片段缺失、遗传方式及亲代验证状态），不做任何致病性重新分类或推断。
   - **早发癫痫与发作日志分轨**：记录发作类型（痉挛、强直、肌阵挛、局灶性等家长原话）、持续秒数、是否睡眠中、是否有视频及丛集状态；**发作与呼吸/夜醒严格分轨，绝不做任何合并与相加**。
   - **加奈索龙（Ganaxolone）与抗癫痫药（AEDs）照处方抄录**：记录加奈索龙口服混悬液、左乙拉西坦、氯巴占、托吡酯等服药时间、依从率与嗜睡/镇静耐受观察，**严禁给出调药、加减量或停药建议**。
   - **生酮饮食血酮（BHB）与代谢监测**：记录晨起血 β-羟丁酸（BHB）、微量血糖与尿酮，配合临床常规生酮目标区间（2.0–4.0 mmol/L）并置呈现，不做疗效优劣判读。
   - **脑电图 EEG 检查随访**：抄录视频脑电监测报告原文（背景波慢化、多灶性棘慢波、发放指数 SWI、高度失律状态），不替代神经电生理专科医生读图。
   - **皮质性视觉损伤 CVI 与视觉注视**：家长代记标准距离人脸/高对比红球单次最长注视秒数与 0–2 级追视口径，与视知觉康复训练打卡联动，不作视力诊断。
   - **CDD 特异性运动发育里程碑**：三态清单（已获得 / 未获得 / 丢失）事实记录抬头、翻身、独坐、扶站及目的性抓握与绞拧刻板动作，**严禁系统给出任何发育商（DQ/IQ）估算或严重程度总分**。
   - **胃造瘘（PEG）与生长营养**：区分 2 岁前卧位身长与 2 岁后站位身高可比组，追踪年龄别身长/体重 Z-score 及胃造瘘管饲营养液量。
   - **睡眠与呼吸事件独立轨道**：夜间觉醒次数与叹气样呼吸/过度换气独立追踪，不设综合总评评分。

---

## 2. 9 大指标分组与 28 项指标规格（`METRIC_GROUPS` + `METRIC_DEFS`）

全站指标卡（3D 翻面卡）与一图秀（多指标时间轴）共享同一份 `METRIC_GROUPS` 与 `METRIC_DEFS`：

| 组别 Key | 组名 | 包含指标 Key（共 28 项，含 3 项 `chartMode: 'dots'`） | 临床与家长代记说明 |
|---|---|---|---|
| `1. seizure_logs` | 1. 早发癫痫与发作日志（Seizure Logs & Clusters） | `SEIZURE_DAILY_FREQ` (次/天, curve)、`SEIZURE_DURATION_SEC` (秒, curve)、`SEIZURE_CLUSTER_SEVERITY_GRADE` (级 0–3, **`dots`**)、`SEIZURE_FREE_DAYS_MONTH` (天/月, curve) | 每日临床发作次数、单次持续秒数、发作丛集分级与每月无发作天数追踪 |
| `2. ganaxolone_aeds` | 2. 加奈索龙与抗癫痫药依从及耐受（Ganaxolone & AEDs Adherence） | `GANAXOLONE_ADHERENCE_PCT` (%, curve)、`AED_COMBINED_COUNT` (种, curve)、`SOMNOLENCE_SEDATION_GRADE` (级 0–3, curve) | 加奈索龙口服混悬液服药依从率、联合抗发作药种数与日间嗜睡/过度镇静耐受 |
| `3. ketogenic_bhb` | 3. 生酮饮食与血酮代谢监测（Ketogenic Diet & BHB） | `BLOOD_BHB_LEVEL` (mmol/L, curve)、`BLOOD_GLUCOSE_FASTING` (mmol/L, curve)、`URINE_KETONE_LEVEL` (级 0–4, curve) | 晨起血 β-羟丁酸（BHB）、空腹血糖与尿酮试纸定性 |
| `4. eeg_features` | 4. 脑电图 EEG 放电与电学特征随访（EEG Background & Discharges） | `EEG_SPIKE_WAVE_INDEX` (%, curve)、`EEG_HYPSARRHYTHMIA_FLAG` (分 0/1, curve) | 睡眠/清醒期多灶棘慢波发放指数（SWI %）与高度失律异常放电标记 |
| `5. cvi_visual_fixation` | 5. 皮质性视觉损伤 CVI 与视觉注视（CVI & Visual Fixation） | `CVI_VISUAL_FIXATION_GRADE` (级 0–4, **`dots`**)、`GAZE_DURATION_SEC` (秒, curve)、`VISUAL_TRACKING_SCORE` (级 0–2, curve) | 皮质盲视觉注视分级、人脸单次注视秒数与水平/垂直移动物追视反应 |
| `6. motor_milestones_cdd` | 6. CDD 特异性运动发育里程碑（Motor Milestones & CDD Scale） | `MOTOR_MILESTONE_CDD_GRADE` (级 0–4, **`dots`**)、`HAND_PURPOSEFUL_GRASP` (级 0–3, curve)、`HAND_STEREOTYPY_MIN` (分钟/天, curve) | CDD 运动功能里程碑分级、目的性抓握手功能与手部拍打绞拧刻板动作每日累计时间 |
| `7. peg_growth_nutrition` | 7. 胃造瘘喂养与生长发育营养（Gastrostomy PEG & Growth） | `HEIGHT_CM` (cm, curve)、`WEIGHT_KG` (kg, curve)、`HAZ_ZSCORE` (SD, curve)、`WAZ_ZSCORE` (SD, curve)、`PEG_TUBE_FEED_ML` (mL/天, curve) | 卧位身长/站位身高拆组、体重、年龄别 Z-score 与 PEG 胃造瘘管饲液量 |
| `8. sleep_breathing_obs` | 8. 睡眠障碍与过度换气/呼吸事件（Sleep & Breathing Disruption） | `NIGHT_WAKING_COUNT` (次/夜, curve)、`TOTAL_SLEEP_HOURS` (小时/天, curve)、`BREATHING_EVENT_FREQ` (次/周, curve) | 夜间异常哭醒次数、全天总睡眠时长与过度换气/叹气样呼吸事件每周频次 |
| `9. rehab_caregiver_qol` | 9. 康复训练打卡与照护者负荷（Rehab & Caregiver QoL） | `REHAB_WEEKLY_SESSIONS` (次/周, curve)、`CAREGIVER_SLEEP_HOURS` (小时/夜, curve) | 物理治疗 PT/作业治疗 OT/视知觉康复每周打卡次数与代记家长夜间连续睡眠时长 |

> **3 项强制 `chartMode: 'dots'` 离散散点指标**：
> 1. `SEIZURE_CLUSTER_SEVERITY_GRADE`（癫痫发作丛集分级）：
>    - 0 级：无丛集发作（散发单次发作，发作间歇充分清醒）
>    - 1 级：偶发轻度丛集（24 小时内聚集发作 ≤2 次，能自然恢复）
>    - 2 级：典型发作丛集（24 小时内丛集 3–5 次，间期嗜睡或不完全清醒）
>    - 3 级：密集丛集 / 癫痫持续状态先兆（短时间内频发呈串，需备咪达唑仑等急救干预）
> 2. `CVI_VISUAL_FIXATION_GRADE`（皮质盲视觉注视分级）：
>    - 0 级：无有效注视与对光反应
>    - 1 级：仅在强光或高对比光影刺激下短暂瞬目或凝视
>    - 2 级：对人脸或高对比红球短暂注视 1–3 秒，伴偏头注视
>    - 3 级：可稳定注视人脸 3 秒以上，并能水平追视短距离
>    - 4 级：持续稳定注视人脸，并能跨越中线水平及垂直追视
> 3. `MOTOR_MILESTONE_CDD_GRADE`（CDD 特异性运动发育里程碑分级）：
>    - 0 级：头颈完全无力，无任何俯卧抬头动作
>    - 1 级：俯卧位能短暂抬头数秒，被动扶抱颈部稍能竖立
>    - 2 级：辅助躯干支撑下可维持坐姿，但无法独坐
>    - 3 级：可稳定独坐、可自主翻身，可尝试用四肢爬行或转体
>    - 4 级：可扶物站立或在成人辅助下迈步转移

---

## 3. 25 张 SQLite 表结构规划（0 主观判断列）

严格遵循 `vte-workbench` 25 表范式与 `docs/SCHEMA.md` 规范，**绝不设立 `severity` / `score` / `overall` / `diagnosis` / `risk` / `recommendation` 等第 ③ 层主观判断列**：

1. `subjects` — 患儿档案主表（含化名、性别、出生年月、确诊日期、代记家长称谓、`cdkl5_variant_raw`）
2. `section_titles` — 看板/页签自定义标题配置
3. `metric_defs` — 指标目录定义表（与 `METRIC_DEFS` 28 项同步）
4. `metric_group_titles` — 9 大指标分组目录表
5. `seizure_logs` — 癫痫发作日志表（时间、发作类型原话、持续秒数、是否睡眠中、是否有录像、丛集标记、记录人）
6. `cdkl5_genetic_profiles` — CDKL5 基因检测档案表（外显子、c.DNA 位点、p.蛋白突变、突变类型如错义/移码/截短、遗传方式、亲代验证状态）
7. `ganaxolone_aed_logs` — 加奈索龙与抗癫痫药物服药、漏服及嗜睡/镇静反应耐受记录表
8. `ketogenic_diet_logs` — 生酮饮食执行与代谢监测表（血酮 BHB、微量血糖、尿酮、生酮比例 3:1 或 4:1、配方代餐）
9. `eeg_exam_screen_logs` — 脑电图 EEG 检查与电生理报告摘要表（检查日期、机构、背景波、发作间期放电、SWI 指数、高度失律标记、原文摘要）
10. `cvi_vision_screen_logs` — 皮质盲 CVI 视觉注视、追视与眼科裂隙灯/眼底检查记录表
11. `motor_milestone_logs` — CDD 特异性运动里程碑、抓握与刻板动作随访表（三态、观察原话）
12. `gastrostomy_nutrition_logs` — 胃造瘘 PEG 管饲喂养、每日热卡、身长/身高、体重与 Z-score 表
13. `sleep_breathing_logs` — 睡眠异常觉醒与过度换气/叹气样呼吸事件独立记录表
14. `rehab_training_logs` — 物理治疗 PT、作业治疗 OT、视知觉康复训练打卡记录表
15. `feelings_logs` — 家长每日照护感受、情绪原话与家庭照护负担事实记录表
16. `visit_prep_items` — 复诊准备清单表（携带资料、待问医生问题、既往用药摘要、导出状态）
17. `trials_matches` — CDD 新药临床研究粗筛与拓展适应症对照表（加奈索龙扩展、AAV 基因治疗等硬性排除条件粗筛）
18. `viewpoints` — 国家卫健委指南（第 11 章）与国际共识观点表
19. `reports` — 复诊前一键生成摘要与打印报告快照表
20. `hospitals` — 罕见病/儿科神经/发育行为就诊医院与专家团队台账表
21. `documents` — 基因报告、EEG 图谱、出院小结、影像原始报告文件索引表
22. `meds` — 照处方抄录的药物台账表（加奈索龙、左乙拉西坦、氯巴占、托吡酯等）
23. `import_batches` — 文档解析导入批次表
24. `import_candidates` — 解析候选事实表
25. `app_setting` — 应用设置表（主题、字号、减少动效、当前激活患儿 ID）

---

## 4. 双患儿家长代记 Demo 画像规格

| 维度 | 画像 A：**林小希**（幼儿期新确诊 · 加奈索龙联合生酮起始） | 画像 B：**陈小诺**（学龄期长期多发发作 · 胃造瘘与技能退化） |
|---|---|---|
| **患儿基本信息** | 女，2 岁 3 个月（确诊 8 个月），代记者：林妈妈 | 女，8 岁 6 个月（确诊 7 年 4 个月），代记者：陈爸爸 |
| **CDKL5 基因档案** | `CDKL5` Xp22.13 外显子 5 移码缺失 `c.163_164delCT (p.Leu55fs*20)`（致病变异，双亲验证未见，新生变异 de novo） | `CDKL5` Xp22.13 外显子 12 无义突变 `c.1180C>T (p.Arg394*)`（致病截短变异，母源验证未携带，de novo） |
| **癫痫发作与脑电** | 婴儿期 6 周起病，婴儿痉挛与局灶强直；每日发作 2–4 次，单次 15–30 秒；发作丛集分级 1 级；EEG 示多灶棘慢波，高度失律改善中 | 局灶继发全面强直-阵挛伴多发肌阵挛发作丛集（分级 2–3 级，备咪达唑仑鼻喷）；每月无发作天数 0–2 天；EEG 弥漫性慢波背景伴全导尖棘慢波 |
| **药物与生酮代谢** | 加奈索龙口服混悬液（ZTALMY 18 mg/kg/d 分 3 次）+ 左乙拉西坦；联合 3:1 经典生酮饮食辅治，晨起血酮 BHB 2.4–3.2 mmol/L，轻度嗜睡可唤醒 | 加奈索龙维持治疗 + 氯巴占 + 托吡酯三联维持；改良 Atkins 饮食维持，血酮 BHB 1.2–2.0 mmol/L，日间中度镇静 |
| **皮质盲 CVI 与视觉** | CVI 注视分级 2 级，人脸注视约 3–5 秒，水平小范围缓慢追视（1 级）；视知觉刺激打卡每周 3 次 | 重度 CVI（分级 1 级，仅强光高对比有闪烁感注视反应约 1 秒，无有效追视 0 级）；视知觉刺激仅弱光反应 |
| **运动里程碑与手功能** | CDD 里程碑分级 1 级（俯卧短暂抬头，扶坐摇晃无法独坐）；触碰握物（抓握 1 级）；手部搓揉刻板动作约 20 分钟/日 | 里程碑退化/丧失（曾于 3 岁能扶站，现已退化，分级 0 级，四肢肌张力低下伴下肢挛缩倾向）；无自主抓握 0 级；拍手/绞拧刻板动作 70–90 分钟/日 |
| **胃造瘘与生长营养** | 经口小口喂养辅以增稠剂，无胃造瘘；卧位身长 84.5 cm（HAZ -1.8 SD），体重 10.8 kg（WAZ -1.6 SD） | 已行经皮内镜下胃造瘘（PEG），每日匀速管饲营养液 1200 mL；站位身高 116 cm（HAZ -2.8 SD），体重 18.2 kg（WAZ -2.5 SD） |
| **呼吸与睡眠** | 偶有刚醒时憋气（呼吸事件 1–2 次/周）；夜醒 2–3 次，全天总睡眠 11 小时；代记家长夜间睡眠 6 小时 | 叹气样过度换气与深大呼吸事件每周 6–10 次；夜醒 4–6 次伴哭闹磨牙，总睡眠 7.5–8.5 小时，代记家长连续睡眠 <4 小时 |
| **复诊与准备清单** | 下次复诊：儿童神经内科门诊（加奈索龙评估 + 视频脑电复查）；携带发作录像与血酮日志 | 下次复诊：儿童癫痫多学科联合门诊（MDT：神经+营养造瘘+呼吸管理）；携带近 3 个月丛集日志与造瘘管护理记录 |

---

## 5. M3–M7 实施与验收里程碑

1. **M3（Schema & Seed）**：落地 `schema/0001_initial.sql` 与 `schema/schema.sql`（25 表逐字节一致，0 主观判断列，SHA-256 登记 `schema/freeze-contract.md`）；`lib/db.mjs` 自动建库与双患儿（林小希、陈小诺）种子数据注入。
2. **M4（后端与插件契约）**：完成 `dsh/index.js`（`PLUGIN_ID = 'cdkl5-main'`、`API_PREFIX = 'cdkl5'`）、`lib/client.js`、`lib/layout.js`、`lib/privacy.mjs`。
3. **M5（前端单页工作台）**：完整迁移并重构 `public/`（看板、9 大指标 3D 翻面卡、一图秀含 3 项 `dots` 散点、发作日志与用药并置、生酮血酮与脑电图台账、CVI 视觉与运动里程碑、胃造瘘与睡眠呼吸、复诊准备与疾病概要）。
4. **M6（测试与门禁）**：迁移 `test/*.test.mjs`（16/16 PASS）与 `npm run check`（25/25 PASS，含 `check-frontend-syntax.mjs` 与 `check-css-classes.mjs` 前置双门禁未定义类 ≤ 2）。
5. **M7（视觉实渲验收）**：运行 `scripts/capture-shots.mjs` 生成 `docs/shots/01-dashboard-overview.png`、`02-metrics-cards-flip.png`、`03-timeline-chart.png` 并由 Auditor 使用 `read_file` 亲自审阅。
