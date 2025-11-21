"use client";

import { History, Clock, AlertTriangle, Shield, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";

interface HistoryRecord {
    id: number;
    timestamp: string;
    filename: string;
    severity: "Low" | "Medium" | "High" | "Critical";
    summary: string;
}

export default function AnalysisHistory() {
    const [history, setHistory] = useState<HistoryRecord[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchHistory();
    }, []);

    const fetchHistory = async () => {
        try {
            const res = await fetch("http://localhost:8000/history");
            const data = await res.json();
            setHistory(data);
        } catch (error) {
            console.error("Error fetching history:", error);
        } finally {
            setLoading(false);
        }
    };

    const severityColor = {
        Low: "text-emerald-400 border-emerald-500/20 bg-emerald-500/5",
        Medium: "text-yellow-400 border-yellow-500/20 bg-yellow-500/5",
        High: "text-orange-400 border-orange-500/20 bg-orange-500/5",
        Critical: "text-red-400 border-red-500/20 bg-red-500/5",
        Unknown: "text-slate-400 border-slate-500/20 bg-slate-500/5"
    };

    return (
        <div className="glass rounded-3xl bg-slate-950/60 border border-white/5 p-6 h-full overflow-hidden flex flex-col">
            <div className="flex items-center gap-3 mb-6">
                <History className="w-5 h-5 text-cyan-400" />
                <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Recent Analysis</h3>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar space-y-4 pr-2">
                {loading ? (
                    <div className="text-center text-slate-500 text-xs py-4">Loading history...</div>
                ) : history.length === 0 ? (
                    <div className="text-center text-slate-500 text-xs py-4">No history found.</div>
                ) : (
                    history.map((record) => (
                        <motion.div
                            key={record.id}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="p-4 rounded-2xl bg-slate-900/50 border border-white/5 hover:bg-white/5 transition-colors group"
                        >
                            <div className="flex justify-between items-start mb-2">
                                <span className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border ${severityColor[record.severity] || severityColor.Unknown}`}>
                                    {record.severity}
                                </span>
                                <span className="text-[10px] text-slate-500 font-mono flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    {new Date(record.timestamp).toLocaleDateString()}
                                </span>
                            </div>
                            <h4 className="text-sm font-medium text-slate-200 mb-1 truncate" title={record.filename}>
                                {record.filename}
                            </h4>
                            <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                                {record.summary}
                            </p>
                        </motion.div>
                    ))
                )}
            </div>
        </div>
    );
}
