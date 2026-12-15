import { describe, expect, it } from 'vitest';
import { GUIDES, genericGuide, guideFor, guideOrGeneric, isHold, motionFor, posePath } from '../exerciseGuides';
import { DEFAULT_PROGRAM, MOBILITY } from '../program';
import { READY_PROGRAMS } from '../programs';
import { buildPlanOffline } from '../planBuilder';
import type { Equipment } from '../planBuilder';


const allNames = (): string[] => {
  const names = new Set<string>();
  for (const d of DEFAULT_PROGRAM) for (const e of d.exercises) names.add(e.name);
  for (const p of READY_PROGRAMS) for (const d of p.days) for (const e of d.exercises) names.add(e.name);
  for (const days of [2, 3, 4, 5, 6])
    for (const equipment of ['full', 'dumbbells', 'none'] as Equipment[])
      for (const d of buildPlanOffline({ goal: 'muscle', days, equipment, experience: 'some', avoid: '' })) for (const e of d.exercises) names.add(e.name);
  for (const m of MOBILITY) names.add(m.name);
  return [...names];
};

describe('exercise guides', () => {
  it('cover every exercise in the built-in programs, ready-made programs, and coach plans', () => {
    const missing = allNames().filter((n) => !guideFor(n));
    expect(missing).toEqual([]);
  });

  it('match the right movement for similar names', () => {
    expect(guideFor('Barbell bench press')?.id).toBe('bench');
    expect(guideFor('Dumbbell floor press')?.id).toBe('floorpress');
    expect(guideFor('Incline dumbbell press')?.id).toBe('incline');
    expect(guideFor('Standing overhead press')?.id).toBe('ohp');
    expect(guideFor('Seated dumbbell shoulder press')?.id).toBe('dbohp');
    expect(guideFor('Dumbbell overhead triceps extension')?.id).toBe('triext');
    expect(guideFor('Bent-over barbell row')?.id).toBe('row');
    expect(guideFor('One-arm dumbbell row')?.id).toBe('dbrow');
    expect(guideFor('Inverted rows under a sturdy table')?.id).toBe('invrow');
    expect(guideFor('Barbell curls')?.id).toBe('curl-bar');
    expect(guideFor('Hammer curls')?.id).toBe('curl');
    expect(guideFor('Barbell back squat')?.id).toBe('squat-bar');
    expect(guideFor('Bodyweight squats')?.id).toBe('squat');
    expect(guideFor('Deep bodyweight squat hold')?.id).toBe('squathold');
    expect(guideFor('Dumbbell Romanian deadlift')?.id).toBe('rdl-db');
    expect(guideFor('Romanian deadlift')?.id).toBe('rdl-bar');
    expect(guideFor('Standing hamstring hinge stretch')?.id).toBe('hamhinge');
    expect(guideFor('Single-leg calf raises')?.id).toBe('calf');
    expect(guideFor('PUSH-UPS')?.id).toBe('pushup');
    expect(guideFor('World’s greatest stretch')?.id).toBe('wgs');
  });

  it('give nothing for an exercise it does not know', () => {
    expect(guideFor('Sled drag with a friend')).toBeNull();
    expect(guideFor('')).toBeNull();
  });

  it('have steps, tips and things to avoid, and unique ids', () => {
    expect(new Set(GUIDES.map((g) => g.id)).size).toBe(GUIDES.length);
    for (const g of GUIDES) {
      expect(g.steps.length, g.id).toBeGreaterThanOrEqual(3);
      expect(g.cues.length, g.id).toBeGreaterThanOrEqual(1);
      expect(g.avoid.length, g.id).toBeGreaterThanOrEqual(1);
    }
  });

  it('have figures whose start and end can be animated into each other, inside the picture', () => {
    for (const g of GUIDES.filter((x) => x.motion)) {
      const m = motionFor(g.motion!);
      const shape = (d: string) => d.replace(/[-\d.]+/g, '#');
      expect(shape(posePath(m.a)), g.id).toBe(shape(posePath(m.b)));
      for (const pose of [m.a, m.b]) for (const [x, y] of Object.values(pose)) {
        expect(x, `${g.id} x`).toBeGreaterThanOrEqual(0);
        expect(x, `${g.id} x`).toBeLessThanOrEqual(100);
        expect(y, `${g.id} y`).toBeGreaterThanOrEqual(0);
        expect(y, `${g.id} y`).toBeLessThanOrEqual(100);
      }
    }
  });

  it('treat planks and holds as holds, and presses as movements', () => {
    expect(isHold(motionFor('plank'))).toBe(true);
    expect(isHold(motionFor('hollow'))).toBe(true);
    expect(isHold(motionFor('bench'))).toBe(false);
  });
});

describe('general guide for unknown exercises', () => {
  it('is used when an exercise has no guide of its own, and never replaces a real one', () => {
    expect(guideOrGeneric('Sled drag with a friend').id).toBe('generic');
    expect(guideOrGeneric('Sled drag with a friend').title).toBe('Sled drag with a friend');
    expect(guideOrGeneric('Barbell bench press').id).toBe('bench');
    expect(genericGuide('  ').title).toBe('This exercise');
    expect(genericGuide('x').motion).toBeUndefined();
  });

  it('matches common spellings of push-ups, pull-ups and chin-ups', () => {
    expect(guideFor('Push up')?.id).toBe('pushup');
    expect(guideFor('Pull up')?.id).toBe('pullup');
    expect(guideFor('Chin ups')?.id).toBe('pullup');
  });
});

