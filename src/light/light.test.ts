import { describe, expect, it } from 'vitest'
import { glowColor, glowWeight, isMode, mixFor } from './light'

describe('mixFor', () => {
  it('lights the room with the full sun by day, the lamps faint', () => {
    const mix = mixFor('day', { lightbar: true, lamp: true })
    expect(mix.sun.getHexString()).toBe('ffffff')
    expect(mix.night).toBe(0)
    expect(mix.desk).toBeLessThan(1)
    expect(mix.lightbar).toBe(mix.desk)
    expect(mix.lamp).toBe(mix.desk)
  })

  it('turns the sun into a faint moon at night, the lamps strong', () => {
    const day = mixFor('day', { lightbar: true, lamp: true })
    const night = mixFor('night', { lightbar: true, lamp: true })
    expect(night.night).toBe(1)
    expect(night.sun.r + night.sun.g + night.sun.b).toBeLessThan(0.5)
    expect(night.sun.b).toBeGreaterThan(night.sun.r)
    expect(night.desk).toBeGreaterThan(day.desk)
  })

  it('drops a switched-off lamp out of the mix, day or night', () => {
    for (const mode of ['day', 'night'] as const) {
      const mix = mixFor(mode, { lightbar: false, lamp: false })
      expect(mix.lightbar).toBe(0)
      expect(mix.lamp).toBe(0)
      expect(mix.desk).toBeGreaterThan(0)
    }
  })
})

describe('glowWeight', () => {
  const night = mixFor('night', { lightbar: true, lamp: true })

  it("dims the lightbar's strip when it is off, without blacking it out", () => {
    const off = mixFor('night', { lightbar: false, lamp: true })
    expect(glowWeight('lightbarGlow', night)).toBe(1)
    expect(glowWeight('lightbarGlow', off)).toBeGreaterThan(0)
    expect(glowWeight('lightbarGlow', off)).toBeLessThan(0.2)
  })

  it('caps the LED strips at full, and follows the desk layer by day', () => {
    const day = mixFor('day', { lightbar: true, lamp: true })
    for (const tint of ['ledGlow', 'nicheGlow', 'paintingGlow']) {
      expect(glowWeight(tint, night)).toBe(1)
      expect(glowWeight(tint, day)).toBe(day.desk)
    }
  })

  it('leaves the other glowing parts alone', () => {
    expect(glowWeight('screen', night)).toBe(1)
    expect(glowColor('screen', '#123456', night)).toBe('#123456')
  })

  it('darkens the colour by the weight', () => {
    const off = mixFor('night', { lightbar: false, lamp: false })
    expect(glowColor('lightbarGlow', '#ffffff', off)).not.toBe('#ffffff')
  })
})

describe('isMode', () => {
  it('takes only day and night', () => {
    expect(isMode('day')).toBe(true)
    expect(isMode('night')).toBe(true)
    expect(isMode('dusk')).toBe(false)
    expect(isMode(null)).toBe(false)
  })
})
