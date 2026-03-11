'use client';

import { useState } from 'react';
import { Play, Activity } from 'lucide-react';

export default function EngineSimulatorPage() {
    const [scenario, setScenario] = useState('low');
    const [results, setResults] = useState<{
        scenario: string;
        demandMultiplier: number;
        avgAcceptanceScore: number;
        guaranteesTriggered: string;
        vipYield: string;
        fragmentationPenaltyApplied: string;
        recommendation: string;
    } | null>(null);
    const [running, setRunning] = useState(false);

    const runSimulation = async () => {
        setRunning(true);
        // Simulate API latency & processing
        setTimeout(() => {
            if (scenario === 'low') {
                setResults({
                    scenario: "Low-Demand Tuesday",
                    demandMultiplier: 0.8,
                    avgAcceptanceScore: 45000,
                    guaranteesTriggered: "12% of bookings",
                    vipYield: "40% capacity",
                    fragmentationPenaltyApplied: "Low impact",
                    recommendation: "Increase marketing spend, accept all standard walk-ins without guarantees."
                });
            } else {
                setResults({
                    scenario: "High-Demand Event Friday",
                    demandMultiplier: 2.1,
                    avgAcceptanceScore: 185000,
                    guaranteesTriggered: "100% of bookings (Strict Holds)",
                    vipYield: "100% capacity",
                    fragmentationPenaltyApplied: "High impact (optimized to avoid 1hr gaps)",
                    recommendation: "Activate waitlist surge pricing. Demand far exceeds capacity."
                });
            }
            setRunning(false);
        }, 1500);
    };

    return (
        <div className="p-8 max-w-4xl space-y-8">
            <div className="flex justify-between items-center pb-6 border-b border-white/10">
                <div>
                    <h1 className="text-3xl font-serif text-white flex items-center gap-3">
                        <Activity className="text-primary" /> Optimizer Simulator
                    </h1>
                    <p className="text-zinc-400 mt-2 text-sm">Preview how the Booking Engine would react under different hypothetical demand curves.</p>
                </div>
            </div>

            <div className="bg-zinc-900 border border-white/5 p-8 flex flex-col md:flex-row gap-8 items-center">
                <div className="flex-1 w-full space-y-4">
                    <label className="text-xs uppercase tracking-widest text-zinc-400">Select Test Scenario</label>
                    <select
                        value={scenario}
                        onChange={(e) => setScenario(e.target.value)}
                        className="w-full bg-zinc-950 border border-white/10 p-4 text-zinc-200 outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    >
                        <option value="low">Low-Demand Weekday (Tuesday)</option>
                        <option value="high">High-Capacity Event Night (Friday)</option>
                    </select>
                </div>
                <button
                    onClick={runSimulation}
                    disabled={running}
                    className="shrink-0 flex items-center gap-2 bg-primary hover:bg-amber-600 text-primary-foreground px-8 py-4 font-medium uppercase tracking-[0.2em] text-xs transition-colors disabled:opacity-50"
                >
                    <Play size={16} className={running ? "animate-pulse" : ""} /> {running ? "Simulating..." : "Run Engine"}
                </button>
            </div>

            {results && (
                <div className="bg-zinc-950 border border-white/10 p-8 space-y-6">
                    <h2 className="text-2xl font-serif text-primary">Simulation Results: {results.scenario}</h2>

                    <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-1">
                            <span className="text-xs font-mono text-zinc-500 tracking-widest uppercase block">Demand Multiplier</span>
                            <span className="text-lg text-white font-mono">{results.demandMultiplier}x</span>
                        </div>
                        <div className="space-y-1">
                            <span className="text-xs font-mono text-zinc-500 tracking-widest uppercase block">Avg Accepted Score</span>
                            <span className="text-lg text-white font-mono">¥{results.avgAcceptanceScore.toLocaleString()} Expectancy</span>
                        </div>
                        <div className="space-y-1">
                            <span className="text-xs font-mono text-zinc-500 tracking-widest uppercase block">Garuntees & Holds</span>
                            <span className="text-base text-zinc-300">{results.guaranteesTriggered}</span>
                        </div>
                        <div className="space-y-1">
                            <span className="text-xs font-mono text-zinc-500 tracking-widest uppercase block">VIP Yield Optimization</span>
                            <span className="text-base text-zinc-300">{results.vipYield}</span>
                        </div>
                    </div>

                    <div className="mt-6 p-6 bg-primary/10 border border-primary/20">
                        <span className="text-xs font-mono text-primary tracking-widest uppercase mb-2 block">System Recommendation</span>
                        <p className="text-sm text-primary/80 leading-relaxed font-light">{results.recommendation}</p>
                    </div>
                </div>
            )}

        </div>
    );
}
