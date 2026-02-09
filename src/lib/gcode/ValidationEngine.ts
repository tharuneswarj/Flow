interface ValidationResult {
    isValid: boolean;
    errors: string[];
    warnings: string[];
    stats: {
        maxFlowRate: number;
        estimatedTime: number; // minutes
        materialUsed: number; // grams
    };
}

export class ValidationEngine {
    static validate(
        paths: { x: number, y: number, z: number }[][], // G-code paths
        settings: {
            nozzleDiameter: number;
            layerHeight: number;
            printSpeed: number; // mm/s
            filamentDiameter: number; // usually 1.75
        }
    ): ValidationResult {
        const result: ValidationResult = {
            isValid: true,
            errors: [],
            warnings: [],
            stats: { maxFlowRate: 0, estimatedTime: 0, materialUsed: 0 }
        };

        if (!paths || paths.length === 0) return result;

        let totalLength = 0; // mm

        // Calculate total length
        paths.forEach(layer => {
            for (let i = 0; i < layer.length - 1; i++) {
                const dx = layer[i + 1].x - layer[i].x;
                const dy = layer[i + 1].y - layer[i].y;
                const dz = layer[i + 1].z - layer[i].z;
                totalLength += Math.sqrt(dx * dx + dy * dy + dz * dz);
            }
        });

        // 1. Flow Rate Calculation
        // Volumetric Flow Rate = Speed * Width * Height
        // extrusion width is usually nozzleDiameter * 1.0 to 1.2
        const extrusionWidth = settings.nozzleDiameter * 1.1;
        const flowRate = settings.printSpeed * extrusionWidth * settings.layerHeight; // mm^3/s

        result.stats.maxFlowRate = flowRate;

        // Max Flow Rate Check (Generic V6 hotend ~15 mm^3/s, High Flow ~25+)
        if (flowRate > 15) {
            result.warnings.push(`High Flow Rate detected: ${flowRate.toFixed(1)} mm³/s. Standard hotends might skip steps.`);
        }
        if (flowRate > 30) {
            result.errors.push(`Impossible Flow Rate: ${flowRate.toFixed(1)} mm³/s. Reduce speed or layer height.`);
            result.isValid = false;
        }

        // 2. Aspect Ratio Check
        // Width / Height should be > 1.2 usually
        const aspectRatio = extrusionWidth / settings.layerHeight;
        if (aspectRatio < 1.0) {
            result.warnings.push("Layer height is too large for nozzle size (weak layer adhesion).");
        }

        // Stats
        result.stats.estimatedTime = totalLength / settings.printSpeed / 60; // Simple time est

        // Material
        // Volume = Length * Width * Height
        const volume = totalLength * extrusionWidth * settings.layerHeight; // mm^3
        const density = 1.24; // PLA g/cm^3 = 0.00124 g/mm^3
        result.stats.materialUsed = volume * 0.00124;

        return result;
    }
}
