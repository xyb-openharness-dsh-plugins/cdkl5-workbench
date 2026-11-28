/* 35 号 · CDKL5 缺乏症（CDD）临床试验粗筛纯函数（小激酶宝 Cdkl5Pal · 仅展示层计算）
 * 红线约束：
 *   1. 判据只来自快照真实字段（title/conditions/studyType/overallStatus/hasChinaSite/healthyVolunteers）；未结构化项标 '?' 不进已对照分母；
 *   2. 可对照项不足 2 条不出百分数（pct = null，归入「需补充信息」）；
 *   3. 待确认（'?'）按 0 符合计，不进已对照分母；
 *   4. 受试人群红线：健康人群 / 预防性疫苗试验一律判「硬性条件不满足」（pct: 0）；
 *   5. 符合度 pct 只在展示层计算，不写判读列、不称"入选资格"或"疗效预测"；
 *   6. 登记状态一律标注「未核实，以官方登记页与主诊医生为准 · 快照 2026-11-28」。
 */
;(function (global) {
  'use strict'

  var RELEVANT = /\bcdkl5\b|\bcdd\b|cyclin[-\s]?dependent\s+kinase[-\s]?like\s*5|ganaxolone|ztalmy|marinus|soticlestat|tak[-\s]?935|fenfluramine|fintepla|ux055|aav9[-\s]?cdkl5|developmental\s+and\s+epileptic\s+encephalopath|early[-\s]?onset\s+infantile\s+epilep|细胞周期蛋白依赖性激酶样\s*5|加那索龙|加奈索龙|早发难治性癫痫|发育性癫痫性脑病|芬氟拉明|索替司他/i

  function items(facts, prefs) {
    var out = []
    var title = String((facts && (facts.fullTitle || facts.title)) || '')
    var conds = Array.isArray(facts && facts.conditions) ? facts.conditions.join(' / ') : String((facts && facts.conditions) || '')
    var haystack = title + ' ' + conds
    var rawType = String((facts && (facts.rawStudyType || facts.studyType)) || '')
    var status = String((facts && (facts.overallStatus || facts.status)) || '')
    var hasChina = Boolean(facts && facts.hasChinaSite)
    var prefType = prefs && prefs.type ? String(prefs.type) : 'all'
    var prefRegion = prefs && prefs.region ? String(prefs.region) : 'all'
    var prefSubtype = prefs && prefs.subtype ? String(prefs.subtype) : 'all'

    /* ① 疾病相关性（硬性条件） */
    var relOk = Boolean(facts && facts.isCdkl5Specific) || RELEVANT.test(haystack)
    out.push({
      state: relOk ? '✓' : '✕',
      label: '与本台疾病相关（CDKL5 缺乏症 CDD / 早发发育性癫痫性脑病 / 加奈索龙 / 基因治疗）',
      hard: true,
      got: '题目「' + (title.length > 48 ? title.slice(0, 48) + '…' : title) + '」',
      req: '登记题目或适应症字段包含 CDKL5 Deficiency Disorder / CDD / Ganaxolone / Soticlestat / Fenfluramine 相关词条'
    })

    /* ①b 受试人群红线：健康人群 / 预防性疫苗试验不是 CDKL5 缺乏症患儿治疗或随访研究 */
    var healthyPop = Boolean(facts && facts.healthyVolunteers) ||
      /healthy\s+(volunteer|participant|female|male|adult|child|subject|women|men)s?|健康(人群|志愿者|受试者)/i.test(haystack + ' ' + title)
    var prophVaccine = /vaccin|疫苗/i.test(haystack + ' ' + title) &&
      /immunogenicity|prophylactic|preventive|phase\s*1\s*healthy|免疫原性|预防性/i.test(haystack + ' ' + title) &&
      !/cdkl5|ganaxolone|epilep|seizure|加那索龙|加奈索龙|癫痫/i.test(title)
    if (healthyPop || prophVaccine) {
      out.push({
        state: '✕',
        label: '受试人群为 CDKL5 缺乏症（CDD）患者（非健康人群 / 预防性疫苗试验）',
        hard: true,
        got: '题目/入排字段提示：接受健康志愿者或属于预防性疫苗研究',
        req: '本台只对照 CDKL5 缺乏症患者治疗、登记或自然史随访研究；健康人群或预防性疫苗试验不适用已确诊患儿'
      })
    }

    /* ② 研究类型偏好 */
    if (prefType !== 'all') {
      var wantInterv = prefType === 'interventional'
      var isInterv = /INTERVENTIONAL|干预|介入/i.test(rawType)
      var isObs = /OBSERVATIONAL|观察/i.test(rawType)
      var typeKnown = isInterv || isObs
      out.push({
        state: !typeKnown ? '?' : ((wantInterv && isInterv) || (!wantInterv && isObs) ? '✓' : '✕'),
        label: '研究类型与偏好一致',
        hard: false,
        got: rawType ? '快照字段 studyType：「' + rawType + '」' : '快照未填 studyType（待核原登记页）',
        req: '建档偏好：' + (wantInterv ? '干预性研究（INTERVENTIONAL）' : '观察性研究（OBSERVATIONAL）')
      })
    } else if (rawType) {
      out.push({
        state: /INTERVENTIONAL|OBSERVATIONAL|干预|观察/i.test(rawType) ? '✓' : '?',
        label: '已登记明确研究类型',
        hard: false,
        got: '快照字段 studyType：「' + rawType + '」',
        req: '登记库具备明确研究类型字段'
      })
    }

    /* ③ 地区/中国中心偏好 */
    if (prefRegion === 'china') {
      out.push({
        state: hasChina ? '✓' : '✕',
        label: '登记信息含中国/港澳台研究中心',
        hard: false,
        got: hasChina ? '快照地区字段含中国/港澳台中心（待核实地开组状态）' : '快照地区字段未见中国中心',
        req: '建档偏好：优先查看含中国/港澳台中心的登记研究'
      })
    }

    /* ④ CDKL5 重点方向精准偏好 */
    if (prefSubtype === 'cdkl5_ganaxolone_aed') {
      var mGana = /ganaxolone|ztalmy|marinus|soticlestat|tak[-\s]?935|fenfluramine|fintepla|neurosteroid|加那索龙|加奈索龙|芬氟拉明|索替司他|抗癫痫/i.test(haystack)
      out.push({
        state: mGana ? '✓' : '?',
        label: '登记词条涉及加奈索龙（Ganaxolone / ZTALMY）或新型靶向抗发作药物（Fenfluramine / Soticlestat）',
        hard: false,
        got: mGana ? '标题/适应症含 Ganaxolone、Fenfluramine 或 Soticlestat 相关词条' : '快照摘要未结构化标注该靶向药方向，标为待确认',
        req: '档案关注 CDKL5 相关难治性癫痫新型抗发作药物研究，以方案原文为准'
      })
    } else if (prefSubtype === 'cdkl5_gene_protein') {
      var mGene = /gene\s+therap|aav|ux055|protein\s+replacement|readthrough|基因治疗|基因替代|蛋白替代/i.test(haystack)
      out.push({
        state: mGene ? '✓' : '?',
        label: '登记词条涉及 AAV 载体 CDKL5 基因替代疗法或蛋白补偿研究',
        hard: false,
        got: mGene ? '标题/适应症含 AAV-CDKL5、UX055 或基因替代治疗词条' : '快照摘要未结构化标注基因治疗要求，标为待确认',
        req: '档案关注 CDKL5 基因替代与病因靶向研究，以方案原文为准'
      })
    } else if (prefSubtype === 'cdkl5_ketogenic_vns') {
      var mKeto = /ketogenic|bhb|vagus\s+nerve|vns|cvi|cortical\s+visual|rehab|生酮|血酮|迷走神经|皮质盲|视觉康复/i.test(haystack)
      out.push({
        state: mKeto ? '✓' : '?',
        label: '登记词条涉及生酮饮食（BHB 监测）、迷走神经刺激（VNS）或 CVI 视觉与发育康复队列',
        hard: false,
        got: mKeto ? '标题/适应症含生酮饮食、VNS 或 CVI 视觉发育康复词条' : '快照摘要未结构化标注生酮/视觉康复要求，标为待确认',
        req: '档案关注非药物抗癫痫干预与 CVI 视觉/运动康复队列研究'
      })
    } else if (prefSubtype === 'cdkl5_natural_registry') {
      var mReg = /iccrn|candid|registry|natural\s+history|longitudinal|outcome\s+measure|登记库|自然史|量表验证/i.test(haystack)
      out.push({
        state: mReg ? '✓' : '?',
        label: '登记词条涉及 CDKL5 国际临床研究网络（ICCRN / CANDID）自然史与发育量表队列',
        hard: false,
        got: mReg ? '标题/适应症含 CANDID、ICCRN 或 CDKL5 自然史登记队列词条' : '快照摘要未结构化标注自然史登记要求，标为待确认',
        req: '档案关注 CDKL5 长期自然史、CVI 与运动里程碑评估研究'
      })
    }

    /* ⑤ 招募状态（硬口径：登记状态未核实，始终标待确认 '?' 不进分母） */
    out.push({
      state: '?',
      label: '当前招募与入排资格（待核官方登记页）',
      hard: false,
      got: '快照登记状态：' + (status || '未知') + '（登记状态一律未核实，条目无法结构化替代入排审核，标为待确认，需核方案原文 · 快照 2026-11-28）',
      req: '实时在招且符合全部年龄下限、CDKL5 致病变异确认、基线月均发作频次与入排标准——以 ClinicalTrials.gov 官方登记页与主诊医师核实为准'
    })

    return out
  }

  function score(itemListOrFacts, prefs) {
    var list = Array.isArray(itemListOrFacts) ? itemListOrFacts : items(itemListOrFacts || {}, prefs || {})
    var hardFail = list.some(function (i) { return i.hard && i.state === '✕' })
    var comparable = list.filter(function (i) { return i.state !== '?' })
    var unknown = list.filter(function (i) { return i.state === '?' }).length
    if (hardFail) {
      var failReason = '未满足硬性条件（疾病相关性或受试人群为 CDKL5 缺乏症患者）；仅作粗筛参考，登记状态未核实 · 快照 2026-11-28'
      return {
        items: list,
        pct: 0,
        ok: 0,
        matched: 0,
        m: comparable.length,
        checked: comparable.length,
        unknown: unknown,
        tier: '硬性条件不满足',
        reason: failReason,
        note: failReason
      }
    }
    if (comparable.length < 2) {
      var okLow = comparable.filter(function (i) { return i.state === '✓' }).length
      var lowReason = '可对照项不足 2 条，暂不出粗筛百分数；待确认项按 0 符合计，需核方案原文 · 快照 2026-11-28'
      return {
        items: list,
        pct: null,
        ok: okLow,
        matched: okLow,
        m: comparable.length,
        checked: comparable.length,
        unknown: unknown,
        tier: '需补充信息',
        reason: lowReason,
        note: lowReason
      }
    }
    var ok = comparable.filter(function (i) { return i.state === '✓' }).length
    var pct = Math.round((ok / comparable.length) * 100)
    var okReason = '粗筛符合度仅反映已对照字段命中比例，不是入组资格，也不代表效果；登记状态未核实 · 快照 2026-11-28'
    return {
      items: list,
      pct: pct,
      ok: ok,
      matched: ok,
      m: comparable.length,
      checked: comparable.length,
      unknown: unknown,
      tier: tierOf(pct),
      reason: okReason,
      note: okReason
    }
  }

  function tierOf(pct) {
    if (pct == null) return '需补充信息'
    if (pct >= 75) return '字段都对得上'
    if (pct >= 40) return '部分对得上'
    if (pct >= 1) return '需补充信息'
    return '硬性条件不满足'
  }

  function tierLabel(pct) {
    if (pct == null) return '需补充信息（可对照不足 2 条）'
    if (pct >= 75) return '高 · 字段都对得上'
    if (pct >= 40) return '中 · 部分对得上'
    if (pct >= 1) return '低 · 少数对得上'
    return '硬性条件不满足'
  }

  var api = {
    items: items,
    score: score,
    tier: tierOf,
    tierLabel: tierLabel,
    RELEVANT: RELEVANT
  }

  global.TRIAL_MATCH = api
  global.Cdkl5TrialMatch = api
})(typeof window !== 'undefined' ? window : globalThis)
