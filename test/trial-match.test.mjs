import test from 'node:test'
import assert from 'node:assert/strict'
import '../public/trial-match.js'

const TM = globalThis.TRIAL_MATCH

test('临床试验粗筛纯函数（globalThis.TRIAL_MATCH）：CDKL5 正常匹配 + 健康人群/预防性疫苗硬性排除（pct: 0）', () => {
  assert.ok(TM && typeof TM.score === 'function' && typeof TM.items === 'function')

  const cdkl5Trial = {
    title: 'A Phase 3 Trial of Adjunctive Ganaxolone in Children and Young Adults With CDKL5 Deficiency Disorder (CDD) (Marigold)',
    conditions: ['CDKL5 Deficiency Disorder (CDD)', 'Early-Onset Refractory Epilepsy'],
    rawStudyType: 'INTERVENTIONAL',
    overallStatus: 'COMPLETED',
    hasChinaSite: false,
    healthyVolunteers: false,
    isCdkl5Specific: true,
  }
  const sc1 = TM.score(cdkl5Trial, { type: 'interventional', region: 'all', subtype: 'cdkl5_ganaxolone_aed' })
  assert.ok(sc1.pct >= 75)
  assert.equal(sc1.tier, '字段都对得上')

  /* 兼容 score(items(facts, prefs)) 调用方式 */
  const sc1b = TM.score(TM.items(cdkl5Trial, { type: 'interventional', region: 'all', subtype: 'cdkl5_ganaxolone_aed' }))
  assert.equal(sc1b.pct, sc1.pct)
  assert.equal(sc1b.tier, '字段都对得上')

  const healthyTrial = {
    title: 'Phase 1 Safety and Immunogenicity Study of Preventive Vaccine in Healthy Volunteers',
    conditions: ['Healthy Volunteers', 'CDKL5 Deficiency Disorder'],
    rawStudyType: 'INTERVENTIONAL',
    overallStatus: 'RECRUITING',
    hasChinaSite: true,
    healthyVolunteers: true,
  }
  const sc2 = TM.score(healthyTrial, { type: 'interventional', region: 'china', subtype: 'all' })
  assert.equal(sc2.pct, 0)
  assert.equal(sc2.tier, '硬性条件不满足')

  const nonCdkl5 = {
    title: 'Study of Drug X in Unrelated Skin Dermatitis Patients',
    conditions: ['Dermatitis'],
    rawStudyType: 'INTERVENTIONAL',
    overallStatus: 'RECRUITING',
  }
  const sc3 = TM.score(nonCdkl5, { type: 'all', region: 'all', subtype: 'all' })
  assert.equal(sc3.pct, 0)
  assert.equal(sc3.tier, '硬性条件不满足')
})
