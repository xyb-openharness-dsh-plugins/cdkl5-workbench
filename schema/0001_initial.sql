/* CDKL5 缺乏症（CDD · 罕见病 R3 #11 · 小激酶宝 Cdkl5Pal）规范化数据模型（schema.sql / 0001_initial）
 *
 * 家族四条契约：
 *   1. 看法恒不为结论（viewpoints 只是患儿家长/家属视角记录，无 is_conclusion 列）；
 *   2. 显式 null ≠ 0：未知日期、缺失测量值一律 NULL，不用空串或 0 冒充；
 *   3. 更正只新增版本，不覆盖（事实表带 ver 与 superseded_by，历史行保留）；
 *   4. 事实四层不合并（原始文件 / 导入候选 / 核对事实 / 指标观测分表存放）。
 *
 * CDKL5 缺乏症（CDD）数据层红线（0 判读列）：
 *   A. 全库不设任何判读类、推算类或入选资格类列名；
 *   B. CDKL5 (Xp22.13) 基因变异、脑电图 EEG 报告、发作与呼吸/夜醒分轨原话照录，工作台绝不推算或合并总分；
 *   C. 9 大分组 28 项核心指标（含 SEIZURE_CLUSTER_SEVERITY_GRADE / CVI_VISUAL_FIXATION_GRADE / MOTOR_MILESTONE_CDD_GRADE 离散散点）仅存客观测量值与自带参考区间；
 *   D. 临床试验匹配仅存核对项数（matched_count / checked_count / unknown_count），pct 读时计算；
 *   E. 私密记录三出口隔离：所有含隐私敏感风险的表均设 is_private（feelings_logs 缺省为 1），
 *      读模型看板摘要 / 复诊导出 / AI 上下文三出口共用同一 filterPublicRecords() 强制排除 is_private=1。
 */

PRAGMA foreign_keys = ON;

/* ---------- 一、档案与页面目录（4） ---------- */

CREATE TABLE IF NOT EXISTS subjects (
  profile_key   TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  age_years     INTEGER,
  meta          TEXT,            -- 侧栏第二行（如 2岁3个月女 · CDKL5移码缺失 · 加奈索龙+生酮饮食 · 林妈妈代记）
  headline      TEXT,            -- 看板顶部家长代记客观事实摘要
  anchor_date   TEXT,            -- 基因确诊或多学科随访锚点（YYYY-MM-DD，无则 NULL）
  anchor_label  TEXT,            -- 如「CDKL5 基因确诊与加奈索龙/生酮随访起点」
  action_plan   TEXT,            -- 医生行动计划【原话照录】，界面不生成；无则 NULL
  dash_keys     TEXT,            -- JSON 数组：看板快捷卡键序
  created_on    TEXT,
  is_demo       INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS section_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  key         TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, key)
);

CREATE TABLE IF NOT EXISTS metric_defs (
  key           TEXT PRIMARY KEY,
  title         TEXT NOT NULL,
  category      TEXT NOT NULL,   -- 9大随访分组 key
  unit          TEXT NOT NULL,
  decimals      INTEGER NOT NULL DEFAULT 1,
  chart_mode    TEXT NOT NULL DEFAULT 'curve', -- curve（连续曲线） / dots（离散散点，不连折线）
  change_mode   TEXT NOT NULL DEFAULT 'pct',   -- pct / abs
  color         TEXT NOT NULL,
  ctcae_term    TEXT,            -- 关联 NHC 2025 / GeneReviews / 国际共识监测条目，无则 NULL
  note          TEXT,
  ord           INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS metric_group_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  category    TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, category)
);

/* ---------- 二、核心化验与监测指标（1） ---------- */

CREATE TABLE IF NOT EXISTS lab_results (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  metric_key    TEXT NOT NULL REFERENCES metric_defs(key),
  measured_on   TEXT,            -- YYYY-MM-DD，未知则 NULL
  care_phase    TEXT,            -- 确诊基线 / 加奈索龙滴定第4周 / 生酮稳定第8周 / 第4个月复查 / 最近联合门诊
  value         REAL,            -- 数值型测量值
  value_text    TEXT,            -- 补充文本
  unit          TEXT,
  ref_low       REAL,            -- 报告自带参考下限
  ref_high      REAL,            -- 报告自带参考上限
  method        TEXT,            -- 发作日志周汇算 / 血酮仪 / 视频脑电图 / 家属标准条件计时 / 门诊测量
  org           TEXT,            -- 儿科神经/眼科/营养机构或「家长代记」
  report_id     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  note          TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 三、CDKL5 缺乏症（CDD）家长代记专属临床实体（7） ---------- */

/* 1. CDKL5 (Xp22.13) X 连锁基因检测档案与临床表型原话照录 */
CREATE TABLE IF NOT EXISTS cdkl5_genetic_profiles (
  id                       INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key              TEXT NOT NULL REFERENCES subjects(profile_key),
  specimen_date            TEXT,            -- 基因检测/临床建档报告日期
  gene_variant_text        TEXT NOT NULL,   -- CDKL5 外显子、c.DNA 位点与氨基酸改变原话照录
  cdkl5_domain_text        TEXT NOT NULL,   -- 变异类型（移码/无义/错义/缺失）与激酶催化域/C端位置原话（工作台绝不推算）
  inheritance_origin_text  TEXT,            -- 新生变异 (de novo) / 双亲外周血 Sanger 验证与生殖细胞嵌合咨询原话
  epilepsy_onset_text      TEXT,            -- 早发癫痫起病周龄、三阶段病程演变与发作形态病历原话
  cvi_baseline_text        TEXT,            -- 皮质性视觉受损（CVI）、眼神注视与追视评估基线原话
  motor_autonomic_text     TEXT,            -- 广泛肌张力低下、运动里程碑三态、手部刻板动作与睡眠/呼吸/胃造瘘原话
  genetics_org             TEXT,
  report_ref               TEXT,
  is_private               INTEGER NOT NULL DEFAULT 0,
  ver                      INTEGER NOT NULL DEFAULT 1,
  superseded_by            INTEGER,
  created_on               TEXT
);

/* 2. 加奈索龙（Ganaxolone）、抗癫痫药（AEDs）、生酮饮食与康复干预历程（同步一图秀泳道） */
CREATE TABLE IF NOT EXISTS ganaxolone_aed_logs (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key      TEXT NOT NULL REFERENCES subjects(profile_key),
  course_kind      TEXT NOT NULL,     -- ganaxolone_oral_suspension / aed_combination_regimen / ketogenic_diet_therapy / cvi_motor_rehab_program / peg_gastrostomy_nutrition / other
  title            TEXT NOT NULL,     -- 简短标签（用于一图秀泳道）
  regimen_text     TEXT,              -- 照处方抄录的完整医嘱或何时改/改成什么/家长原话原因
  start_date       TEXT NOT NULL,
  end_date         TEXT,              -- NULL 表示进行中
  adherence_pct    REAL,              -- 家长代记服药/方案执行率（%）
  aed_count        INTEGER,           -- 同期联合抗发作药物种数
  sedation_note    TEXT,              -- 日间嗜睡/镇静、随餐摇匀执行及耐受观察原话
  status_text      TEXT,              -- 进行中 / 已完成 / 长期维持中
  org              TEXT,
  note             TEXT,
  is_private       INTEGER NOT NULL DEFAULT 0,
  ver              INTEGER NOT NULL DEFAULT 1,
  superseded_by    INTEGER,
  created_on       TEXT
);

/* 3. 早发难治性癫痫发作日志（与呼吸/睡眠事件严格分轨，绝不合并总分） */
CREATE TABLE IF NOT EXISTS seizure_logs (
  id                       INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key              TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on                TEXT NOT NULL,
  time_of_day              TEXT,            -- 发生时刻（如 07:50 / 19:40）
  seizure_verbatim_text    TEXT NOT NULL,   -- 家长原话描述（如 全身一紧眼睛右上翻 / 成串点头痉挛，不设医学分型下拉）
  seizure_daily_freq       REAL,            -- 当日临床发作次数（次/天）
  seizure_duration_sec     INTEGER,         -- 单次发作平均或最长持续秒数（秒）
  seizure_cluster_level    INTEGER,         -- 癫痫发作丛集分级（0–3 离散节点）
  seizure_free_days_month  INTEGER,         -- 近30天无发作天数（天/月）
  wake_sleep_state         TEXT,            -- 清醒期 / 睡眠期 / 刚醒时
  video_rescue_note        TEXT,            -- 是否已拍视频及急救备药（如咪达唑仑鼻喷）执行原话
  recorder_name            TEXT,            -- 代记家长（林妈妈 / 陈爸爸）
  org                      TEXT,
  note                     TEXT,
  is_private               INTEGER NOT NULL DEFAULT 0,
  ver                      INTEGER NOT NULL DEFAULT 1,
  superseded_by            INTEGER
);

/* 4. 生酮饮食血酮（BHB）代谢监测与视频脑电图（EEG）随访日志 */
CREATE TABLE IF NOT EXISTS ketogenic_diet_logs (
  id                       INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key              TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on                TEXT NOT NULL,
  diet_ratio_text          TEXT,            -- 生酮饮食比例或方案（如 3:1 经典生酮 / 改良 Atkins 饮食）
  blood_bhb_mmol           REAL,            -- 晨起指尖血 β-羟丁酸 BHB（mmol/L）
  blood_glucose_mmol       REAL,            -- 同期空腹微量血糖（mmol/L）
  urine_ketone_level       INTEGER,         -- 尿酮试纸定性（0–4 级）
  eeg_spike_wave_index     REAL,            -- 视频脑电图棘慢波发放指数 SWI（%）
  eeg_hypsarrhythmia_flag  INTEGER,         -- 脑电图高度失律标记（0=未见 / 1=报告提示存在）
  eeg_report_verbatim      TEXT,            -- 脑电图背景波与发作间期放电报告原文照录
  org                      TEXT,
  note                     TEXT,
  is_private               INTEGER NOT NULL DEFAULT 0,
  ver                      INTEGER NOT NULL DEFAULT 1,
  superseded_by            INTEGER
);

/* 5. 皮质性视觉受损（CVI）视觉注视、追视与视知觉康复观察日志（独立视觉栏） */
CREATE TABLE IF NOT EXISTS cvi_vision_screen_logs (
  id                       INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key              TEXT NOT NULL REFERENCES subjects(profile_key),
  assessed_on              TEXT NOT NULL,
  timepoint_label          TEXT NOT NULL,   -- baseline / week_4 / week_8 / month_4 / recent_visit
  cvi_fixation_level       INTEGER,         -- 皮质盲 CVI 视觉注视分级（0–4 离散节点）
  gaze_duration_sec        REAL,            -- 单次最长人脸/红球注视秒数（家属计时）
  visual_tracking_score    INTEGER,         -- 水平/垂直追视观察口径（0–2 级）
  observe_condition_text   TEXT,            -- 观察当时条件（如 室内自然光 · 距离40cm · 安静未发作）
  cvi_rehab_link_note      TEXT,            -- 关联的视知觉刺激训练打卡条数与眼科报告原文
  lab_org                  TEXT,
  note                     TEXT,
  is_private               INTEGER NOT NULL DEFAULT 0,
  ver                      INTEGER NOT NULL DEFAULT 1,
  superseded_by            INTEGER,
  created_on               TEXT
);

/* 6. CDD 特异性运动发育里程碑（已获得/未获得/丢失三态，0 发育商）、手功能与刻板动作日志 */
CREATE TABLE IF NOT EXISTS motor_milestone_logs (
  id                       INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key              TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on                TEXT NOT NULL,
  motor_cdd_level          INTEGER,         -- CDD 特异性运动发育里程碑分级（0–4 离散节点）
  hand_purposeful_grasp    INTEGER,         -- 有目的性抓握观察口径（0–3 级）
  hand_stereotypy_min      REAL,            -- 手部拍打/绞拧/搓揉刻板动作每日累计估算（分钟/天）
  milestone_tristate_note  TEXT,            -- 12项发育里程碑三态（已获得/未获得/丢失）及丢失日期与家长原话
  rehab_weekly_sessions    INTEGER,         -- 每周 PT/OT/视知觉康复训练打卡次数（次/周）
  hand_condition_note      TEXT,            -- 手功能观察当时条件（坐位支撑/玩具位置/是否服药后）与训练联动条数
  org                      TEXT,
  note                     TEXT,
  is_private               INTEGER NOT NULL DEFAULT 0,
  ver                      INTEGER NOT NULL DEFAULT 1,
  superseded_by            INTEGER
);

/* 7. 胃造瘘（PEG）喂养生长营养（区分卧位身长/站位身高可比组）与睡眠/呼吸事件独立轨道日志 */
CREATE TABLE IF NOT EXISTS gastrostomy_nutrition_logs (
  id                       INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key              TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on                TEXT NOT NULL,
  height_mode              TEXT NOT NULL,   -- 卧位身长 / 站位身高（不同测量姿态拆成独立可比组）
  height_cm                REAL,            -- 身长或身高（cm）
  weight_kg                REAL,            -- 体重（kg）
  haz_zscore               REAL,            -- 年龄别身长/身高 Z-score（SD）
  waz_zscore               REAL,            -- 年龄别体重 Z-score（SD）
  peg_tube_feed_ml         REAL,            -- 胃造瘘 PEG 每日管饲营养液总量（mL/天，经口喂养记 0）
  night_waking_count       REAL,            -- 夜间异常觉醒/哭醒次数（次/夜，与发作/呼吸分开计数）
  total_sleep_hours        REAL,            -- 全天总睡眠时长（小时/天）
  breathing_event_freq     REAL,            -- 憋气/叹气样呼吸/过度换气事件频次（次/周，与发作绝不相加）
  caregiver_sleep_hours    REAL,            -- 代记家长夜间连续睡眠时长（小时/夜）
  peg_sleep_breath_note    TEXT,            -- 喂养吞咽/造瘘口护理、呼吸轨与睡眠轨家长原话记录
  org                      TEXT,
  note                     TEXT,
  is_private               INTEGER NOT NULL DEFAULT 0,
  ver                      INTEGER NOT NULL DEFAULT 1,
  superseded_by            INTEGER
);

/* ---------- 四、私密感受、复诊准备与临床试验（4） ---------- */

CREATE TABLE IF NOT EXISTS feelings_logs (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  kind          TEXT NOT NULL,   -- feel / caregiver_fatigue / cluster_anxiety / family
  noted_on      TEXT NOT NULL,
  topic         TEXT,            -- 夜间守夜看护丛集发作疲惫 / 看到孩子追视红球3秒的欣慰 / 胃造瘘护理心情
  body          TEXT NOT NULL,
  author        TEXT,            -- 代记家长（林妈妈 / 陈爸爸）
  is_private    INTEGER NOT NULL DEFAULT 1,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

CREATE TABLE IF NOT EXISTS visit_prep_items (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key         TEXT NOT NULL REFERENCES subjects(profile_key),
  item_kind           TEXT NOT NULL, -- question / checklist / reminder
  content             TEXT NOT NULL,
  source_ref          TEXT,          -- 来源说明（如 加奈索龙滴定与血酮复核 / 发作录像与脑电复查 / 胃造瘘与睡眠管理）
  selected_for_export INTEGER NOT NULL DEFAULT 1,
  added_on            TEXT,
  answered_on         TEXT,          -- NULL = 待问
  is_private          INTEGER NOT NULL DEFAULT 0,
  ver                 INTEGER NOT NULL DEFAULT 1,
  superseded_by       INTEGER
);

CREATE TABLE IF NOT EXISTS trials_matches (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key       TEXT NOT NULL REFERENCES subjects(profile_key),
  nct_id            TEXT NOT NULL,
  record_id         TEXT NOT NULL,
  snapshot_date     TEXT NOT NULL,
  tier_label        TEXT NOT NULL, -- 字段都对得上 / 部分对得上 / 需补充信息 / 硬性条件不满足
  matched_count     INTEGER NOT NULL DEFAULT 0,
  checked_count     INTEGER NOT NULL DEFAULT 0,
  unknown_count     INTEGER NOT NULL DEFAULT 0,
  evidence_json     TEXT,
  status_note       TEXT NOT NULL DEFAULT '登记状态，未核实',
  is_saved          INTEGER NOT NULL DEFAULT 0,
  user_track_state  TEXT,          -- 在跟 / 准备问 / 已归档
  saved_on          TEXT,
  note              TEXT,
  UNIQUE (profile_key, nct_id)
);

CREATE TABLE IF NOT EXISTS viewpoints (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  scope         TEXT,
  body          TEXT NOT NULL,
  author        TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 五、资料档案、用药、医院与导入闭环（9） ---------- */

CREATE TABLE IF NOT EXISTS reports (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  report_key    TEXT,
  title         TEXT NOT NULL,
  kind          TEXT,            -- 基因检测 / 视频脑电图EEG / 血酮与代谢生化 / CVI视觉与康复评估
  reported_on   TEXT,
  source_state  TEXT,            -- 原件已登记 / 官方入口 / 未取得原件 / 仅题录
  key_finding   TEXT,            -- 报告原话摘录
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS hospitals (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  dept          TEXT,
  contact       TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS documents (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  doc_type      TEXT,
  doc_date      TEXT,
  state         TEXT,            -- 已登记 / 已核对 / 待核对
  file_path     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS meds (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  schedule_text TEXT,            -- 处方医嘱原文照录
  since_on      TEXT,
  note          TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

CREATE TABLE IF NOT EXISTS profile_facts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  fact_key      TEXT NOT NULL,
  fact_value    TEXT NOT NULL,
  fact_date     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  UNIQUE (profile_key, fact_key, ver)
);

CREATE TABLE IF NOT EXISTS import_batches (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  imported_on   TEXT,
  source_desc   TEXT,
  status        TEXT             -- pending / partial / done / failed
);

CREATE TABLE IF NOT EXISTS import_candidates (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id      INTEGER NOT NULL REFERENCES import_batches(id),
  target_table  TEXT NOT NULL,
  payload       TEXT NOT NULL,
  in_use        INTEGER NOT NULL DEFAULT 0,
  is_private    INTEGER NOT NULL DEFAULT 0,
  review_note   TEXT
);

CREATE TABLE IF NOT EXISTS import_conflicts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id      INTEGER NOT NULL REFERENCES import_batches(id),
  candidate_id  INTEGER REFERENCES import_candidates(id),
  conflict_kind TEXT,            -- duplicate / unit_mismatch / method_mismatch
  detail        TEXT,
  resolved_on   TEXT
);

CREATE TABLE IF NOT EXISTS app_setting (
  key        TEXT PRIMARY KEY,
  value      TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

/* ---------- 六、查询索引 ---------- */

CREATE INDEX IF NOT EXISTS idx_lab_profile_metric ON lab_results(profile_key, metric_key, measured_on);
CREATE INDEX IF NOT EXISTS idx_cdkl5_genetic_profile ON cdkl5_genetic_profiles(profile_key, specimen_date);
CREATE INDEX IF NOT EXISTS idx_ganaxolone_aed_profile ON ganaxolone_aed_logs(profile_key, start_date);
CREATE INDEX IF NOT EXISTS idx_seizure_logs_profile ON seizure_logs(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_ketogenic_diet_profile ON ketogenic_diet_logs(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_cvi_vision_profile ON cvi_vision_screen_logs(profile_key, assessed_on);
CREATE INDEX IF NOT EXISTS idx_motor_milestone_profile ON motor_milestone_logs(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_gastrostomy_nutrition_profile ON gastrostomy_nutrition_logs(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_feelings_profile ON feelings_logs(profile_key, noted_on, is_private);
CREATE INDEX IF NOT EXISTS idx_visits_profile ON visit_prep_items(profile_key, added_on);
CREATE INDEX IF NOT EXISTS idx_trials_profile ON trials_matches(profile_key, is_saved);
