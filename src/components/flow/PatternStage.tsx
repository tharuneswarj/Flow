import React from 'react';
import { useAppStore } from '@/store';
import { PATTERNS } from '@/types/pattern';
import { ArrowLeft, ArrowRight, Info } from 'lucide-react';

export const PatternStage = () => {
    const {
        activePattern,
        setPattern,
        patternParams,
        setPatternParams,
        setStage
    } = useAppStore();

    const currentPatternDef = PATTERNS.find(p => p.id === activePattern);

    const handleParamChange = (id: string, value: number) => {
        setPatternParams({ [id]: value });
    };

    return (
        <div className="flex h-screen bg-white text-neutral-900 overflow-hidden">
            {/* Left Controls */}
            <div className="w-80 md:w-96 flex-shrink-0 border-r border-neutral-200 bg-neutral-50 p-6 flex flex-col z-20 shadow-xl overflow-y-auto">
                <div className="mb-8">
                    <button
                        onClick={() => setStage('GEOMETRY')}
                        className="flex items-center text-sm text-neutral-500 hover:text-neutral-900 transition-colors mb-4"
                    >
                        <ArrowLeft size={16} className="mr-1" /> Back to Geometry
                    </button>
                    <h2 className="text-2xl font-light tracking-tight">Pattern Logic</h2>
                    <p className="text-sm text-neutral-500 mt-2">
                        Apply algorithmic textures to your object.
                    </p>
                </div>

                <div className="space-y-8 flex-1">
                    {/* Pattern Selection Grid */}
                    <div className="grid grid-cols-2 gap-3">
                        {PATTERNS.map((pattern) => (
                            <button
                                key={pattern.id}
                                onClick={() => setPattern(pattern.id)}
                                className={`p-3 rounded-xl border text-left transition-all ${activePattern === pattern.id
                                        ? 'bg-neutral-900 text-white border-neutral-900 shadow-md ring-1 ring-neutral-900 translate-y-[-2px]'
                                        : 'bg-white text-neutral-600 border-neutral-200 hover:border-neutral-400 hover:shadow-sm'
                                    }`}
                            >
                                <span className="block text-sm font-medium">{pattern.name}</span>
                            </button>
                        ))}
                    </div>

                    {/* Parameters */}
                    {currentPatternDef && currentPatternDef.parameters.length > 0 && (
                        <div className="space-y-6 pt-6 border-t border-neutral-200 animate-in fade-in slide-in-from-bottom-2 duration-500">
                            <div className="flex items-center gap-2 mb-2">
                                <h3 className="text-sm font-semibold uppercase tracking-wider text-neutral-500">Parameters</h3>
                            </div>

                            {currentPatternDef.parameters.map((param) => (
                                <div key={param.id} className="space-y-3 group">
                                    <div className="flex justify-between items-center">
                                        <label className="text-sm font-medium flex items-center gap-1.5 cursor-help" title={param.description}>
                                            {param.name}
                                            <Info size={12} className="text-neutral-400 opacity-50 group-hover:opacity-100 transition-opacity" />
                                        </label>
                                        <span className="text-xs font-mono bg-white px-2 py-1 rounded border border-neutral-200">
                                            {patternParams[param.id] ?? param.defaultValue}
                                        </span>
                                    </div>
                                    <input
                                        type="range"
                                        min={param.min}
                                        max={param.max}
                                        step={param.step}
                                        value={patternParams[param.id] ?? param.defaultValue}
                                        onChange={(e) => handleParamChange(param.id, parseFloat(e.target.value))}
                                        className="w-full h-1 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-neutral-900"
                                    />
                                    <p className="text-xs text-neutral-400">{param.description}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="mt-8 pt-6 border-t border-neutral-200">
                    <button
                        onClick={() => setStage('VISUALIZE')} // Or Printer? Flow was Geom -> Printer -> Pattern, but UI usually puts Visuals always visible. Let's go to Visualize/Export next? Or strictly Printer.
                        className="w-full flex justify-center items-center py-4 bg-neutral-900 text-white rounded-xl hover:bg-neutral-800 transition-colors font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 active:translate-y-0"
                    >
                        Visualize G-code <ArrowRight size={18} className="ml-2" />
                    </button>
                </div>
            </div>

            {/* Right Canvas (Scene reused) */}
            <div className="flex-1 bg-neutral-100 relative">
                {/* Scene is already mounted in the layout often, but here we include it directly in the stage component for simplicity in this refactor */}
                {/* Note: In a real app we might hoist Scene out to keep it persistent across stages */}
                {/* For now, we reuse the persistent Scene if we put it in layout, but let's just place it here or rely on page.tsx structure */}
            </div>
        </div>
    );
};
