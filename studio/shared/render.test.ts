/**
 * The bar grid `--bars` prints is validated at the boundary before a render
 * leans on it (Plan 0266 Phase 3 holds the refusal's wording).
 *
 * The refusal is the studio's prefix, then the failing path, then the
 * validator's own words. Only the first two are the studio's to promise, so the
 * tests hold those and leave the tail free.
 */
import { describe, expect, it } from 'vitest'

import { parseBarGrid } from './render'

const GRID = { fps: '30', frames: 120, bar_starts: [0, 60], bar_locked: [true, false] }

describe('reading a bar grid', () => {
  it('reads a well-formed grid as it was printed', () => {
    expect(parseBarGrid(GRID)).toEqual(GRID)
  })

  it('refuses a malformed grid with its prefix and the failing path', () => {
    expect(() => parseBarGrid({ ...GRID, bar_starts: [0, -1] })).toThrow(
      /^the bar grid is not one the studio reads: bar_starts\.1 \S/,
    )
    expect(() => parseBarGrid({ ...GRID, frames: 'many' })).toThrow(
      /^the bar grid is not one the studio reads: frames \S/,
    )
  })

  it('refuses a key it was not written against, naming the key', () => {
    expect(() => parseBarGrid({ ...GRID, tempo: 120 })).toThrow(
      /^the bar grid is not one the studio reads: .*tempo/,
    )
  })
})
