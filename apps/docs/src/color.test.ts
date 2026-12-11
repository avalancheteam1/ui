/* eslint-disable no-restricted-syntax -- test fixtures are literal colour values */
import { describe, expect, it } from 'vitest'
import { colorFormats } from './color'

describe('colorFormats', () => {
  it('converts opaque, translucent and color-mix() results', () => {
    expect(colorFormats('rgb(230, 33, 47)')).toEqual({ hex: '#e6212f', rgb: 'rgb(230, 33, 47)' })
    expect(colorFormats('rgba(255, 255, 255, 0.08)')).toEqual({ hex: '#ffffff14', rgb: 'rgba(255, 255, 255, 0.08)' })
    expect(colorFormats('color(srgb 0.901961 0.129412 0.184314 / 0.1)')).toEqual({ hex: '#e6212f1a', rgb: 'rgba(230, 33, 47, 0.1)' })
    expect(colorFormats('transparent')).toBeNull()
  })
})
