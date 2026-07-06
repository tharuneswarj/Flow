import * as THREE from 'three';
import { SlicedLayer } from './MeshSlicer';
import { PerlinNoise } from './noise';

export const DEFAULT_SEED = 1337;

export enum PatternType {
    NONE = 'none',
    SINE_WAVE = 'sine_wave',
    ZIGZAG = 'zigzag',
    NOISE = 'noise'
}

export interface PatternSettings {
    type: PatternType;
    amplitude: number; // Max deviation in mm
    frequency: number; // Cycles per layer perimeter
    phaseOffset: number; // Rotation per layer (for twist/spirals)
    seed: number; // Seed for the deterministic noise field
}

export class PatternGenerator {
    static apply(layers: SlicedLayer[], settings: PatternSettings): SlicedLayer[] {
        if (settings.type === PatternType.NONE) return layers;

        // One noise field per generation run so NOISE stays deterministic and
        // coherent across layers for a given seed.
        const noise = new PerlinNoise(settings.seed ?? DEFAULT_SEED);

        // layerIndex is now a true per-layer index (loops are grouped by
        // layer), so phaseOffset advances once per layer as intended.
        return layers.map((layer, layerIndex) => ({
            z: layer.z,
            loops: layer.loops.map((loop) => PatternGenerator.applyToLoop(loop, layerIndex, settings, noise)),
        }));
    }

    // Displace one closed contour radially about its own centroid.
    private static applyToLoop(
        loop: THREE.Vector3[],
        layerIndex: number,
        settings: PatternSettings,
        noise: PerlinNoise
    ): THREE.Vector3[] {
        if (loop.length < 2) return loop;

        const center = new THREE.Vector3();
        const box = new THREE.Box3().setFromPoints(loop);
        box.getCenter(center);

        // NOTE: this modifies the existing sampled points. On sparse contours
        // high-frequency patterns will alias; resampling is future work.
        return loop.map((p) => {
            const pClone = p.clone();
            const angle = Math.atan2(p.z - center.z, p.x - center.x);
            // Radius in the XZ plane.
            const radius = Math.sqrt(Math.pow(p.x - center.x, 2) + Math.pow(p.z - center.z, 2));

            let offset = 0;

            switch (settings.type) {
                case PatternType.SINE_WAVE: {
                    const wavePhase = angle * settings.frequency + (layerIndex * settings.phaseOffset);
                    offset = Math.sin(wavePhase) * settings.amplitude;
                    break;
                }
                case PatternType.ZIGZAG: {
                    // Proper triangle wave in [-1, 1]. JS % keeps the sign of the
                    // dividend, so atan2's negative angles produced a phase in
                    // (-1, 1) and an offset of +1x..+5x amplitude instead of the
                    // intended ±1x. Wrap into [0, 1) before folding.
                    const raw = (angle * settings.frequency) / (2 * Math.PI);
                    const zigPhase = raw - Math.floor(raw);
                    offset = (Math.abs(zigPhase - 0.5) * 4 - 1) * settings.amplitude;
                    break;
                }
                case PatternType.NOISE: {
                    // Deterministic, spatially coherent field (see noise.ts).
                    // x follows the perimeter angle, y climbs with the layer.
                    const n = noise.noise((angle / Math.PI) * settings.frequency, layerIndex * 0.15);
                    offset = n * settings.amplitude;
                    break;
                }
            }

            // Apply the offset radially in the XZ plane; Y (height) is untouched.
            const outputRadius = radius + offset;
            pClone.x = center.x + Math.cos(angle) * outputRadius;
            pClone.z = center.z + Math.sin(angle) * outputRadius;

            return pClone;
        });
    }
}
