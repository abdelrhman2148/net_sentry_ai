"use client";

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Cpu, HardDrive, MemoryStick, Activity } from 'lucide-react';

interface SystemStats {
    cpu_percent: number;
    memory: {
        percent: number;
        used: number;
        total: number;
    };
    disk: {
        percent: number;
        used: number;
        total: number;
    };
}

export default function SystemDashboard() {
    const [stats, setStats] = useState<SystemStats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await fetch('http://localhost:8000/system/stats');
                const data = await res.json();
                setStats(data);
                setLoading(false);
            } catch (error) {
                console.error('Failed to fetch system stats:', error);
                setLoading(false);
            }
        };

        fetchStats();
        const interval = setInterval(fetchStats, 3000); // Update every 3s

        return () => clearInterval(interval);
    }, []);

    const formatBytes = (bytes: number) => {
        const gb = bytes / (1024 ** 3);
        return `${gb.toFixed(2)} GB`;
    };

    const getColorClass = (percent: number) => {
        if (percent < 50) return 'text-emerald-400';
        if (percent < 75) return 'text-yellow-400';
        return 'text-red-400';
    };

    if (loading) {
        return (
            <div className="glass p-6 rounded-3xl bg-slate-950/60 border border-white/10">
                <div className="animate-pulse">
                    <div className="h-4 bg-slate-700 rounded w-1/3 mb-4"></div>
                    <div className="space-y-3">
                        <div className="h-16 bg-slate-700 rounded"></div>
                        <div className="h-16 bg-slate-700 rounded"></div>
                        <div className="h-16 bg-slate-700 rounded"></div>
                    </div>
                </div>
            </div>
        );
    }

    if (!stats) return null;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass p-6 rounded-3xl bg-slate-950/60 border border-white/10"
        >
            <div className="flex items-center gap-3 mb-6">
                <Activity className="w-5 h-5 text-cyan-400" />
                <h3 className="text-lg font-semibold font-display">System Status</h3>
            </div>

            <div className="space-y-4">
                {/* CPU */}
                <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                            <Cpu className="w-4 h-4 text-blue-400" />
                            <span className="text-sm font-medium">CPU Usage</span>
                        </div>
                        <span className={`text-lg font-bold ${getColorClass(stats.cpu_percent)}`}>
                            {stats.cpu_percent.toFixed(1)}%
                        </span>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-2">
                        <div
                            className="bg-gradient-to-r from-blue-500 to-cyan-400 h-2 rounded-full transition-all duration-500"
                            style={{ width: `${stats.cpu_percent}%` }}
                        />
                    </div>
                </div>

                {/* Memory */}
                <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                            <MemoryStick className="w-4 h-4 text-purple-400" />
                            <span className="text-sm font-medium">Memory</span>
                        </div>
                        <span className={`text-lg font-bold ${getColorClass(stats.memory.percent)}`}>
                            {stats.memory.percent.toFixed(1)}%
                        </span>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-2 mb-1">
                        <div
                            className="bg-gradient-to-r from-purple-500 to-pink-400 h-2 rounded-full transition-all duration-500"
                            style={{ width: `${stats.memory.percent}%` }}
                        />
                    </div>
                    <p className="text-xs text-slate-400">
                        {formatBytes(stats.memory.used)} / {formatBytes(stats.memory.total)}
                    </p>
                </div>

                {/* Disk */}
                <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                            <HardDrive className="w-4 h-4 text-emerald-400" />
                            <span className="text-sm font-medium">Disk Space</span>
                        </div>
                        <span className={`text-lg font-bold ${getColorClass(stats.disk.percent)}`}>
                            {stats.disk.percent.toFixed(1)}%
                        </span>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-2 mb-1">
                        <div
                            className="bg-gradient-to-r from-emerald-500 to-teal-400 h-2 rounded-full transition-all duration-500"
                            style={{ width: `${stats.disk.percent}%` }}
                        />
                    </div>
                    <p className="text-xs text-slate-400">
                        {formatBytes(stats.disk.used)} / {formatBytes(stats.disk.total)}
                    </p>
                </div>
            </div>
        </motion.div>
    );
}
