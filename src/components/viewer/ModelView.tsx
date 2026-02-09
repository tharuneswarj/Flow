'use client';

import { useAppStore } from '@/store';
import { Center } from '@react-three/drei';
import { useEffect, useMemo } from 'react';
import { Mesh, CylinderGeometry, MeshStandardMaterial, DoubleSide, Vector3 } from 'three';
import { calculatePatternOffset } from '@/lib/geometry/patternEngine';

export function ModelView() {
    const {
        selectedProduct,
        geometryParams,
        activePattern,
        patternParams,
        originalMesh,
        setOriginalMesh
    } = useAppStore();

    // Generate mesh when parameters change
    const generatedMesh = useMemo(() => {
        if (!selectedProduct) return null;

        let geometry;
        const { height, radius, segments, topScale } = geometryParams;

        if (['LAMP', 'VASE', 'BOWL'].includes(selectedProduct)) {
            const radiusTop = radius * topScale;
            const radiusBottom = radius;
            const heightSegments = Math.floor(height / 1.5); // Ensure enough resolution for patterns

            geometry = new CylinderGeometry(radiusTop, radiusBottom, height, segments, heightSegments, true);

            // Apply Pattern Displacement
            if (activePattern !== 'NONE') {
                const positionAttribute = geometry.attributes.position;
                const vertex = new Vector3();
                const center = new Vector3();

                for (let i = 0; i < positionAttribute.count; i++) {
                    vertex.fromBufferAttribute(positionAttribute, i);

                    // Cylinder logic: displace along normal (XZ plane)
                    // Calculate angle
                    const angle = Math.atan2(vertex.x, vertex.z);

                    // Normalize Height 0..H
                    // ThreeJS Cylinder is centered at 0,0,0, so y ranges from -H/2 to H/2
                    const normalizedHeight = vertex.y + (height / 2);
                    const layerIndex = Math.floor(normalizedHeight / 0.5); // approximate "layer" for math

                    const offset = calculatePatternOffset(
                        activePattern,
                        angle,
                        layerIndex, // passing pseudo-layer index
                        0.5, // standard layer height for viz
                        height,
                        patternParams
                    );

                    // Move vertex outward
                    // Current radius at this height (linear interpolation between bottom and top)
                    // But easier: just move along the XZ vector from center
                    center.set(0, vertex.y, 0);
                    const direction = new Vector3().subVectors(vertex, center).normalize();
                    vertex.addScaledVector(direction, offset);

                    positionAttribute.setXYZ(i, vertex.x, vertex.y, vertex.z);
                }

                geometry.computeVertexNormals(); // Recompute normals for lighting
            }

        } else if (selectedProduct === 'WALL_PANEL') {
            geometry = new CylinderGeometry(10, 10, 10, 4);
        } else {
            geometry = new CylinderGeometry(geometryParams.radius, geometryParams.radius, geometryParams.height, geometryParams.segments);
        }

        if (geometry) {
            const material = new MeshStandardMaterial({
                color: "#e5e5e5",
                roughness: 0.5,
                metalness: 0.1,
                side: DoubleSide,
            });
            const mesh = new Mesh(geometry, material);
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            return mesh;
        }
        return null;

    }, [selectedProduct, geometryParams, activePattern, patternParams]);

    // Update store when mesh changes
    useEffect(() => {
        if (generatedMesh) {
            setOriginalMesh(generatedMesh);
        }
    }, [generatedMesh, setOriginalMesh]);

    // Render logic
    const meshToRender = generatedMesh || originalMesh;

    if (!meshToRender) return null;

    return (
        <group position={[0, geometryParams.height / 2, 0]}>
            <primitive object={meshToRender} />
            {/* Overlay Edges for visual clarity */}
            <lineSegments>
                <edgesGeometry args={[meshToRender.geometry]} />
                <lineBasicMaterial color="#000000" opacity={0.1} transparent />
            </lineSegments>
        </group>
    );
}
