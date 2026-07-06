import { NextRequest, NextResponse } from 'next/server';
import * as THREE from 'three';
import { MeshSlicer } from '@/lib/geometry/MeshSlicer';
import { GCodeWriter } from '@/lib/gcode/GCodeWriter';
import { STLLoader } from 'three-stdlib';
import { OBJLoader } from 'three-stdlib';
import { PatternGenerator } from '@/lib/geometry/PatternGenerator';
import { parseSliceSettings, SettingsError, MAX_FILE_BYTES } from '@/lib/validation';

export async function POST(req: NextRequest) {
    try {
        const formData = await req.formData();
        const file = formData.get('file') as File;
        const settingsRaw = formData.get('settings');

        if (!file) {
            return NextResponse.json({ error: 'No file provided' }, { status: 400 });
        }

        if (file.size > MAX_FILE_BYTES) {
            return NextResponse.json(
                { error: `File too large (max ${MAX_FILE_BYTES / 1024 / 1024} MB)` },
                { status: 413 }
            );
        }

        let settings;
        try {
            settings = parseSliceSettings(typeof settingsRaw === 'string' ? settingsRaw : null);
        } catch (e) {
            if (e instanceof SettingsError) {
                return NextResponse.json({ error: e.message }, { status: 400 });
            }
            throw e;
        }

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

        const layerHeight = settings.layerHeight;
        let layers = slicer.slice(layerHeight);

        // Apply the surface pattern per layer (a no-op for PatternType.NONE).
        layers = PatternGenerator.apply(layers, settings.pattern);

        // Generate G-code
        const writer = new GCodeWriter({
            nozzleDiameter: settings.nozzleDiameter,
            layerHeight,
            bedTemperature: settings.bedTemperature,
            nozzleTemperature: settings.nozzleTemperature,
            printSpeed: settings.printSpeed,
            travelSpeed: settings.travelSpeed,
            // UI sends fan as a 0-100 %, Marlin M106 wants 0-255.
            fanSpeed: Math.round((settings.fanSpeed / 100) * 255),
            filamentDiameter: 1.75,
            // Slices come out origin-centered; shift them to the bed centre.
            // bedSize is [X, Y, Z] in mm (front-left origin, Cartesian).
            originOffset: { x: settings.bedSize[0] / 2, y: settings.bedSize[1] / 2 }
        });

        // Write every contour of every layer at that layer's own height.
        layers.forEach((layer) => {
            layer.loops.forEach((loop) => writer.writeLayer(loop, layer.z));
        });

        const gcode = writer.getOutput();

        // Flatten the loops for the JSON preview; each point keeps its true
        // height in y so the client can colour by layer.
        const previewPaths = layers.flatMap((layer) =>
            layer.loops.map((loop) => loop.map((p) => ({ x: p.x, y: p.y, z: p.z })))
        );

        return NextResponse.json({
            gcode,
            preview: previewPaths
        });

    } catch (error) {
        console.error('Slicing error:', error);
        return NextResponse.json({ error: 'Internal server error processing slice' }, { status: 500 });
    }
}
