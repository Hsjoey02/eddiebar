'use client';

import { useState } from 'react';
import { Save, Sliders, AlertTriangle } from 'lucide-react';

export default function OptimizerSettingsPage() {
    const [weights, setWeights] = useState({
        riskTolerance: 0.15,
        noShowMultiplier: 1.2,
        gapPenaltyWeight: 1.0,
        displacementCostWeight: 1.0,
        vipWaitlistThreshold: 80
    });

    const [saved, setSaved] = useState(false);

    const handleSave = () => {
        // In reality, this posts to a DB table `OptimizerSettings`
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
    };

    return (
        <div className="p-8 max-w-4xl space-y-8">
            <div className="flex justify-between items-center pb-6 border-b border-white/10">
                <div>
                    <h1 className="text-3xl font-serif text-white flex items-center gap-3">
                        <Sliders className="text-primary" /> Optimizer Tuning
                    </h1>
                    <p className="text-zinc-400 mt-2 text-sm">Adjust the algorithmic weights used by the Booking Engine.</p>
                </div>
                <button
                    onClick={handleSave}
                    className="flex items-center gap-2 bg-primary hover:bg-amber-600 text-primary-foreground px-6 py-3 font-medium text-sm transition-colors"
                >
                    <Save size={16} /> {saved ? "Saved" : "Save Changes"}
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Risk Settings */}
                <div className="bg-zinc-900 border border-white/5 p-6 space-y-6">
                    <h2 className="text-xl font-medium text-white flex items-center gap-2">
                        <AlertTriangle className="text-amber-500" size={18} /> Risk & Limits
                    </h2>

                    <div className="space-y-2">
                        <label className="text-xs font-mono text-zinc-400 flex justify-between">
                            <span>Overbooking Risk Tolerance</span>
                            <span className="text-white">{(weights.riskTolerance * 100).toFixed(0)}%</span>
                        </label>
                        <input type="range" min="0" max="0.3" step="0.01" value={weights.riskTolerance}
                            onChange={(e) => setWeights({ ...weights, riskTolerance: parseFloat(e.target.value) })}
                            className="w-full accent-primary" />
                        <p className="text-xs text-zinc-500">Max allowable capacity overload for standard inventory.</p>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-mono text-zinc-400 flex justify-between">
                            <span>No-Show Penalty Multiplier</span>
                            <span className="text-white">{weights.noShowMultiplier.toFixed(1)}x</span>
                        </label>
                        <input type="range" min="0.5" max="3" step="0.1" value={weights.noShowMultiplier}
                            onChange={(e) => setWeights({ ...weights, noShowMultiplier: parseFloat(e.target.value) })}
                            className="w-full accent-primary" />
                        <p className="text-xs text-zinc-500">How aggressively the engine penalizes historically risky time-slots.</p>
                    </div>
                </div>

                {/* Economic Settings */}
                <div className="bg-zinc-900 border border-white/5 p-6 space-y-6">
                    <h2 className="text-xl font-medium text-white">Economic Weights</h2>

                    <div className="space-y-2">
                        <label className="text-xs font-mono text-zinc-400 flex justify-between">
                            <span>Gap Penalty Multiplier</span>
                            <span className="text-white">{weights.gapPenaltyWeight.toFixed(1)}x</span>
                        </label>
                        <input type="range" min="0" max="2" step="0.1" value={weights.gapPenaltyWeight}
                            onChange={(e) => setWeights({ ...weights, gapPenaltyWeight: parseFloat(e.target.value) })}
                            className="w-full accent-primary" />
                        <p className="text-xs text-zinc-500">Penalty applied to fragmented booking slots.</p>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-mono text-zinc-400 flex justify-between">
                            <span>Displacement Cost Multiplier</span>
                            <span className="text-white">{weights.displacementCostWeight.toFixed(1)}x</span>
                        </label>
                        <input type="range" min="0" max="2" step="0.1" value={weights.displacementCostWeight}
                            onChange={(e) => setWeights({ ...weights, displacementCostWeight: parseFloat(e.target.value) })}
                            className="w-full accent-primary" />
                        <p className="text-xs text-zinc-500">Penalty for blocking high-value VIP tables with low expected-spend bookings early in the lead window.</p>
                    </div>
                </div>
            </div>

        </div>
    );
}
