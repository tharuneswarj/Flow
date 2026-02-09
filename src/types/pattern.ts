export type PatternType =
    | 'NONE'
    | 'SINE'
    | 'SQUARE'
    | 'TRIANGLE'
    | 'SAWTOOTH'
    | 'NOISE'
    | 'RIPPLE'
    | 'VORONOI'
    | 'TWIST'
    | 'VORTEX'
    | 'GLITCH';

export interface PatternParameter {
    id: string;
    name: string;
    description: string;
    min: number;
    max: number;
    step: number;
    defaultValue: number;
}

export interface PatternDef {
    id: PatternType;
    name: string;
    description: string;
    parameters: PatternParameter[];
}

export const PATTERNS: PatternDef[] = [
    {
        id: 'NONE',
        name: 'Straight',
        description: 'No pattern, pure geometry.',
        parameters: []
    },
    {
        id: 'SINE',
        name: 'Sine Wave',
        description: 'Smooth, continuous undulations.',
        parameters: [
            { id: 'amplitude', name: 'Amplitude', description: 'Depth of the wave', min: 0, max: 20, step: 0.1, defaultValue: 2 },
            { id: 'frequency', name: 'Frequency', description: 'Waves per layer', min: 1, max: 50, step: 1, defaultValue: 10 },
            { id: 'phase', name: 'Phase Shift', description: 'Offset per layer (Spiral)', min: 0, max: 2 * Math.PI, step: 0.1, defaultValue: 0.1 }
        ]
    },
    {
        id: 'SQUARE',
        name: 'Square Wave',
        description: 'Sharp, digital stepping.',
        parameters: [
            { id: 'amplitude', name: 'Amplitude', description: 'Depth of the step', min: 0, max: 20, step: 0.1, defaultValue: 2 },
            { id: 'frequency', name: 'Frequency', description: 'Steps per layer', min: 1, max: 50, step: 1, defaultValue: 8 }
        ]
    },
    {
        id: 'TRIANGLE',
        name: 'Triangle',
        description: 'Angular, sharp peaks.',
        parameters: [
            { id: 'amplitude', name: 'Amplitude', description: 'Depth of the peak', min: 0, max: 20, step: 0.1, defaultValue: 2 },
            { id: 'frequency', name: 'Frequency', description: 'Peaks per layer', min: 1, max: 50, step: 1, defaultValue: 12 }
        ]
    },
    {
        id: 'NOISE',
        name: 'Perlin Noise',
        description: 'Organic, natural variance.',
        parameters: [
            { id: 'scale', name: 'Scale', description: 'Size of noise features', min: 1, max: 50, step: 1, defaultValue: 10 },
            { id: 'amplitude', name: 'Strength', description: 'Intensity of distortion', min: 0, max: 20, step: 0.1, defaultValue: 3 }
        ]
    },
    {
        id: 'TWIST',
        name: 'Twist',
        description: 'Rotation of the profile along Z.',
        parameters: [
            { id: 'strength', name: 'Twist Amount', description: 'Total rotation', min: -360, max: 360, step: 5, defaultValue: 90 }
        ]
    },
    // Adding placeholders for others to implement later
    { id: 'RIPPLE', name: 'Ripple', description: 'Expanding rings.', parameters: [] },
    { id: 'VORONOI', name: 'Voronoi', description: 'Cellular structures.', parameters: [] },
    { id: 'VORTEX', name: 'Vortex', description: 'Swirling suction.', parameters: [] },
    { id: 'GLITCH', name: 'Glitch', description: 'Random digital artifacts.', parameters: [] }
];
