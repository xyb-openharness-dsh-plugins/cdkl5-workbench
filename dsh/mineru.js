/**
 * MinerU 六部件（CDKL5 缺乏症 · 小激酶宝 Cdkl5Pal 版）：
 * 导入 → 队列 → 解析 → 候选（in_use=0）→ 人工核对入库 → 重复冲突分流。
 * Token 解析严格遵守「密钥文件先于环境变量」优先级；不落数据库、不进日志。
 */
import { readFileSync as readFileSyncFn, writeFileSync as writeFileSyncFn, mkdirSync, chmodSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { readZip } from '../lib/zip.js'

export const MINERU_TOKEN_URL = 'https://mineru.net/apiManage/token'
export const SECRETS_FILE = '.secrets/mineru-token'

export function defaultTokenFile() {
  return join(homedir(), '.cdkl5-workbench', 'mineru-token')
}

export function resolveToken({ readFileFn, env, tokenFile } = {}) {
  return resolveMineruToken({ readFileFn, env, tokenFile })
}

export function resolveMineruToken({ readFileFn, env, tokenFile } = {}) {
  const read = readFileFn || ((p) => { try { return readFileSyncFn(p, 'utf8') } catch { return null } })
  const secretFile = tokenFile || defaultTokenFile()
  const fromFile = read(secretFile)
  if (fromFile && typeof fromFile === 'string' && fromFile.trim()) return { source: 'file', token: fromFile.trim() }
  const fromEnv = env?.MINERU_TOKEN ?? process.env.MINERU_TOKEN
  if (fromEnv && String(fromEnv).trim()) return { source: 'env', token: String(fromEnv).trim() }
  return null
}

export function saveMineruToken(token, { writeFileFn, tokenFile } = {}) {
  const t = String(token || '').trim()
  if (!t) return { saved: false, reason: 'empty-token' }
  if (t.length > 4096) return { saved: false, reason: 'token-too-long' }
  const file = tokenFile || defaultTokenFile()
  const write = writeFileFn || ((p, s) => {
    mkdirSync(join(file, '..'), { recursive: true })
    writeFileSyncFn(p, s, 'utf8')
    try { chmodSync(p, 0o600) } catch { /* 权限收紧失败不阻塞 */ }
    return true
  })
  write(file, t)
  return { saved: true, path: file }
}

export function importFiles(files, { maxBytes = 50 * 1024 * 1024 } = {}) {
  const supported = ['.txt', '.md', '.csv', '.pdf', '.png', '.jpg', '.jpeg', '.webp', '.docx', '.xlsx']
  const accepted = []
  const rejected = []
  for (const f of files || []) {
    const name = String(f?.name || '')
    const ext = name.slice(name.lastIndexOf('.')).toLowerCase()
    if (!supported.includes(ext)) rejected.push({ name, reason: 'unsupported-type' })
    else if ((f?.size ?? 0) > maxBytes) rejected.push({ name, reason: 'too-large' })
    else accepted.push({ name, ext, size: f?.size ?? null, localOnly: ['.txt', '.md', '.csv'].includes(ext) })
  }
  return { batchId: 'batch-' + Date.now().toString(36), accepted, rejected }
}

export function enqueue(batch) {
  const jobs = (batch?.accepted || []).map((f, i) => ({
    jobId: `${batch.batchId}-${i}`,
    file: f.name,
    channel: f.localOnly ? 'local' : 'mineru-cloud',
    status: f.localOnly ? 'ready' : 'queued',
  }))
  return { batchId: batch?.batchId ?? null, jobs }
}

export function parseJob(job, { token } = {}) {
  if (job.channel === 'mineru-cloud' && !token) {
    return { ...job, status: 'needsSetup', reason: 'MINERU_TOKEN 未配置（设置页填 Token 后启用云解析）', tokenUrl: MINERU_TOKEN_URL }
  }
  return { ...job, status: job.status === 'ready' || token ? 'parsing' : job.status }
}

const NUM = /^[<>≥≤+-]?\s*\d+(?:\.\d+)?$/

export const METRIC_DICT = [
  { code: 'SEIZURE_DAILY_FREQ', names: ['每日发作次数', '日均发作次数', '发作频率', 'SEIZURE_DAILY_FREQ'] },
  { code: 'SEIZURE_DURATION_SEC', names: ['每次发作平均时长', '单次发作持续时长', '发作时长', 'SEIZURE_DURATION_SEC'] },
  { code: 'SEIZURE_CLUSTER_SEVERITY_GRADE', names: ['癫痫发作丛集分级', '发作丛集分级', '丛集分级', 'SEIZURE_CLUSTER_SEVERITY_GRADE'] },
  { code: 'SEIZURE_FREE_DAYS_MONTH', names: ['每月无发作天数', '月度无发作天数', '无发作天数', 'SEIZURE_FREE_DAYS_MONTH'] },
  { code: 'GANAXOLONE_ADHERENCE_PCT', names: ['加奈索龙医嘱执行率', '加那索龙依从率', 'Ganaxolone执行率', 'GANAXOLONE_ADHERENCE_PCT'] },
  { code: 'AED_COMBINED_COUNT', names: ['联合抗发作药物种数', '抗癫痫药种数', 'AED_COMBINED_COUNT'] },
  { code: 'SOMNOLENCE_SEDATION_GRADE', names: ['日间嗜睡与镇静耐受分级', '嗜睡镇静分级', 'SOMNOLENCE_SEDATION_GRADE'] },
  { code: 'BLOOD_BHB_LEVEL', names: ['晨起血β-羟丁酸', '晨起血酮BHB', '血酮BHB', '血酮', 'BLOOD_BHB_LEVEL'] },
  { code: 'BLOOD_GLUCOSE_FASTING', names: ['空腹微量血糖', '空腹血糖', 'BLOOD_GLUCOSE_FASTING'] },
  { code: 'URINE_KETONE_LEVEL', names: ['尿酮试纸定性', '尿酮分级', '尿酮', 'URINE_KETONE_LEVEL'] },
  { code: 'EEG_SPIKE_WAVE_INDEX', names: ['脑电图棘慢波发放指数', '棘慢波指数', 'SWI', 'EEG_SPIKE_WAVE_INDEX'] },
  { code: 'EEG_HYPSARRHYTHMIA_FLAG', names: ['脑电图高度失律标记', '高度失律标记', 'EEG_HYPSARRHYTHMIA_FLAG'] },
  { code: 'CVI_VISUAL_FIXATION_GRADE', names: ['皮质盲视觉注视分级', 'CVI视觉注视分级', 'CVI注视分级', 'CVI_VISUAL_FIXATION_GRADE'] },
  { code: 'GAZE_DURATION_SEC', names: ['单次最长注视时长', '单次最长注视', '注视时长', 'GAZE_DURATION_SEC'] },
  { code: 'VISUAL_TRACKING_SCORE', names: ['追视反应观察分级', '追视分级', '追视', 'VISUAL_TRACKING_SCORE'] },
  { code: 'MOTOR_MILESTONE_CDD_GRADE', names: ['CDD运动发育里程碑分级', '运动里程碑分级', 'MOTOR_MILESTONE_CDD_GRADE'] },
  { code: 'HAND_PURPOSEFUL_GRASP', names: ['有目的性抓握分级', '目的性抓握', '抓握分级', 'HAND_PURPOSEFUL_GRASP'] },
  { code: 'HAND_STEREOTYPY_MIN', names: ['手部刻板动作每日累计时长', '刻板动作时长', '刻板动作', 'HAND_STEREOTYPY_MIN'] },
  { code: 'HEIGHT_CM', names: ['身长/身高', '卧位身长', '站位身高', '身高', 'HEIGHT_CM'] },
  { code: 'WEIGHT_KG', names: ['体重', '清晨体重', 'WEIGHT_KG'] },
  { code: 'HAZ_ZSCORE', names: ['年龄别身长/身高Z-score', '身长Z值', 'HAZ', 'HAZ_ZSCORE'] },
  { code: 'WAZ_ZSCORE', names: ['年龄别体重Z-score', '体重Z值', 'WAZ', 'WAZ_ZSCORE'] },
  { code: 'PEG_TUBE_FEED_ML', names: ['胃造瘘每日管饲营养液量', 'PEG管饲量', '管饲营养液量', 'PEG_TUBE_FEED_ML'] },
  { code: 'NIGHT_WAKING_COUNT', names: ['夜间异常觉醒次数', '夜间觉醒次数', '夜醒次数', 'NIGHT_WAKING_COUNT'] },
  { code: 'TOTAL_SLEEP_HOURS', names: ['全天总睡眠时长', '总睡眠时长', 'TOTAL_SLEEP_HOURS'] },
  { code: 'BREATHING_EVENT_FREQ', names: ['每周呼吸事件次数', '呼吸事件频次', 'BREATHING_EVENT_FREQ'] },
  { code: 'REHAB_WEEKLY_SESSIONS', names: ['每周康复训练打卡次数', '康复训练打卡', 'REHAB_WEEKLY_SESSIONS'] },
  { code: 'CAREGIVER_SLEEP_HOURS', names: ['代记家长夜间连续睡眠时长', '照护者夜间睡眠', 'CAREGIVER_SLEEP_HOURS'] },
]

export function parseLocalText(text, { dateHint } = {}) {
  const out = []
  let currentDate = dateHint ?? null
  const lines = String(text || '').split(/\r?\n/)
  for (const raw of lines) {
    const line = raw.trim()
    if (!line) continue
    const dm = line.match(/(\d{4}[-/年]\d{1,2}[-/月]\d{1,2})/)
    if (dm) {
      const parts = dm[1].replace(/年|月|\//g, '-').replace(/日/g, '').split('-')
      currentDate = `${parts[0]}-${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}`
    }
    for (const entry of METRIC_DICT) {
      let matchedLine = false
      for (const name of entry.names) {
        const re = new RegExp('(?:^|\\s|｜|\\|)' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*[:：\\s]\\s*([<>≥≤+-]?\\s*\\d+(?:\\.\\d+)?)\\s*([a-zA-Z/\\u4e00-\\u9fa5%·°⁹²μµ]+)?', 'i')
        const m = line.match(re)
        if (m && NUM.test(m[1])) {
          out.push({
            code: entry.code,
            matchedName: name,
            date: currentDate,
            valueText: m[1].trim(),
            unit: (m[2] || '').trim() || null,
            kind: 'metric',
          })
          matchedLine = true
          break
        }
      }
      if (matchedLine) break
    }
  }
  return out
}

export function extractObservationCandidates(text, dateHint = null) {
  return parseLocalText(text, { dateHint }).map((c) => {
    const num = Number(c.valueText.replace(/[<>≥≤\s]/g, ''))
    return {
      sourceLocator: `line:${c.matchedName}`,
      confidence: 0.9,
      payload: {
        metricCode: c.code,
        valueNum: num,
        valueRaw: c.valueText,
        comparator: /[<>≥≤]/.test(c.valueText) ? (c.valueText.includes('<') ? '<' : '>') : '=',
        unitRaw: c.unit,
        occurredAt: c.date ?? dateHint ?? null,
        sourceText: `${c.matchedName} ${c.valueText}${c.unit ? ' ' + c.unit : ''}`,
      },
    }
  }).filter((c) => Number.isFinite(c.payload.valueNum))
}

export function toCandidates(parsed) {
  return (parsed || []).map((c) => ({ ...c, inUse: 0 }))
}

export function describeMineruFailure(error) {
  const status = error?.status ?? error?.httpStatus ?? null
  if (status === 401 || status === 403) return { kind: 'AUTH', message: `Token 无效或已过期，请前往 ${MINERU_TOKEN_URL} 重新获取` }
  if (status === 429) return { kind: 'QUOTA', message: 'MinerU 配额受限，请稍后重试或更换 Token' }
  return { kind: 'NETWORK', message: String(error?.message || error || '云解析失败') }
}

export async function extractWithMineru(bytes, ext, { token, fetchImpl = globalThis.fetch } = {}) {
  if (!token) {
    const err = new Error(`缺少 MinerU Token，请先前往 ${MINERU_TOKEN_URL} 申请并在设置页保存`)
    err.kind = 'NO_TOKEN'
    throw err
  }
  if (typeof fetchImpl !== 'function') throw new Error('当前运行时缺少 fetch 实现')
  if (ext === '.zip') {
    const zip = readZip(bytes)
    const mdName = zip.names.find((n) => n.endsWith('.md'))
    if (mdName) return { markdown: zip.text(mdName) }
  }
  const err = new Error('当前为离线/本机环境，未发起外部云上传；请确认网络与 Token 后在客户端触发解析')
  err.kind = 'OFFLINE'
  throw err
}
