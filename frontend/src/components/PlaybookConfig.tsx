"use client";

import { useEffect, useState } from "react";
import { Shield, Zap, Activity, AlertTriangle, CheckCircle, XCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Playbook {
    id: string;
    name: string;
    enabled: boolean;
    trigger: {
        type: string;
        threshold: number;
    };
    actions: string[];
}

interface HistoryItem {
    timestamp: string;
    playbook_id: string;
    action: string;
    target: string;
    details: string;
}

export default function PlaybookConfig() {
    const [playbooks, setPlaybooks] = useState<Playbook[]>([]);
    const [history, setHistory] = useState<HistoryItem[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        try {
            const token = localStorage.getItem("token");
            const headers = token ? { Authorization: `Bearer ${token}` } : {};

            const [configRes, historyRes] = await Promise.all([
                fetch("http://localhost:8000/playbooks/config", { headers }),
                fetch("http://localhost:8000/playbooks/history", { headers })
            ]);

            if (configRes.ok) setPlaybooks(await configRes.json());
            if (historyRes.ok) setHistory(await historyRes.json());
        } catch (error) {
            console.error("Failed to fetch playbook data", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 5000); // Refresh every 5s
        return () => clearInterval(interval);
    }, []);

    const togglePlaybook = async (id: string) => {
        try {
            const token = localStorage.getItem("token");
            const res = await fetch(`http://localhost:8000/playbooks/toggle/${id}`, {
                method: "POST",
                headers: token ? { Authorization: `Bearer ${token}` } : {}
            });

            if (res.ok) {
                const data = await res.json();
                setPlaybooks(prev => prev.map(p =>
                    p.id === id ? { ...p, enabled: data.enabled } : p
                ));
            }
        } catch (error) {
            console.error("Failed to toggle playbook", error);
        }
    };

    return (
        <div className="glass p-6 rounded-3xl bg-slate-950/60 border border-white/5 space-y-6">
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-white flex items-center gap-2 font-display">
                    <Shield className="w-5 h-5 text-cyan-400" />
                    Automated Defense
                </h3>
                <div className="px-2 py-1 rounded bg-cyan-500/10 border border-cyan-500/20 text-xs text-cyan-400 font-mono">
                    ACTIVE
                </div>
            </div>

            {/* Playbooks List */}
            <div className="space-y-3">
                {playbooks.map(pb => (
                    <div key={pb.id} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
                        <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${pb.enabled ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-700/50 text-slate-500'}`}>
                                <Zap className="w-4 h-4" />
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-slate-200">{pb.name}</p>
                                <p className="text-xs text-slate-500">
                                    Trigger: {pb.trigger.type} &gt; {pb.trigger.threshold}
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={() => togglePlaybook(pb.id)}
                            className={`w-10 h-6 rounded-full p-1 transition-colors ${pb.enabled ? 'bg-cyan-500' : 'bg-slate-700'}`}
                        >
                            <motion.div
                                className="w-4 h-4 rounded-full bg-white shadow-sm"
                                animate={{ x: pb.enabled ? 16 : 0 }}
                            />
                        </button>
                    </div>
                ))}
            </div>

            {/* Recent Activity */}
            <div>
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <Activity className="w-3 h-3" /> Recent Actions
                </h4>
                <div className="space-y-2 max-h-[200px] overflow-y-auto custom-scrollbar pr-2">
                    <AnimatePresence initial={false}>
                        {history.length === 0 ? (
                            <p className="text-xs text-slate-600 text-center py-4">No actions recorded yet</p>
                        ) : (
                            history.slice().reverse().map((item, idx) => (
                                <motion.div
                                    key={`${item.timestamp}-${idx}`}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="p-2 rounded-lg bg-slate-900/50 border border-white/5 text-xs"
                                >
                                    <div className="flex justify-between items-start mb-1">
                                        <span className={`font-bold ${item.action === 'block_ip' ? 'text-red-400' : 'text-yellow-400'
                                            }`}>
                                            {item.action === 'block_ip' ? 'BLOCKED' : 'ALERT'}
                                        </span>
                                        <span className="text-slate-600 font-mono text-[10px]">
                                            {new Date(item.timestamp).toLocaleTimeString()}
                                        </span>
                                    </div>
                                    <p className="text-slate-300 truncate">{item.target}</p>
                                    <p className="text-slate-500 truncate text-[10px]">{item.details}</p>
                                </motion.div>
                            ))
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
}
