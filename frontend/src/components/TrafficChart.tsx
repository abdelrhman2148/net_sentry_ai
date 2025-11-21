"use client";

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Activity } from 'lucide-react';

interface TrafficChartProps {
    data: any[];
}

export default function TrafficChart({ data }: TrafficChartProps) {
    // Transform data for the chart - handle both formats
    const chartData = data.map((pkt, index) => {
        // Determine X-axis label
        let xAxisLabel: string | number = index;
        const rawTime = pkt.timestamp || pkt.time;

        if (rawTime) {
            if (typeof rawTime === 'number') {
                // Assume unix timestamp in seconds if small, or ms if large? 
                // PCAP timestamps are usually seconds (float).
                xAxisLabel = new Date(rawTime * 1000).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
            } else {
                xAxisLabel = rawTime;
            }
        }

        return {
            name: index,
            xAxisLabel,
            size: pkt.length || pkt.size || 0,  // Handle both 'length' and 'size' fields
            protocol: pkt.protocol,
            time: rawTime
        };
    });

    return (
        <div className="glass p-8 rounded-3xl bg-slate-950/60 relative overflow-hidden">
            <div className="absolute top-0 left-0 p-24 bg-cyan-500/5 blur-[80px] rounded-full pointer-events-none" />

            <div className="flex items-center justify-between mb-8 relative z-10">
                <h3 className="text-lg font-semibold flex items-center gap-3 font-display">
                    <Activity className="w-5 h-5 text-cyan-400" />
                    Traffic Volume
                </h3>
                <div className="flex gap-2">
                    <span className="flex items-center gap-2 text-xs text-slate-400">
                        <span className="w-2 h-2 rounded-full bg-cyan-500" /> Packet Size
                    </span>
                </div>
            </div>

            <div className="h-[300px] w-full relative z-10">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                        data={chartData}
                        margin={{
                            top: 10,
                            right: 30,
                            left: 0,
                            bottom: 0,
                        }}
                    >
                        <defs>
                            <linearGradient id="colorSize" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                        <XAxis
                            dataKey="xAxisLabel"
                            stroke="#475569"
                            tick={{ fill: '#475569', fontSize: 10 }}
                            tickLine={false}
                            axisLine={false}
                            minTickGap={30}
                        />
                        <YAxis
                            stroke="#475569"
                            tick={{ fill: '#475569', fontSize: 12 }}
                            tickLine={false}
                            axisLine={false}
                        />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: 'rgba(15, 23, 42, 0.9)',
                                border: '1px solid rgba(255,255,255,0.1)',
                                borderRadius: '12px',
                                backdropFilter: 'blur(10px)'
                            }}
                            itemStyle={{ color: '#e2e8f0' }}
                            labelStyle={{ color: '#94a3b8' }}
                        />
                        <Area
                            type="monotone"
                            dataKey="size"
                            stroke="#06b6d4"
                            strokeWidth={2}
                            fillOpacity={1}
                            fill="url(#colorSize)"
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
