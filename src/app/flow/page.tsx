'use client';

import React from 'react';
import { useAppStore } from '@/store';
import { ProductSelection } from '@/components/flow/ProductSelection';
import { GeometryStage } from '@/components/flow/GeometryStage';
import { PatternStage } from '@/components/flow/PatternStage';
import { VisualizeStage } from '@/components/flow/VisualizeStage';
import Scene from '@/components/viewer/Scene'; // Taking Scene out of stages to be persistent

export default function FlowPage() {
    const currentStage = useAppStore((state) => state.currentStage);

    // Simple router based on currentStage
    const renderControls = () => {
        switch (currentStage) {
            case 'PRODUCT':
                return <ProductSelection />;
            case 'GEOMETRY':
                return <GeometryStage />;
            case 'PATTERN':
                return <PatternStage />;
            case 'VISUALIZE':
                return <VisualizeStage />;
            case 'PRINTER':
            case 'EXPORT':
            default:
                return <div className="p-8">Stage: {currentStage} (Coming Soon)</div>;
        }
    };

    return (
        <main className="flex h-screen bg-white overflow-hidden">
            {/* If stage is PRODUCT, show full screen selection. Else show split view */}
            {currentStage === 'PRODUCT' ? (
                <div className="w-full h-full overflow-auto">
                    <ProductSelection />
                </div>
            ) : (
                <>
                    {/* Render the Active Stage Controls (Left Sidebar) */}
                    <div className="flex-shrink-0 z-20 shadow-xl h-full bg-white">
                        {renderControls()}
                    </div>

                    {/* Persistent Scene (Right Canvas) */}
                    <div className="flex-1 relative bg-neutral-100">
                        <Scene />
                        {/* Overlay Info */}
                        <div className="absolute top-4 right-4 pointer-events-none z-10">
                            <div className="bg-white/90 backdrop-blur px-4 py-2 rounded-lg border border-white/50 text-xs text-neutral-500 font-mono">
                                FLOW STUDIO ALPHA
                            </div>
                        </div>
                    </div>
                </>
            )}
        </main>
    );
}
