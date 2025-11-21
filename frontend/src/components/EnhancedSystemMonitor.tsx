"use client";

import { useEffect, useState } from "react";
import { Cpu, HardDrive, Activity as ActivityIcon, Zap, Server, Wifi } from "lucide-react";
import { motion } from "framer-motion";

interface SystemStats {
    cpu_percent: number;
    memory_percent: number;
    disk_percent: number;
    network_sent_mb: number;
    network_recv_mb: number;
    uptime_hours: number;
}

export default function EnhancedSystemMonitor() {
    const [stats, setStats] = useState<SystemStats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const token = localStorage.getItem("token");
                const response = await fetch("http://localhost:8000/system/stats", {
                    headers: token ? { Authorization: `Bearer ${token}` } : {},
                });

                if (response.ok) {
                    const data = await response.json();
                    setStats(data);
                }
            } catch (error) {
                console.error("Error fetching system stats:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
        const interval = setInterval(fetchStats, 3000); // Update every 3 seconds

        return () => clearInterval(interval);
    }, []);

    if (loading) {
        return (
            <div className="glass p-6 rounded-3xl border" style={{
                background: 'var(--color-bgGlass)',
                borderColor: 'var(--color-borderPrimary)'
            }}>
                <div className="flex items-center justify-center h-32">
                    <div className="w-8 h-8 border-4 rounded-full animate-spin" style={{
                        borderColor: 'var(--color-accentPrimary)',
                        borderTopColor: 'transparent'
                    }} />
                </div>
            </div>
        );
    }

    if (!stats) return null;

    const getStatusColor = (value: number) => {
        if (value < 50) return 'var(--color-success)';
        if (value < 80) return 'var(--color-warning)';
        return 'var(--color-danger)';
    };

    const metrics = [
        {
            icon: Cpu,
            label: "CPU Usage",
            value: stats.cpu_percent,
            unit: "%",
            color: getStatusColor(stats.cpu_percent),
        },
        {
            icon: ActivityIcon,
            label: "Memory",
            value: stats.memory_percent,
            unit: "%",
            color: getStatusColor(stats.memory_percent),
        },
        {
            icon: HardDrive,
            label: "Disk",
            value: stats.disk_percent,
            unit: "%",
            color: getStatusColor(stats.disk_percent),
        },
        {
            icon: Zap,
            label: "Network ↑",
            value: stats.network_sent_mb,
            unit: " MB",
            color: 'var(--color-info)',
        },
        {
            icon: Wifi,
            label: "Network ↓",
            value: stats.network_recv_mb,
            unit: " MB",
            color: 'var(--color-info)',
        },
        {
            icon: Server,
            label: "Uptime",
            value: stats.uptime_hours,
            unit: " hrs",
            color: 'var(--color-accentPrimary)',
        },
    ];

    return (
        <div className="glass p-6 rounded-3xl border" style={{
            background: 'var(--color-bgGlass)',
            borderColor: 'var(--color-borderPrimary)'
        }}>
            <h3 className="text-lg font-bold mb-6 font-display flex items-center gap-2" style={{ color: 'var(--color-textPrimary)' }}>
                <Server className="w-5 h-5" style={{ color: 'var(--color-accentPrimary)' }} />
                System Monitor
            </h3>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {metrics.map((metric, index) => (
                    <motion.div
                        key={metric.label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="p-4 rounded-2xl border transition-all hover:scale-105"
                        style={{
                            background: 'var(--color-bgSecondary)',
                            borderColor: 'var(--color-borderPrimary)'
                        }}
                    >
                        <div className="flex items-center gap-3 mb-3">
                            <div className="p-2 rounded-lg" style={{ background: `${metric.color}20` }}>
                                <metric.icon className="w-5 h-5" style={{ color: metric.color }} />
                            </div>
                            <span className="text-sm font-medium" style={{ color: 'var(--color-textSecondary)' }}>
                                {metric.label}
                            </span>
                        </div>

                        <div className="flex items-baseline gap-1">
                            <span className="text-3xl font-bold font-display" style={{ color: metric.color }}>
                                {metric.value.toFixed(1)}
                            </span>
                            <span className="text-sm" style={{ color: 'var(--color-textSecondary)' }}>
                                {metric.unit}
                            </span>
                        </div>

                        {/* Progress bar for percentage metrics */}
                        {metric.unit === "%" && (
                            <div className="mt-3 h-2 rounded-full overflow-hidden" style={{ background: 'var(--color-bgTertiary)' }}>
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${metric.value}%` }}
                                    transition={{ duration: 0.5 }}
                                    className="h-full rounded-full"
                                    style={{ background: metric.color }}
                                />
                            </div>
                        )}
                    </motion.div>
                ))}
            </div>
        </div>
    );
}
