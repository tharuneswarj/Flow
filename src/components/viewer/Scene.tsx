'use client';

import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid, Environment } from '@react-three/drei';
import { ModelView } from './ModelView';
import { GCodePreview } from './GCodePreview';
import { Suspense } from 'react';

export default function Scene() {
    return (
        <div className="w-full h-full bg-neutral-900 rounded-lg overflow-hidden relative">
            <Canvas shadows camera={{ position: [200, 200, 200], fov: 45 }}>
                <color attach="background" args={['#1a1a1a']} />

                <Suspense fallback={null}>
                    <Environment preset="city" />
                    <ambientLight intensity={0.5} />
                    <directionalLight position={[100, 100, 50]} intensity={1} castShadow />

                    <group position={[0, -0.1, 0]}>
                        <Grid
                            infiniteGrid
                            fadeDistance={500}
                            sectionSize={10}
                            sectionThickness={1}
                            cellThickness={0.5}
                            cellColor="#666"
                            sectionColor="#888"
                        />
                    </group>

                    <ModelView />
                    <GCodePreview />

                    <OrbitControls makeDefault minPolarAngle={0} maxPolarAngle={Math.PI / 1.75} />
                </Suspense>
            </Canvas>
            <div className="absolute bottom-4 left-4 text-white text-xs opacity-50 pointer-events-none">
                Left Click: Rotate | Right Click: Pan | Scroll: Zoom
            </div>
        </div>
    );
}
