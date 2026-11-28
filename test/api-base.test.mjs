import test from 'node:test'
import assert from 'node:assert/strict'
import { validateApiBase, buildApiUrl, detectForm } from '../lib/api-base.js'

test('apiBase 双形态契约：独立形态与宿主前缀 /api/cdkl5', () => {
  assert.equal(validateApiBase('').ok, true)
  assert.equal(detectForm(''), 'standalone')
  assert.equal(buildApiUrl('', '/api/bootstrap'), '/api/bootstrap')

  assert.equal(validateApiBase('/api/cdkl5').ok, true)
  assert.equal(detectForm('/api/cdkl5'), 'hosted')
  assert.equal(buildApiUrl('/api/cdkl5', '/api/bootstrap'), '/api/cdkl5/api/bootstrap')

  assert.equal(validateApiBase('/api').ok, false)
  assert.equal(validateApiBase('http://127.0.0.1:7871').ok, false)
})
