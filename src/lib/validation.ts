import { PatternSettings, PatternType, DEFAULT_SEED } from './geometry/PatternGenerator';

// Hard cap on the uploaded mesh. Slicing happens in a serverless function with
// finite memory/time, and the whole file is read into a Buffer, so an
// unbounded upload is a trivial resource-exhaustion vector.
export const MAX_FILE_BYTES = 50 * 1024 * 1024; // 50 MB

export interface SliceSettings {
    layerHeight: number;
    nozzleDiameter: number;
    bedSize: [number, number, number];
    printSpeed: number;
    travelSpeed: number;
    nozzleTemperature: number;
    bedTemperature: number;
    fanSpeed: number; // 0-100 %
    pattern: PatternSettings;
}

// Thrown for structurally invalid input (bad JSON, wrong shape). Out-of-range
// numbers are clamped rather than rejected so a slightly-off UI value still
// produces printable G-code.
export class SettingsError extends Error {}

function clamp(value: unknown, fallback: number, min: number, max: number): number {
    const n = typeof value === 'number' ? value : Number(value);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
}

const VALID_PATTERNS = new Set<string>(Object.values(PatternType));

// Parse and normalize the untrusted `settings` field from the multipart form.
// Every field is defaulted and clamped so the rest of the pipeline can treat
// SliceSettings as fully trusted.
export function parseSliceSettings(raw: string | null): SliceSettings {
    let obj: Record<string, unknown> = {};

    if (raw != null && raw !== '') {
        let parsed: unknown;
        try {
            parsed = JSON.parse(raw);
        } catch {
            throw new SettingsError('settings is not valid JSON');
        }
        if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
            throw new SettingsError('settings must be a JSON object');
        }
        obj = parsed as Record<string, unknown>;
    }

    const bed = Array.isArray(obj.bedSize) ? (obj.bedSize as unknown[]) : [];
    const bedSize: [number, number, number] = [
        clamp(bed[0], 256, 10, 2000),
        clamp(bed[1], 256, 10, 2000),
        clamp(bed[2], 256, 10, 2000),
    ];

    const p = (obj.pattern && typeof obj.pattern === 'object')
        ? (obj.pattern as Record<string, unknown>)
        : {};
    const pattern: PatternSettings = {
        type: VALID_PATTERNS.has(p.type as string) ? (p.type as PatternType) : PatternType.NONE,
        amplitude: clamp(p.amplitude, 2, 0, 50),
        frequency: clamp(p.frequency, 10, 0.1, 200),
        phaseOffset: clamp(p.phaseOffset, 0.1, -10, 10),
        seed: Math.trunc(clamp(p.seed, DEFAULT_SEED, 0, 2 ** 31 - 1)),
    };

    return {
        layerHeight: clamp(obj.layerHeight, 0.2, 0.05, 1.0),
        nozzleDiameter: clamp(obj.nozzleDiameter, 0.4, 0.1, 2.0),
        bedSize,
        printSpeed: clamp(obj.printSpeed, 40, 1, 500),
        travelSpeed: clamp(obj.travelSpeed, 120, 1, 1000),
        nozzleTemperature: clamp(obj.nozzleTemperature, 200, 0, 350),
        bedTemperature: clamp(obj.bedTemperature, 60, 0, 150),
        fanSpeed: clamp(obj.fanSpeed, 100, 0, 100),
        pattern,
    };
}
