'use client';

import { useAppStore } from '@/store';
import { useMemo } from 'react';
import * as THREE from 'three';

export function GCodePreview() {
    const previewPaths = useAppStore((state) => state.previewPaths);
    const previewMaxLayer = useAppStore((state) => state.previewMaxLayer);

    const lines = useMemo(() => {
        if (!previewPaths) return null;

        // Convert raw points to LineSegments geometry
        // We want to draw continuous lines for each loop

        // Simplification: Just draw lines
        // Better: use Line2 for thickness, but standard lines are fine for now.

        // We can create one large BufferGeometry for all lines or one per layer.
        // One per layer allows coloring by height.

        // Let's create a single geometry with vertex colors for height gradient.
        const positions: number[] = [];
        const colors: number[] = [];
        const color = new THREE.Color();

        // Find min/max Y for gradient (as Y is now height)
        let minY = Infinity;
        let maxY = -Infinity;

        previewPaths.forEach(layer => {
            if (layer.length > 0) {
                const y = layer[0].y;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
            }
        });

        previewPaths.slice(0, previewMaxLayer).forEach(layer => {
            if (layer.length < 2) return;

            for (let i = 0; i < layer.length - 1; i++) {
                const p1 = layer[i];
                const p2 = layer[i + 1];

                positions.push(p1.x, p1.y, p1.z);
                positions.push(p2.x, p2.y, p2.z);

                // Color based on height (Spectra: Blue -> Red)
                const t = (p1.y - minY) / (maxY - minY || 1);
                color.setHSL(0.6 - t * 0.6, 1, 0.5);
                colors.push(color.r, color.g, color.b);
                colors.push(color.r, color.g, color.b);
            }
        });

        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

        return geometry;
    }, [previewPaths, previewMaxLayer]);

    if (!lines) return null;

    return (
        <lineSegments geometry={lines}>
            <lineBasicMaterial vertexColors opacity={0.8} transparent linewidth={1} />
        </lineSegments>
    );
}
