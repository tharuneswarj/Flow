'use client';

import { useAppStore } from '@/store';
import { PatternType } from '@/lib/geometry/PatternGenerator';
import { Waves, Zap, Activity } from 'lucide-react';

export function PatternControls() {
    const settings = useAppStore((state) => state.patternSettings);
    const setSettings = useAppStore((state) => state.setPatternSettings);

    const handleChange = (key: keyof typeof settings, value: any) => {
        setSettings({ [key]: value });
    };

    return (
        <div className="space-y-4">
            <h3 className="text-sm font-medium text-neutral-400 flex items-center gap-2">
                <Activity className="w-4 h-4" /> Pattern
            </h3>

            <div className="grid grid-cols-3 gap-2">
                {[
                    { id: PatternType.NONE, label: 'None', icon: null },
                    { id: PatternType.SINE_WAVE, label: 'Wave', icon: <Waves className="w-4 h-4" /> },
                    { id: PatternType.ZIGZAG, label: 'Zigzag', icon: <Zap className="w-4 h-4" /> },
                    { id: PatternType.NOISE, label: 'Noise', icon: <Activity className="w-4 h-4" /> },
                ].map((type) => (
                    <button
                        key={type.id}
                        onClick={() => handleChange('type', type.id)}
                        className={`flex flex-col items-center justify-center p-2 rounded border transition-colors ${settings.type === type.id
                                ? 'bg-blue-600/20 border-blue-500 text-blue-200'
                                : 'bg-neutral-800 border-neutral-700 hover:border-neutral-600 text-neutral-400'
                            }`}
                    >
                        {type.icon}
                        <span className="text-xs mt-1">{type.label}</span>
                    </button>
                ))}
            </div>

            {settings.type !== PatternType.NONE && (
                <div className="space-y-3 bg-neutral-800/30 p-3 rounded-lg border border-neutral-800">
                    <div className="space-y-1">
                        <div className="flex justify-between">
                            <label className="text-xs text-neutral-500">Amplitude</label>
                            <span className="text-xs text-neutral-300">{settings.amplitude} mm</span>
                        </div>
                        <input
                            type="range"
                            min="0" max="10" step="0.1"
                            value={settings.amplitude}
                            onChange={(e) => handleChange('amplitude', parseFloat(e.target.value))}
                            className="w-full accent-blue-500 h-1 bg-neutral-700 rounded-lg appearance-none cursor-pointer"
                        />
                    </div>

                    <div className="space-y-1">
                        <div className="flex justify-between">
                            <label className="text-xs text-neutral-500">Frequency</label>
                            <span className="text-xs text-neutral-300">{settings.frequency}</span>
                        </div>
                        <input
                            type="range"
                            min="1" max="50" step="1"
                            value={settings.frequency}
                            onChange={(e) => handleChange('frequency', parseFloat(e.target.value))}
                            className="w-full accent-blue-500 h-1 bg-neutral-700 rounded-lg appearance-none cursor-pointer"
                        />
                    </div>

                    <div className="space-y-1">
                        <div className="flex justify-between">
                            <label className="text-xs text-neutral-500">Twist / Phase</label>
                            <span className="text-xs text-neutral-300">{settings.phaseOffset}</span>
                        </div>
                        <input
                            type="range"
                            min="0" max="1" step="0.01"
                            value={settings.phaseOffset}
                            onChange={(e) => handleChange('phaseOffset', parseFloat(e.target.value))}
                            className="w-full accent-blue-500 h-1 bg-neutral-700 rounded-lg appearance-none cursor-pointer"
                        />
                    </div>
                </div>
            )}
        </div>
    );
}
