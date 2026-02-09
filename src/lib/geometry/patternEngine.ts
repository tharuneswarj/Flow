import { PatternType } from "@/types/pattern";

// Simplex/Perlin noise implementation would go here or be imported.
// For now, using Math.random for 'fake' noise in this snippet, 
// strictly we should import a library like 'simplex-noise' or 'three/src/math/MathUtils'.

export const calculatePatternOffset = (
    type: PatternType,
    angle: number, // 0 to 2PI
    layerIndex: number,
    layerHeight: number,
    totalHeight: number,
    params: Record<string, number>
): number => {

    const z = layerIndex * layerHeight;
    const t = z / totalHeight; // Normalized height 0..1

    switch (type) {
        case 'SINE': {
            const amp = params.amplitude ?? 2;
            const freq = params.frequency ?? 10;
            const phase = (params.phase ?? 0.1) * layerIndex;
            return Math.sin(angle * freq + phase) * amp;
        }
        case 'SQUARE': {
            const amp = params.amplitude ?? 2;
            const freq = params.frequency ?? 8;
            return Math.sign(Math.sin(angle * freq)) * amp;
        }
        case 'TRIANGLE': {
            const amp = params.amplitude ?? 2;
            const freq = params.frequency ?? 12;
            // Triangle wave formula
            return (2 * amp / Math.PI) * Math.asin(Math.sin(angle * freq));
        }
        case 'TWIST': {
            // Twist doesn't affect radius directly in the same way, usually it rotates coordinates.
            // But here we return radial offset. 
            // Actually, twist should probably rotate the angle, not add radial offset.
            // This might require a change in how we consume this function.
            return 0;
        }
        case 'NOISE': {
            // Placeholder for noise
            const scale = params.scale ?? 10;
            const amp = params.amplitude ?? 3;
            return (Math.sin(angle * scale) + Math.cos(z * 0.1)) * amp * 0.5;
        }
        default:
            return 0;
    }
};
