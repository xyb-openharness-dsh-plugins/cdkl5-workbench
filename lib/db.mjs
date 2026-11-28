/**
 * 小激酶宝 Cdkl5Pal · 真实 SQLite 持久化层（对应 schema/schema.sql & 0001_initial.sql）
 *
 * 硬约束：
 *  1. 迁移只增不改（schema/00*.sql 按编号执行并记录 sha256 账本）；
 *  2. 裸 SELECT 一律 ORDER BY rowid 保证读序确定；
 *  3. 演示种子直接同源读取 public/demo-data.js（开发态回退 prototypes/v0.1/demo-data.js），杜绝两套数据漂移；
 *  4. 三出口私密隔离走 lib/privacy.mjs 的 filterPublicRecords / stripPrivateFromBootstrap；
 *  5. 全部事实写入支持版本字段 ver，新建真实患儿档案写 is_demo = 0 与林小希/陈小诺演示档案并存。
 */
import { DatabaseSync } from 'node:sqlite'
import { readFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { runInNewContext } from 'node:vm'
import { filterPublicRecords, stripPrivateFromBootstrap, countPrivateRecords } from './privacy.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
export const ROOT_DIR = join(HERE, '..')
export const SCHEMA_DIR = join(ROOT_DIR, 'schema')

export function migrationFiles(dir = SCHEMA_DIR) {
  if (!existsSync(dir)) return []
  return readdirSync(dir).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort()
}

export function sha256(text) {
  return createHash('sha256').update(text).digest('hex')
}

export function openStore(file) {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true })
  const db = new DatabaseSync(file)
  db.exec('PRAGMA foreign_keys = ON;')
  db.exec('PRAGMA journal_mode = WAL;')
  migrate(db)
  return db
}

export function migrate(db, dir = SCHEMA_DIR) {
  db.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
    migration TEXT PRIMARY KEY,
    sha256 TEXT NOT NULL,
    applied_at TEXT NOT NULL DEFAULT (datetime('now'))
  );`)
  const applied = new Set(
    db.prepare('SELECT migration FROM schema_migrations ORDER BY rowid').all().map((r) => r.migration),
  )
  const files = migrationFiles(dir)
  let ran = 0
  for (const f of files) {
    if (applied.has(f)) continue
    const sql = readFileSync(join(dir, f), 'utf8')
    db.exec('BEGIN')
    try {
      db.exec(sql)
      db.prepare('INSERT INTO schema_migrations (migration, sha256) VALUES (?,?)').run(f, sha256(sql))
      db.exec('COMMIT')
      ran += 1
    } catch (error) {
      db.exec('ROLLBACK')
      throw new Error(`迁移 ${f} 失败：${error.message}`)
    }
  }
  return { ran, total: files.length }
}

export function closeStore(db) {
  try { db?.close?.() } catch { /* 已关闭 */ }
}

export function tableNames(db) {
  return db.prepare(`SELECT name FROM sqlite_master WHERE type='table'
    AND name NOT LIKE 'sqlite_%' AND name <> 'schema_migrations' ORDER BY name`).all().map((r) => r.name)
}

let _cachedSeed = null
export function loadDemoSeed() {
  if (_cachedSeed) return _cachedSeed
  const cands = [
    join(ROOT_DIR, 'public', 'demo-data.js'),
    join(ROOT_DIR, 'prototypes', 'v0.1', 'demo-data.js'),
  ]
  const file = cands.find((p) => existsSync(p))
  if (!file) throw new Error('找不到 demo-data.js（既无 public/ 也无 prototypes/v0.1/）')
  const code = readFileSync(file, 'utf8')
  const sandbox = { window: {} }
  sandbox.globalThis = sandbox.window
  runInNewContext(code, sandbox, { filename: file })
  if (!sandbox.window.DEMO_DATA) throw new Error('demo-data.js 未导出 DEMO_DATA')
  _cachedSeed = sandbox.window.DEMO_DATA
  return _cachedSeed
}

export function hasDemoData(db) {
  const row = db.prepare('SELECT COUNT(*) AS n FROM subjects WHERE is_demo = 1').get()
  return Number(row?.n || 0) > 0
}

const CHILD_TABLES = [
  'lab_results', 'cdkl5_genetic_profiles', 'ganaxolone_aed_logs', 'seizure_logs',
  'ketogenic_diet_logs', 'cvi_vision_screen_logs', 'motor_milestone_logs',
  'gastrostomy_nutrition_logs', 'feelings_logs', 'visit_prep_items', 'trials_matches',
  'viewpoints', 'reports', 'hospitals', 'documents', 'meds', 'profile_facts',
  'section_titles', 'metric_group_titles',
]

export const DEFAULT_METRIC_GROUPS = [
  { key: 'seizure_logs', title: '1. 早发癫痫与发作日志' },
  { key: 'ganaxolone_aeds', title: '2. 加奈索龙与抗癫痫药依从及耐受' },
  { key: 'ketogenic_bhb', title: '3. 生酮饮食与血酮代谢监测' },
  { key: 'eeg_features', title: '4. 脑电图 EEG 放电与电学特征随访' },
  { key: 'cvi_visual_fixation', title: '5. 皮质性视觉损伤 CVI 与视觉注视' },
  { key: 'motor_milestones_cdd', title: '6. CDD 特异性运动发育里程碑' },
  { key: 'peg_growth_nutrition', title: '7. 胃造瘘喂养与生长发育营养' },
  { key: 'sleep_breathing_obs', title: '8. 睡眠障碍与过度换气/呼吸事件' },
  { key: 'rehab_caregiver_qol', title: '9. 康复训练打卡与照护者负荷' },
]

export function seedDemoData(db, { force = false } = {}) {
  if (!force && hasDemoData(db)) {
    const n = db.prepare('SELECT COUNT(*) AS n FROM subjects').get().n
    return { skipped: true, profiles: Number(n) }
  }
  const seed = loadDemoSeed()
  db.exec('BEGIN')
  try {
    if (force) {
      const demoKeys = db.prepare('SELECT profile_key FROM subjects WHERE is_demo = 1 ORDER BY rowid').all().map((r) => r.profile_key)
      for (const k of demoKeys) {
        for (const t of CHILD_TABLES) db.prepare(`DELETE FROM ${t} WHERE profile_key = ?`).run(k)
        db.prepare('DELETE FROM subjects WHERE profile_key = ?').run(k)
      }
    }

    const insMetric = db.prepare(`INSERT OR REPLACE INTO metric_defs
      (key, title, category, unit, decimals, chart_mode, change_mode, color, ctcae_term, note, ord)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
    ;(seed.METRIC_DEFS || []).forEach((m, idx) => {
      insMetric.run(
        m.key, m.title, m.category, m.unit, m.decimals ?? 1,
        m.chartMode || 'curve', m.changeMode || 'pct',
        m.color || '#2b5b84', m.ctcaeTerm ?? null, m.note ?? null, idx,
      )
    })

    const insSubject = db.prepare(`INSERT OR REPLACE INTO subjects
      (profile_key, name, age_years, meta, headline, anchor_date, anchor_label, action_plan, dash_keys, created_on, is_demo)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
    const insGroupTitle = db.prepare(`INSERT OR REPLACE INTO metric_group_titles
      (profile_key, category, title, ord) VALUES (?,?,?,?)`)
    const insGeno = db.prepare(`INSERT INTO cdkl5_genetic_profiles
      (profile_key, specimen_date, gene_variant_text, cdkl5_domain_text, inheritance_origin_text,
       epilepsy_onset_text, cvi_baseline_text, motor_autonomic_text,
       genetics_org, report_ref, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insTreat = db.prepare(`INSERT INTO ganaxolone_aed_logs
      (profile_key, course_kind, title, regimen_text, start_date, end_date, adherence_pct,
       aed_count, sedation_note, status_text, org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insSeizure = db.prepare(`INSERT INTO seizure_logs
      (profile_key, logged_on, time_of_day, seizure_verbatim_text, seizure_daily_freq,
       seizure_duration_sec, seizure_cluster_level, seizure_free_days_month, wake_sleep_state,
       video_rescue_note, recorder_name, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insKeto = db.prepare(`INSERT INTO ketogenic_diet_logs
      (profile_key, logged_on, diet_ratio_text, blood_bhb_mmol, blood_glucose_mmol,
       urine_ketone_level, eeg_spike_wave_index, eeg_hypsarrhythmia_flag, eeg_report_verbatim,
       org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insCvi = db.prepare(`INSERT INTO cvi_vision_screen_logs
      (profile_key, assessed_on, timepoint_label, cvi_fixation_level, gaze_duration_sec,
       visual_tracking_score, observe_condition_text, cvi_rehab_link_note, lab_org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insMotor = db.prepare(`INSERT INTO motor_milestone_logs
      (profile_key, logged_on, motor_cdd_level, hand_purposeful_grasp, hand_stereotypy_min,
       milestone_tristate_note, rehab_weekly_sessions, hand_condition_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insPeg = db.prepare(`INSERT INTO gastrostomy_nutrition_logs
      (profile_key, logged_on, height_mode, height_cm, weight_kg, haz_zscore, waz_zscore,
       peg_tube_feed_ml, night_waking_count, total_sleep_hours, breathing_event_freq,
       caregiver_sleep_hours, peg_sleep_breath_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insLab = db.prepare(`INSERT INTO lab_results
      (profile_key, metric_key, measured_on, care_phase, value, value_text, unit, ref_low, ref_high, method, org, report_id, is_private, note, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insMed = db.prepare(`INSERT INTO meds
      (profile_key, name, schedule_text, since_on, note, is_private, ver)
      VALUES (?,?,?,?,?,?,1)`)
    const insVisit = db.prepare(`INSERT INTO visit_prep_items
      (profile_key, item_kind, content, source_ref, selected_for_export, added_on, answered_on, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,1)`)
    const insFeel = db.prepare(`INSERT INTO feelings_logs
      (profile_key, kind, noted_on, topic, body, author, is_private, ver)
      VALUES (?,?,?,?,?,?,?,1)`)
    const insReport = db.prepare(`INSERT INTO reports
      (profile_key, report_key, title, kind, reported_on, source_state, key_finding, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,1,?)`)
    const insDoc = db.prepare(`INSERT INTO documents
      (profile_key, name, doc_type, doc_date, state, file_path, is_private, created_on)
      VALUES (?,?,?,?,?,?,?,?)`)
    const insHosp = db.prepare(`INSERT INTO hospitals
      (profile_key, name, dept, contact, ver, created_on)
      VALUES (?,?,?,?,?,?)`)
    const insTrial = db.prepare(`INSERT OR REPLACE INTO trials_matches
      (profile_key, nct_id, record_id, snapshot_date, tier_label, matched_count, checked_count, unknown_count,
       evidence_json, status_note, is_saved, user_track_state, saved_on, note)
      VALUES (?,?,?,?,?,?,?,?,?,?,1,'准备问',?,NULL)`)
    const insFact = db.prepare(`INSERT OR REPLACE INTO profile_facts
      (profile_key, fact_key, fact_value, fact_date, is_private, ver)
      VALUES (?,?,?,?,0,1)`)

    const groups = Array.isArray(seed.METRIC_GROUPS) && seed.METRIC_GROUPS.length ? seed.METRIC_GROUPS : DEFAULT_METRIC_GROUPS

    for (const p of seed.profiles || []) {
      const dashKeys = Array.isArray(p.dashKeys) && p.dashKeys.length
        ? p.dashKeys
        : ['SEIZURE_DAILY_FREQ', 'SEIZURE_CLUSTER_SEVERITY_GRADE', 'CVI_VISUAL_FIXATION_GRADE', 'MOTOR_MILESTONE_CDD_GRADE']
      insSubject.run(
        p.id, p.name, p.ageYears ?? null, p.tag ?? null, p.headline ?? null,
        p.anchorDate ?? null, p.anchorLabel ?? null, p.actionPlan ?? null,
        JSON.stringify(dashKeys), seed.TODAY, p.isDemo ? 1 : 0,
      )
      groups.forEach((g, idx) => insGroupTitle.run(p.id, g.key, g.title, idx))

      if (p.cdkl5Record && p.cdkl5Record.geneVariantText) {
        const dg = p.cdkl5Record
        insGeno.run(
          p.id, dg.specimenDate ?? null, dg.geneVariantText, dg.cdkl5DomainText || '',
          dg.inheritanceOriginText ?? null, dg.epilepsyOnsetText ?? null,
          dg.cviBaselineText ?? null, dg.motorAutonomicText ?? null,
          dg.geneticsOrg ?? null, dg.reportRef ?? null, seed.TODAY,
        )
        if (dg.subtypeLabel) insFact.run(p.id, 'cdkl5_subtype_label', dg.subtypeLabel, seed.TODAY)
      }
      for (const t of p.treatments || []) {
        insTreat.run(
          p.id, t.courseKind, t.title, t.regimenText ?? null, t.startDate, t.endDate ?? null,
          t.adherencePct ?? null, t.aedCount ?? null, t.sedationNote ?? null,
          t.statusText ?? null, t.org ?? null, t.note ?? null, seed.TODAY,
        )
      }
      for (const sz of p.seizureLogs || []) {
        insSeizure.run(
          p.id, sz.loggedOn, sz.timeOfDay ?? null, sz.seizureVerbatimText || '家长原话发作记录',
          sz.seizureDailyFreq ?? null, sz.seizureDurationSec ?? null,
          sz.seizureClusterLevel ?? null, sz.seizureFreeDaysMonth ?? null,
          sz.wakeSleepState ?? '清醒期', sz.videoRescueNote ?? null,
          sz.recorderName ?? '代记家长', sz.org ?? null, sz.note ?? null, sz.private ? 1 : 0,
        )
      }
      for (const kd of p.ketogenicDietLogs || []) {
        insKeto.run(
          p.id, kd.loggedOn, kd.dietRatioText ?? null, kd.bloodBhbMmol ?? null,
          kd.bloodGlucoseMmol ?? null, kd.urineKetoneLevel ?? null,
          kd.eegSpikeWaveIndex ?? null, kd.eegHypsarrhythmiaFlag ?? null,
          kd.eegReportVerbatim ?? null, kd.org ?? null, kd.note ?? null, kd.private ? 1 : 0,
        )
      }
      for (const cv of p.cviVisionScreenLogs || []) {
        insCvi.run(
          p.id, cv.assessedOn, cv.timepointLabel || 'followup', cv.cviFixationLevel ?? null,
          cv.gazeDurationSec ?? null, cv.visualTrackingScore ?? null,
          cv.observeConditionText ?? null, cv.cviRehabLinkNote ?? null,
          cv.labOrg ?? null, cv.note ?? null, seed.TODAY,
        )
      }
      for (const mm of p.motorMilestoneLogs || []) {
        insMotor.run(
          p.id, mm.loggedOn, mm.motorCddLevel ?? null, mm.handPurposefulGrasp ?? null,
          mm.handStereotypyMin ?? null, mm.milestoneTristateNote ?? null,
          mm.rehabWeeklySessions ?? null, mm.handConditionNote ?? null,
          mm.org ?? null, mm.note ?? null, mm.private ? 1 : 0,
        )
      }
      for (const gn of p.gastrostomyNutritionLogs || []) {
        insPeg.run(
          p.id, gn.loggedOn, gn.heightMode || '卧位身长', gn.heightCm ?? null,
          gn.weightKg ?? null, gn.hazZscore ?? null, gn.wazZscore ?? null,
          gn.pegTubeFeedMl ?? null, gn.nightWakingCount ?? null, gn.totalSleepHours ?? null,
          gn.breathingEventFreq ?? null, gn.caregiverSleepHours ?? null,
          gn.pegSleepBreathNote ?? null, gn.org ?? null, gn.note ?? null, gn.private ? 1 : 0,
        )
      }
      for (const l of p.labs || []) {
        insLab.run(
          p.id, l.metricKey, l.date ?? null, l.carePhase ?? null, l.value ?? null, l.valueText ?? null,
          l.unit ?? null, l.refLow ?? null, l.refHigh ?? null, l.method ?? null,
          l.org ?? null, l.reportId ?? null, l.private ? 1 : 0, l.note ?? null,
        )
      }
      for (const m of p.meds || []) {
        insMed.run(p.id, m.name, m.schedule ?? null, m.since ?? null, m.note ?? null, m.private ? 1 : 0)
      }
      for (const v of p.visitPrep || []) {
        insVisit.run(
          p.id, v.kind || 'question', v.content, v.sourceRef ?? null,
          v.selectedForExport === false ? 0 : 1, v.addedOn ?? seed.TODAY, v.answeredOn ?? null, v.private ? 1 : 0,
        )
      }
      for (const f of p.feelings || []) {
        insFeel.run(p.id, f.kind || 'feel', f.notedOn, f.topic ?? null, f.body, f.author ?? '患儿家长', f.private === false ? 0 : 1)
      }
      for (const r of p.reports || []) {
        insReport.run(p.id, r.reportKey ?? null, r.title, r.kind ?? null, r.reportedOn ?? null, r.sourceState ?? '原件已登记', r.keyFinding ?? null, r.private ? 1 : 0, seed.TODAY)
      }
      for (const d of p.docs || []) {
        insDoc.run(p.id, d.name, d.docType ?? null, d.docDate ?? null, d.state ?? '已登记', d.filePath ?? null, d.private ? 1 : 0, seed.TODAY)
      }
      for (const h of p.hospitals || []) {
        insHosp.run(p.id, h.name, h.dept ?? null, h.contact ?? null, 1, seed.TODAY)
      }
      for (const tr of p.savedTrials || []) {
        insTrial.run(
          p.id, tr.nctId, tr.recordId || `CTGOV:${tr.nctId}`, seed.TODAY,
          tr.tierLabel || '字段都对得上', tr.matchedCount ?? 3, tr.checkedCount ?? 3, tr.unknownCount ?? 1,
          JSON.stringify(tr.evidence || []), tr.statusNote || '登记状态，未核实', seed.TODAY,
        )
      }
    }

    db.exec('COMMIT')
    return { skipped: false, profiles: (seed.profiles || []).length }
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function readMetricDefs(db) {
  return db.prepare('SELECT * FROM metric_defs ORDER BY ord, rowid').all().map((r) => ({
    key: r.key,
    title: r.title,
    category: r.category,
    unit: r.unit,
    decimals: r.decimals,
    chartMode: r.chart_mode,
    discrete: r.chart_mode === 'dots' || r.chart_mode === 'discrete_node',
    changeMode: r.change_mode,
    color: r.color,
    ctcaeTerm: r.ctcae_term,
    note: r.note,
  }))
}

export function readMetricGroups(db) {
  const rows = db.prepare('SELECT DISTINCT category, title, ord FROM metric_group_titles ORDER BY ord, rowid').all()
  if (!rows.length) return DEFAULT_METRIC_GROUPS
  const seen = new Set()
  const out = []
  for (const r of rows) {
    if (seen.has(r.category)) continue
    seen.add(r.category)
    out.push({ key: r.category, title: r.title })
  }
  return out
}

export function readSubject(db, profileKey) {
  const s = db.prepare('SELECT * FROM subjects WHERE profile_key = ?').get(profileKey)
  if (!s) return null
  const parseJson = (str, fallback) => { try { return str ? JSON.parse(str) : fallback } catch { return fallback } }
  const genoRow = db.prepare('SELECT * FROM cdkl5_genetic_profiles WHERE profile_key = ? ORDER BY rowid DESC LIMIT 1').get(profileKey)
  const subtypeFact = db.prepare("SELECT fact_value FROM profile_facts WHERE profile_key = ? AND fact_key = 'cdkl5_subtype_label' ORDER BY ver DESC LIMIT 1").get(profileKey)
  const cdkl5Record = genoRow ? {
    specimenDate: genoRow.specimen_date,
    geneVariantText: genoRow.gene_variant_text,
    cdkl5DomainText: genoRow.cdkl5_domain_text,
    inheritanceOriginText: genoRow.inheritance_origin_text,
    epilepsyOnsetText: genoRow.epilepsy_onset_text,
    cviBaselineText: genoRow.cvi_baseline_text,
    motorAutonomicText: genoRow.motor_autonomic_text,
    geneticsOrg: genoRow.genetics_org,
    reportRef: genoRow.report_ref,
    subtypeLabel: subtypeFact?.fact_value || genoRow.cdkl5_domain_text || '',
  } : null

  const treatments = db.prepare('SELECT * FROM ganaxolone_aed_logs WHERE profile_key = ? ORDER BY start_date, rowid').all(profileKey).map((r) => ({
    id: r.id,
    courseKind: r.course_kind,
    title: r.title,
    regimenText: r.regimen_text,
    startDate: r.start_date,
    endDate: r.end_date,
    adherencePct: r.adherence_pct,
    aedCount: r.aed_count,
    sedationNote: r.sedation_note,
    statusText: r.status_text,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const seizureLogs = db.prepare('SELECT * FROM seizure_logs WHERE profile_key = ? ORDER BY logged_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    loggedOn: r.logged_on,
    timeOfDay: r.time_of_day,
    seizureVerbatimText: r.seizure_verbatim_text,
    seizureDailyFreq: r.seizure_daily_freq,
    seizureDurationSec: r.seizure_duration_sec,
    seizureClusterLevel: r.seizure_cluster_level,
    seizureFreeDaysMonth: r.seizure_free_days_month,
    wakeSleepState: r.wake_sleep_state,
    videoRescueNote: r.video_rescue_note,
    recorderName: r.recorder_name,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const ketogenicDietLogs = db.prepare('SELECT * FROM ketogenic_diet_logs WHERE profile_key = ? ORDER BY logged_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    loggedOn: r.logged_on,
    dietRatioText: r.diet_ratio_text,
    bloodBhbMmol: r.blood_bhb_mmol,
    bloodGlucoseMmol: r.blood_glucose_mmol,
    urineKetoneLevel: r.urine_ketone_level,
    eegSpikeWaveIndex: r.eeg_spike_wave_index,
    eegHypsarrhythmiaFlag: r.eeg_hypsarrhythmia_flag,
    eegReportVerbatim: r.eeg_report_verbatim,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const cviVisionScreenLogs = db.prepare('SELECT * FROM cvi_vision_screen_logs WHERE profile_key = ? ORDER BY assessed_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    assessedOn: r.assessed_on,
    timepointLabel: r.timepoint_label,
    cviFixationLevel: r.cvi_fixation_level,
    gazeDurationSec: r.gaze_duration_sec,
    visualTrackingScore: r.visual_tracking_score,
    observeConditionText: r.observe_condition_text,
    cviRehabLinkNote: r.cvi_rehab_link_note,
    labOrg: r.lab_org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const motorMilestoneLogs = db.prepare('SELECT * FROM motor_milestone_logs WHERE profile_key = ? ORDER BY logged_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    loggedOn: r.logged_on,
    motorCddLevel: r.motor_cdd_level,
    handPurposefulGrasp: r.hand_purposeful_grasp,
    handStereotypyMin: r.hand_stereotypy_min,
    milestoneTristateNote: r.milestone_tristate_note,
    rehabWeeklySessions: r.rehab_weekly_sessions,
    handConditionNote: r.hand_condition_note,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const gastrostomyNutritionLogs = db.prepare('SELECT * FROM gastrostomy_nutrition_logs WHERE profile_key = ? ORDER BY logged_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    loggedOn: r.logged_on,
    heightMode: r.height_mode,
    heightCm: r.height_cm,
    weightKg: r.weight_kg,
    hazZscore: r.haz_zscore,
    wazZscore: r.waz_zscore,
    pegTubeFeedMl: r.peg_tube_feed_ml,
    nightWakingCount: r.night_waking_count,
    totalSleepHours: r.total_sleep_hours,
    breathingEventFreq: r.breathing_event_freq,
    caregiverSleepHours: r.caregiver_sleep_hours,
    pegSleepBreathNote: r.peg_sleep_breath_note,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const labs = db.prepare('SELECT * FROM lab_results WHERE profile_key = ? ORDER BY measured_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    metricKey: r.metric_key,
    date: r.measured_on,
    carePhase: r.care_phase,
    value: r.value,
    valueText: r.value_text,
    unit: r.unit,
    refLow: r.ref_low,
    refHigh: r.ref_high,
    method: r.method,
    org: r.org,
    reportId: r.report_id,
    private: Boolean(r.is_private),
    note: r.note,
  }))

  const meds = db.prepare('SELECT * FROM meds WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    id: r.id,
    name: r.name,
    schedule: r.schedule_text,
    since: r.since_on,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const visitPrep = db.prepare('SELECT * FROM visit_prep_items WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    id: r.id,
    kind: r.item_kind,
    content: r.content,
    sourceRef: r.source_ref,
    selectedForExport: Boolean(r.selected_for_export),
    addedOn: r.added_on,
    answeredOn: r.answered_on,
    private: Boolean(r.is_private),
  }))

  const feelings = db.prepare('SELECT * FROM feelings_logs WHERE profile_key = ? ORDER BY noted_on DESC, rowid DESC').all(profileKey).map((r) => ({
    id: r.id,
    kind: r.kind,
    notedOn: r.noted_on,
    topic: r.topic,
    body: r.body,
    author: r.author,
    private: Boolean(r.is_private),
  }))

  const reports = db.prepare('SELECT * FROM reports WHERE profile_key = ? ORDER BY reported_on DESC, rowid DESC').all(profileKey).map((r) => ({
    id: r.id,
    reportKey: r.report_key,
    title: r.title,
    kind: r.kind,
    reportedOn: r.reported_on,
    sourceState: r.source_state,
    keyFinding: r.key_finding,
    private: Boolean(r.is_private),
  }))

  const docs = db.prepare('SELECT * FROM documents WHERE profile_key = ? ORDER BY doc_date DESC, rowid DESC').all(profileKey).map((r) => ({
    id: r.id,
    name: r.name,
    docType: r.doc_type,
    docDate: r.doc_date,
    state: r.state,
    filePath: r.file_path,
    private: Boolean(r.is_private),
  }))

  const hospitals = db.prepare('SELECT * FROM hospitals WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    id: r.id,
    name: r.name,
    dept: r.dept,
    contact: r.contact,
  }))

  const savedTrials = db.prepare('SELECT * FROM trials_matches WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    nctId: r.nct_id,
    recordId: r.record_id,
    snapshotDate: r.snapshot_date,
    tierLabel: r.tier_label,
    matchedCount: r.matched_count,
    checkedCount: r.checked_count,
    unknownCount: r.unknown_count,
    evidence: parseJson(r.evidence_json, []),
    statusNote: r.status_note,
    userTrackState: r.user_track_state,
    savedOn: r.saved_on,
  }))

  const profile = {
    id: s.profile_key,
    name: s.name,
    ageYears: s.age_years,
    tag: s.meta || '',
    headline: s.headline || '',
    anchorDate: s.anchor_date,
    anchorLabel: s.anchor_label || '',
    actionPlan: s.action_plan,
    dashKeys: parseJson(s.dash_keys, ['SEIZURE_DAILY_FREQ', 'SEIZURE_CLUSTER_SEVERITY_GRADE', 'CVI_VISUAL_FIXATION_GRADE', 'MOTOR_MILESTONE_CDD_GRADE']),
    isDemo: Boolean(s.is_demo),
    cdkl5Record,
    treatments,
    seizureLogs,
    ketogenicDietLogs,
    cviVisionScreenLogs,
    motorMilestoneLogs,
    gastrostomyNutritionLogs,
    labs,
    meds,
    visitPrep,
    feelings,
    reports,
    docs,
    hospitals,
    savedTrials,
  }
  profile.privateCount = countPrivateRecords(profile)
  return profile
}

export function readBootstrap(db) {
  const keys = db.prepare('SELECT profile_key FROM subjects ORDER BY is_demo DESC, rowid ASC').all().map((r) => r.profile_key)
  const profiles = keys.map((k) => readSubject(db, k)).filter(Boolean)
  const seed = (() => { try { return loadDemoSeed() } catch { return { TODAY: '2026-11-28' } } })()
  return {
    TODAY: seed.TODAY || '2026-11-28',
    METRIC_DEFS: readMetricDefs(db),
    METRIC_GROUPS: readMetricGroups(db),
    profiles,
  }
}

export function bootstrapForExit(db, exit = 'export') {
  const raw = readBootstrap(db)
  if (exit === 'raw') return raw
  return stripPrivateFromBootstrap(raw)
}

export function readDerivedStatus(db, profileKey, today = '2026-11-28') {
  const p = readSubject(db, profileKey)
  if (!p) return null
  const publicLabs = filterPublicRecords(p.labs)
  const latestByKey = {}
  for (const l of publicLabs) latestByKey[l.metricKey] = l
  const anchorDays = p.anchorDate ? Math.round((Date.parse(today + 'T00:00:00') - Date.parse(p.anchorDate + 'T00:00:00')) / 86400000) : null
  return {
    profileKey: p.id,
    name: p.name,
    anchorDate: p.anchorDate,
    anchorDays,
    privateCount: countPrivateRecords(p),
    latest: latestByKey,
  }
}

export function listSubjects(db) {
  return db.prepare('SELECT profile_key, name, age_years, meta, is_demo, created_on FROM subjects ORDER BY is_demo DESC, rowid ASC').all()
}

export function createSubject(db, input = {}) {
  const name = String(input.name || '').trim()
  if (!name) throw new Error('患儿姓名/称呼不能为空')
  const key = String(input.profileKey || ('cdkl5-' + Date.now().toString(36))).replace(/[^a-zA-Z0-9_-]/g, '')
  const today = new Date().toISOString().slice(0, 10)
  const ageYears = input.ageYears != null && input.ageYears !== '' ? Number(input.ageYears) : null
  const meta = String(input.meta || input.tag || '新建 CDKL5 缺乏症患儿家长代记随访档案').trim()
  const headline = String(input.headline || `${name} 的本机家长代记 CDKL5 缺乏症随访档案，可陆续登记 CDKL5 基因变异原话、发作/呼吸/夜醒分轨日志、加奈索龙与生酮血酮 BHB、CVI 视觉注视及运动里程碑三态。`).trim()
  const anchorDate = input.anchorDate ? String(input.anchorDate).trim() : today
  const anchorLabel = String(input.anchorLabel || '首次建档随访起点').trim()

  db.prepare(`INSERT INTO subjects
    (profile_key, name, age_years, meta, headline, anchor_date, anchor_label, action_plan, dash_keys, created_on, is_demo)
    VALUES (?,?,?,?,?,?,?,NULL,?,?,0)`)
    .run(key, name, Number.isFinite(ageYears) ? ageYears : null, meta, headline, anchorDate, anchorLabel, JSON.stringify(['SEIZURE_DAILY_FREQ', 'SEIZURE_CLUSTER_SEVERITY_GRADE', 'CVI_VISUAL_FIXATION_GRADE', 'MOTOR_MILESTONE_CDD_GRADE']), today)

  const insGroupTitle = db.prepare('INSERT OR REPLACE INTO metric_group_titles (profile_key, category, title, ord) VALUES (?,?,?,?)')
  DEFAULT_METRIC_GROUPS.forEach((g, idx) => insGroupTitle.run(key, g.key, g.title, idx))

  if (input.geneVariantText || input.cdkl5DomainText || input.inheritanceOriginText) {
    db.prepare(`INSERT INTO cdkl5_genetic_profiles
      (profile_key, specimen_date, gene_variant_text, cdkl5_domain_text, inheritance_origin_text, created_on)
      VALUES (?,?,?,?,?,?)`)
      .run(key, anchorDate, String(input.geneVariantText || '待补充 CDKL5 基因变异原话'), String(input.cdkl5DomainText || 'CDKL5 缺乏症临床随访原话'), input.inheritanceOriginText ?? null, today)
  }
  return { ok: true, profileKey: key, profile: readSubject(db, key) }
}

export function deleteSubject(db, profileKey) {
  const key = String(profileKey || '').trim()
  if (!key) throw new Error('缺少 profileKey')
  const row = db.prepare('SELECT is_demo FROM subjects WHERE profile_key = ?').get(key)
  if (!row) throw new Error('档案不存在：' + key)
  db.exec('BEGIN')
  try {
    for (const t of CHILD_TABLES) db.prepare(`DELETE FROM ${t} WHERE profile_key = ?`).run(key)
    const batches = db.prepare('SELECT id FROM import_batches WHERE profile_key = ?').all(key).map((b) => b.id)
    for (const bid of batches) {
      db.prepare('DELETE FROM import_conflicts WHERE batch_id = ?').run(bid)
      db.prepare('DELETE FROM import_candidates WHERE batch_id = ?').run(bid)
    }
    db.prepare('DELETE FROM import_batches WHERE profile_key = ?').run(key)
    db.prepare('DELETE FROM subjects WHERE profile_key = ?').run(key)
    db.exec('COMMIT')
    return { ok: true, deleted: key }
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function saveHospital(db, input = {}) {
  const key = String(input.profileKey || '').trim()
  const name = String(input.name || '').trim()
  if (!key || !name) throw new Error('缺少 profileKey 或医院名称')
  const today = new Date().toISOString().slice(0, 10)
  const info = db.prepare('INSERT INTO hospitals (profile_key, name, dept, contact, ver, created_on) VALUES (?,?,?,?,1,?)')
    .run(key, name, input.dept ? String(input.dept).trim() : null, input.contact ? String(input.contact).trim() : null, today)
  return { ok: true, id: Number(info.lastInsertRowid) }
}

export function addRecord(db, input = {}) {
  const kind = String(input.kind || '').trim()
  const key = String(input.profileKey || '').trim()
  const p = input.payload || {}
  if (!key) throw new Error('缺少 profileKey')
  if (!db.prepare('SELECT 1 FROM subjects WHERE profile_key = ?').get(key)) throw new Error('档案不存在：' + key)
  const today = new Date().toISOString().slice(0, 10)

  if (kind === 'lab') {
    const metricKey = String(p.metricKey || '').trim()
    if (!metricKey) throw new Error('缺少指标代码 metricKey')
    const val = p.value !== undefined && p.value !== null && p.value !== '' ? Number(p.value) : null
    const info = db.prepare(`INSERT INTO lab_results
      (profile_key, metric_key, measured_on, care_phase, value, value_text, unit, ref_low, ref_high, method, org, report_id, is_private, note, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, metricKey, p.date || today, p.carePhase || '随访期',
        Number.isFinite(val) ? val : null, p.valueText ?? null, p.unit ?? null,
        p.refLow != null ? Number(p.refLow) : null, p.refHigh != null ? Number(p.refHigh) : null,
        p.method || '手工登记', p.org || '家长代记', p.reportId ?? null, p.private ? 1 : 0, p.note ?? null,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'treatment') {
    const title = String(p.title || '').trim()
    if (!title) throw new Error('干预/治疗名称不能为空')
    const info = db.prepare(`INSERT INTO ganaxolone_aed_logs
      (profile_key, course_kind, title, regimen_text, start_date, end_date, adherence_pct, aed_count, sedation_note, status_text, org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,1,?)`)
      .run(
        key, p.courseKind || 'other', title, p.regimenText ?? null, p.startDate || today,
        p.endDate || null, p.adherencePct != null && p.adherencePct !== '' ? Number(p.adherencePct) : null,
        p.aedCount != null && p.aedCount !== '' ? Number(p.aedCount) : null,
        p.sedationNote ?? p.cumulativeNote ?? null, p.statusText || '进行中', p.org ?? null, p.note ?? null, p.private ? 1 : 0, today,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'seizure_log') {
    const info = db.prepare(`INSERT INTO seizure_logs
      (profile_key, logged_on, time_of_day, seizure_verbatim_text, seizure_daily_freq, seizure_duration_sec, seizure_cluster_level, seizure_free_days_month, wake_sleep_state, video_rescue_note, recorder_name, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.loggedOn || today, p.timeOfDay ?? null,
        String(p.seizureVerbatimText || '家长原话发作记录').trim(),
        p.seizureDailyFreq != null && p.seizureDailyFreq !== '' ? Number(p.seizureDailyFreq) : null,
        p.seizureDurationSec != null && p.seizureDurationSec !== '' ? Number(p.seizureDurationSec) : null,
        p.seizureClusterLevel != null && p.seizureClusterLevel !== '' ? Number(p.seizureClusterLevel) : null,
        p.seizureFreeDaysMonth != null && p.seizureFreeDaysMonth !== '' ? Number(p.seizureFreeDaysMonth) : null,
        p.wakeSleepState || '清醒期', p.videoRescueNote ?? null, p.recorderName || '代记家长',
        p.org ?? null, p.note ?? null, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'ketogenic_eeg') {
    const info = db.prepare(`INSERT INTO ketogenic_diet_logs
      (profile_key, logged_on, diet_ratio_text, blood_bhb_mmol, blood_glucose_mmol, urine_ketone_level, eeg_spike_wave_index, eeg_hypsarrhythmia_flag, eeg_report_verbatim, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.loggedOn || today, p.dietRatioText ?? null,
        p.bloodBhbMmol != null && p.bloodBhbMmol !== '' ? Number(p.bloodBhbMmol) : null,
        p.bloodGlucoseMmol != null && p.bloodGlucoseMmol !== '' ? Number(p.bloodGlucoseMmol) : null,
        p.urineKetoneLevel != null && p.urineKetoneLevel !== '' ? Number(p.urineKetoneLevel) : null,
        p.eegSpikeWaveIndex != null && p.eegSpikeWaveIndex !== '' ? Number(p.eegSpikeWaveIndex) : null,
        p.eegHypsarrhythmiaFlag != null && p.eegHypsarrhythmiaFlag !== '' ? Number(p.eegHypsarrhythmiaFlag) : null,
        p.eegReportVerbatim ?? null, p.org ?? null, p.note ?? null, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'cvi_vision') {
    const info = db.prepare(`INSERT INTO cvi_vision_screen_logs
      (profile_key, assessed_on, timepoint_label, cvi_fixation_level, gaze_duration_sec, visual_tracking_score, observe_condition_text, cvi_rehab_link_note, lab_org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,1,?)`)
      .run(
        key, p.assessedOn || today, p.timepointLabel || '家长观察',
        p.cviFixationLevel != null && p.cviFixationLevel !== '' ? Number(p.cviFixationLevel) : null,
        p.gazeDurationSec != null && p.gazeDurationSec !== '' ? Number(p.gazeDurationSec) : null,
        p.visualTrackingScore != null && p.visualTrackingScore !== '' ? Number(p.visualTrackingScore) : null,
        p.observeConditionText ?? null, p.cviRehabLinkNote ?? null, p.labOrg ?? null, p.note ?? null, p.private ? 1 : 0, today,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'motor_milestone') {
    const info = db.prepare(`INSERT INTO motor_milestone_logs
      (profile_key, logged_on, motor_cdd_level, hand_purposeful_grasp, hand_stereotypy_min, milestone_tristate_note, rehab_weekly_sessions, hand_condition_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.loggedOn || today,
        p.motorCddLevel != null && p.motorCddLevel !== '' ? Number(p.motorCddLevel) : null,
        p.handPurposefulGrasp != null && p.handPurposefulGrasp !== '' ? Number(p.handPurposefulGrasp) : null,
        p.handStereotypyMin != null && p.handStereotypyMin !== '' ? Number(p.handStereotypyMin) : null,
        p.milestoneTristateNote ?? null,
        p.rehabWeeklySessions != null && p.rehabWeeklySessions !== '' ? Number(p.rehabWeeklySessions) : null,
        p.handConditionNote ?? null, p.org ?? null, p.note ?? null, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'peg_sleep_breath') {
    const info = db.prepare(`INSERT INTO gastrostomy_nutrition_logs
      (profile_key, logged_on, height_mode, height_cm, weight_kg, haz_zscore, waz_zscore, peg_tube_feed_ml, night_waking_count, total_sleep_hours, breathing_event_freq, caregiver_sleep_hours, peg_sleep_breath_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.loggedOn || today, p.heightMode || '卧位身长',
        p.heightCm != null && p.heightCm !== '' ? Number(p.heightCm) : null,
        p.weightKg != null && p.weightKg !== '' ? Number(p.weightKg) : null,
        p.hazZscore != null && p.hazZscore !== '' ? Number(p.hazZscore) : null,
        p.wazZscore != null && p.wazZscore !== '' ? Number(p.wazZscore) : null,
        p.pegTubeFeedMl != null && p.pegTubeFeedMl !== '' ? Number(p.pegTubeFeedMl) : null,
        p.nightWakingCount != null && p.nightWakingCount !== '' ? Number(p.nightWakingCount) : null,
        p.totalSleepHours != null && p.totalSleepHours !== '' ? Number(p.totalSleepHours) : null,
        p.breathingEventFreq != null && p.breathingEventFreq !== '' ? Number(p.breathingEventFreq) : null,
        p.caregiverSleepHours != null && p.caregiverSleepHours !== '' ? Number(p.caregiverSleepHours) : null,
        p.pegSleepBreathNote ?? null, p.org ?? null, p.note ?? null, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'visit_prep') {
    const content = String(p.content || '').trim()
    if (!content) throw new Error('复诊问题内容不能为空')
    const info = db.prepare(`INSERT INTO visit_prep_items
      (profile_key, item_kind, content, source_ref, selected_for_export, added_on, answered_on, is_private, ver)
      VALUES (?,?,?,?,1,?,NULL,?,1)`)
      .run(key, p.itemKind || 'question', content, p.sourceRef ?? null, p.addedOn || today, p.private ? 1 : 0)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'feeling') {
    const body = String(p.body || '').trim()
    if (!body) throw new Error('感受内容不能为空')
    const info = db.prepare(`INSERT INTO feelings_logs
      (profile_key, kind, noted_on, topic, body, author, is_private, ver)
      VALUES (?,?,?,?,?,?,?,1)`)
      .run(key, p.kind || 'feel', p.notedOn || today, p.topic ?? null, body, p.author || '患儿家长', p.private === false ? 0 : 1)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'med') {
    const name = String(p.name || '').trim()
    if (!name) throw new Error('药物名称不能为空')
    const info = db.prepare('INSERT INTO meds (profile_key, name, schedule_text, since_on, note, is_private, ver) VALUES (?,?,?,?,?,?,1)')
      .run(key, name, p.schedule ?? null, p.since || today, p.note ?? null, p.private ? 1 : 0)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'doc') {
    const name = String(p.name || '').trim()
    if (!name) throw new Error('文件名称不能为空')
    const info = db.prepare('INSERT INTO documents (profile_key, name, doc_type, doc_date, state, file_path, is_private, created_on) VALUES (?,?,?,?,?,?,?,?)')
      .run(key, name, p.docType || '检查报告原件', p.docDate || today, p.state || '已登记', p.filePath ?? null, p.private ? 1 : 0, today)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  throw new Error('不支持的记录类型：' + kind)
}
