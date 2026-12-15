import test from 'node:test'
import assert from 'node:assert/strict'
import { computeNextScrollTop } from './pip.ts'

test('computeNextScrollTop advances smoothly with fractional pixels', () => {
  const next = computeNextScrollTop(10, 30, 16, 500)
  assert.equal(next, 10.48)
})

test('computeNextScrollTop clamps at maxScrollTop', () => {
  const next = computeNextScrollTop(495, 100, 100, 500)
  assert.equal(next, 500)
})

test('computeNextScrollTop returns 0 when maxScrollTop is 0 or negative', () => {
  assert.equal(computeNextScrollTop(10, 60, 16, 0), 0)
  assert.equal(computeNextScrollTop(10, 60, 16, -20), 0)
})

test('computeNextScrollTop clamps deltaMs to [0, 1000]', () => {
  assert.equal(computeNextScrollTop(10, 50, -25, 500), 10)
  assert.equal(computeNextScrollTop(10, 50, 5000, 500), 60)
})
