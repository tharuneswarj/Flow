import { create } from 'zustand'
import { Mesh } from 'three'
import { PatternType, PatternSettings, DEFAULT_SEED } from './lib/geometry/PatternGenerator';

interface AppState {
    file: File | null
    originalMesh: Mesh | null
    setFile: (file: File | null) => void
    setOriginalMesh: (mesh: Mesh | null) => void

    // Output
    gcode: string | null
    previewPaths: { x: number, y: number, z: number }[][] | null
    previewMaxLayer: number
    setGCode: (gcode: string, previewPaths: { x: number, y: number, z: number }[][]) => void
    setPreviewLayer: (layer: number) => void

    // Printer Settings
    bedSize: [number, number, number] // X, Y, Z
    nozzleDiameter: number
    layerHeight: number

    // Process Settings
    printSpeed: number        // mm/s, extrusion feedrate
    travelSpeed: number       // mm/s, non-extruding moves
    nozzleTemperature: number // °C
    bedTemperature: number    // °C
    fanSpeed: number          // 0-100 %

    // Pattern Settings
    patternSettings: PatternSettings;
    setPatternSettings: (settings: Partial<PatternSettings>) => void;

    setPrinterSettings: (settings: Partial<AppState>) => void
}

export const useAppStore = create<AppState>((set) => ({
    file: null,
    originalMesh: null,
    setFile: (file) => set({ file }),
    setOriginalMesh: (mesh) => set({ originalMesh: mesh }),

    gcode: null,
    previewPaths: null,
    previewMaxLayer: Infinity,
    setGCode: (gcode, previewPaths) => set({ gcode, previewPaths, previewMaxLayer: previewPaths.length }),
    setPreviewLayer: (layer) => set({ previewMaxLayer: layer }),

    bedSize: [256, 256, 256],
    nozzleDiameter: 0.4,
    layerHeight: 0.2,

    printSpeed: 40,
    travelSpeed: 120,
    nozzleTemperature: 200,
    bedTemperature: 60,
    fanSpeed: 100,

    patternSettings: {
        type: PatternType.NONE,
        amplitude: 2,
        frequency: 10,
        phaseOffset: 0.1,
        seed: DEFAULT_SEED
    },
    setPatternSettings: (settings) => set((state) => ({ patternSettings: { ...state.patternSettings, ...settings } })),

    setPrinterSettings: (settings) => set((state) => ({ ...state, ...settings })),
}))
