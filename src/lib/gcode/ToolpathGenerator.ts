import { Vector3 } from 'three';
import { PatternType } from '@/types/pattern';
import { calculatePatternOffset } from '@/lib/geometry/patternEngine';

interface GenerationParams {
    product: string;
    geometry: {
        height: number;
        radius: number;
        segments: number;
        topScale: number;
    };
    pattern: {
        type: PatternType;
        params: Record<string, number>;
    };
    settings: {
        layerHeight: number;
        nozzleDiameter: number;
        vaseMode: boolean; // If true, generates a spiral
    };
}

export class ToolpathGenerator {
    static generate(params: GenerationParams): Vector3[][] {
        const { product, geometry, pattern, settings } = params;
        const paths: Vector3[][] = [];

        // Determine total layers
        const totalLayers = Math.ceil(geometry.height / settings.layerHeight);

        // Loop through layers
        // If vaseMode, we might treat this differently (continuous Z). 
        // For visualization, loops are easier to handle initially.

        for (let i = 0; i < totalLayers; i++) {
            const z = i * settings.layerHeight; // Base Z for this layer
            const layerPath: Vector3[] = [];

            // Percentage of height
            const progress = z / geometry.height;

            // Current Radius (Linear interpolation for scale)
            // TODO: Support curves (Loft) for Vase/Bowl later
            const currentRadius = geometry.radius * (1 + (geometry.topScale - 1) * progress);

            // Generate points around the perimeter
            for (let j = 0; j <= geometry.segments; j++) {
                // Fraction 0..1 around the circle
                const theta = (j / geometry.segments) * Math.PI * 2;

                // For Vase Mode, Z should spiral up. 
                // z + (portion of layerHeight)
                const actualZ = settings.vaseMode
                    ? z + (settings.layerHeight * (j / geometry.segments))
                    : z;

                // Stop if exceeded height
                if (actualZ > geometry.height) break;

                // Base coordinates
                let x = Math.cos(theta) * currentRadius;
                let y = Math.sin(theta) * currentRadius;

                // Calculate Pattern Offset
                // Note: normalizedHeight in patternEngine was 0..H. 
                // We pass actualZ as height.
                // We calculate 'layerIndex' as i (discrete) or continuous based on Z

                const layerIdxForPattern = settings.vaseMode
                    ? actualZ / settings.layerHeight
                    : i;

                const offset = calculatePatternOffset(
                    pattern.type,
                    theta,
                    layerIdxForPattern,
                    settings.layerHeight,
                    geometry.height,
                    pattern.params
                );

                // Apply Offset
                // Direction is just (cos, sin)
                const r = currentRadius + offset;
                x = Math.cos(theta) * r;
                y = Math.sin(theta) * r;

                // ThreeJS uses Y as up. Printer uses Z as up.
                // Let's stick to ThreeJS Y-up for visualization, 
                // but G-code generator will swap Y/Z.
                // Wait, typically in ThreeJS for printers:
                // Z is up for G-code (G1 Z10), but in ThreeJS usually Y is up.
                // My ModelView used CylinderGeometry which is Y-up (height along Y).
                // Let's keep Y-up for Points: Vector3(x, z (height), y (depth))? 
                // Standard: Y is Up. X/Z are ground.
                layerPath.push(new Vector3(x, actualZ, y));
            }

            if (layerPath.length > 0) {
                paths.push(layerPath);
            }
        }

        return paths;
    }
}
