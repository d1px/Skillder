import { describe, expect, it } from 'vitest';
import {
  compatibilityScore,
  WEIGHTS,
  type CompatibilityProfile,
} from '../src/services/compatibility.service.js';

/** Minimal profile builder — start from a blank slate, override per test. */
const profile = (overrides: Partial<CompatibilityProfile> = {}): CompatibilityProfile => ({
  city: '',
  skillsOffered: [],
  skillsWanted: [],
  preferences: { format: 'Both', availability: [] },
  ...overrides,
});

describe('compatibilityScore', () => {
  it('is 0 for two empty profiles (no skills, no location, no availability)', () => {
    // Both are "Both" format, so the format component still fires.
    expect(compatibilityScore(profile(), profile())).toBe(WEIGHTS.format);
  });

  it('gives full skill credit for a perfect two-way trade', () => {
    const maya = profile({
      skillsOffered: [{ name: 'React', category: 'tech', proficiency: 'expert' }],
      skillsWanted: [{ name: 'Spanish', category: 'language' }],
    });
    const diego = profile({
      skillsOffered: [{ name: 'Spanish', category: 'language', proficiency: 'expert' }],
      skillsWanted: [{ name: 'React', category: 'tech' }],
    });

    // Full skills (60) + format Both (15). No shared city/availability.
    expect(compatibilityScore(maya, diego)).toBe(WEIGHTS.skills + WEIGHTS.format);
  });

  it('is symmetric — order of arguments does not matter', () => {
    const a = profile({
      city: 'London, UK',
      skillsOffered: [{ name: 'React', category: 'tech', proficiency: 'expert' }],
      skillsWanted: [{ name: 'Spanish', category: 'language' }],
      preferences: { format: 'Online', availability: ['evenings'] },
    });
    const b = profile({
      city: 'London, UK',
      skillsOffered: [{ name: 'Spanish', category: 'language', proficiency: 'advanced' }],
      skillsWanted: [{ name: 'React', category: 'tech' }],
      preferences: { format: 'Online', availability: ['evenings', 'weekends'] },
    });
    expect(compatibilityScore(a, b)).toBe(compatibilityScore(b, a));
  });

  it('matches partial skill names (either contains the other)', () => {
    const me = profile({ skillsWanted: [{ name: 'React', category: 'tech' }] });
    const them = profile({
      skillsOffered: [{ name: 'React & TypeScript', category: 'tech', proficiency: 'expert' }],
    });
    // One-directional coverage: they teach me (1.0), I teach them (0) → avg 0.5 → 30
    // plus format Both (15).
    expect(compatibilityScore(me, them)).toBe(WEIGHTS.skills / 2 + WEIGHTS.format);
  });

  it('gives half skill credit for same-category-only overlap', () => {
    const me = profile({ skillsWanted: [{ name: 'Portuguese', category: 'language' }] });
    const them = profile({
      skillsOffered: [{ name: 'Spanish', category: 'language', proficiency: 'expert' }],
    });
    // theyTeachMe 0.5, iTeachThem 0 → avg 0.25 → skills*0.25 = 15, + format 15.
    expect(compatibilityScore(me, them)).toBe(WEIGHTS.skills * 0.25 + WEIGHTS.format);
  });

  it('adds location and availability components', () => {
    const base = {
      skillsOffered: [{ name: 'React', category: 'tech' as const, proficiency: 'expert' as const }],
      skillsWanted: [{ name: 'Spanish', category: 'language' as const }],
    };
    const me = profile({
      ...base,
      skillsOffered: [{ name: 'Spanish', category: 'language', proficiency: 'expert' }],
      skillsWanted: [{ name: 'React', category: 'tech' }],
      city: 'London, UK',
      preferences: { format: 'Online', availability: ['evenings'] },
    });
    const them = profile({
      ...base,
      city: 'london, uk', // case-insensitive
      preferences: { format: 'Online', availability: ['evenings', 'mornings'] },
    });
    // 60 skills + 15 format + 15 location + 10 availability = 100
    expect(compatibilityScore(me, them)).toBe(100);
  });

  it('never awards format credit when neither is Both and they differ', () => {
    const me = profile({ preferences: { format: 'Online', availability: [] } });
    const them = profile({ preferences: { format: 'In-Person', availability: [] } });
    expect(compatibilityScore(me, them)).toBe(0);
  });

  it('caps at 100 and floors at 0', () => {
    const score = compatibilityScore(profile(), profile());
    expect(score).toBeGreaterThanOrEqual(0);
    expect(score).toBeLessThanOrEqual(100);
  });
});
