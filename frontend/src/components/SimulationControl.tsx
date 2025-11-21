"use client";

import { useState, useEffect } from "react";
import { Play, Square, Zap, ShieldAlert, Activity } from "lucide-react";
import { motion } from "framer-motion";

export default function SimulationControl() {
    const [status, setStatus] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    const fetchStatus = async () => {
        try {
            const token = localStorage.getItem("token");
            const res = await fetch("http://localhost:8000/simulation/status", {
                headers: token ? { Authorization: `Bearer ${token}` } : {}
            });
            if (res.ok) {
                setStatus(await res.json());
            }
        } catch (error) {
            console.error("Failed to fetch simulation status", error);
        }
    };

    useEffect(() => {
        fetchStatus();
        const interval = setInterval(fetchStatus, 2000);
        return () => clearInterval(interval);
    }, []);

    const startSimulation = async (scenario: string) => {
        setLoading(true);
        try {
            const token = localStorage.getItem("token");
            await fetch(`http://localhost:8000/simulation/start?scenario=${scenario}`, {
                method: "POST",
                headers: token ? { Authorization: `Bearer ${token}` } : {}
            });
            await fetchStatus();
        } catch (error) {
            console.error("Failed to start simulation", error);
        } finally {
            setLoading(false);
        }
    };

    const stopSimulation = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem("token");
            await fetch("http://localhost:8000/simulation/stop", {
                method: "POST",
                headers: token ? { Authorization: `Bearer ${token}` } : {}
            });
            await fetchStatus();
        } catch (error) {
            console.error("Failed to stop simulation", error);
        } finally {
            setLoading(false);
        }
    };

    const isRunning = status?.status === "running";

    return (
        <div className="glass p-6 rounded-3xl bg-slate-950/60 border border-white/5 space-y-6 relative overflow-hidden">
            {/* Background Pulse for Active Simulation */}
            {isRunning && (
                <div className="absolute inset-0 bg-red-500/5 animate-pulse pointer-events-none" />
            )}

            <div className="flex items-center justify-between relative z-10">
                <h3 className="text-lg font-bold text-white flex items-center gap-2 font-display">
                    <Zap className={`w-5 h-5 ${isRunning ? 'text-red-400 animate-pulse' : 'text-cyan-400'}`} />
                    War Games Simulation
                </h3>
                {isRunning && (
                    <div className="px-2 py-1 rounded bg-red-500/10 border border-red-500/20 text-xs text-red-400 font-mono animate-pulse">
                        LIVE ATTACK
                    </div>
                )}
            </div>

            <div className="grid grid-cols-3 gap-3 relative z-10">
                <button
                    onClick={() => startSimulation("ddos")}
                    disabled={isRunning || loading}
                    className={`p-3 rounded-xl border transition-all flex flex-col items-center gap-2 group ${isRunning && status?.type === 'ddos'
                            ? 'bg-red-500/20 border-red-500/50 text-red-400'
                            : 'bg-white/5 border-white/5 hover:bg-white/10 text-slate-400 hover:text-white'
                        } disabled:opacity-50`}
                >
                    <Activity className="w-5 h-5" />
                    <span className="text-xs font-bold uppercase">DDoS</span>
                </button>

                <button
                    onClick={() => startSimulation("botnet")}
                    disabled={isRunning || loading}
                    className={`p-3 rounded-xl border transition-all flex flex-col items-center gap-2 group ${isRunning && status?.type === 'botnet'
                            ? 'bg-orange-500/20 border-orange-500/50 text-orange-400'
                            : 'bg-white/5 border-white/5 hover:bg-white/10 text-slate-400 hover:text-white'
                        } disabled:opacity-50`}
                >
                    <ShieldAlert className="w-5 h-5" />
                    <span className="text-xs font-bold uppercase">Botnet</span>
                </button>

                <button
                    onClick={() => startSimulation("exfiltration")}
                    disabled={isRunning || loading}
                    className={`p-3 rounded-xl border transition-all flex flex-col items-center gap-2 group ${isRunning && status?.type === 'exfiltration'
                            ? 'bg-purple-500/20 border-purple-500/50 text-purple-400'
                            : 'bg-white/5 border-white/5 hover:bg-white/10 text-slate-400 hover:text-white'
                        } disabled:opacity-50`}
                >
                    <Zap className="w-5 h-5" />
                    <span className="text-xs font-bold uppercase">Exfil</span>
                </button>
            </div>

            {isRunning ? (
                <button
                    onClick={stopSimulation}
                    disabled={loading}
                    className="w-full py-3 rounded-xl bg-red-500 hover:bg-red-600 text-white font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors relative z-10"
                >
                    <Square className="w-4 h-4 fill-current" />
                    Terminate Simulation
                </button>
            ) : (
                <div className="text-xs text-center text-slate-500 relative z-10">
                    Select a scenario to generate synthetic attack traffic.
                </div>
            )}
        </div>
    );
}
