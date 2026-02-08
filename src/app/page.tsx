'use client';

import { useState } from 'react';
import Scene from '@/components/viewer/Scene';
import { FileUploader } from '@/components/inputs/FileUploader';
import { PatternControls } from '@/components/inputs/PatternControls';
import { useAppStore } from '@/store';
import { Settings, Printer, Layers, Download, Loader2 } from 'lucide-react';

export default function Home() {
  const file = useAppStore((state) => state.file);
  const setGCode = useAppStore((state) => state.setGCode);
  const [isGenerating, setIsGenerating] = useState(false);

  const bedSize = useAppStore((state) => state.bedSize);
  const nozzleDiameter = useAppStore((state) => state.nozzleDiameter);
  const layerHeight = useAppStore((state) => state.layerHeight);
  const setPrinterSettings = useAppStore((state) => state.setPrinterSettings);

  const previewPaths = useAppStore((state) => state.previewPaths);
  const previewMaxLayer = useAppStore((state) => state.previewMaxLayer);
  const setPreviewLayer = useAppStore((state) => state.setPreviewLayer);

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
    <main className="flex h-screen w-full bg-neutral-950 text-neutral-200 overflow-hidden">
      {/* 3D Viewer Area */}
      <section className="flex-1 relative h-full bg-neutral-900/50">
        <Scene />

        {/* Floating Overlay Panel */}
        <div className="absolute top-4 left-4 z-10 w-80 flex flex-col gap-4">
          <div className="p-4 bg-neutral-900/90 backdrop-blur-md rounded-xl border border-neutral-800 shadow-xl">
            <h1 className="text-xl font-bold text-white mb-1">Vase Mode Gen</h1>
            <p className="text-xs text-neutral-400 mb-4">
              Upload a model to generate vase-mode G-code.
            </p>
            {!file && <FileUploader />}
            {file && (
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-2 text-sm text-green-400 bg-green-500/10 p-2 rounded border border-green-500/20">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  <span className="truncate flex-1">{file.name}</span>
                  <button
                    onClick={() => useAppStore.getState().setFile(null)}
                    className="text-xs text-neutral-500 hover:text-white underline"
                  >
                    Change
                  </button>
                </div>

                {previewPaths && (
                  <div className="space-y-2 pt-2 border-t border-neutral-800">
                    <div className="flex justify-between text-xs text-neutral-400">
                      <span>Layer Preview</span>
                      <span>{Math.min(previewMaxLayer, previewPaths.length)} / {previewPaths.length}</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max={previewPaths.length}
                      value={Math.min(previewMaxLayer, previewPaths.length)}
                      onChange={(e) => setPreviewLayer(parseInt(e.target.value))}
                      className="w-full accent-green-500 h-1 bg-neutral-700 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Right Sidebar - Controls */}
      <aside className="w-80 h-full bg-neutral-900 border-l border-neutral-800 flex flex-col shadow-2xl z-20 shrink-0">
        <div className="p-4 border-b border-neutral-800 bg-neutral-900">
          <h2 className="font-semibold text-white flex items-center gap-2">
            <Settings className="w-4 h-4" /> Configuration
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-8 scrollbar-thin scrollbar-thumb-neutral-700 scrollbar-track-transparent">
          {/* Printer Settings */}
          <section className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 flex items-center gap-2">
              <Printer className="w-3 h-3" /> Printer Dimensions
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs text-neutral-400">Bed X (mm)</label>
                <input
                  type="number"
                  value={bedSize[0]}
                  onChange={(e) => setPrinterSettings({ bedSize: [parseFloat(e.target.value), bedSize[1], bedSize[2]] })}
                  className="w-full bg-neutral-800 border border-neutral-700 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs text-neutral-400">Bed Y (mm)</label>
                <input
                  type="number"
                  value={bedSize[1]}
                  onChange={(e) => setPrinterSettings({ bedSize: [bedSize[0], parseFloat(e.target.value), bedSize[2]] })}
                  className="w-full bg-neutral-800 border border-neutral-700 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                />
              </div>
            </div>
          </section>

          {/* Slicing Settings */}
          <section className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 flex items-center gap-2">
              <Layers className="w-3 h-3" /> Slicing Parameters
            </h3>
            <div className="space-y-3 bg-neutral-800/30 p-3 rounded-lg border border-neutral-800">
              <div className="flex justify-between items-center">
                <label className="text-sm text-neutral-300">Layer Height</label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={layerHeight}
                    step={0.04}
                    onChange={(e) => setPrinterSettings({ layerHeight: parseFloat(e.target.value) })}
                    className="w-20 bg-neutral-800 border border-neutral-700 rounded px-2 py-1 text-sm text-right focus:border-blue-500 focus:outline-none"
                  />
                  <span className="text-xs text-neutral-500 w-6">mm</span>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <label className="text-sm text-neutral-300">Nozzle Size</label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={nozzleDiameter}
                    step={0.1}
                    onChange={(e) => setPrinterSettings({ nozzleDiameter: parseFloat(e.target.value) })}
                    className="w-20 bg-neutral-800 border border-neutral-700 rounded px-2 py-1 text-sm text-right focus:border-blue-500 focus:outline-none"
                  />
                  <span className="text-xs text-neutral-500 w-6">mm</span>
                </div>
              </div>
            </div>
          </section>

          {/* Pattern Selection */}
          <section className="space-y-3">
            <PatternControls />
          </section>
        </div>

        <div className="p-4 border-t border-neutral-800 bg-neutral-900 space-y-3">
          <button
            onClick={handleGenerate}
            disabled={!file || isGenerating}
            className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:from-neutral-800 disabled:to-neutral-800 disabled:text-neutral-500 text-white font-semibold rounded-lg shadow-lg hover:shadow-blue-500/20 transition-all flex items-center justify-center gap-2"
          >
            {isGenerating ? <Loader2 className="animate-spin w-4 h-4" /> : 'Generate G-Code'}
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
              className="w-full py-3 bg-neutral-800 hover:bg-neutral-700 text-green-400 font-medium rounded-lg border border-neutral-700 transition-colors flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" /> Download G-Code
            </button>
          )}
        </div>
      </aside>
    </main>
  );
}
