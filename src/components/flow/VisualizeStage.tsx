import React, { useEffect, useState } from 'react';
import { useAppStore } from '@/store';
import { ToolpathGenerator } from '@/lib/gcode/ToolpathGenerator';
import { ValidationEngine } from '@/lib/gcode/ValidationEngine';
import { ArrowLeft, ArrowRight, Play, Download, Loader2, AlertTriangle, AlertCircle } from 'lucide-react';
import { GCodeExporter } from '@/lib/gcode/GCodeExporter';

export const VisualizeStage = () => {
    const {
        selectedProduct,
        geometryParams,
        activePattern,
        patternParams,
        layerHeight,
        nozzleDiameter,
        vaseMode,
        setGCode,
        setStage
    } = useAppStore();

    const [isGenerating, setIsGenerating] = useState(false);
    const [stats, setStats] = useState<any>(null);
    const [validation, setValidation] = useState<any>(null);
    const [generatedPaths, setGeneratedPaths] = useState<any[]>([]);

    useEffect(() => {
        generatePaths();
    }, [selectedProduct, geometryParams, activePattern, patternParams, layerHeight, vaseMode]);

    const generatePaths = async () => {
        setIsGenerating(true);
        await new Promise(resolve => setTimeout(resolve, 10));

        if (selectedProduct) {
            const paths = ToolpathGenerator.generate({
                product: selectedProduct,
                geometry: geometryParams,
                pattern: { type: activePattern, params: patternParams },
                settings: { layerHeight, nozzleDiameter, vaseMode }
            });

            // Validate
            const valResult = ValidationEngine.validate(paths, {
                nozzleDiameter,
                layerHeight,
                printSpeed: 60, // Default for now
                filamentDiameter: 1.75
            });

            setStats(valResult.stats);
            setValidation(valResult);
            setGeneratedPaths(paths);
            setGCode("", paths);
        }
        setIsGenerating(false);
    };

    const handleDownload = () => {
        if (generatedPaths.length === 0) return;

        const gcodeString = GCodeExporter.export(generatedPaths, {
            nozzleDiameter,
            layerHeight,
            printSpeed: 60,
            bedTemp: 60,
            nozzleTemp: 210,
            fanSpeed: 100,
            filamentDiameter: 1.75
        });

        const blob = new Blob([gcodeString], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `flow_${selectedProduct?.toLowerCase()}_${Date.now()}.gcode`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    return (
        <div className="w-80 md:w-96 h-full flex flex-col bg-neutral-50 p-6 overflow-y-auto">
            <div className="mb-8">
                <button
                    onClick={() => setStage('PATTERN')}
                    className="flex items-center text-sm text-neutral-500 hover:text-neutral-900 transition-colors mb-4"
                >
                    <ArrowLeft size={16} className="mr-1" /> Back to Pattern
                </button>
                <h2 className="text-2xl font-light tracking-tight">Visualization</h2>
                <p className="text-sm text-neutral-500 mt-2">
                    Simulate the print and verify toolpaths.
                </p>
            </div>

            <div className="flex-1 space-y-6">
                {/* Validation Alerts */}
                {validation && !validation.isValid && (
                    <div className="bg-red-50 p-4 rounded-xl border border-red-200 text-red-700 text-sm space-y-2">
                        <div className="flex items-center gap-2 font-medium">
                            <AlertCircle size={16} /> Print Configuration Error
                        </div>
                        <ul className="list-disc pl-4 space-y-1">
                            {validation.errors.map((e: string, i: number) => <li key={i}>{e}</li>)}
                        </ul>
                    </div>
                )}
                {validation && validation.warnings.length > 0 && (
                    <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-200 text-yellow-700 text-sm space-y-2">
                        <div className="flex items-center gap-2 font-medium">
                            <AlertTriangle size={16} /> Warnings
                        </div>
                        <ul className="list-disc pl-4 space-y-1">
                            {validation.warnings.map((e: string, i: number) => <li key={i}>{e}</li>)}
                        </ul>
                    </div>
                )}


                <div className="bg-white p-4 rounded-xl border border-neutral-200">
                    <h3 className="text-sm font-medium mb-2 text-neutral-900">Statistics</h3>
                    <div className="space-y-2 text-sm text-neutral-600">
                        <div className="flex justify-between">
                            <span>Layers</span>
                            <span className="font-mono text-neutral-900">{Math.ceil(geometryParams.height / layerHeight)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>Est. Time</span>
                            <span className="font-mono text-neutral-900">
                                {stats ? `${Math.ceil(stats.estimatedTime)} min` : '--'}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span>Material</span>
                            <span className="font-mono text-neutral-900">
                                {stats ? `${stats.materialUsed.toFixed(1)} g` : '--'}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span>Flow Rate</span>
                            <span className={`font-mono ${stats && stats.maxFlowRate > 15 ? 'text-red-500 font-bold' : 'text-neutral-900'}`}>
                                {stats ? `${stats.maxFlowRate.toFixed(1)} mm³/s` : '--'}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="bg-neutral-100 p-4 rounded-xl text-center">
                    {isGenerating ? (
                        <span className="flex items-center justify-center text-neutral-500 gap-2">
                            <Loader2 size={16} className="animate-spin" /> Generating...
                        </span>
                    ) : (
                        <p className="text-sm text-neutral-500">Toolpaths are ready.</p>
                    )}
                </div>
            </div>

            {/* Footer */}
            <div className="mt-8 pt-6 border-t border-neutral-200 space-y-3">
                <button
                    disabled={validation && !validation.isValid}
                    onClick={handleDownload}
                    className="w-full flex justify-center items-center py-4 btn-primary rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <Download size={18} className="mr-2" /> Download G-Code
                </button>
            </div>
        </div>
    );
};
