import { describe, it, expect } from 'vitest';
import { Vector3 } from 'three';
import { PatternGenerator, PatternType, PatternSettings } from '../src/lib/geometry/PatternGenerator';
import { SlicedLayer } from '../src/lib/geometry/MeshSlicer';

const circleLayer = (radius = 20, n = 64, z = 0.2): SlicedLayer => ({
    z,
    loops: [
        Array.from({ length: n }, (_, i) => {
            const t = (i / n) * Math.PI * 2;
            return new Vector3(radius * Math.cos(t), 0, radius * Math.sin(t));
        }),
    ],
});

const settings = (over: Partial<PatternSettings>): PatternSettings => ({
    type: PatternType.NONE,
    amplitude: 3,
    frequency: 10,
    phaseOffset: 0.1,
    seed: 1337,
    ...over,
});

const points = (layers: SlicedLayer[]) => layers[0].loops[0];

describe('PatternGenerator noise', () => {
    it('is deterministic for a given seed', () => {
        const s = settings({ type: PatternType.NOISE });
        const a = points(PatternGenerator.apply([circleLayer()], s));
        const b = points(PatternGenerator.apply([circleLayer()], s));

        expect(a.length).toBe(b.length);
        for (let i = 0; i < a.length; i++) {
            expect(a[i].x).toBe(b[i].x);
            expect(a[i].z).toBe(b[i].z);
        }
    });

    it('produces a different field for a different seed', () => {
        const a = points(PatternGenerator.apply([circleLayer()], settings({ type: PatternType.NOISE, seed: 1 })));
        const b = points(PatternGenerator.apply([circleLayer()], settings({ type: PatternType.NOISE, seed: 2 })));

        const differs = a.some((p, i) => p.x !== b[i].x || p.z !== b[i].z);
        expect(differs).toBe(true);
    });
});

describe('PatternGenerator zigzag', () => {
    it('keeps the radial offset within +-amplitude', () => {
        const amplitude = 3;
        const baseRadius = 20;
        const result = points(
            PatternGenerator.apply([circleLayer(baseRadius)], settings({ type: PatternType.ZIGZAG, amplitude }))
        );

        // Before the modulo fix, negative atan2 angles pushed the offset up to
        // +5x amplitude; the radius must now stay within baseRadius +- amplitude.
        for (const p of result) {
            const r = Math.sqrt(p.x * p.x + p.z * p.z);
            expect(r).toBeLessThanOrEqual(baseRadius + amplitude + 1e-6);
            expect(r).toBeGreaterThanOrEqual(baseRadius - amplitude - 1e-6);
        }
    });
});
