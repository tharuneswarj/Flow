import React, { useEffect, useState } from 'react';
import { useAppStore } from '@/store';
import { Ruler, Scaling, BoxSelect, ArrowRight, ArrowLeft } from 'lucide-react';
import Scene from '@/components/viewer/Scene'; // Reusing the scene for now

export const GeometryStage = () => {
    const {
        selectedProduct,
        geometryParams,
        setGeometryParams,
        setStage
    } = useAppStore();

    // Determine default visibility based on product type
    // e.g., Wall Panels might not use 'radius'
    const isCylindrical = ['LAMP', 'VASE', 'BOWL'].includes(selectedProduct || '');

    return (
        <div className="flex h-screen bg-white text-neutral-900 overflow-hidden">
            {/* Left Controls */}
            <div className="w-80 md:w-96 flex-shrink-0 border-r border-neutral-200 bg-neutral-50 p-6 flex flex-col z-20 shadow-xl overflow-y-auto">
                <div className="mb-8">
                    <button
                        onClick={() => setStage('PRODUCT')}
                        className="flex items-center text-sm text-neutral-500 hover:text-neutral-900 transition-colors mb-4"
                    >
                        <ArrowLeft size={16} className="mr-1" /> Back to Selection
                    </button>
                    <h2 className="text-2xl font-light tracking-tight">{selectedProduct} Geometry</h2>
                    <p className="text-sm text-neutral-500 mt-2">
                        Define the base shape constraints before applying patterns.
                    </p>
                </div>

                <div className="space-y-8 flex-1">
                    {/* Height Control */}
                    <div className="space-y-3">
                        <div className="flex justify-between items-center">
                            <label className="text-sm font-medium flex items-center gap-2">
                                <Ruler size={16} className="text-neutral-400" /> Height
                            </label>
                            <span className="text-xs font-mono bg-white px-2 py-1 rounded border border-neutral-200">
                                {geometryParams.height}mm
                            </span>
                        </div>
                        <input
                            type="range"
                            min="20"
                            max="400"
                            step="1"
                            value={geometryParams.height}
                            onChange={(e) => setGeometryParams({ height: parseFloat(e.target.value) })}
                            className="w-full h-1 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-neutral-900"
                        />
                    </div>

                    {/* Radius Control (Cylindrical only) */}
                    {isCylindrical && (
                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <label className="text-sm font-medium flex items-center gap-2">
                                    <Scaling size={16} className="text-neutral-400" /> Radius
                                </label>
                                <span className="text-xs font-mono bg-white px-2 py-1 rounded border border-neutral-200">
                                    {geometryParams.radius}mm
                                </span>
                            </div>
                            <input
                                type="range"
                                min="20"
                                max="200" // Dependent on printer, assume 200 for now
                                step="1"
                                value={geometryParams.radius}
                                onChange={(e) => setGeometryParams({ radius: parseFloat(e.target.value) })}
                                className="w-full h-1 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-neutral-900"
                            />
                        </div>
                    )}

                    {/* Top Scale (Taper) */}
                    {isCylindrical && (
                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <label className="text-sm font-medium flex items-center gap-2">
                                    <BoxSelect size={16} className="text-neutral-400" /> Top Scale
                                </label>
                                <span className="text-xs font-mono bg-white px-2 py-1 rounded border border-neutral-200">
                                    {geometryParams.topScale.toFixed(2)}x
                                </span>
                            </div>
                            <input
                                type="range"
                                min="0.2"
                                max="2.0"
                                step="0.05"
                                value={geometryParams.topScale}
                                onChange={(e) => setGeometryParams({ topScale: parseFloat(e.target.value) })}
                                className="w-full h-1 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-neutral-900"
                            />
                        </div>
                    )}
                </div>

                {/* Footer / Next Step */}
                <div className="mt-8 pt-6 border-t border-neutral-200">
                    <button
                        onClick={() => setStage('PRINTER')}
                        className="w-full flex justify-center items-center py-4 bg-neutral-900 text-white rounded-xl hover:bg-neutral-800 transition-colors font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 active:translate-y-0"
                    >
                        Configure Printer <ArrowRight size={18} className="ml-2" />
                    </button>
                </div>
            </div>

            {/* Right Canvas */}
            <div className="flex-1 bg-neutral-100 relative">
                {/* 
                  TODO: 
                  Pass geometryParams to Scene to render the base mesh dynamically. 
                  For now, we just show the existing scene which might be empty or show default.
                  We need a 'BaseMeshGenerator' in the 3D scene. 
                */}
                <Scene />

                <div className="absolute top-4 right-4 pointer-events-none">
                    <div className="bg-white/90 backdrop-blur px-4 py-2 rounded-lg border border-white/50 text-xs text-neutral-500">
                        Preview Mode: <strong>Solid</strong>
                    </div>
                </div>
            </div>
        </div>
    );
};
