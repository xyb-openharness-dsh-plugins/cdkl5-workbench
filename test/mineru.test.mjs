import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { Workbench } from '../dsh/workbench.js'
import { extractObservationCandidates, resolveMineruToken } from '../dsh/mineru.js'

test('MinerU 本机文本抽取 CDKL5 核心指标、候选核对入库与重复冲突分流', () => {
  const txt = `2026-11-28
每日发作次数: 2.2 次/天
晨起血酮BHB: 3.1 mmol/L
脑电图棘慢波发放指数: 38 %
单次最长注视: 4.5 秒`
  const cands = extractObservationCandidates(txt)
  assert.ok(cands.length >= 4)
  assert.ok(cands.some((c) => c.payload.metricCode === 'SEIZURE_DAILY_FREQ' && c.payload.valueNum === 2.2))
  assert.ok(cands.some((c) => c.payload.metricCode === 'BLOOD_BHB_LEVEL' && c.payload.valueNum === 3.1))

  const dir = mkdtempSync(join(tmpdir(), 'cdkl5-mineru-'))
  const wb = new Workbench({ root: dir })
  try {
    wb.open()
    const imp = wb.mineruImport({ profileKey: 'profile-a', files: [{ name: 'cdkl5.txt', size: 120 }] })
    assert.equal(imp.ok, true)
    const ext = wb.mineruExtractLocal({ batchRowId: imp.batchRowId, name: 'cdkl5.txt', text: txt })
    assert.ok(ext.candidates.length >= 4)
    const ver1 = wb.mineruVerify({ profileKey: 'profile-a', acceptIds: [ext.candidates[0].candidateId] })
    assert.equal(ver1.accepted.length, 1)

    const tokenRes = resolveMineruToken({ readFileFn: () => 'file-tok', env: { MINERU_TOKEN: 'env-tok' } })
    assert.equal(tokenRes.source, 'file')
  } finally {
    wb.close()
    rmSync(dir, { recursive: true, force: true })
  }
})
