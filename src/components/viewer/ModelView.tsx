'use client';

import { useAppStore } from '@/store';
import { Center } from '@react-three/drei';
import { useEffect, useRef } from 'react';
import { Mesh, BufferGeometry, DoubleSide } from 'three';

export function ModelView() {
    const meshData = useAppStore((state) => state.originalMesh);
    const meshRef = useRef<Mesh>(null);

    // Auto-center the mesh when it changes can be done via Center component or manually
    // Using Center from drei wrapper is easiest for visualization

    if (!meshData) return null;

    return (
        <Center top>
            <primitive object={meshData} receiveShadow castShadow>
                <meshStandardMaterial
                    color="#00a8ff"
                    roughness={0.4}
                    metalness={0.1}
                    side={DoubleSide}
                    polygonOffset
                    polygonOffsetFactor={1}
                />
                {/* Wireframe overlay for technical look */}
                <lineSegments>
                    <edgesGeometry args={[meshData.geometry]} />
                    <lineBasicMaterial color="#004466" opacity={0.25} transparent />
                </lineSegments>
            </primitive>
        </Center>
    );
}
