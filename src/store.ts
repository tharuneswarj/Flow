import { create } from 'zustand'
import { Mesh } from 'three'
import { PatternSettings } from './lib/geometry/PatternGenerator'; // Keeping PatternSettings for legacy/refactor
import { FlowStage, ProductType } from './types/flow';
import { PatternType } from './types/pattern';

interface AppState {
    // Flow State
    currentStage: FlowStage;
    selectedProduct: ProductType | null;
    setStage: (stage: FlowStage) => void;
    setProduct: (product: ProductType) => void;

    // Geometry State
    geometryParams: {
        height: number;
        radius: number;
        segments: number;
        twist: number;
        topScale: number;
    };
    setGeometryParams: (params: Partial<AppState['geometryParams']>) => void;

    // Pattern State
    activePattern: PatternType;
    patternParams: Record<string, number>;
    setPattern: (type: PatternType) => void;
    setPatternParams: (params: Record<string, number>) => void;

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
    vaseMode: boolean

    // Pattern Settings

    // Pattern Settings
    patternSettings: PatternSettings;
    setPatternSettings: (settings: Partial<PatternSettings>) => void;

    setPrinterSettings: (settings: Partial<AppState>) => void
}

export const useAppStore = create<AppState>((set) => ({
    // Flow State
    currentStage: 'PRODUCT',
    selectedProduct: null,
    setStage: (stage) => set({ currentStage: stage }),
    setProduct: (product) => set({ selectedProduct: product, currentStage: 'GEOMETRY' }),

    // Geometry State
    geometryParams: {
        height: 150,
        radius: 60,
        segments: 100, // Resolution
        twist: 0,
        topScale: 1.0, // For tapered vases
    },
    setGeometryParams: (params) => set((state) => ({ geometryParams: { ...state.geometryParams, ...params } })),

    // Pattern State
    activePattern: 'NONE',
    patternParams: {},
    setPattern: (type) => set({ activePattern: type, patternParams: {} }),
    setPatternParams: (params) => set((state) => ({ patternParams: { ...state.patternParams, ...params } })),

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
    vaseMode: true,

    patternSettings: {
        type: 'NONE' as any,
        amplitude: 2,
        frequency: 10,
        phaseOffset: 0.1
    },
    setPatternSettings: (settings) => set((state) => ({ patternSettings: { ...state.patternSettings, ...settings } })),

    setPrinterSettings: (settings) => set((state) => ({ ...state, ...settings })),
}))
