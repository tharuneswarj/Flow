import * as THREE from 'three';

export enum PatternType {
    NONE = 'none',
    SINE_WAVE = 'sine_wave',
    ZIGZAG = 'zigzag',
    NOISE = 'noise',
    TWIST = 'twist'
}

export interface PatternSettings {
    type: PatternType;
    amplitude: number; // Max deviation in mm
    frequency: number; // Cycles per layer perimeter
    phaseOffset: number; // Rotation per layer (for twist/spirals)
}

export class PatternGenerator {
    static apply(contours: THREE.Vector3[][], settings: PatternSettings): THREE.Vector3[][] {
        if (settings.type === PatternType.NONE) return contours;

        return contours.map((layer, layerIndex) => {
            if (layer.length < 2) return layer;

            // Calculate center of the layer for radial patterns
            const center = new THREE.Vector3();
            const box = new THREE.Box3().setFromPoints(layer);
            box.getCenter(center);

            // We need to resample the contour to have enough resolution for the wave
            // Simple approach: modifying existing points usually isn't enough if they are sparse.
            // For vase mode on high-poly models, points might be dense enough.
            // Let's assume input is reasonably dense or we might need to subdivide.
            // For now, modifying existing points.

            const newLayer = layer.map((p, i) => {
                const pClone = p.clone();
                const angle = Math.atan2(p.z - center.z, p.x - center.x);
                // Radius in XZ plane
                const radius = Math.sqrt(Math.pow(p.x - center.x, 2) + Math.pow(p.z - center.z, 2));

                let offset = 0;

                switch (settings.type) {
                    case PatternType.SINE_WAVE:
                        // Wave depending on angle
                        const wavePhase = angle * settings.frequency + (layerIndex * settings.phaseOffset);
                        offset = Math.sin(wavePhase) * settings.amplitude;
                        break;
                    case PatternType.ZIGZAG:
                        // Sharp triangle wave
                        const zigPhase = (angle * settings.frequency / (2 * Math.PI)) % 1;
                        offset = (Math.abs(zigPhase - 0.5) * 4 - 1) * settings.amplitude;
                        break;
                    case PatternType.NOISE:
                        offset = (Math.random() - 0.5) * 2 * settings.amplitude;
                        break;
                    case PatternType.TWIST:
                        // Just rotation, effectively handled by phaseOffset in Sine usually, 
                        // but here maybe just rotate the point?
                        // Let's stick to radial offset patterns for now.
                        break;
                }

                // Apply offset radially in XZ plane
                const outputRadius = radius + offset;
                pClone.x = center.x + Math.cos(angle) * outputRadius;
                pClone.z = center.z + Math.sin(angle) * outputRadius;
                // Y remains unchanged (layer height)

                return pClone;
            });

            return newLayer;
        });
    }
}
