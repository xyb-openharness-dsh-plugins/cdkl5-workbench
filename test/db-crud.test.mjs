import test from 'node:test'
import assert from 'node:assert/strict'
import { openStore, closeStore, seedDemoData, readBootstrap, createSubject, deleteSubject, addRecord, saveHospital } from '../lib/db.mjs'

test('SQLite 演示播种、建档、新增 CDKL5 记录与删档闭环', () => {
  const db = openStore(':memory:')
  try {
    const seeded = seedDemoData(db)
    assert.equal(seeded.skipped, false)
    assert.equal(seeded.profiles, 2)

    const boot = readBootstrap(db)
    assert.equal(boot.METRIC_GROUPS.length, 9)
    assert.ok(boot.METRIC_DEFS.length >= 22)
    assert.equal(boot.profiles[0].id, 'profile-a')
    assert.ok(boot.profiles[0].name.includes('林小希'))
    assert.ok(boot.profiles[1].name.includes('陈小诺'))
    assert.ok(boot.profiles[0].cdkl5Record.geneVariantText.includes('CDKL5'))
    assert.ok(boot.profiles[1].cdkl5Record.geneVariantText.includes('CDKL5'))

    const dotsKeys = boot.METRIC_DEFS.filter((m) => m.chartMode === 'dots').map((m) => m.key).sort()
    assert.deepEqual(dotsKeys, ['CVI_VISUAL_FIXATION_GRADE', 'MOTOR_MILESTONE_CDD_GRADE', 'SEIZURE_CLUSTER_SEVERITY_GRADE'])

    const created = createSubject(db, { name: '苏小禾', ageYears: 3, tag: 'CDKL5 · 家长代记', geneVariantText: 'CDKL5 c.532C>T', cdkl5DomainText: 'CDKL5 缺乏症' })
    assert.equal(created.ok, true)

    const r1 = addRecord(db, { kind: 'lab', profileKey: created.profileKey, payload: { metricKey: 'SEIZURE_DAILY_FREQ', value: 2.5, unit: '次/天' } })
    assert.equal(r1.ok, true)
    const r2 = addRecord(db, { kind: 'treatment', profileKey: created.profileKey, payload: { courseKind: 'ganaxolone_oral_suspension', title: '加奈索龙 TID 随餐导入', startDate: '2026-11-20' } })
    assert.equal(r2.ok, true)
    const r3 = addRecord(db, { kind: 'seizure_log', profileKey: created.profileKey, payload: { seizureVerbatimText: '晨起双眼右上翻伴双上肢一紧（家长原话）', seizureDailyFreq: 2.5, seizureDurationSec: 25, seizureClusterLevel: 1 } })
    assert.equal(r3.ok, true)
    const r4 = saveHospital(db, { profileKey: created.profileKey, name: '示范儿童医院', dept: '小儿神经内科与生酮营养门诊' })
    assert.equal(r4.ok, true)

    const del = deleteSubject(db, created.profileKey)
    assert.equal(del.ok, true)
  } finally {
    closeStore(db)
  }
})
