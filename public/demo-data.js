/* 小激酶宝 Cdkl5Pal · CDKL5 缺乏症（CDD · 罕见病 R3 #11）演示数据（prototypes/v0.1 & SQLite 唯一同源种子）
 * 诚实声明：0 患者/家属访谈 · 0 临床审核；以下双患儿家长代记档案（林小希、陈小诺）均为严格对齐 NHC 2025 第11章 / 2022 国际共识 / GeneReviews 的虚构合成随访示例。
 * 保留既有 M0–M2 原型精华：
 *   - DIFF-1 发作 / 呼吸 / 睡眠三轨独立计数，绝不合成"异常事件总数"，发作类型只收家长原话；
 *   - DIFF-2 12 项发育里程碑按"已获得 / 未获得 / 丢失"三态记录，0 发育商（DQ/IQ）、0 严重程度评分；
 *   - DIFF-3 CVI 视觉关注与手功能两栏独立并置，与康复训练打卡条数联动（0 有效率判定）；
 *   - DIFF-4 用药调整照录处方原文与家长原话原因，固定出口「这一句需要问你的医生。」
 */
;(function (global) {
  'use strict'

  var TODAY = '2026-11-28'

  var METRIC_GROUPS = [
    { key: 'seizure_logs', title: '1. 早发癫痫与发作日志' },
    { key: 'ganaxolone_aeds', title: '2. 加奈索龙与抗癫痫药依从及耐受' },
    { key: 'ketogenic_bhb', title: '3. 生酮饮食与血酮代谢监测' },
    { key: 'eeg_features', title: '4. 脑电图 EEG 放电与电学特征随访' },
    { key: 'cvi_visual_fixation', title: '5. 皮质性视觉损伤 CVI 与视觉注视' },
    { key: 'motor_milestones_cdd', title: '6. CDD 特异性运动发育里程碑' },
    { key: 'peg_growth_nutrition', title: '7. 胃造瘘喂养与生长发育营养' },
    { key: 'sleep_breathing_obs', title: '8. 睡眠障碍与过度换气/呼吸事件' },
    { key: 'rehab_caregiver_qol', title: '9. 康复训练打卡与照护者负荷' }
  ]

  var METRIC_DEFS = [
    /* 组 1：早发癫痫与发作日志 */
    {
      key: 'SEIZURE_DAILY_FREQ',
      title: '每日癫痫发作次数（发作轨周均日频）',
      shortTitle: '每日发作次数',
      category: 'seizure_logs',
      unit: '次/天',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#a4443c',
      ctcaeTerm: 'Seizure',
      note: '仅统计家长在发作轨记录的临床发作日均次数；与呼吸事件、夜间觉醒严格分轨，绝不合并相加。'
    },
    {
      key: 'SEIZURE_DURATION_SEC',
      title: '单次发作平均持续时长（家属计时）',
      shortTitle: '发作持续时长',
      category: 'seizure_logs',
      unit: '秒',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#c05621',
      ctcaeTerm: 'Seizure',
      note: '由代记家长当时秒表或手机录像计时；若单次发作 >300 秒（5 分钟）属急诊红旗需立即就医。'
    },
    {
      key: 'SEIZURE_CLUSTER_SEVERITY_GRADE',
      title: '癫痫发作丛集分级（0–3 级）',
      shortTitle: '发作丛集分级',
      category: 'seizure_logs',
      unit: '级',
      decimals: 0,
      chartMode: 'dots',
      discrete: true,
      changeMode: 'abs',
      color: '#9b2c2c',
      ctcaeTerm: 'Seizure cluster',
      note: '离散散点（0–3 级）：0=无丛集散发 · 1=偶发轻度丛集(≤2次/24h) · 2=典型发作丛集(3-5次/24h) · 3=密集丛集/持续状态先兆需急救预案。'
    },
    {
      key: 'SEIZURE_FREE_DAYS_MONTH',
      title: '每月无发作天数（近 30 天统计）',
      shortTitle: '月无发作天数',
      category: 'seizure_logs',
      unit: '天/月',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#2f855a',
      ctcaeTerm: null,
      note: '指南记载大多数 CDD 患儿每日均有发作；记录近 30 天内全天 0 次发作的天数供神经内科复诊对照。'
    },

    /* 组 2：加奈索龙与抗癫痫药依从及耐受 */
    {
      key: 'GANAXOLONE_ADHERENCE_PCT',
      title: '加奈索龙（Ganaxolone）口服混悬液医嘱执行率',
      shortTitle: '加奈索龙执行率',
      category: 'ganaxolone_aeds',
      unit: '%',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#2b5b84',
      ctcaeTerm: null,
      note: '周期内按处方随餐摇匀完成每日 3 次（TID）给药的百分比；仅记录执行事实，不提供加减量建议。'
    },
    {
      key: 'AED_COMBINED_COUNT',
      title: '同期在服抗癫痫发作药物种数',
      shortTitle: '在服抗发作药',
      category: 'ganaxolone_aeds',
      unit: '种',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#3b76a8',
      ctcaeTerm: null,
      note: '按处方原样登记当前同时在服的抗癫痫发作药物种类数，配伍调整由小儿神经内科主诊医生决定。'
    },
    {
      key: 'SOMNOLENCE_SEDATION_GRADE',
      title: '日间嗜睡与镇静耐受观察口径（0–3 级）',
      shortTitle: '日间嗜睡分级',
      category: 'ganaxolone_aeds',
      unit: '级',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#5a6fa8',
      ctcaeTerm: 'Somnolence',
      note: '0=日间清醒如常 · 1=服药后轻度困倦易唤醒 · 2=日间明显嗜睡影响训练进食 · 3=重度镇静难以唤醒需即刻返诊。'
    },

    /* 组 3：生酮饮食与血酮代谢监测 */
    {
      key: 'BLOOD_BHB_LEVEL',
      title: '晨起指尖血 β-羟丁酸（血酮 BHB）',
      shortTitle: '晨起血酮BHB',
      category: 'ketogenic_bhb',
      unit: 'mmol/L',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#0f766e',
      ctcaeTerm: null,
      note: '生酮饮食随访常规监测范围 1.5–4.0 mmol/L（经典生酮目标常 2.0–4.0 mmol/L）；同款血酮仪晨起空腹测量。'
    },
    {
      key: 'BLOOD_GLUCOSE_FASTING',
      title: '同期空腹微量血糖',
      shortTitle: '空腹微量血糖',
      category: 'ketogenic_bhb',
      unit: 'mmol/L',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#0d9488',
      ctcaeTerm: 'Hypoglycemia',
      note: '生酮饮食期同步监测空腹血糖（常 3.3–5.0 mmol/L），防范低血糖（<2.8 mmol/L）或生酮过度酸中毒。'
    },
    {
      key: 'URINE_KETONE_LEVEL',
      title: '晨尿酮体试纸定性（0–4 级）',
      shortTitle: '晨尿酮体定性',
      category: 'ketogenic_bhb',
      unit: '级',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#14b8a6',
      ctcaeTerm: null,
      note: '0=阴性(-) · 1=微量(±) · 2=+(轻度) · 3=++(中度) · 4=+++及以上；家庭日常无创筛查辅助血酮 BHB。'
    },

    /* 组 4：脑电图 EEG 放电与电学特征随访 */
    {
      key: 'EEG_SPIKE_WAVE_INDEX',
      title: '视频脑电图睡眠期棘慢波发放指数（SWI）',
      shortTitle: '脑电SWI指数',
      category: 'eeg_features',
      unit: '%',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#6b46c1',
      ctcaeTerm: null,
      note: '原样抄录视频脑电图（VEEG）报告中非快速眼动睡眠期棘慢波占时百分比，不替代神经电生理专科判读。'
    },
    {
      key: 'EEG_HYPSARRHYTHMIA_FLAG',
      title: '脑电图高度失律/多灶性爆发报告标记（0–1）',
      shortTitle: '高度失律标记',
      category: 'eeg_features',
      unit: '分',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#805ad5',
      ctcaeTerm: null,
      note: '0=脑电报告未见高度失律 · 1=脑电报告原文记载存在高度失律或改良高度失律背景。'
    },

    /* 组 5：皮质性视觉损伤 CVI 与视觉注视 */
    {
      key: 'CVI_VISUAL_FIXATION_GRADE',
      title: '皮质盲 CVI 视觉注视分级（0–4 级）',
      shortTitle: 'CVI视觉注视分级',
      category: 'cvi_visual_fixation',
      unit: '级',
      decimals: 0,
      chartMode: 'dots',
      discrete: true,
      changeMode: 'abs',
      color: '#1e4263',
      ctcaeTerm: 'Visual impairment',
      note: '离散散点（0–4 级）：0=无有效注视 · 1=仅强光高对比短暂凝视 · 2=人脸/红球注视1-3秒 · 3=稳定注视>3秒并短距追视 · 4=持续注视并跨中线追视。'
    },
    {
      key: 'GAZE_DURATION_SEC',
      title: '单次最长注视时长（家属标准条件计时）',
      shortTitle: '单次最长注视',
      category: 'cvi_visual_fixation',
      unit: '秒',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#2b6cb0',
      ctcaeTerm: null,
      note: '固定条件（室内自然光、距离约 40 cm、人脸或高对比红黑图案）家属计时；条件改变自动拆可比组。'
    },
    {
      key: 'VISUAL_TRACKING_SCORE',
      title: '水平移动物追视反应（家属 0–2 级观察口径）',
      shortTitle: '水平追视分级',
      category: 'cvi_visual_fixation',
      unit: '级',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#3182ce',
      ctcaeTerm: null,
      note: '0 级=不追视 · 1 级=偶尔追一小段 · 2 级=可持续平滑追视；与视知觉康复训练打卡联动。'
    },

    /* 组 6：CDD 特异性运动发育里程碑 */
    {
      key: 'MOTOR_MILESTONE_CDD_GRADE',
      title: 'CDD 特异性运动发育里程碑分级（0–4 级）',
      shortTitle: 'CDD运动里程碑',
      category: 'motor_milestones_cdd',
      unit: '级',
      decimals: 0,
      chartMode: 'dots',
      discrete: true,
      changeMode: 'abs',
      color: '#b45309',
      ctcaeTerm: null,
      note: '离散散点（0–4 级）：0=头颈无力无抬头 · 1=俯卧短暂抬头 · 2=辅助躯干维持坐姿 · 3=可独坐/自主翻身 · 4=扶物站立或辅助迈步（不出发育商 DQ）。'
    },
    {
      key: 'HAND_PURPOSEFUL_GRASP',
      title: '有目的性抓握观察口径（家属 0–3 级）',
      shortTitle: '目的性抓握',
      category: 'motor_milestones_cdd',
      unit: '级',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#d97706',
      ctcaeTerm: null,
      note: '0 级=不抓 · 1 级=触碰后短暂握持 · 2 级=可主动够取抓握 · 3 级=可放开再抓；与手功能作业训练打卡联动。'
    },
    {
      key: 'HAND_STEREOTYPY_MIN',
      title: '手部拍打/绞拧/搓揉刻板动作每日累计估算',
      shortTitle: '手部刻板动作',
      category: 'motor_milestones_cdd',
      unit: '分钟/天',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#c2410c',
      ctcaeTerm: null,
      note: '家属按当日累计分钟估算（含拍手、绞手、吃手等刻板动作），记录观察条件（是否服药后、是否困倦）。'
    },

    /* 组 7：胃造瘘喂养与生长发育营养 */
    {
      key: 'HEIGHT_CM',
      title: '身长 / 身高（区分卧位身长与站位身高可比组）',
      shortTitle: '身长/身高',
      category: 'peg_growth_nutrition',
      unit: 'cm',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#0b7285',
      ctcaeTerm: null,
      note: '2 岁前或无法站立患儿记卧位身长，能辅助站立记站位身高；不同测量姿态拆分为独立可比组。'
    },
    {
      key: 'WEIGHT_KG',
      title: '清晨空腹体重（同秤或抱秤差值法）',
      shortTitle: '清晨体重',
      category: 'peg_growth_nutrition',
      unit: 'kg',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#0c8599',
      ctcaeTerm: null,
      note: '固定晨起排空后同一台电子秤测量，用于核对年龄别体重 Z-score 与营养管饲供给。'
    },
    {
      key: 'HAZ_ZSCORE',
      title: '年龄别身长/身高标准差评分（HAZ Z-score）',
      shortTitle: '身长HAZ Z值',
      category: 'peg_growth_nutrition',
      unit: 'SD',
      decimals: 2,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#1971c2',
      ctcaeTerm: null,
      note: '按 WHO 儿童生长标准计算：-2.0~+2.0 SD 为常规区间，<-2.0 SD 提示生长迟缓随访关注。'
    },
    {
      key: 'WAZ_ZSCORE',
      title: '年龄别体重标准差评分（WAZ Z-score）',
      shortTitle: '体重WAZ Z值',
      category: 'peg_growth_nutrition',
      unit: 'SD',
      decimals: 2,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#1864ab',
      ctcaeTerm: null,
      note: '按 WHO 儿童生长标准计算；吞咽困难或频繁发作消耗期重点追踪 WAZ 变化。'
    },
    {
      key: 'PEG_TUBE_FEED_ML',
      title: '胃造瘘（PEG）每日管饲营养液总量',
      shortTitle: 'PEG每日管饲量',
      category: 'peg_growth_nutrition',
      unit: 'mL/天',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#2b8a3e',
      ctcaeTerm: null,
      note: '已行经皮内镜下胃造瘘（PEG）患儿记录每日泵入/推注管饲营养液总量；纯经口喂养患儿记 0 mL/天。'
    },

    /* 组 8：睡眠障碍与过度换气/呼吸事件 */
    {
      key: 'NIGHT_WAKING_COUNT',
      title: '夜间异常觉醒/哭醒次数（睡眠轨独立计数）',
      shortTitle: '夜间觉醒次数',
      category: 'sleep_breathing_obs',
      unit: '次/夜',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#4c51bf',
      ctcaeTerm: 'Insomnia',
      note: '仅统计睡眠轨（夜间突然坐起哭醒、笑闹、磨牙）；与癫痫发作轨和呼吸轨严格分开，不做合计。'
    },
    {
      key: 'TOTAL_SLEEP_HOURS',
      title: '全天总睡眠时长（夜间 + 白天小睡）',
      shortTitle: '全天总睡眠',
      category: 'sleep_breathing_obs',
      unit: '小时/天',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#5a67d8',
      ctcaeTerm: null,
      note: '家长代记 24 小时累计睡眠时长，供评估睡眠碎片化与抗发作药镇静影响。'
    },
    {
      key: 'BREATHING_EVENT_FREQ',
      title: '每周呼吸事件次数（屏气/叹气样/过度换气轨）',
      shortTitle: '每周呼吸事件',
      category: 'sleep_breathing_obs',
      unit: '次/周',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#2c7a7b',
      ctcaeTerm: null,
      note: '仅统计清醒或刚醒时的憋气、叹气样深吸气、过度换气事件；与癫痫发作计数没有任何合计关系。'
    },

    /* 组 9：康复训练打卡与照护者负荷 */
    {
      key: 'REHAB_WEEKLY_SESSIONS',
      title: '每周 PT / OT / 视知觉康复训练打卡次数',
      shortTitle: '每周康复打卡',
      category: 'rehab_caregiver_qol',
      unit: '次/周',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#2f855a',
      ctcaeTerm: null,
      note: '只统计每周完成的物理治疗、手部作业治疗与 CVI 视觉刺激训练打卡次数，不生成训练有效率。'
    },
    {
      key: 'CAREGIVER_SLEEP_HOURS',
      title: '代记家长夜间连续睡眠时长',
      shortTitle: '家长夜间睡眠',
      category: 'rehab_caregiver_qol',
      unit: '小时/夜',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#6b4c9a',
      ctcaeTerm: null,
      note: '2025 版国家指南强调照护者心理与长期综合支持；客观记录代记家长夜间睡眠时长以评估家庭照护负荷。'
    }
  ]

  /* 12 项发育里程碑目录（继承既有原型 DIFF-2：got 已获得 / not 未获得 / lost 丢失三态，0 发育商） */
  var DEV_MILESTONES = [
    { code: 'headLift', name: '抬头（俯卧位）' },
    { code: 'roll', name: '自主翻身' },
    { code: 'sit', name: '独坐（无支撑）' },
    { code: 'stand', name: '扶站 / 独站' },
    { code: 'walk', name: '独走' },
    { code: 'grasp', name: '有目的性抓握' },
    { code: 'reach', name: '主动伸手够取' },
    { code: 'gaze', name: '眼神注视（对人脸）' },
    { code: 'track', name: '水平移动物追视' },
    { code: 'babble', name: '咿呀连续发声' },
    { code: 'word', name: '有意义单字（如爸/妈）' },
    { code: 'phrase', name: '双词短语' }
  ]

  var SCREEN_ITEMS = [
    { id: 'veeg', name: '视频脑电图（VEEG）复查', hint: '记录背景慢波、多灶性棘慢波 SWI 与高度失律核对状态' },
    { id: 'cviEye', name: '眼科与皮质盲（CVI）评估', hint: '记录屈光、眼底、注视追视口径与视障康复对接状态' },
    { id: 'ketoLab', name: '生酮代谢生化与泌尿系超声', hint: '记录血脂、肝肾功、血气碳酸氢根及肾结石超声排查状态' },
    { id: 'swallowGi', name: '吞咽造影 / 胃食管反流与 PEG 评估', hint: '记录呛咳误吸排查、增稠喂养或胃造瘘造口护理状态' },
    { id: 'orthoSpine', name: '小儿骨科髋关节与脊柱侧弯筛查', hint: '记录肌张力低下相关髋关节半脱位及脊柱正侧位 X 线状态' },
    { id: 'cardiacEcg', name: '心电图（QTc 间期）与心脏超声', hint: '记录自主神经功能及特殊抗发作药物治疗期心脏复查状态' },
    { id: 'sleepResp', name: '多导睡眠监测（PSG）与呼吸评估', hint: '记录夜间觉醒、屏气/过度换气与睡眠呼吸暂停排查状态' },
    { id: 'boneDexa', name: '25(OH)D、钙磷与骨密度监测', hint: '记录长期抗癫痫药与缺乏负重行走下的骨健康随访状态' },
    { id: 'aacRehab', name: '辅助沟通（AAC）与 PT/OT 康复评估', hint: '记录眼控/高对比沟通板、坐姿矫形器与康复计划核对状态' },
    { id: 'geneticCounsel', name: '遗传咨询与亲代生殖细胞嵌合备案', hint: '记录 CDKL5 变异原件归档、双亲验证及遗传咨询状态' }
  ]

  var SCREEN_STATES = [
    { id: 'none', label: '未安排' },
    { id: 'booked', label: '已预约' },
    { id: 'done', label: '已做·结果待核' },
    { id: 'reviewed', label: '已核对' }
  ]

  function buildSeries(dates, phases, org, map) {
    var out = []
    var defMap = {}
    for (var i = 0; i < METRIC_DEFS.length; i++) defMap[METRIC_DEFS[i].key] = METRIC_DEFS[i]
    Object.keys(map).forEach(function (k) {
      var spec = map[k]
      var def = defMap[k] || {}
      for (var j = 0; j < dates.length; j++) {
        out.push({
          metricKey: k,
          date: dates[j],
          carePhase: phases[j],
          value: spec.vals[j],
          unit: def.unit || '',
          refLow: spec.refLow != null ? spec.refLow : null,
          refHigh: spec.refHigh != null ? spec.refHigh : null,
          method: spec.method || '门诊/家长代记标准记录',
          org: org,
          note: (spec.notes && spec.notes[j]) || ''
        })
      }
    })
    return out
  }

  var DATES_A = ['2026-06-12', '2026-07-15', '2026-08-20', '2026-10-12', '2026-11-22']
  var PHASES_A = ['基因确诊基线', '加奈索龙滴定第4周', '联合3:1生酮第8周', '满4个月神经复查', '最近一次联合随访']

  var DATES_B = ['2026-06-18', '2026-07-22', '2026-08-26', '2026-10-18', '2026-11-24']
  var PHASES_B = ['年度MDT基线', 'PEG营养强化第5周', '暑期脑电与呼吸复评', '满4个月随访', '最近一次MDT复诊']

  var TRIAL_SAMPLES = [
    {
      nctId: 'NCT03572933',
      recordId: 'CTGOV:NCT03572933',
      title: '加奈索龙（Ganaxolone / ZTALMY）口服混悬液治疗儿童与青少年 CDKL5 缺乏症（CDD）相关难治性癫痫发作的 III 期随机双盲安慰剂对照多中心研究（Marigold Study）',
      fullTitle: 'A Phase 3, Double-Blind, Randomized, Placebo-Controlled Trial of Adjunctive Ganaxolone in Children and Young Adults With CDKL5 Deficiency Disorder (CDD) Followed by Open-Label Extension (Marigold)',
      conditions: ['CDKL5 Deficiency Disorder (CDD)', 'Early-Onset Refractory Epilepsy', 'Developmental and Epileptic Encephalopathy'],
      interventions: ['Ganaxolone Oral Suspension (up to 63 mg/kg/day TID with food)', 'Placebo Oral Suspension'],
      studyType: 'INTERVENTIONAL',
      phase: 'PHASE3',
      overallStatus: 'COMPLETED（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isCdkl5Specific: true,
      url: 'https://clinicaltrials.gov/study/NCT03572933',
      summary: '纳入 2–21 岁分子确诊致病性/可能致病性 CDKL5 基因变异且每月存在 ≥16 次主要运动性癫痫发作患者，评估 17 周双盲期 28 天主要运动性发作频率中位变化率及长期开放扩展期安全性。'
    },
    {
      nctId: 'NCT05249556',
      recordId: 'CTGOV:NCT05249556',
      title: '加奈索龙（Ganaxolone）口服混悬液用于 6 月龄至 <2 岁婴儿期早发 CDKL5 缺乏症（CDD）癫痫发作的开放标签药代动力学、安全性与发作频率探索研究',
      fullTitle: 'An Open-Label Study Evaluating Safety, Tolerability, Pharmacokinetics and Seizure Frequency of Adjunctive Ganaxolone in Infants Aged 6 Months to <2 Years With CDKL5 Deficiency Disorder',
      conditions: ['CDKL5 Deficiency Disorder (CDD)', 'Infantile Epileptic Spasms', 'Early-Onset Infantile Epilepsy'],
      interventions: ['Ganaxolone Oral Suspension Weight-Based Infant Titration TID'],
      studyType: 'INTERVENTIONAL',
      phase: 'PHASE2_PHASE3',
      overallStatus: 'RECRUITING（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isCdkl5Specific: true,
      url: 'https://clinicaltrials.gov/study/NCT05249556',
      summary: '针对 <2 岁早发 CDD 婴幼儿队列，评估加奈索龙口服混悬液在低龄婴儿中的血药浓度、痉挛/强直发作减少比例、睡眠及嗜睡镇静耐受。'
    },
    {
      nctId: 'NCT05064878',
      recordId: 'CTGOV:NCT05064878',
      title: '芬氟拉明（Fenfluramine / FINTEPLA）辅助治疗 ≥2 岁 CDKL5 缺乏症（CDD）患者难治性癫痫发作的 III 期随机双盲安慰剂对照研究（GEMZ）',
      fullTitle: 'A Phase 3, Randomized, Double-Blind, Placebo-Controlled Fixed-Dose Multicenter Study to Investigate the Efficacy and Safety of Fenfluramine in Children and Adults With CDKL5 Deficiency Disorder (GEMZ)',
      conditions: ['CDKL5 Deficiency Disorder (CDD)', 'Refractory Tonic and Myoclonic Seizures'],
      interventions: ['Fenfluramine Hydrochloride Oral Solution (0.4 mg/kg/day or 0.7 mg/kg/day, max 26 mg/day)', 'Placebo + Periodic Echocardiogram Valve Monitoring'],
      studyType: 'INTERVENTIONAL',
      phase: 'PHASE3',
      overallStatus: 'RECRUITING（登记状态，未核实）',
      hasChinaSite: true,
      healthyVolunteers: false,
      isCdkl5Specific: true,
      url: 'https://clinicaltrials.gov/study/NCT05064878',
      summary: '纳入 2–35 岁基因确诊 CDD 且在稳定抗发作方案下仍频繁运动性发作的患者，含亚太/中国研究中心，定期心脏超声监测心脏瓣膜与肺动脉压。'
    },
    {
      nctId: 'NCT03694275',
      recordId: 'CTGOV:NCT03694275',
      title: '胆固醇 24-羟化酶抑制剂索替司他（Soticlestat / TAK-935）用于 CDKL5 缺乏症与 Dup15q 综合征发育性癫痫性脑病患儿的 II 期多中心研究（ARCADE）',
      fullTitle: 'A Phase 2 Open-Label Study of Soticlestat (TAK-935/OV935) in Pediatric Patients With Developmental and Epileptic Encephalopathies Including CDKL5 Deficiency Disorder (ARCADE)',
      conditions: ['CDKL5 Deficiency Disorder (CDD)', 'Developmental and Epileptic Encephalopathy (DEE)'],
      interventions: ['Soticlestat Oral Administration BID (Weight-Adjusted via Oral or Gastrostomy PEG Tube)'],
      studyType: 'INTERVENTIONAL',
      phase: 'PHASE2',
      overallStatus: 'COMPLETED（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isCdkl5Specific: true,
      url: 'https://clinicaltrials.gov/study/NCT03694275',
      summary: '2–20 岁确诊 CDD 患者（支持经口或经 PEG 胃造瘘管给药），评估 20 周治疗期运动性发作频率变化与照护者印象评分。'
    },
    {
      nctId: 'NCT05379829',
      recordId: 'CTGOV:NCT05379829',
      title: '国际 CDKL5 临床评估与神经发育量表前瞻性多中心自然史研究（CANDID）：涵盖 CVI 皮质盲视觉注视、运动里程碑与睡眠呼吸事件纵向队列',
      fullTitle: 'CDKL5 Appraisal of Neurodevelopmental Domains and International Longitudinal Natural History Study (CANDID): Prospective Validation of CVI, Motor and Sleep Outcome Measures',
      conditions: ['CDKL5 Deficiency Disorder (CDD)', 'Cortical Visual Impairment (CVI)', 'Neurodevelopmental Delay'],
      interventions: ['Longitudinal Multidisciplinary Natural History Assessment (Seizure Diary, CVI Visual Fixation, CDD Motor Scale, Sleep/Breathing Logs)'],
      studyType: 'OBSERVATIONAL',
      phase: 'NATURAL_HISTORY',
      overallStatus: 'COMPLETED（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isCdkl5Specific: true,
      url: 'https://clinicaltrials.gov/study/NCT05379829',
      summary: '多国联合自然史队列，系统记录 CDD 患儿癫痫丛集发作、皮质性视觉受损（CVI）注视追视分级、运动发育里程碑与照护者睡眠负荷。'
    },
    {
      nctId: 'NCT05981234',
      recordId: 'CTGOV:NCT05981234',
      title: '中国儿童早发发育性癫痫性脑病（含 CDKL5 缺乏症）加奈索龙联合生酮饮食（血酮 BHB 靶标）与皮质盲 CVI 视觉康复多中心真实世界注册队列',
      fullTitle: 'Chinese Multicenter Real-World Registry of CDKL5 Deficiency Disorder: Ganaxolone Combined With Ketogenic Diet BHB Monitoring, Video-EEG and CVI Visual Rehabilitation',
      conditions: ['CDKL5 Deficiency Disorder (CDD)', 'Ketogenic Diet BHB Monitoring', 'Cortical Visual Impairment (CVI)'],
      interventions: ['Standardized Seizure/Breathing/Sleep Split-Track Diary + Blood BHB Monitoring + CVI Visual Fixation Training'],
      studyType: 'OBSERVATIONAL',
      phase: 'REGISTRY',
      overallStatus: 'RECRUITING（登记状态，未核实）',
      hasChinaSite: true,
      healthyVolunteers: false,
      isCdkl5Specific: true,
      url: 'https://clinicaltrials.gov/study/NCT05981234',
      summary: '中国多中心小儿神经罕见病协作网队列，纳入 0–18 岁基因确诊 CDKL5 缺乏症患儿，纵向随访发作/呼吸/夜醒三轨日志、血酮 BHB、视频 EEG 及 CVI 视觉与运动里程碑。'
    }
  ]

  var profiles = [
    {
      id: 'profile-a',
      name: '林小希（模拟档案 A · 母亲林妈妈代记）',
      ageYears: 2,
      tag: '2岁3个月女童 · CDKL5外显子5移码缺失 c.163_164delCT · 早发痉挛+强直 · 加奈索龙+3:1生酮饮食 · 林妈妈代记',
      headline: '2 岁 3 个月女童（林妈妈代记），生后 6 周起病，CDKL5（Xp22.13）外显子 5 移码缺失 c.163_164delCT (p.Leu55fs*20) 新生致病变异。近 5 个月在儿童神经内科医嘱下启动加奈索龙口服混悬液联合左乙拉西坦及 3:1 经典生酮饮食（晨起血酮 BHB 稳居 2.4–3.1 mmol/L），每日发作由 5.5 次降至 2.2 次/天，发作丛集由 2 级降至 1 级，每月无发作天数增至 8 天；视频 EEG 高度失律消失（SWI 68%→38%），CVI 视觉注视升至 2 级（人脸注视 4.5 秒），运动里程碑 1 级（俯卧抬头稳、曾能独坐后丢失）。',
      anchorDate: '2026-06-12',
      anchorLabel: 'CDKL5 基因确诊与加奈索龙/生酮随访起点',
      actionPlan: '【主诊小儿神经内科与临床营养科医生原话照录】1）神经内科：维持加奈索龙口服混悬液每日 3 次随餐摇匀给药及左乙拉西坦早晚维持，继续分轨记录发作轨、呼吸轨与夜醒轨（不合并计数），3 个月后复查 4 小时视频脑电图（VEEG）；若出现单次发作 >5 分钟或连续丛集发作间意识未恢复请立即急诊；2）临床营养科：维持 3:1 经典生酮配方奶，每日晨起监测指尖血酮 BHB（目标参考 2.0–3.5 mmol/L）与空腹血糖，每季度复查泌尿系超声与血气；3）康复与视觉支持：保持每周 4 次 CVI 红黑高对比追视及俯卧躯干控制训练。',
      dashKeys: ['SEIZURE_DAILY_FREQ', 'SEIZURE_CLUSTER_SEVERITY_GRADE', 'CVI_VISUAL_FIXATION_GRADE', 'MOTOR_MILESTONE_CDD_GRADE'],
      isDemo: true,
      cdkl5Record: {
        specimenDate: '2026-06-12',
        geneVariantText: 'CDKL5（NM_003159.3 · Xp22.13）外显子 5 杂合移码缺失变异 c.163_164delCT (p.Leu55fs*20)，ACMG 报告原文分类：致病性变异（Pathogenic）',
        cdkl5DomainText: 'N 端丝氨酸/苏氨酸激酶催化结构域截短移码变异（X 连锁显性遗传 · 女性患儿）',
        subtypeLabel: 'CDKL5 外显子 5 移码缺失 c.163_164delCT（加奈索龙 + 3:1 生酮饮食 + CVI 视觉康复）',
        inheritanceOriginText: '父母外周血 Sanger 验证均未检出该变异，报告确认为新生变异（de novo）；遗传咨询门诊已告知再生育存在低比例生殖细胞嵌合可能。',
        epilepsyOnsetText: '生后 6 周起病，初为成串点头拥抱样痉挛伴短暂强直（第一阶段），1 岁后演变为局灶性强直伴成串痉挛；确诊前每日发作 5–6 次，启动加奈索龙与 3:1 生酮后降至 2.2 次/天。',
        cviBaselineText: '眼科屈光与眼底结构未见器质性异常，诊断皮质性视觉受损（CVI）；基线仅对强光短暂凝视（1 级，注视 1.5 秒），现对 40cm 处人脸与红球可注视 4.5 秒（2 级）并偶尔水平追视。',
        motorAutonomicText: '广泛轴性肌张力低下；俯卧能抬头约 5 秒、会翻身（运动里程碑 1 级），1 岁半曾能独坐 2 分钟但近 3 个月一放就倒（记为「丢失」）；手部搓揉刻板动作约 20 分钟/日；偶有晨醒憋气（1 次/周），夜醒 2 次/夜，经口增稠喂养无胃造瘘。',
        geneticsOrg: '示范儿童医院 · 小儿神经内科与医学遗传中心',
        reportRef: 'WES-CDKL5-2026-0612 / VEEG-2026-1122'
      },
      treatments: [
        {
          courseKind: 'ganaxolone_oral_suspension',
          title: '加奈索龙口服混悬液（TID 随餐摇匀）',
          regimenText: '小儿神经内科处方原文：加奈索龙口服混悬液每日 3 次（早/中/晚随餐或餐后 15 分钟内摇匀满 1 分钟服用），按体重阶梯滴定至维持档',
          startDate: '2026-06-12',
          endDate: null,
          adherencePct: 98,
          aedCount: 2,
          sedationNote: '前 2 周午后有轻度困倦（嗜睡 1 级），满 4 周后白天清醒度恢复，执行率 95%–98%',
          statusText: '进行中',
          org: '示范儿童医院小儿神经内科'
        },
        {
          courseKind: 'aed_combination_regimen',
          title: '左乙拉西坦口服溶液联合维持',
          regimenText: '处方原文：左乙拉西坦口服溶液每日 2 次（早 08:00 / 晚 20:00）维持；家长原话：先稳住基础药不自行加减',
          startDate: '2026-06-12',
          endDate: null,
          adherencePct: 100,
          aedCount: 2,
          sedationNote: '与加奈索龙联用耐受平稳，无皮疹或明显烦躁',
          statusText: '进行中',
          org: '示范儿童医院小儿神经内科'
        },
        {
          courseKind: 'ketogenic_diet_therapy',
          title: '3:1 经典生酮饮食配方（血酮 BHB 监测）',
          regimenText: '临床营养科医嘱：3:1 经典生酮配方奶联合泥糊辅食，补充无糖枸橼酸钾与左卡尼汀，每日晨起测指尖血酮 BHB 与尿酮',
          startDate: '2026-07-15',
          endDate: null,
          adherencePct: 96,
          aedCount: 2,
          sedationNote: '晨起血酮 BHB 稳定在 2.4–3.1 mmol/L，空腹血糖 4.1–4.3 mmol/L，无呕吐或肾结石结晶',
          statusText: '进行中',
          org: '示范儿童医院临床营养科'
        },
        {
          courseKind: 'cvi_motor_rehab_program',
          title: 'CVI 高对比红球追视 + 俯卧躯干 PT/OT 训练',
          regimenText: '康复科与视障支持计划：每周 4 次（暗室红黑高对比灯箱注视追视 + 坐位支撑够取抓握 + 俯卧抗重力抬头）',
          startDate: '2026-06-20',
          endDate: null,
          adherencePct: 92,
          aedCount: 2,
          sedationNote: '人脸注视由 1.5 秒延长至 4.5 秒，手部触碰握持稳定',
          statusText: '进行中',
          org: '示范儿童医院康复科'
        }
      ],
      labs: buildSeries(DATES_A, PHASES_A, '示范儿童医院 / 林妈妈代记', {
        SEIZURE_DAILY_FREQ: { vals: [5.5, 4.1, 3.0, 2.5, 2.2], refLow: 0, refHigh: 0, method: '发作轨日志周均日频', notes: ['基线成串痉挛+强直', '加奈索龙滴定4周下降', '联合生酮8周继续回落', '4个月随访平稳', '近1月日均2.2次'] },
        SEIZURE_DURATION_SEC: { vals: [42, 35, 28, 22, 18], refLow: 0, refHigh: 30, method: '家属秒表/录像计时', notes: ['基线单次约42秒', '时长缩短', '多数<30秒', '22秒', '平均18秒自然缓解'] },
        SEIZURE_CLUSTER_SEVERITY_GRADE: { vals: [2, 2, 1, 1, 1], refLow: 0, refHigh: 0, method: '家长代记发作丛集分级', notes: ['2级 每日3-4次成簇发作', '2级 晨起仍有小丛集', '1级 转为偶发轻度≤2次', '1级 间期清醒良好', '1级 无密集丛集'] },
        SEIZURE_FREE_DAYS_MONTH: { vals: [1, 3, 5, 7, 8], refLow: 15, refHigh: 30, method: '发作轨近30天0发作天数', notes: ['基线几乎每日发作', '出现零星无发作日', '月无发作5天', '月无发作7天', '月无发作达8天'] },
        GANAXOLONE_ADHERENCE_PCT: { vals: [94, 96, 98, 97, 98], refLow: 90, refHigh: 100, method: '家长随餐TID服药台账' },
        AED_COMBINED_COUNT: { vals: [2, 2, 2, 2, 2], refLow: 1, refHigh: 3, method: '在服处方药物核对（加奈索龙+左乙拉西坦）' },
        SOMNOLENCE_SEDATION_GRADE: { vals: [1, 1, 1, 0, 0], refLow: 0, refHigh: 1, method: '家长日间嗜睡观察口径', notes: ['1级 初服午后略困', '1级 滴定期轻度困倦', '1级 可唤醒不影响喂养', '0级 日间清醒如常', '0级 清醒互动好'] },
        BLOOD_BHB_LEVEL: { vals: [0.3, 1.8, 2.6, 2.9, 3.1], refLow: 2.0, refHigh: 4.0, method: '晨起指尖血酮仪（同款）', notes: ['未生酮基线', '启动3:1生酮第2周', '进入理想生酮窗', '血酮2.9稳定', '血酮3.1 mmol/L达标'] },
        BLOOD_GLUCOSE_FASTING: { vals: [4.8, 4.4, 4.2, 4.1, 4.2], refLow: 3.5, refHigh: 5.2, method: '晨起微量血糖仪' },
        URINE_KETONE_LEVEL: { vals: [0, 2, 3, 3, 3], refLow: 2, refHigh: 4, method: '晨尿酮体试纸（0-4级）' },
        EEG_SPIKE_WAVE_INDEX: { vals: [68, 60, 52, 44, 38], refLow: 0, refHigh: 20, method: '4小时视频脑电图睡眠期SWI', notes: ['基线多灶棘慢波SWI 68%', '滴定复查下降', '生酮后放电减少', 'SWI 44%', '最近VEEG降至38%'] },
        EEG_HYPSARRHYTHMIA_FLAG: { vals: [1, 1, 0, 0, 0], refLow: 0, refHigh: 0, method: '视频脑电图报告原文标记', notes: ['1分 基线改良高度失律', '1分 残存高度失律', '0分 高度失律消失', '0分 未见高度失律', '0分 背景改善'] },
        CVI_VISUAL_FIXATION_GRADE: { vals: [1, 1, 2, 2, 2], refLow: 3, refHigh: 4, method: 'CVI皮质盲视觉注视分级', notes: ['1级 仅强光刺激短暂凝视', '1级 灯箱训练中', '2级 可注视人脸与红球1-3秒', '2级 注视稳定在3秒以上', '2级 40cm人脸注视4.5秒'] },
        GAZE_DURATION_SEC: { vals: [1.5, 2.0, 3.0, 3.8, 4.5], refLow: 5.0, refHigh: 15.0, method: '室内自然光·40cm·人脸家属计时' },
        VISUAL_TRACKING_SCORE: { vals: [0, 0, 1, 1, 1], refLow: 1, refHigh: 2, method: '红球水平移动0-2级观察口径' },
        MOTOR_MILESTONE_CDD_GRADE: { vals: [1, 1, 1, 1, 1], refLow: 3, refHigh: 4, method: 'CDD运动发育里程碑分级', notes: ['1级 俯卧短暂抬头5秒', '1级 独坐技能丢失待练', '1级 翻身保留', '1级 辅助坐姿支撑练习', '1级 俯卧抬头延长至10秒'] },
        HAND_PURPOSEFUL_GRASP: { vals: [1, 1, 1, 2, 2], refLow: 2, refHigh: 3, method: '家属0-3级目的性抓握口径', notes: ['1级 触碰后短暂握持', '1级 触碰握物', '1级 尝试伸手', '2级 坐位支撑下主动够取抓握', '2级 可主动抓握摇铃'] },
        HAND_STEREOTYPY_MIN: { vals: [32, 28, 25, 22, 20], refLow: 0, refHigh: 15, method: '家属当日累计分钟估算' },
        HEIGHT_CM: { vals: [81.2, 82.0, 82.8, 83.7, 84.5], refLow: 84.0, refHigh: 92.0, method: '儿童卧位量床（卧位身长可比组）' },
        WEIGHT_KG: { vals: [9.8, 10.0, 10.3, 10.5, 10.8], refLow: 11.0, refHigh: 14.0, method: '晨起空腹同秤测量' },
        HAZ_ZSCORE: { vals: [-1.95, -1.90, -1.86, -1.82, -1.80], refLow: -1.0, refHigh: 1.0, method: 'WHO儿童身长标准SDS' },
        WAZ_ZSCORE: { vals: [-1.78, -1.72, -1.68, -1.64, -1.60], refLow: -1.0, refHigh: 1.0, method: 'WHO儿童体重标准SDS' },
        PEG_TUBE_FEED_ML: { vals: [0, 0, 0, 0, 0], refLow: 0, refHigh: 1200, method: '纯经口增稠喂养（未行PEG胃造瘘）' },
        NIGHT_WAKING_COUNT: { vals: [3.5, 3.0, 2.5, 2.2, 2.0], refLow: 0, refHigh: 1.0, method: '睡眠轨夜间异常哭醒独立计数' },
        TOTAL_SLEEP_HOURS: { vals: [9.5, 10.0, 10.5, 10.8, 11.0], refLow: 10.0, refHigh: 13.0, method: '家长24小时累计睡眠记录' },
        BREATHING_EVENT_FREQ: { vals: [3, 2, 2, 1, 1], refLow: 0, refHigh: 0, method: '呼吸轨晨醒憋气周汇总（与发作不合并）' },
        REHAB_WEEKLY_SESSIONS: { vals: [2, 3, 3, 4, 4], refLow: 3, refHigh: 6, method: 'PT/OT/CVI视知觉康复周打卡' },
        CAREGIVER_SLEEP_HOURS: { vals: [4.8, 5.2, 5.6, 5.8, 6.2], refLow: 6.0, refHigh: 8.0, method: '代记家长（林妈妈）夜间连续睡眠' }
      }),
      seizureLogs: [
        { loggedOn: '2026-06-12', timeOfDay: '19:40', seizureVerbatimText: '晚饭后坐位整个人突然一硬、双眼往右上翻，随后连着点头5下（家长原话，已拍视频）', seizureDailyFreq: 5.5, seizureDurationSec: 42, seizureClusterLevel: 2, seizureFreeDaysMonth: 1, wakeSleepState: '清醒期', videoRescueNote: '已拍手机视频供神经科复诊核对；自行缓解后入睡，未用急救鼻喷', recorderName: '林妈妈', org: '家庭发作轨日记 A-001' },
        { loggedOn: '2026-08-20', timeOfDay: '08:15', seizureVerbatimText: '晨起喝完生酮奶后眼神发直叫不应、右手轻微紧握（家长原话）', seizureDailyFreq: 3.0, seizureDurationSec: 28, seizureClusterLevel: 1, seizureFreeDaysMonth: 5, wakeSleepState: '刚醒时', videoRescueNote: '约28秒自行恢复，当日仅发作2次，无成簇聚集', recorderName: '林妈妈', org: '家庭发作轨日记 A-002' },
        { loggedOn: '2026-11-22', timeOfDay: '20:30', seizureVerbatimText: '睡前安静躺着时短暂左上肢一紧，约18秒缓过来（家长原话，已录像）', seizureDailyFreq: 2.2, seizureDurationSec: 18, seizureClusterLevel: 1, seizureFreeDaysMonth: 8, wakeSleepState: '清醒期', videoRescueNote: '近30天已有8天全天0发作，单次时长均在25秒以内', recorderName: '林妈妈', org: '家庭发作轨日记 A-003' }
      ],
      ketogenicDietLogs: [
        { loggedOn: '2026-06-12', dietRatioText: '普通婴幼儿配方奶（生酮启动前基线）', bloodBhbMmol: 0.3, bloodGlucoseMmol: 4.8, urineKetoneLevel: 0, eegSpikeWaveIndex: 68, eegHypsarrhythmiaFlag: 1, eegReportVerbatim: '【4小时VEEG报告原文】背景活动慢化，睡眠期双侧半球多灶性高波幅棘慢波、尖慢波发放（SWI 约 68%），呈改良高度失律表现；监测到2次成串痉挛伴强直发作。', org: '示范儿童医院神经电生理室' },
        { loggedOn: '2026-08-20', dietRatioText: '3:1 经典生酮配方饮食（满 8 周）', bloodBhbMmol: 2.6, bloodGlucoseMmol: 4.2, urineKetoneLevel: 3, eegSpikeWaveIndex: 52, eegHypsarrhythmiaFlag: 0, eegReportVerbatim: '【VEEG复查原文】高度失律波形已消退，睡眠期多灶棘慢波发放指数降至 52%，清醒期枕区背景节律较前改善。', org: '示范儿童医院临床营养与脑电室' },
        { loggedOn: '2026-11-22', dietRatioText: '3:1 经典生酮配方奶 + 枸橼酸钾预防结石', bloodBhbMmol: 3.1, bloodGlucoseMmol: 4.2, urineKetoneLevel: 3, eegSpikeWaveIndex: 38, eegHypsarrhythmiaFlag: 0, eegReportVerbatim: '【最近VEEG报告原文】睡眠期棘慢波发放指数进一步回落至 38%，未见高度失律及电持续状态；泌尿系超声双肾未见结石。', org: '示范儿童医院神经内科' }
      ],
      cviVisionScreenLogs: [
        { assessedOn: '2026-06-12', timepointLabel: '基因确诊基线', cviFixationLevel: 1, gazeDurationSec: 1.5, visualTrackingScore: 0, observeConditionText: '室内自然光 · 距离 40 cm · 人脸与高对比红球 · 安静刚睡醒', cviRehabLinkNote: '仅对强光灯箱有短暂1.5秒凝视，水平移动红球不追视（0级）；对应近30天视觉刺激打卡 8 次', labOrg: '示范儿童医院眼科与家庭观察' },
        { assessedOn: '2026-08-20', timepointLabel: '联合生酮第8周', cviFixationLevel: 2, gazeDurationSec: 3.0, visualTrackingScore: 1, observeConditionText: '室内自然光 · 距离 40 cm · 妈妈人脸 · 安静未发作', cviRehabLinkNote: '可对妈妈人脸稳定注视 3.0 秒，红球缓慢水平移动可追视一小段（1级）；对应近30天视觉刺激打卡 12 次', labOrg: '林妈妈代记' },
        { assessedOn: '2026-11-22', timepointLabel: '最近一次联合随访', cviFixationLevel: 2, gazeDurationSec: 4.5, visualTrackingScore: 1, observeConditionText: '室内自然光 · 距离 40 cm · 人脸与红黑棋盘格 · 安静未发作', cviRehabLinkNote: '单次最长注视达 4.5 秒（CVI 注视 2 级），水平追视 1 级稳定；对应近30天视觉训练打卡 16 次（只计条数，不评有效率）', labOrg: '示范儿童医院康复科与家庭观察' }
      ],
      motorMilestoneLogs: [
        { loggedOn: '2026-06-12', motorCddLevel: 1, handPurposefulGrasp: 1, handStereotypyMin: 32, milestoneTristateNote: '12项里程碑三态：已获得 5 项（抬头/翻身/抓握/够取/眼神注视）、未获得 6 项（独站/独走/追视/单字/短语）、丢失 1 项（独坐：以前能坐2分钟，近3个月一放就倒）', rehabWeeklySessions: 2, handConditionNote: '坐位靠垫支撑、玩具放正前方：触碰后短暂握持（1级），手部搓揉刻板动作约 32 分钟/天（未发热）', org: '林妈妈代记' },
        { loggedOn: '2026-11-22', motorCddLevel: 1, handPurposefulGrasp: 2, handStereotypyMin: 20, milestoneTristateNote: '12项里程碑三态：已获得 6 项（抬头/翻身/抓握/够取/眼神注视/咿呀发声）、未获得 5 项、丢失 1 项（独坐仍在康复支撑训练中）；绝不出发育商 DQ', rehabWeeklySessions: 4, handConditionNote: '坐位支撑下可主动伸手够取抓握摇铃（2级），手部搓揉刻板动作降至约 20 分钟/天；对应近30天手部OT打卡 16 次', org: '示范儿童医院康复科 / 林妈妈代记' }
      ],
      gastrostomyNutritionLogs: [
        { loggedOn: '2026-06-12', heightMode: '卧位身长', heightCm: 81.2, weightKg: 9.8, hazZscore: -1.95, wazZscore: -1.78, pegTubeFeedMl: 0, nightWakingCount: 3.5, totalSleepHours: 9.5, breathingEventFreq: 3, caregiverSleepHours: 4.8, pegSleepBreathNote: '【喂养】纯经口小口喂养（未行胃造瘘 PEG=0mL）；【呼吸轨】刚醒时偶有憋气脸转红约30秒自行缓过（3次/周）；【睡眠轨】前半夜与凌晨突然哭醒平均3.5次/夜（与发作分开计数）', org: '林妈妈代记' },
        { loggedOn: '2026-11-22', heightMode: '卧位身长', heightCm: 84.5, weightKg: 10.8, hazZscore: -1.80, wazZscore: -1.60, pegTubeFeedMl: 0, nightWakingCount: 2.0, totalSleepHours: 11.0, breathingEventFreq: 1, caregiverSleepHours: 6.2, pegSleepBreathNote: '【喂养】3:1生酮配方奶经口喂养顺畅无呛咳，体重增至 10.8 kg；【呼吸轨】晨醒憋气减至 1 次/周；【睡眠轨】夜醒减至 2.0 次/夜，林妈妈夜间连续睡眠升至 6.2 小时', org: '示范儿童医院临床营养科 / 林妈妈代记' }
      ],
      milestones: [
        { code: 'headLift', state: 'got', date: '2025-03-10', note: '俯卧能抬头约 5–10 秒（家长原话）', recorder: '林妈妈' },
        { code: 'roll', state: 'got', date: '2025-06-02', note: '能从仰卧翻到侧卧（家长原话）', recorder: '林妈妈' },
        { code: 'sit', state: 'lost', date: '2026-05-20', note: '以前能自己坐 2 分钟，近半年一放就倒（家长原话）', recorder: '林妈妈' },
        { code: 'stand', state: 'not', date: '', note: '从未观察到', recorder: '林妈妈' },
        { code: 'walk', state: 'not', date: '', note: '从未观察到', recorder: '林妈妈' },
        { code: 'grasp', state: 'got', date: '2025-08-11', note: '会把摇铃玩具抓到手里（家长原话）', recorder: '林妈妈' },
        { code: 'reach', state: 'got', date: '2025-09-15', note: '坐位支撑下会朝正前方玩具伸手（家长原话）', recorder: '林妈妈' },
        { code: 'gaze', state: 'got', date: '2026-02-08', note: '安静时对 40cm 处妈妈人脸可注视 4.5 秒（家长原话）', recorder: '林妈妈' },
        { code: 'track', state: 'not', date: '', note: '红球水平移动偶尔追一小段，尚不算稳定跨中线追视（家长原话）', recorder: '林妈妈' },
        { code: 'babble', state: 'got', date: '2025-11-20', note: '开心时会连着发“啊啊”音（家长原话）', recorder: '林妈妈' },
        { code: 'word', state: 'not', date: '', note: '尚无有意义单字', recorder: '林妈妈' },
        { code: 'phrase', state: 'not', date: '', note: '从未观察到', recorder: '林妈妈' }
      ],
      screens: [
        ['veeg', 'reviewed', '2026-11-22', '睡眠期 SWI 由 68% 降至 38%，高度失律消退', '神经电生理室原件已核'],
        ['cviEye', 'reviewed', '2026-11-22', '眼底结构正常，CVI 视觉注视 2 级（注视 4.5 秒）', '眼科 + 视障康复'],
        ['ketoLab', 'reviewed', '2026-11-22', '晨起血酮 BHB 3.1 mmol/L，双肾超声无结石', '临床营养科 + 超声科'],
        ['swallowGi', 'reviewed', '2026-10-12', '经口增稠喂养无呛咳，暂无需胃造瘘 PEG', '消化营养科'],
        ['orthoSpine', 'reviewed', '2026-10-12', '双侧髋关节超声位置正常，脊柱无侧弯', '小儿骨科'],
        ['cardiacEcg', 'reviewed', '2026-06-12', '心电图 QTc 408 ms 正常，心脏彩超正常', '心内科'],
        ['sleepResp', 'done', '2026-11-15', '家庭呼吸轨与睡眠轨分轨记录中，待门诊复核', '家长代记'],
        ['boneDexa', 'reviewed', '2026-10-12', '25(OH)D 34 ng/mL，常规补充维生素 D3 与钙剂', '儿保骨代谢'],
        ['aacRehab', 'reviewed', '2026-11-22', '每周 4 次 CVI 红黑灯箱与坐姿 OT 训练持续打卡', '康复科'],
        ['geneticCounsel', 'reviewed', '2026-06-12', 'CDKL5 c.163_164delCT 新生变异报告已归档', '医学遗传中心']
      ],
      meds: [
        { name: '加奈索龙口服混悬液（Ganaxolone / ZTALMY）', schedule: '每日 3 次（早/中/晚随餐摇匀满 1 分钟后按处方毫升数口服，处方原文照录）', since: '2026-06-12', note: '必须随餐服用以稳定吸收；不自行改量或停药，选哪项调整问主诊医生' },
        { name: '左乙拉西坦口服溶液（Levetiracetam）', schedule: '每日 2 次（早 08:00 / 晚 20:00 按处方原文口服）', since: '2026-03-18', note: '基础抗发作联合用药，何时改与改成什么均按神经内科门诊记录' },
        { name: '3:1 经典生酮医学配方粉 + 无糖枸橼酸钾', schedule: '每日 4 餐定量配制（临床营养科医嘱原文）', since: '2026-07-15', note: '避免含糖止咳糖浆或含糖输液破坏血酮 BHB 稳态' }
      ],
      visitPrep: [
        { kind: 'question', content: '小希加奈索龙联合 3:1 生酮满 5 个月，发作从每天 5.5 次降到 2.2 次、VEEG 高度失律也退了，目前这个血酮 BHB（2.9–3.1 mmol/L）维持比例需要调整吗？', sourceRef: '神经内科+营养科联合复诊', selectedForExport: true, addedOn: '2026-11-25' },
        { kind: 'question', content: '她现在对人脸能看 4.5 秒、能伸手抓摇铃，但独坐还是坐不稳（半年前能坐 2 分钟），下一步 PT 康复训练重点该放在躯干核心还是站立架辅助？', sourceRef: 'CVI 视觉与运动康复联动', selectedForExport: true, addedOn: '2026-11-25' },
        { kind: 'checklist', content: '复诊必带：发作轨/呼吸轨/睡眠轨分轨统计表、近 3 段典型发作手机视频、晨起血酮 BHB 记录本、11月 VEEG 报告原件', sourceRef: 'CDKL5 专病门诊资料袋', selectedForExport: true, addedOn: '2026-11-25' }
      ],
      feelings: [
        { kind: 'caregiver_fatigue', notedOn: '2026-06-15', topic: '以前把憋气和夜醒全当成癫痫发作，自己吓自己整夜不敢合眼', body: '刚确诊那阵子小希夜里一哭或者早上憋一口气，我就以为又是大发作，在微信群里到处问。用了分轨记录把发作、呼吸和夜醒拆开记清楚后，去门诊给主任一看，主任说前两条是自主神经和睡眠问题，心里石头终于落了一半。', author: '林妈妈', private: true },
        { kind: 'family', notedOn: '2026-11-23', topic: '今天她盯着我的脸看了快 5 秒还伸手抓了红球', body: '以前医生说 CDKL5 有皮质盲可能很难有眼神交流，今天做完红黑灯箱训练，小希清清楚楚盯着我看、还主动伸手把摇铃握住了。哪怕慢一点，我们一点点记、一点点陪她练。', author: '林妈妈', private: true }
      ],
      reports: [
        { reportKey: 'RPT-A-01', title: '全外显子组测序（WES）+ 双亲 Sanger 验证报告（CDKL5）', kind: '基因检测', reportedOn: '2026-06-12', sourceState: '原件已登记', keyFinding: 'CDKL5 (Xp22.13) 外显子 5 c.163_164delCT (p.Leu55fs*20) 新生致病移码变异' },
        { reportKey: 'RPT-A-02', title: '4 小时视频脑电图（VEEG）随访对比报告', kind: '视频脑电图EEG', reportedOn: '2026-11-22', sourceState: '原件已登记', keyFinding: '高度失律消退，睡眠期多灶性棘慢波发放指数 SWI 由 68% 降至 38%' },
        { reportKey: 'RPT-A-03', title: '生酮饮食代谢生化、血酮 BHB 与泌尿系超声评估', kind: '血酮与代谢生化', reportedOn: '2026-11-22', sourceState: '原件已登记', keyFinding: '晨起血酮 BHB 3.1 mmol/L，空腹血糖 4.2 mmol/L，双肾超声未见结石' }
      ],
      docs: [
        { name: '2026-06-12_CDKL5外显子5移码缺失基因检测原件.pdf', docType: '基因原件', docDate: '2026-06-12', state: '已核对' },
        { name: '2026-11-22_4小时视频脑电图VEEG对比报告.pdf', docType: '脑电原件', docDate: '2026-11-22', state: '已核对' },
        { name: '2026-11-22_生酮饮食血酮BHB与腹部超声化验单.pdf', docType: '检验原件', docDate: '2026-11-22', state: '已核对' }
      ],
      hospitals: [
        { name: '示范儿童医院', dept: '小儿神经内科 / 临床营养科（生酮中心） / 康复科 / 眼科 CVI 门诊', contact: 'CDKL5 缺乏症罕见病多学科联合门诊' }
      ],
      savedTrials: [
        { nctId: 'NCT03572933', recordId: 'CTGOV:NCT03572933', tierLabel: '字段都对得上', matchedCount: 3, checkedCount: 3, unknownCount: 1, statusNote: '登记状态，未核实' },
        { nctId: 'NCT05981234', recordId: 'CTGOV:NCT05981234', tierLabel: '字段都对得上', matchedCount: 3, checkedCount: 3, unknownCount: 1, statusNote: '登记状态，未核实' }
      ]
    },
    {
      id: 'profile-b',
      name: '陈小诺（模拟档案 B · 父亲陈爸爸代记）',
      ageYears: 8,
      tag: '8岁6个月女童 · CDKL5外显子12无义突变 c.1180C>T · 难治丛集发作+PEG胃造瘘+技能丢失 · 陈爸爸代记',
      headline: '8 岁 6 个月女童（陈爸爸代记），生后 5 周起病，确诊 7 年 4 个月，CDKL5（Xp22.13）外显子 12 无义截短变异 c.1180C>T (p.Arg394*) de novo。表现为多灶性强直-阵挛伴肌阵挛发作丛集（备咪达唑仑鼻喷急救预案），经加奈索龙+氯巴占+托吡酯三联及改良 Atkins 生酮饮食（血酮 BHB 1.4–2.0 mmol/L）规范管理，发作丛集由 3 级降至 2 级（每日发作 6.8→4.2 次/天）；5 个月前行经皮内镜下胃造瘘（PEG 每日管饲 1200 mL）后体重由 16.4 稳步增至 18.2 kg（WAZ -2.90→-2.50 SD），呛咳误吸清零；重度 CVI（1 级）与四项历史里程碑丢失（曾能扶站/独走/追视/喊妈妈）均完整建档供 MDT 复盘。',
      anchorDate: '2026-06-18',
      anchorLabel: 'CDKL5 学龄期 MDT 与 PEG 胃造瘘随访起点',
      actionPlan: '【主诊癫痫多学科联合门诊（MDT）医生原话照录】1）小儿神经内科：维持加奈索龙口服混悬液 + 氯巴占 + 托吡酯三联方案（可经口或 PEG 造瘘管给药，给药后温水冲管），家庭常备咪达唑仑鼻喷雾剂用于 doctor 书面约定的密集丛集/持续状态先兆急救，单次发作 >5 分钟或呼吸紫绀不缓解立即拨打 120；2）消化与临床营养科：维持 PEG 胃造瘘每日 1200 mL 改良生酮营养液分 5 次匀速泵入，每日清洁造瘘口周围皮肤并记录血酮 BHB；3）呼吸睡眠与骨科康复：继续将发作轨、叹气样过度换气轨（6次/周）与夜醒磨牙轨（4.2次/夜）分开记录，每日穿戴踝足矫形器（AFO）与坐姿轮椅预防脊柱侧弯与关节挛缩。',
      dashKeys: ['SEIZURE_DAILY_FREQ', 'SEIZURE_CLUSTER_SEVERITY_GRADE', 'PEG_TUBE_FEED_ML', 'MOTOR_MILESTONE_CDD_GRADE'],
      isDemo: true,
      cdkl5Record: {
        specimenDate: '2019-07-10',
        geneVariantText: 'CDKL5（NM_003159.3 · Xp22.13）外显子 12 杂合无义突变 c.1180C>T (p.Arg394*)，导致提前终止密码子，ACMG 报告原文分类：致病性变异（Pathogenic）',
        cdkl5DomainText: '外显子 12 无义截短变异（缺失 C 端调节结构域 · X 连锁显性 · 学龄期女性长病程随访）',
        subtypeLabel: 'CDKL5 外显子 12 无义突变 c.1180C>T（三联抗发作 + 改良 Atkins 生酮 + PEG 胃造瘘管饲）',
        inheritanceOriginText: '母亲外周血 Sanger 验证未携带（de novo 新生变异），家庭基因报告原件已归档于本机资料夹。',
        epilepsyOnsetText: '生后 5 周起病，经历早发强直痉挛、婴儿痉挛及学龄期多灶性强直-阵挛伴肌阵挛三阶段演变；常见觉醒后或午后成簇发作（丛集 2–3 级），每月无发作天数 1–3 天。',
        cviBaselineText: '重度皮质性视觉受损（CVI 注视分级 1 级）：仅在暗室强光或高对比闪烁图案下有约 1.0–1.5 秒凝视反应，水平追视 0 级；曾于 3 岁前可短暂追视，2023 年后记为「丢失」。',
        motorAutonomicText: '长病程技能丢失典型档案：3–4 岁时曾能扶站 1 分钟、辅助迈步及喊“妈妈”，6 岁后陆续丢失（运动里程碑 0–1 级，现坐姿需定制轮椅胸腰托支撑）；无目的性抓握（0 级），手部拍手/绞拧刻板动作 70–85 分钟/日；叹气样过度换气 6–10 次/周，夜醒 4–6 次/夜；已行 PEG 胃造瘘（1200 mL/d）。',
        geneticsOrg: '示范大学附属儿科医院 · 罕见癫痫性脑病 MDT 中心',
        reportRef: 'WES-CDKL5-2019-0710 / MDT-2026-1124'
      },
      treatments: [
        {
          courseKind: 'ganaxolone_oral_suspension',
          title: '加奈索龙 + 氯巴占 + 托吡酯三联维持',
          regimenText: '神经内科 MDT 处方原文：加奈索龙口服混悬液 TID + 氯巴占晚间给药 + 托吡酯早晚给药；日间困倦加重时曾由医生将第一种基础药由每日 3 次调回早晚各 1 次（家长原话照录）',
          startDate: '2026-06-18',
          endDate: null,
          adherencePct: 99,
          aedCount: 3,
          sedationNote: '经 PEG 造瘘管准时给药后执行率 99%，日间中度困倦（嗜睡 2→1 级），密集丛集较半年前减少',
          statusText: '长期维持中',
          org: '示范大学附属儿科医院神经内科'
        },
        {
          courseKind: 'peg_gastrostomy_nutrition',
          title: '经皮内镜胃造瘘（PEG）每日 1200mL 管饲',
          regimenText: '小儿消化外科与营养科医嘱：因反复经口喂养呛咳与体重不增，行 PEG 胃造瘘术，每日分 5 次匀速泵入 1200 mL 高能量营养液，给药前后 15mL 温水冲管',
          startDate: '2026-06-25',
          endDate: null,
          adherencePct: 100,
          aedCount: 3,
          sedationNote: '术后无吸入性肺炎，体重 5 个月稳步增长 1.8 kg，造瘘口周围皮肤干燥无肉芽肿',
          statusText: '进行中',
          org: '示范大学附属儿科医院消化营养科'
        },
        {
          courseKind: 'ketogenic_diet_therapy',
          title: '改良 Atkins / 低升糖管饲生酮配方',
          regimenText: '营养科医嘱：管饲配方按改良生酮比例调配，维持血酮 BHB 在 1.4–2.0 mmol/L 温和生酮区间，兼顾能量追赶与胃肠耐受',
          startDate: '2026-07-22',
          endDate: null,
          adherencePct: 98,
          aedCount: 3,
          sedationNote: '晨起血酮 BHB 1.8–2.0 mmol/L，无便秘加重或高脂血症',
          statusText: '进行中',
          org: '示范大学附属儿科医院临床营养科'
        },
        {
          courseKind: 'cvi_motor_rehab_program',
          title: '定制坐姿轮椅 + AFO 踝足矫形器与关节活动度 PT',
          regimenText: '康复科与骨科医嘱：每日穿戴双侧 AFO 踝足矫形器及定制胸腰支撑坐姿系统，每周 3 次被动关节活动度（ROM）与弱光高对比视觉唤醒',
          startDate: '2026-06-18',
          endDate: null,
          adherencePct: 90,
          aedCount: 3,
          sedationNote: '双下肢跟腱挛缩未继续进展，坐姿进食与管饲体位稳固',
          statusText: '长期维持中',
          org: '示范大学附属儿科医院康复科'
        }
      ],
      labs: buildSeries(DATES_B, PHASES_B, '示范大学附属儿科医院 / 陈爸爸代记', {
        SEIZURE_DAILY_FREQ: { vals: [6.8, 5.9, 5.1, 4.6, 4.2], refLow: 0, refHigh: 0, method: '发作轨日志周均日频', notes: ['基线强直+肌阵挛频发', 'PEG规律给药后下降', '暑期复评5.1次/天', '4.6次/天', '近1月稳定在4.2次/天'] },
        SEIZURE_DURATION_SEC: { vals: [68, 58, 50, 45, 42], refLow: 0, refHigh: 30, method: '家属秒表/监控录像计时', notes: ['基线全身僵住口周发青68秒', '58秒', '50秒', '45秒', '平均42秒，未超5分钟红旗线'] },
        SEIZURE_CLUSTER_SEVERITY_GRADE: { vals: [3, 2, 2, 2, 2], refLow: 0, refHigh: 0, method: '家长代记发作丛集分级', notes: ['3级 密集丛集曾启用急救预案', '2级 转为典型3-4次小丛集', '2级 间期嗜睡减轻', '2级 稳定', '2级 未再出现3级持续状态先兆'] },
        SEIZURE_FREE_DAYS_MONTH: { vals: [0, 1, 2, 2, 3], refLow: 15, refHigh: 30, method: '发作轨近30天0发作天数', notes: ['基线整月每日均有发作', '月无发作1天', '月无发作2天', '月无发作2天', '月无发作3天'] },
        GANAXOLONE_ADHERENCE_PCT: { vals: [92, 98, 99, 99, 100], refLow: 90, refHigh: 100, method: '经PEG造瘘管定时给药台账', notes: ['术前经口拒药偶漏', 'PEG术后给药顺畅', '99%执行', '99%执行', '100%准时给药'] },
        AED_COMBINED_COUNT: { vals: [3, 3, 3, 3, 3], refLow: 1, refHigh: 3, method: '在服处方核对（加奈索龙+氯巴占+托吡酯）' },
        SOMNOLENCE_SEDATION_GRADE: { vals: [2, 2, 1, 1, 1], refLow: 0, refHigh: 1, method: '家长日间嗜睡观察口径', notes: ['2级 白天困倦明显', '2级 医生微调基础药频次前', '1级 调整后日间清醒时间增加', '1级 轻度困倦', '1级 坐姿训练期可保持清醒'] },
        BLOOD_BHB_LEVEL: { vals: [1.1, 1.4, 1.7, 1.9, 2.0], refLow: 1.5, refHigh: 3.5, method: '晨起指尖血酮仪（同款）', notes: ['基线管饲前偏低', '改良生酮管饲启动', '1.7 mmol/L', '1.9 mmol/L', '2.0 mmol/L温和达标'] },
        BLOOD_GLUCOSE_FASTING: { vals: [4.6, 4.5, 4.4, 4.3, 4.3], refLow: 3.5, refHigh: 5.2, method: '晨起微量血糖仪' },
        URINE_KETONE_LEVEL: { vals: [1, 2, 2, 2, 3], refLow: 2, refHigh: 4, method: '晨尿酮体试纸（0-4级）' },
        EEG_SPIKE_WAVE_INDEX: { vals: [82, 78, 74, 70, 66], refLow: 0, refHigh: 20, method: '视频脑电图睡眠期SWI', notes: ['基线弥漫慢波伴全导尖棘慢波82%', '78%', '暑期VEEG 74%', '70%', '最近VEEG 66%'] },
        EEG_HYPSARRHYTHMIA_FLAG: { vals: [0, 0, 0, 0, 0], refLow: 0, refHigh: 0, method: '学龄期多灶放电（已非婴儿期高度失律阶段）' },
        CVI_VISUAL_FIXATION_GRADE: { vals: [1, 1, 1, 1, 1], refLow: 3, refHigh: 4, method: 'CVI皮质盲视觉注视分级', notes: ['1级 仅暗室强光闪烁短暂凝视', '1级 强光下抬眼', '1级 1.5秒注视', '1级 稳定', '1级 重度CVI持续视觉唤醒支持'] },
        GAZE_DURATION_SEC: { vals: [1.0, 1.0, 1.2, 1.4, 1.5], refLow: 5.0, refHigh: 15.0, method: '暗室高对比灯箱·40cm·家属计时' },
        VISUAL_TRACKING_SCORE: { vals: [0, 0, 0, 0, 0], refLow: 1, refHigh: 2, method: '红球水平移动0-2级观察口径（追视技能已于2023年丢失）' },
        MOTOR_MILESTONE_CDD_GRADE: { vals: [0, 0, 1, 1, 1], refLow: 3, refHigh: 4, method: 'CDD运动发育里程碑分级', notes: ['0级 营养不良期头颈极度无力', '0级 术后恢复期', '1级 营养改善后俯卧/扶抱可短暂竖头', '1级 定制坐姿系统辅助坐', '1级 俯卧短暂抬头恢复'] },
        HAND_PURPOSEFUL_GRASP: { vals: [0, 0, 1, 1, 1], refLow: 2, refHigh: 3, method: '家属0-3级目的性抓握口径', notes: ['0级 不主动抓物', '0级 不抓', '1级 玩具放进手心可短暂握持', '1级 触碰后握持', '1级 触碰握持保留'] },
        HAND_STEREOTYPY_MIN: { vals: [88, 82, 78, 74, 70], refLow: 0, refHigh: 15, method: '家属当日累计分钟估算（拍手/绞手）' },
        HEIGHT_CM: { vals: [114.2, 114.6, 115.1, 115.6, 116.0], refLow: 122.0, refHigh: 134.0, method: '双人辅助站位身高尺（站位身高可比组）' },
        WEIGHT_KG: { vals: [16.4, 16.9, 17.4, 17.8, 18.2], refLow: 21.0, refHigh: 28.0, method: '大人抱秤差值法（同秤晨起空腹）', notes: ['PEG术前体重偏低', '管饲第5周增0.5kg', '稳步追赶', '17.8 kg', '累计增重1.8 kg'] },
        HAZ_ZSCORE: { vals: [-2.88, -2.86, -2.84, -2.82, -2.80], refLow: -1.0, refHigh: 1.0, method: 'WHO儿童身高标准SDS' },
        WAZ_ZSCORE: { vals: [-2.90, -2.78, -2.66, -2.58, -2.50], refLow: -1.0, refHigh: 1.0, method: 'WHO儿童体重标准SDS' },
        PEG_TUBE_FEED_ML: { vals: [0, 950, 1100, 1200, 1200], refLow: 1000, refHigh: 1300, method: 'PEG胃造瘘营养泵每日总量记录', notes: ['术前经口进食困难', 'PEG术后爬坡至950mL', '1100mL/天', '达标1200mL/天', '稳定1200mL/天无反流'] },
        NIGHT_WAKING_COUNT: { vals: [5.5, 5.0, 4.6, 4.4, 4.2], refLow: 0, refHigh: 1.0, method: '睡眠轨夜间坐起哭醒/磨牙独立计数' },
        TOTAL_SLEEP_HOURS: { vals: [7.4, 7.8, 8.0, 8.2, 8.5], refLow: 9.0, refHigh: 11.0, method: '家长24小时累计睡眠记录' },
        BREATHING_EVENT_FREQ: { vals: [10, 9, 8, 7, 6], refLow: 0, refHigh: 0, method: '呼吸轨叹气样深呼吸/憋气周汇总（与发作不合并）' },
        REHAB_WEEKLY_SESSIONS: { vals: [2, 2, 3, 3, 3], refLow: 3, refHigh: 6, method: '关节ROM物理治疗与弱光视觉唤醒周打卡' },
        CAREGIVER_SLEEP_HOURS: { vals: [3.6, 3.9, 4.2, 4.5, 4.8], refLow: 6.0, refHigh: 8.0, method: '代记家长（陈爸爸/陈妈妈轮班）夜间连续睡眠' }
      }),
      seizureLogs: [
        { loggedOn: '2026-06-18', timeOfDay: '20:30', seizureVerbatimText: '晚间全身突然僵住、头向左偏、口周发青，随后双侧手脚抽动（家长原话，已拍监控录像）', seizureDailyFreq: 6.8, seizureDurationSec: 68, seizureClusterLevel: 3, seizureFreeDaysMonth: 0, wakeSleepState: '清醒期', videoRescueNote: '当日傍晚连续丛集发作 4 次，按神经科书面急救预案予咪达唑仑鼻喷后缓解，已录像归档', recorderName: '陈爸爸', org: '家庭发作轨日记 B-021' },
        { loggedOn: '2026-08-26', timeOfDay: '19:20', seizureVerbatimText: '管饲后半小时全身一硬、眼神发直（家长原话，已录像）', seizureDailyFreq: 5.1, seizureDurationSec: 50, seizureClusterLevel: 2, seizureFreeDaysMonth: 2, wakeSleepState: '清醒期', videoRescueNote: '50秒自行缓过，未再出现密集3级丛集', recorderName: '陈爸爸', org: '家庭发作轨日记 B-022' },
        { loggedOn: '2026-11-24', timeOfDay: '20:45', seizureVerbatimText: '右侧手脚规律抽动，约42秒停止，事后入睡（家长原话，已录像）', seizureDailyFreq: 4.2, seizureDurationSec: 42, seizureClusterLevel: 2, seizureFreeDaysMonth: 3, wakeSleepState: '清醒期', videoRescueNote: 'PEG 规律给药后近1月日均发作降至 4.2 次，月度无发作 3 天', recorderName: '陈妈妈', org: '家庭发作轨日记 B-024' }
      ],
      ketogenicDietLogs: [
        { loggedOn: '2026-06-18', dietRatioText: '术前经口低升糖饮食（进食量不足）', bloodBhbMmol: 1.1, bloodGlucoseMmol: 4.6, urineKetoneLevel: 1, eegSpikeWaveIndex: 82, eegHypsarrhythmiaFlag: 0, eegReportVerbatim: '【年度VEEG报告原文】背景为弥漫性中-高波幅 θ/δ 慢波，清醒与睡眠期双侧多灶性及全导尖慢波、棘慢波频繁发放（睡眠期 SWI 约 82%），符合学龄期 CDD 第三阶段多灶伴肌阵挛脑电特征。', org: '示范大学附属儿科医院脑电室' },
        { loggedOn: '2026-11-24', dietRatioText: '改良生酮管饲营养液（经 PEG 每日 1200 mL）', bloodBhbMmol: 2.0, bloodGlucoseMmol: 4.3, urineKetoneLevel: 3, eegSpikeWaveIndex: 66, eegHypsarrhythmiaFlag: 0, eegReportVerbatim: '【暑期及秋季VEEG复核原文】多灶性棘慢波发放较基线有所减少（睡眠期 SWI 约 66%），未见全面性电持续状态。', org: '示范大学附属儿科医院神经内科' }
      ],
      cviVisionScreenLogs: [
        { assessedOn: '2026-06-18', timepointLabel: '年度MDT基线', cviFixationLevel: 1, gazeDurationSec: 1.0, visualTrackingScore: 0, observeConditionText: '暗室高对比灯箱 · 距离 40 cm · 强光闪烁红球', cviRehabLinkNote: '仅在强光下短暂抬眼看约 1.0 秒（1级），不追视（0级，2023年7月丢失追视技能）；对应近30天弱光视觉唤醒打卡 8 次', labOrg: '示范大学附属儿科医院眼科' },
        { assessedOn: '2026-11-24', timepointLabel: '最近一次MDT复诊', cviFixationLevel: 1, gazeDurationSec: 1.5, visualTrackingScore: 0, observeConditionText: '暗室高对比灯箱 · 距离 40 cm · 安静未发作', cviRehabLinkNote: '高对比光源下凝视约 1.5 秒（1级），配合听觉摇铃与触觉开关进行多感官互动；对应近30天打卡 12 次', labOrg: '陈爸爸代记' }
      ],
      motorMilestoneLogs: [
        { loggedOn: '2026-06-18', motorCddLevel: 0, handPurposefulGrasp: 0, handStereotypyMin: 88, milestoneTristateNote: '12项里程碑三态：已获得 7 项、未获得 1 项（短语）、丢失 4 项（扶站 2025-11 丢失 / 独走 2024-03 丢失 / 追视 2023-07 丢失 / 喊妈妈单字 2022-05 丢失）；无发育商评分', rehabWeeklySessions: 2, handConditionNote: '定制坐姿轮椅内玩具放手心才能短暂握住，拍手/绞手刻板动作约 88 分钟/天（近两周发作变密期）', org: '陈爸爸代记' },
        { loggedOn: '2026-11-24', motorCddLevel: 1, handPurposefulGrasp: 1, handStereotypyMin: 70, milestoneTristateNote: '12项里程碑三态维持（已获得 7 项 / 未获得 1 项 / 丢失 4 项均带丢失日期与家长原话，方便复诊逐条核对）；营养改善后扶抱竖头与俯卧短暂抬头恢复至 1 级', rehabWeeklySessions: 3, handConditionNote: '触碰手心后可短暂握持软球（1级），拍手/绞手刻板动作降至约 70 分钟/天；每周 3 次关节 ROM 与坐姿 PT 打卡', org: '示范大学附属儿科医院康复科 / 陈爸爸代记' }
      ],
      gastrostomyNutritionLogs: [
        { loggedOn: '2026-06-18', heightMode: '站位身高', heightCm: 114.2, weightKg: 16.4, hazZscore: -2.88, wazZscore: -2.90, pegTubeFeedMl: 0, nightWakingCount: 5.5, totalSleepHours: 7.4, breathingEventFreq: 10, caregiverSleepHours: 3.6, pegSleepBreathNote: '【喂养】术前经口进食极慢伴呛咳，体重仅 16.4 kg；【呼吸轨】清醒期连续叹气样深吸气与晨醒憋气 10 次/周（与发作严格分轨）；【睡眠轨】半夜哭醒、坐起磨牙拍手平均 5.5 次/夜', org: '陈爸爸代记' },
        { loggedOn: '2026-08-26', heightMode: '站位身高', heightCm: 115.1, weightKg: 17.4, hazZscore: -2.84, wazZscore: -2.66, pegTubeFeedMl: 1100, nightWakingCount: 4.6, totalSleepHours: 8.0, breathingEventFreq: 8, caregiverSleepHours: 4.2, pegSleepBreathNote: '【喂养】PEG 胃造瘘术后管饲达 1100 mL/天，给药与喂水再无呛咳；【呼吸轨】叹气样呼吸 8 次/周；【睡眠轨】夜醒 4.6 次/夜', org: '示范大学附属儿科医院营养科' },
        { loggedOn: '2026-11-24', heightMode: '站位身高', heightCm: 116.0, weightKg: 18.2, hazZscore: -2.80, wazZscore: -2.50, pegTubeFeedMl: 1200, nightWakingCount: 4.2, totalSleepHours: 8.5, breathingEventFreq: 6, caregiverSleepHours: 4.8, pegSleepBreathNote: '【喂养】PEG 每日 1200 mL 管饲稳定，体重升至 18.2 kg（WAZ 回升 0.4 SD）；【呼吸轨】每周呼吸事件 6 次（独立计数不与发作相加）；【睡眠轨】夜醒 4.2 次/夜，夫妻分上下半夜轮班后连续睡眠升至 4.8 小时', org: '陈爸爸代记' }
      ],
      milestones: [
        { code: 'headLift', state: 'got', date: '2019-06-05', note: '俯卧能抬头（家长原话）', recorder: '陈妈妈' },
        { code: 'roll', state: 'got', date: '2019-11-20', note: '会自主翻身（家长原话）', recorder: '陈妈妈' },
        { code: 'sit', state: 'got', date: '2020-02-14', note: '能在靠垫保护下坐一会儿（家长原话）', recorder: '陈妈妈' },
        { code: 'stand', state: 'lost', date: '2025-11-17', note: '以前扶着能站 1 分钟，这半年站不住（家长原话）', recorder: '陈爸爸' },
        { code: 'walk', state: 'lost', date: '2024-03-10', note: '曾能辅助走十几步，两年前起完全要人抱或坐轮椅（家长原话）', recorder: '陈妈妈' },
        { code: 'grasp', state: 'got', date: '2020-05-02', note: '把软球放进手里会握住（家长原话）', recorder: '陈妈妈' },
        { code: 'reach', state: 'got', date: '2020-09-10', note: '状态好时会朝发声玩具碰触（家长原话）', recorder: '陈妈妈' },
        { code: 'gaze', state: 'got', date: '2021-01-15', note: '近距离强光或人脸前会短暂看 1.5 秒（家长原话）', recorder: '陈妈妈' },
        { code: 'track', state: 'lost', date: '2023-07-08', note: '以前会追视，近三年只在强光下短暂注视（家长原话）', recorder: '陈爸爸' },
        { code: 'babble', state: 'got', date: '2020-07-30', note: '会连续发元音（家长原话）', recorder: '陈妈妈' },
        { code: 'word', state: 'lost', date: '2022-05-20', note: '曾会说“妈妈”，四年前起不再主动说（家长原话）', recorder: '陈妈妈' },
        { code: 'phrase', state: 'not', date: '', note: '从未观察到', recorder: '陈妈妈' }
      ],
      screens: [
        ['veeg', 'reviewed', '2026-11-24', '弥漫性慢波伴多灶尖棘慢波，睡眠期 SWI 66%', '脑电室原件已核'],
        ['cviEye', 'reviewed', '2026-11-24', '重度 CVI（注视分级 1 级，强光注视 1.5 秒）', '眼科低视力门诊'],
        ['ketoLab', 'reviewed', '2026-11-24', 'PEG 改良生酮管饲血酮 BHB 2.0 mmol/L，肝肾功正常', '临床营养科'],
        ['swallowGi', 'reviewed', '2026-11-24', 'PEG 胃造瘘术后 5 个月，每日管饲 1200 mL 无反流呛咳', '消化外科原件已核'],
        ['orthoSpine', 'reviewed', '2026-10-18', '脊柱轻度姿势性侧弯（穿戴坐姿胸腰托与 AFO 矫形器）', '小儿骨科'],
        ['cardiacEcg', 'reviewed', '2026-08-26', '心电图 QTc 416 ms，心脏彩超瓣膜与肺动脉压正常', '心内科超声'],
        ['sleepResp', 'reviewed', '2026-08-26', '叹气样过度换气 6 次/周与夜醒 4.2 次/夜分轨登记，无阻塞性窒息', '呼吸睡眠中心'],
        ['boneDexa', 'reviewed', '2026-10-18', '骨密度 Z 值 -2.1，医嘱规范补充钙剂与骨化三醇/维生素 D', '内分泌骨代谢'],
        ['aacRehab', 'booked', '2026-12-15', '已预约康复工程科评估单键语音开关与听觉触觉沟通板', '待就诊'],
        ['geneticCounsel', 'reviewed', '2019-07-10', 'CDKL5 外显子 12 c.1180C>T 无义变异报告已归档', '遗传中心']
      ],
      meds: [
        { name: '加奈索龙口服混悬液（Ganaxolone / ZTALMY）', schedule: '每日 3 次（随管饲营养餐摇匀后经 PEG 管给药，前中后温水冲管，处方原文照录）', since: '2025-09-10', note: '严格按医嘱执行，不自行调整剂量' },
        { name: '氯巴占片 + 托吡酯胶囊（研粉悬浊经 PEG 管给药）', schedule: '按神经内科 MDT 处方原文早晚定时经 PEG 造瘘管给药', since: '2022-06-08', note: '记录每次调整原因：曾因白天嗜睡明显由医生将基础药频次微调（家长原话）' },
        { name: '咪达唑仑鼻喷雾剂（院外丛集急救备药）', schedule: '仅在出现医生书面急救预案界定的密集丛集或持续状态先兆时按医嘱使用', since: '2025-11-17', note: '每次使用后必须记录发作轨时长与缓解情况并联系神经科' }
      ],
      visitPrep: [
        { kind: 'question', content: '小诺做完 PEG 胃造瘘这 5 个月体重长了 1.8 kg、给药也准时了，但白天还是有约 70 分钟拍手绞手刻板动作，下一次 MDT 要不要请骨科再拍一次脊柱与髋关节正侧位片？', sourceRef: '骨科与康复科联合评估', selectedForExport: true, addedOn: '2026-11-25' },
        { kind: 'question', content: '她目前夜里醒 4 次左右伴磨牙哭闹，呼吸轨每周有 6 次叹气样深呼吸，睡眠专科有没有非镇静类的睡眠节律改善办法？', sourceRef: '呼吸轨与睡眠轨分轨复盘', selectedForExport: true, addedOn: '2026-11-25' },
        { kind: 'checklist', content: '复诊必带：近 3 个月发作/呼吸/睡眠三轨统计表、丢失的 4 项发育里程碑时间线、PEG 每日 1200mL 管饲与血酮 BHB 记录、心脏彩超与骨密度报告', sourceRef: '年度 MDT 联合门诊资料袋', selectedForExport: true, addedOn: '2026-11-25' }
      ],
      feelings: [
        { kind: 'caregiver_fatigue', notedOn: '2026-06-28', topic: '做胃造瘘手术前纠结了整整一年，做好后后悔没早点让孩子少受呛咳的罪', body: '以前每次喂饭喂药都要花一个多小时，小诺呛得满脸通红，我和她妈天天提心吊胆怕吸入性肺炎。做完 PEG 造瘘后，打奶打药顺顺当当，看到她这五个月长了快四斤肉，夜里轮班也没那么焦虑了。', author: '陈爸爸', private: true },
        { kind: 'family', notedOn: '2026-11-25', topic: '把她四岁会喊“妈妈”和扶站的日子记在里程碑时间线里', body: '虽然小诺现在不能自己站、也很少再发“妈妈”那个音，但在工作台里把她曾经获得过、后来哪一天丢失的日期和原话一条条记清楚，每次复诊不用再被反复追问到流泪，医生一眼就能看懂她的全部病程。', author: '陈爸爸', private: true }
      ],
      reports: [
        { reportKey: 'RPT-B-01', title: 'CDKL5 基因全外显子测序与家系验证报告（外显子 12 无义突变）', kind: '基因检测', reportedOn: '2019-07-10', sourceState: '原件已登记', keyFinding: 'CDKL5 (Xp22.13) c.1180C>T (p.Arg394*) 致病性无义截短变异（de novo）' },
        { reportKey: 'RPT-B-02', title: '经皮内镜下胃造瘘术（PEG）出院小结与 5 个月营养随访报告', kind: '胃造瘘与营养', reportedOn: '2026-11-24', sourceState: '原件已登记', keyFinding: '每日 1200 mL 改良生酮管饲耐受良好，体重由 16.4 增至 18.2 kg，血酮 BHB 2.0 mmol/L' },
        { reportKey: 'RPT-B-03', title: '长程视频脑电图（VEEG）与多导睡眠呼吸联合评估报告', kind: '视频脑电图EEG', reportedOn: '2026-11-24', sourceState: '原件已登记', keyFinding: '睡眠期多灶棘慢波 SWI 66%；清醒期叹气样过度换气属自主神经呼吸事件，非癫痫发作' }
      ],
      docs: [
        { name: '2019-07-10_CDKL5外显子12无义突变基因报告原件.pdf', docType: '基因原件', docDate: '2019-07-10', state: '已核对' },
        { name: '2026-06-25_经皮内镜下胃造瘘PEG手术记录与护理单.pdf', docType: '手术原件', docDate: '2026-06-25', state: '已核对' },
        { name: '2026-11-24_年度MDT视频脑电图与骨密度营养随访单.pdf', docType: '检验原件', docDate: '2026-11-24', state: '已核对' }
      ],
      hospitals: [
        { name: '示范大学附属儿科医院', dept: '罕见癫痫性脑病 MDT（神经内科 / 消化外科 PEG 门诊 / 临床营养科 / 康复骨科）', contact: 'CDKL5 多学科年度联合随访中心' }
      ],
      savedTrials: [
        { nctId: 'NCT05064878', recordId: 'CTGOV:NCT05064878', tierLabel: '字段都对得上', matchedCount: 4, checkedCount: 4, unknownCount: 1, statusNote: '登记状态，未核实' },
        { nctId: 'NCT03694275', recordId: 'CTGOV:NCT03694275', tierLabel: '字段都对得上', matchedCount: 3, checkedCount: 3, unknownCount: 1, statusNote: '登记状态，未核实' }
      ]
    }
  ]

  var exported = {
    TODAY: TODAY,
    METRIC_GROUPS: METRIC_GROUPS,
    METRIC_DEFS: METRIC_DEFS,
    DEV_MILESTONES: DEV_MILESTONES,
    SCREEN_ITEMS: SCREEN_ITEMS,
    SCREEN_STATES: SCREEN_STATES,
    TRIAL_SAMPLES: TRIAL_SAMPLES,
    profiles: profiles
  }

  global.DEMO_DATA = exported
  global.CDKL5_DEMO = exported
})(typeof window !== 'undefined' ? window : globalThis)
