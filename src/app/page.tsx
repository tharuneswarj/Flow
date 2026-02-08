'use client';

import Scene from '@/components/viewer/Scene';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { useAppStore } from '@/store';

export default function Home() {
  const previewPaths = useAppStore((state) => state.previewPaths);
  const previewMaxLayer = useAppStore((state) => state.previewMaxLayer);
  const setPreviewLayer = useAppStore((state) => state.setPreviewLayer);

  return (
    <main className="flex h-screen w-full bg-waves-cream text-waves-dark overflow-hidden font-sans selection:bg-waves-orange/30">

      {/* Viewer Container */}
      <section className="flex-1 relative h-full">
        <Header />
        <Scene />

        {/* Floating Layer Slider */}
        {previewPaths && previewPaths.length > 0 && (
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 w-96 p-4 bg-white/80 backdrop-blur-md rounded-2xl shadow-lg border border-white/50 flex flex-col gap-2 z-10 transition-all hover:bg-white">
            <div className="flex justify-between text-xs font-medium text-neutral-500 uppercase tracking-wider">
              <span>Preview Scan</span>
              <span>{Math.min(previewMaxLayer, previewPaths.length)} / {previewPaths.length}</span>
            </div>
            <input
              type="range"
              min="0"
              max={previewPaths.length}
              value={Math.min(previewMaxLayer, previewPaths.length)}
              onChange={(e) => setPreviewLayer(parseInt(e.target.value))}
              className="w-full h-1.5 bg-neutral-200 rounded-full appearance-none cursor-pointer accent-waves-blue hover:accent-waves-orange transition-colors"
            />
          </div>
        )}
      </section>

      {/* Right Sidebar */}
      <Sidebar />
    </main>
  );
}
