import React, { useEffect, useState } from 'react';
import { useWebSocket } from '../hooks/useWebSocket';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useToast } from './ui/Toast';
import { Play, Square, Activity, Ban } from 'lucide-react';

interface LiveDashboardProps {
    onPacketsUpdate?: (packets: any[]) => void;
}

const LiveDashboard = ({ onPacketsUpdate }: LiveDashboardProps) => {
    const { isConnected, lastPacket, connect, disconnect } = useWebSocket('ws://localhost:8000/ws/live');
    const [packets, setPackets] = useState<any[]>([]);
    const [chartData, setChartData] = useState<any[]>([]);
    const [isCapturing, setIsCapturing] = useState(false);
    const { showToast } = useToast();

    const handleBlockIP = async (ip: string) => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`http://localhost:8000/firewall/block?ip=${ip}`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                showToast(`Blocked IP: ${ip}`, "success");
            } else {
                showToast("Failed to block IP", "error");
            }
        } catch (e) {
            console.error(e);
            showToast("Error blocking IP", "error");
        }
    };

    useEffect(() => {

        if (lastPacket) {
            setPackets(prev => {
                const newPackets = [lastPacket, ...prev].slice(0, 50); // Keep last 50 packets
                return newPackets;
            });

            setChartData(prev => {
                const now = new Date().toLocaleTimeString();
                const newPoint = { time: now, size: lastPacket.length };
                return [...prev, newPoint].slice(-20); // Keep last 20 points
            });
        }
    }, [lastPacket]);

    useEffect(() => {
        if (onPacketsUpdate) {
            onPacketsUpdate(packets);
        }
    }, [packets, onPacketsUpdate]);

    const toggleCapture = async () => {
        if (isCapturing) {
            await fetch('http://localhost:8000/capture/stop', { method: 'POST' });
            disconnect();
        } else {
            connect();
            await fetch('http://localhost:8000/capture/start', { method: 'POST' });
        }
        setIsCapturing(!isCapturing);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                    <Activity className="text-green-400" /> Live Traffic Monitor
                </h2>
                <button
                    onClick={toggleCapture}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-colors ${isCapturing
                        ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30 border border-red-500/50'
                        : 'bg-green-500/20 text-green-400 hover:bg-green-500/30 border border-green-500/50'
                        }`}
                >
                    {isCapturing ? <><Square size={18} /> Stop Capture</> : <><Play size={18} /> Start Live Capture</>}
                </button>
            </div>

            {/* Real-time Chart */}
            <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-xl p-6 h-[300px]">
                <h3 className="text-lg font-semibold text-gray-300 mb-4">Packet Size Stream</h3>
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                        <XAxis dataKey="time" stroke="#9ca3af" fontSize={12} />
                        <YAxis stroke="#9ca3af" fontSize={12} />
                        <Tooltip
                            contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }}
                            itemStyle={{ color: '#60a5fa' }}
                        />
                        <Line
                            type="monotone"
                            dataKey="size"
                            stroke="#60a5fa"
                            strokeWidth={2}
                            dot={false}
                            activeDot={{ r: 8 }}
                            isAnimationActive={false} // Disable animation for smoother streaming
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>

            {/* Packet Feed */}
            <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-gray-300 mb-4">Live Packet Feed</h3>
                <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                    {packets.map((pkt, idx) => (
                        <div key={idx} className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/5 hover:bg-white/10 transition-colors text-sm">
                            <div className="flex items-center gap-4">
                                <span className="text-gray-400 font-mono">{new Date(pkt.timestamp * 1000).toLocaleTimeString()}</span>
                                <span className={`px-2 py-0.5 rounded text-xs font-bold ${pkt.protocol === 6 ? 'bg-blue-500/20 text-blue-400' :
                                    pkt.protocol === 17 ? 'bg-orange-500/20 text-orange-400' :
                                        'bg-gray-500/20 text-gray-400'
                                    }`}>
                                    {pkt.protocol === 6 ? 'TCP' : pkt.protocol === 17 ? 'UDP' : 'OTHER'}
                                </span>
                                <span className="text-gray-300">{pkt.src} &rarr; {pkt.dst}</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="text-gray-500 text-xs truncate max-w-[200px]">{pkt.summary}</span>
                                <button
                                    onClick={() => handleBlockIP(pkt.src)}
                                    className="p-1.5 rounded-md bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
                                    title="Block Source IP"
                                >
                                    <Ban size={14} />
                                </button>
                            </div>
                        </div>
                    ))}
                    {packets.length === 0 && (
                        <div className="text-center text-gray-500 py-8">
                            No packets captured yet. Start capture to see live traffic.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default LiveDashboard;
