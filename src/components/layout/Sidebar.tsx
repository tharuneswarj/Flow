'use client';

import { useAppStore } from '@/store';
import { useState } from 'react';
import { FileUploader } from '@/components/inputs/FileUploader';
import { PatternControls } from '@/components/inputs/PatternControls';
import { Settings, Printer, Layers, Download, Loader2, Box, FileBox, Play } from 'lucide-react';
import Image from 'next/image';

export function Sidebar() {
    const file = useAppStore((state) => state.file);
    const setGCode = useAppStore((state) => state.setGCode);
    const [isGenerating, setIsGenerating] = useState(false);

    // Printer Settings
    const bedSize = useAppStore((state) => state.bedSize);
    const setPrinterSettings = useAppStore((state) => state.setPrinterSettings);

    // Slicing Settings
    const nozzleDiameter = useAppStore((state) => state.nozzleDiameter);
    const layerHeight = useAppStore((state) => state.layerHeight);

    // Process Settings
    const printSpeed = useAppStore((state) => state.printSpeed);
    const travelSpeed = useAppStore((state) => state.travelSpeed);
    const nozzleTemperature = useAppStore((state) => state.nozzleTemperature);
    const bedTemperature = useAppStore((state) => state.bedTemperature);
    const fanSpeed = useAppStore((state) => state.fanSpeed);

    const handleGenerate = async () => {
        if (!file) return;
        setIsGenerating(true);

        try {
            const formData = new FormData();
            formData.append('file', file);
            formData.append('settings', JSON.stringify({
                layerHeight,
                nozzleDiameter,
                bedSize,
                printSpeed,
                travelSpeed,
                nozzleTemperature,
                bedTemperature,
                fanSpeed,
                pattern: useAppStore.getState().patternSettings
            }));

            const res = await fetch('/api/slice', {
                method: 'POST',
                body: formData
            });

            if (!res.ok) throw new Error('Generation failed');

            const data = await res.json();
            setGCode(data.gcode, data.preview);

        } catch (err) {
            console.error(err);
            alert('Failed to generate G-code');
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <aside className="w-96 h-full bg-white border-l border-waves-cream/50 flex flex-col shadow-xl z-20 shrink-0 text-waves-dark">
            <div className="flex-1 overflow-y-auto p-6 space-y-8 scrollbar-thin scrollbar-thumb-neutral-200 scrollbar-track-transparent">

                {/* Step 1: Model */}
                <section className="space-y-4">
                    <div className="flex items-center gap-2 text-waves-blue font-bold uppercase tracking-wider text-xs">
                        <div className="w-5 h-5 rounded-full bg-waves-blue/10 flex items-center justify-center text-[10px]">1</div>
                        Model
                    </div>
                    <div className="bg-waves-light rounded-xl p-1 border border-transparent hover:border-waves-blue/20 transition-colors">
                        {!file ? <FileUploader /> : (
                            <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-waves-cream/50 shadow-sm">
                                <div className="p-2 bg-waves-blue/5 rounded text-waves-blue">
                                    <Box className="w-5 h-5" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-medium text-sm truncate">{file.name}</p>
                                    <p className="text-xs text-neutral-400">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                                </div>
                                <button
                                    onClick={() => useAppStore.getState().setFile(null)}
                                    className="text-xs text-neutral-400 hover:text-waves-red underline"
                                >
                                    Remove
                                </button>
                            </div>
                        )}
                    </div>
                </section>

                {/* Step 2: Printer */}
                <section className="space-y-4">
                    <div className="flex items-center gap-2 text-waves-blue font-bold uppercase tracking-wider text-xs">
                        <div className="w-5 h-5 rounded-full bg-waves-blue/10 flex items-center justify-center text-[10px]">2</div>
                        Printer
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-neutral-500">Bed X (mm)</label>
                            <input
                                type="number"
                                value={bedSize[0]}
                                onChange={(e) => setPrinterSettings({ bedSize: [parseFloat(e.target.value), bedSize[1], bedSize[2]] })}
                                className="w-full bg-waves-light border-0 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-waves-blue/20 transition-all text-waves-dark font-medium"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-neutral-500">Bed Y (mm)</label>
                            <input
                                type="number"
                                value={bedSize[1]}
                                onChange={(e) => setPrinterSettings({ bedSize: [bedSize[0], parseFloat(e.target.value), bedSize[2]] })}
                                className="w-full bg-waves-light border-0 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-waves-blue/20 transition-all text-waves-dark font-medium"
                            />
                        </div>
                    </div>
                </section>

                {/* Step 3: Profile */}
                <section className="space-y-4">
                    <div className="flex items-center gap-2 text-waves-blue font-bold uppercase tracking-wider text-xs">
                        <div className="w-5 h-5 rounded-full bg-waves-blue/10 flex items-center justify-center text-[10px]">3</div>
                        Process
                    </div>
                    <div className="bg-waves-light rounded-xl p-4 space-y-4">
                        <div className="flex justify-between items-center">
                            <label className="text-sm font-medium text-neutral-600">Layer Height</label>
                            <div className="flex items-center gap-2">
                                <input
                                    type="number"
                                    value={layerHeight}
                                    step={0.04}
                                    onChange={(e) => setPrinterSettings({ layerHeight: parseFloat(e.target.value) })}
                                    className="w-20 bg-white rounded-lg px-2 py-1 text-sm text-right font-medium focus:outline-none focus:ring-2 focus:ring-waves-blue/20"
                                />
                                <span className="text-xs text-neutral-400 w-6">mm</span>
                            </div>
                        </div>
                        <div className="flex justify-between items-center">
                            <label className="text-sm font-medium text-neutral-600">Nozzle Size</label>
                            <div className="flex items-center gap-2">
                                <input
                                    type="number"
                                    value={nozzleDiameter}
                                    step={0.1}
                                    onChange={(e) => setPrinterSettings({ nozzleDiameter: parseFloat(e.target.value) })}
                                    className="w-20 bg-white rounded-lg px-2 py-1 text-sm text-right font-medium focus:outline-none focus:ring-2 focus:ring-waves-blue/20"
                                />
                                <span className="text-xs text-neutral-400 w-6">mm</span>
                            </div>
                        </div>
                        <div className="flex justify-between items-center">
                            <label className="text-sm font-medium text-neutral-600">Print Speed</label>
                            <div className="flex items-center gap-2">
                                <input
                                    type="number"
                                    value={printSpeed}
                                    step={5}
                                    onChange={(e) => setPrinterSettings({ printSpeed: parseFloat(e.target.value) })}
                                    className="w-20 bg-white rounded-lg px-2 py-1 text-sm text-right font-medium focus:outline-none focus:ring-2 focus:ring-waves-blue/20"
                                />
                                <span className="text-xs text-neutral-400 w-8">mm/s</span>
                            </div>
                        </div>
                        <div className="flex justify-between items-center">
                            <label className="text-sm font-medium text-neutral-600">Nozzle Temp</label>
                            <div className="flex items-center gap-2">
                                <input
                                    type="number"
                                    value={nozzleTemperature}
                                    step={5}
                                    onChange={(e) => setPrinterSettings({ nozzleTemperature: parseFloat(e.target.value) })}
                                    className="w-20 bg-white rounded-lg px-2 py-1 text-sm text-right font-medium focus:outline-none focus:ring-2 focus:ring-waves-blue/20"
                                />
                                <span className="text-xs text-neutral-400 w-8">°C</span>
                            </div>
                        </div>
                        <div className="flex justify-between items-center">
                            <label className="text-sm font-medium text-neutral-600">Bed Temp</label>
                            <div className="flex items-center gap-2">
                                <input
                                    type="number"
                                    value={bedTemperature}
                                    step={5}
                                    onChange={(e) => setPrinterSettings({ bedTemperature: parseFloat(e.target.value) })}
                                    className="w-20 bg-white rounded-lg px-2 py-1 text-sm text-right font-medium focus:outline-none focus:ring-2 focus:ring-waves-blue/20"
                                />
                                <span className="text-xs text-neutral-400 w-8">°C</span>
                            </div>
                        </div>
                        <div className="flex justify-between items-center">
                            <label className="text-sm font-medium text-neutral-600">Fan</label>
                            <div className="flex items-center gap-2">
                                <input
                                    type="number"
                                    value={fanSpeed}
                                    step={5}
                                    min={0}
                                    max={100}
                                    onChange={(e) => setPrinterSettings({ fanSpeed: parseFloat(e.target.value) })}
                                    className="w-20 bg-white rounded-lg px-2 py-1 text-sm text-right font-medium focus:outline-none focus:ring-2 focus:ring-waves-blue/20"
                                />
                                <span className="text-xs text-neutral-400 w-8">%</span>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Step 4: Pattern */}
                <section className="space-y-4">
                    <div className="flex items-center gap-2 text-waves-blue font-bold uppercase tracking-wider text-xs">
                        <div className="w-5 h-5 rounded-full bg-waves-blue/10 flex items-center justify-center text-[10px]">4</div>
                        Pattern
                    </div>
                    <PatternControls />
                </section>
            </div>

            {/* Step 5: Action */}
            <div className="p-6 bg-white border-t border-waves-cream/50 space-y-3">
                <button
                    onClick={handleGenerate}
                    disabled={!file || isGenerating}
                    className="w-full py-3.5 bg-waves-dark hover:bg-neutral-800 disabled:bg-neutral-200 disabled:text-neutral-400 text-white font-medium rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all text-sm flex items-center justify-center gap-2"
                >
                    {isGenerating ? <Loader2 className="animate-spin w-4 h-4" /> : <><Play className="w-4 h-4 fill-current" /> Generate G-Code</>}
                </button>

                {useAppStore.getState().gcode && (
                    <button
                        onClick={() => {
                            const blob = new Blob([useAppStore.getState().gcode!], { type: 'text/plain' });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = `vase_${file?.name.split('.')[0] || 'model'}.gcode`;
                            a.click();
                        }}
                        className="w-full py-3.5 bg-waves-cream hover:bg-neutral-100 text-waves-blue border border-waves-blue/10 font-medium rounded-xl transition-colors text-sm flex items-center justify-center gap-2"
                    >
                        <Download className="w-4 h-4" /> Download Result
                    </button>
                )}
            </div>
        </aside>
    );
}
