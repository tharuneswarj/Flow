import { NextRequest, NextResponse } from 'next/server';
import * as THREE from 'three';
import { MeshSlicer } from '@/lib/geometry/MeshSlicer';
import { GCodeWriter } from '@/lib/gcode/GCodeWriter';
import { STLLoader } from 'three-stdlib';
import { OBJLoader } from 'three-stdlib';
import { PatternGenerator, PatternSettings, PatternType } from '@/lib/geometry/PatternGenerator';

// Polyfills for three-stdlib in Node environment if needed
// global.TextDecoder = TextDecoder; // Node has this

export async function POST(req: NextRequest) {
    try {
        const formData = await req.formData();
        const file = formData.get('file') as File;
        const settingsJson = formData.get('settings') as string;

        if (!file) {
            return NextResponse.json({ error: 'No file provided' }, { status: 400 });
        }

        const settings = JSON.parse(settingsJson);
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        let geometry: THREE.BufferGeometry | null = null;
        const filename = file.name.toLowerCase();

        if (filename.endsWith('.stl')) {
            const loader = new STLLoader();
            geometry = loader.parse(buffer.buffer);
        } else if (filename.endsWith('.obj')) {
            const loader = new OBJLoader();
            const text = buffer.toString('utf-8');
            const group = loader.parse(text);
            group.traverse((child: any) => {
                if (child.isMesh && !geometry) {
                    geometry = child.geometry;
                }
            });
        } else {
            return NextResponse.json({ error: 'Unsupported file type. Only STL and OBJ supported for now.' }, { status: 400 });
        }

        if (!geometry) {
            return NextResponse.json({ error: 'Could not parse geometry' }, { status: 400 });
        }

        // Center geometry on the origin in X/Z and drop its base to Y=0. The
        // writer later shifts the origin-centered toolpaths onto the bed centre.
        geometry.computeBoundingBox();
        const center = new THREE.Vector3();
        geometry.boundingBox!.getCenter(center);
        geometry.translate(-center.x, -geometry.boundingBox!.min.y, -center.z);

        const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial());
        const slicer = new MeshSlicer(mesh);

        const layerHeight = settings.layerHeight || 0.2;
        let contours = slicer.slice(layerHeight);

        // Apply Pattern
        if (settings.pattern) {
            contours = PatternGenerator.apply(contours, settings.pattern);
        }

        // Generate G-code
        const writer = new GCodeWriter({
            nozzleDiameter: settings.nozzleDiameter ?? 0.4,
            layerHeight: layerHeight,
            bedTemperature: settings.bedTemperature ?? 60,
            nozzleTemperature: settings.nozzleTemperature ?? 200,
            printSpeed: settings.printSpeed ?? 40,
            travelSpeed: settings.travelSpeed ?? 120,
            // UI sends fan as a 0-100 %, Marlin M106 wants 0-255.
            fanSpeed: Math.round((settings.fanSpeed ?? 100) / 100 * 255),
            filamentDiameter: 1.75,
            // Slices come out origin-centered; shift them to the bed centre.
            // bedSize is [X, Y, Z] in mm (front-left origin, Cartesian).
            originOffset: { x: (settings.bedSize?.[0] ?? 256) / 2, y: (settings.bedSize?.[1] ?? 256) / 2 }
        });

        // Write layers
        contours.forEach((layerLoop, index) => {
            const yHeight = (index + 1) * layerHeight;
            // In Three.js Y is up (height). We pass this as the "Z" (height) for G-code.
            // The writer will use the point's X and Z (depth) as G-code X and Y.
            // We need to map this in the writer or here.

            // Let's modify the writer to take (x, y, z) where z is height, 
            // BUT our points are (x, y_is_height, z_is_depth).
            // So we need to map:
            // Point.x -> Gcode X
            // Point.z -> Gcode Y
            // currentHeight -> Gcode Z

            // Actually, GCodeWriter currently takes (p.x, p.y, z). 
            // We should use p.x and p.z (from loop) as X/Y coordinates.
            writer.writeLayer(layerLoop, yHeight);
        });

        const gcode = writer.getOutput();

        // Return G-code and preview paths (simplified for JSON)
        const previewPaths = contours.map(loop => loop.map(p => ({ x: p.x, y: p.y, z: p.z })));

        return NextResponse.json({
            gcode,
            preview: previewPaths
        });

    } catch (error) {
        console.error('Slicing error:', error);
        return NextResponse.json({ error: 'Internal server error processing slice' }, { status: 500 });
    }
}
