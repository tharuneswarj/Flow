'use client';

import { useAppStore } from '@/store';
import { PatternType } from '@/lib/geometry/PatternGenerator';
import { Waves, Zap, Activity, MonitorX } from 'lucide-react';

export function PatternControls() {
    const settings = useAppStore((state) => state.patternSettings);
    const setSettings = useAppStore((state) => state.setPatternSettings);

    const handleChange = (key: keyof typeof settings, value: any) => {
        setSettings({ [key]: value });
    };

    return (
        <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-waves-blue flex items-center gap-2">
                <Activity className="w-3 h-3" /> Pattern
            </h3>

            <div className="grid grid-cols-2 gap-2">
                {[
                    { id: PatternType.NONE, label: 'None', icon: <MonitorX className="w-4 h-4" /> },
                    { id: PatternType.SINE_WAVE, label: 'Wave', icon: <Waves className="w-4 h-4" /> },
                    { id: PatternType.ZIGZAG, label: 'Zigzag', icon: <Zap className="w-4 h-4" /> },
                    { id: PatternType.NOISE, label: 'Noise', icon: <Activity className="w-4 h-4" /> },
                ].map((type) => (
                    <button
                        key={type.id}
                        onClick={() => handleChange('type', type.id)}
                        className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${settings.type === type.id
                            ? 'bg-waves-blue border-waves-blue text-white shadow-md scale-[1.02]'
                            : 'bg-white border-waves-cream text-neutral-500 hover:border-waves-blue/30 hover:bg-waves-blue/5 hover:text-waves-blue'
                            }`}
                    >
                        {type.icon}
                        <span className="text-xs mt-1.5 font-medium">{type.label}</span>
                    </button>
                ))}
            </div>

            {settings.type !== PatternType.NONE && (
                <div className="space-y-4 bg-waves-light p-4 rounded-xl border border-waves-cream/50">
                    <div className="space-y-2">
                        <div className="flex justify-between items-center">
                            <label className="text-xs font-medium text-neutral-500">Amplitude</label>
                            <span className="text-xs font-bold text-waves-blue bg-waves-blue/5 px-2 py-0.5 rounded">{settings.amplitude} mm</span>
                        </div>
                        <input
                            type="range"
                            min="0" max="10" step="0.1"
                            value={settings.amplitude}
                            onChange={(e) => handleChange('amplitude', parseFloat(e.target.value))}
                            className="w-full h-1.5 bg-neutral-200 rounded-full appearance-none cursor-pointer accent-waves-blue hover:accent-waves-orange transition-colors"
                        />
                    </div>

                    <div className="space-y-2">
                        <div className="flex justify-between items-center">
                            <label className="text-xs font-medium text-neutral-500">Frequency</label>
                            <span className="text-xs font-bold text-waves-blue bg-waves-blue/5 px-2 py-0.5 rounded">{settings.frequency}</span>
                        </div>
                        <input
                            type="range"
                            min="1" max="50" step="1"
                            value={settings.frequency}
                            onChange={(e) => handleChange('frequency', parseFloat(e.target.value))}
                            className="w-full h-1.5 bg-neutral-200 rounded-full appearance-none cursor-pointer accent-waves-blue hover:accent-waves-orange transition-colors"
                        />
                    </div>

                    <div className="space-y-2">
                        <div className="flex justify-between items-center">
                            <label className="text-xs font-medium text-neutral-500">Phase</label>
                            <span className="text-xs font-bold text-waves-blue bg-waves-blue/5 px-2 py-0.5 rounded">{settings.phaseOffset.toFixed(2)}</span>
                        </div>
                        <input
                            type="range"
                            min="0" max="1" step="0.01"
                            value={settings.phaseOffset}
                            onChange={(e) => handleChange('phaseOffset', parseFloat(e.target.value))}
                            className="w-full h-1.5 bg-neutral-200 rounded-full appearance-none cursor-pointer accent-waves-blue hover:accent-waves-orange transition-colors"
                        />
                    </div>
                </div>
            )}
        </div>
    );
}
