"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Upload, FileText, Activity, Shield, Zap, Radio, Search, Filter, Play, Pause, Download } from "lucide-react";
import { motion } from "framer-motion";
import PacketViewer from "@/components/PacketViewer";
import AIInsights from "@/components/AIInsights";
import TrafficChart from "@/components/TrafficChart";
import PacketFilter from "@/components/PacketFilter";
import PacketDetail from "@/components/PacketDetail";
import AnalysisHistory from "@/components/AnalysisHistory";
import LiveDashboard from "@/components/LiveDashboard";
import AIChat from "@/components/AIChat";
import SystemDashboard from "@/components/SystemDashboard";
import VoiceCommand from "@/components/VoiceCommand";
import ThemeSwitcher from "@/components/ThemeSwitcher";
import PlaybookConfig from "@/components/PlaybookConfig";
import SimulationControl from "@/components/SimulationControl";
import GestureController from "@/components/GestureController";
import { useToast } from "@/components/ui/Toast";



import dynamic from 'next/dynamic';

const GeoMap = dynamic(() => import('@/components/GeoMap'), { ssr: false });
const NetworkTopology = dynamic(() => import('@/components/NetworkTopology'), { ssr: false });
const TopologyGraph = dynamic(() => import('@/components/TopologyGraph'), { ssr: false });

const transformToGraphData = (stats: any) => {
    if (!stats || !stats.conversations) return { nodes: [], links: [] };

    const nodes = new Set();
    const links: any[] = [];

    stats.conversations.forEach((conv: any) => {
        nodes.add(conv.src);
        nodes.add(conv.dst);
        links.push({ source: conv.src, target: conv.dst });
    });

    return {
        nodes: Array.from(nodes).map(id => ({ id, group: 'node' })),
        links
    };
};

export default function Home() {
    const [viewMode, setViewMode] = useState<'static' | 'live'>('static');
    const [stats, setStats] = useState<any>(null);
    const [analysis, setAnalysis] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [fileId, setFileId] = useState<string | null>(null);
    const [filteredPackets, setFilteredPackets] = useState<any[] | null>(null);
    const [filterLoading, setFilterLoading] = useState(false);
    const { showToast } = useToast();
    const [currentFilters, setCurrentFilters] = useState<{ protocol: string; src_ip: string; dst_ip: string }>({ protocol: "", src_ip: "", dst_ip: "" });
    const [livePackets, setLivePackets] = useState<any[]>([]);
    const [currentGesture, setCurrentGesture] = useState<{ type: string, data?: any } | null>(null);
    const router = useRouter();

    const handleGesture = (gesture: string, data?: any) => {
        setCurrentGesture({ type: gesture, data });
    };

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            router.push('/login');
        }
    }, [router]);

    const getAuthHeaders = (): Record<string, string> => {
        const token = localStorage.getItem('token');
        return token ? { 'Authorization': `Bearer ${token}` } : {};
    };

    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setLoading(true);
        setStats(null);
        setAnalysis(null);
        setFileId(null);
        setFilteredPackets(null);

        const formData = new FormData();
        formData.append("file", file);

        try {
            // 1. Upload and get stats
            const res = await fetch("http://localhost:8000/upload", {
                method: "POST",
                body: formData,
                headers: {
                    ...getAuthHeaders(),
                }
            });

            if (res.status === 401) {
                throw new Error("Unauthorized");
            }

            const statsData = await res.json();
            if (statsData.error) {
                throw new Error(statsData.error);
            }
            setStats(statsData);
            if (statsData.file_id) {
                setFileId(statsData.file_id);
            }

            // 2. Get AI Analysis
            const analyzeRes = await fetch("http://localhost:8000/analyze", {
                method: "POST",
                headers: { "Content-Type": "application/json", ...getAuthHeaders() },
                body: JSON.stringify(statsData),
            });

            if (analyzeRes.status === 401) {
                throw new Error("Unauthorized");
            }

            const analysisData = await analyzeRes.json();
            setAnalysis(analysisData);

        } catch (error: any) {
            console.error("Error processing file:", error);
            if (error.message === "Unauthorized" || error.status === 401) {
                showToast("Session expired. Please login again.", "error");
                localStorage.removeItem('token');
                router.push('/login');
            } else {
                showToast("Error processing file. Please try again.", "error");
            }
        } finally {
            setLoading(false);
        }
    };

    const [selectedPacket, setSelectedPacket] = useState<any>(null);
    const [detailLoading, setDetailLoading] = useState(false);
    const [isDetailOpen, setIsDetailOpen] = useState(false);

    const handlePacketSelect = async (index: number) => {
        if (!fileId) return;

        setIsDetailOpen(true);
        setDetailLoading(true);
        setSelectedPacket(null);

        try {
            const res = await fetch(`http://localhost:8000/packet/${fileId}/${index}`, {
                headers: getAuthHeaders()
            });
            const data = await res.json();
            setSelectedPacket(data);
            setSelectedPacket(data);
        } catch (error) {
            console.error("Error fetching packet details:", error);
            showToast("Failed to load packet details.", "error");
        } finally {
            setDetailLoading(false);
        }
    };

    const handleFilter = async (filters: { protocol: string; src_ip: string; dst_ip: string }) => {
        if (!fileId) return;

        setFilterLoading(true);
        setCurrentFilters(filters);
        try {
            const queryParams = new URLSearchParams();
            if (filters.protocol) queryParams.append("protocol", filters.protocol);
            if (filters.src_ip) queryParams.append("src_ip", filters.src_ip);
            if (filters.dst_ip) queryParams.append("dst_ip", filters.dst_ip);

            const res = await fetch(`http://localhost:8000/packets/${fileId}?${queryParams.toString()}`, {
                headers: getAuthHeaders()
            });
            const data = await res.json();
            setFilteredPackets(data.packets);
            showToast(`Filter applied. Found ${data.packets.length} packets.`, "success");
        } catch (error) {
            console.error("Error filtering packets:", error);
            showToast("Failed to filter packets.", "error");
        } finally {
            setFilterLoading(false);
        }
    };

    const handleExport = async () => {
        if (!fileId) return;
        try {
            const queryParams = new URLSearchParams();
            if (currentFilters.protocol) queryParams.append("protocol", currentFilters.protocol);
            if (currentFilters.src_ip) queryParams.append("src_ip", currentFilters.src_ip);
            if (currentFilters.dst_ip) queryParams.append("dst_ip", currentFilters.dst_ip);

            const res = await fetch(`http://localhost:8000/export/pcap/${fileId}?${queryParams.toString()}`, {
                headers: getAuthHeaders()
            });

            if (!res.ok) throw new Error("Export failed");

            const blob = await res.blob();
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `filtered_${fileId}.pcap`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);

            showToast("Export started successfully", "success");
        } catch (error) {
            console.error("Error exporting PCAP:", error);
            showToast("Failed to export PCAP", "error");
        }
    };

    return (
        <div className={`min-h-screen transition-colors duration-500 ${theme.bg} ${theme.text} font-sans selection:bg-cyan-500/30`}>
            <GestureController onGesture={handleGesture} />
            <ThemeSwitcher />
            {/* Background Effects */}
            <div className="fixed top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
                <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-cyan-500/20 rounded-full blur-[120px] animate-pulse-slow" />
                <div className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] bg-purple-500/20 rounded-full blur-[120px] animate-pulse-slow" style={{ animationDelay: "1.5s" }} />
            </div>

            {/* Main Content */}
            <div className="relative z-10 max-w-[1600px] mx-auto grid grid-cols-12 gap-6">
                {/* Header */}
                <header className="col-span-12 flex items-center justify-between mb-4">
                    <div>
                        <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 font-display tracking-tight">
                            NetSentry AI
                        </h1>
                        <p className="text-slate-400 mt-2 text-sm font-light tracking-wide">
                            Next-Gen Network Traffic Analysis & Threat Detection
                        </p>
                    </div>
                    <div className="flex items-center gap-4">
                        {/* View Mode Toggle */}
                        <div className="flex bg-slate-950 rounded-xl p-1 border border-white/10">
                            <button
                                onClick={() => setViewMode('static')}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${viewMode === 'static'
                                    ? 'bg-slate-800 text-white shadow-lg'
                                    : 'text-slate-400 hover:text-white'
                                    }`}
                            >
                                <Upload size={16} /> Static Analysis
                            </button>
                            <button
                                onClick={() => setViewMode('live')}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${viewMode === 'live'
                                    ? 'bg-slate-800 text-white shadow-lg'
                                    : 'text-slate-400 hover:text-white'
                                    }`}
                            >
                                <Radio size={16} /> Live Monitor
                            </button>
                        </div>

                        {viewMode === 'static' && (
                            <div className="relative group">
                                <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-xl blur opacity-30 group-hover:opacity-75 transition duration-500"></div>
                                <label className="relative flex items-center gap-3 px-6 py-3 bg-slate-950 rounded-xl cursor-pointer hover:bg-slate-900 transition-all border border-white/10">
                                    <Upload className="w-5 h-5 text-cyan-400" />
                                    <span className="text-sm font-medium text-slate-200">Upload PCAP</span>
                                    <input type="file" onChange={handleFileUpload} className="hidden" accept=".pcap,.cap,.pcapng" />
                                </label>
                            </div>
                        )}
                    </div>
                </header>

                {viewMode === 'live' ? (
                    <div className="col-span-12 grid grid-cols-12 gap-6">
                        {/* Left Column: Main Visualization */}
                        <div className="col-span-12 lg:col-span-9 space-y-6">
                            {/* Live Control Header */}
                            <LiveDashboard onPacketsUpdate={setLivePackets} />

                            {/* Stats Grid */}
                            {livePackets.length > 0 && (
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
                                >
                                    <div className="glass p-6 rounded-3xl bg-slate-950/60 hover:bg-slate-900/60 transition-colors group border border-white/5">
                                        <p className="text-slate-500 text-xs uppercase tracking-wider font-semibold mb-2">Live Packets</p>
                                        <p className="text-3xl font-bold text-white font-display group-hover:text-cyan-400 transition-colors">
                                            {livePackets.length}
                                        </p>
                                    </div>
                                    <div className="glass p-6 rounded-3xl bg-slate-950/60 hover:bg-slate-900/60 transition-colors group border border-white/5">
                                        <p className="text-slate-500 text-xs uppercase tracking-wider font-semibold mb-2">Protocols</p>
                                        <p className="text-3xl font-bold text-white font-display group-hover:text-purple-400 transition-colors">
                                            {new Set(livePackets.map(p => p.protocol)).size}
                                        </p>
                                    </div>
                                    <div className="glass p-6 rounded-3xl bg-slate-950/60 hover:bg-slate-900/60 transition-colors group border border-white/5">
                                        <p className="text-slate-500 text-xs uppercase tracking-wider font-semibold mb-2">Unique IPs</p>
                                        <p className="text-3xl font-bold text-white font-display group-hover:text-blue-400 transition-colors">
                                            {new Set([...livePackets.map(p => p.src), ...livePackets.map(p => p.dst)]).size}
                                        </p>
                                    </div>
                                    <div className="glass p-6 rounded-3xl bg-slate-950/60 hover:bg-slate-900/60 transition-colors group border border-white/5">
                                        <p className="text-slate-500 text-xs uppercase tracking-wider font-semibold mb-2">Status</p>
                                        <p className="text-sm font-mono text-emerald-400">● LIVE</p>
                                    </div>
                                </motion.div>
                            )}

                            {/* Traffic Chart with live data */}
                            {livePackets.length > 0 && (
                                <TrafficChart data={[...livePackets].reverse().map((p, i) => ({
                                    timestamp: p.timestamp,
                                    src: p.src,
                                    dst: p.dst,
                                    protocol: p.protocol === 6 ? 'TCP' : p.protocol === 17 ? 'UDP' : 'OTHER',
                                    length: p.length || 0,
                                    index: i
                                }))} />
                            )}

                            {/* 3D Network Topology with live data */}
                            {livePackets.length > 0 && (
                                <div className="glass p-6 rounded-3xl bg-slate-950/60 border border-white/5">
                                    <h3 className="text-lg font-bold text-white mb-4 font-display">3D Network Topology (Live)</h3>
                                    <NetworkTopology
                                        fileId={null}
                                        livePackets={livePackets}
                                        gesture={currentGesture}
                                    />
                                </div>
                            )}

                            {/* Packet Viewer with live packets */}
                            {livePackets.length > 0 && (
                                <div id="packet-viewer">
                                    <PacketViewer
                                        packets={livePackets.map((p, i) => ({
                                            timestamp: p.timestamp,
                                            src: p.src,
                                            dst: p.dst,
                                            protocol: p.protocol === 6 ? 'TCP' : p.protocol === 17 ? 'UDP' : 'OTHER',
                                            length: p.length
                                        }))}
                                        onPacketSelect={handlePacketSelect}
                                    />
                                </div>
                            )}
                        </div>

                        {/* Right Column: Sidebar */}
                        <div className="col-span-12 lg:col-span-3 space-y-6">
                            {/* System Status */}
                            <SystemDashboard />

                            {/* War Games Simulation */}
                            <SimulationControl />

                            {/* Automated Defense */}
                            <PlaybookConfig />

                            {/* History */}
                            <div className="h-[500px]">
                                <AnalysisHistory />
                            </div>
                        </div>
                    </div>
                ) : (
                    <>
                        {/* Left Column: Main Visualization */}
                        <div className="col-span-12 lg:col-span-9 space-y-6">
                            {/* Stats Grid */}
                            {stats && (
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
                                >
                                    <div className="glass p-6 rounded-3xl bg-slate-950/60 hover:bg-slate-900/60 transition-colors group border border-white/5">
                                        <p className="text-slate-500 text-xs uppercase tracking-wider font-semibold mb-2">Total Packets</p>
                                        <p className="text-3xl font-bold text-white font-display group-hover:text-cyan-400 transition-colors">
                                            {stats.total_packets?.toLocaleString() || "0"}
                                        </p>
                                    </div>
                                    <div className="glass p-6 rounded-3xl bg-slate-950/60 hover:bg-slate-900/60 transition-colors group border border-white/5">
                                        <p className="text-slate-500 text-xs uppercase tracking-wider font-semibold mb-2">Protocols</p>
                                        <p className="text-3xl font-bold text-white font-display group-hover:text-purple-400 transition-colors">
                                            {stats.protocol_distribution ? Object.keys(stats.protocol_distribution).length : 0}
                                        </p>
                                    </div>
                                    <div className="glass p-6 rounded-3xl bg-slate-950/60 hover:bg-slate-900/60 transition-colors group border border-white/5">
                                        <p className="text-slate-500 text-xs uppercase tracking-wider font-semibold mb-2">Top Source</p>
                                        <p className="text-sm font-mono text-white group-hover:text-blue-400 transition-colors truncate">
                                            {stats.top_source_ips && Object.keys(stats.top_source_ips).length > 0 ? Object.keys(stats.top_source_ips)[0] : "N/A"}
                                        </p>
                                    </div>
                                    <div className="glass p-6 rounded-3xl bg-slate-950/60 hover:bg-slate-900/60 transition-colors group border border-white/5">
                                        <p className="text-slate-500 text-xs uppercase tracking-wider font-semibold mb-2">Duration</p>
                                        <p className="text-3xl font-bold text-white font-display group-hover:text-emerald-400 transition-colors">
                                            {stats.traffic_series && stats.traffic_series.length > 0 ? (stats.traffic_series[stats.traffic_series.length - 1].timestamp - stats.traffic_series[0].timestamp).toFixed(2) : "0"}s
                                        </p>
                                    </div>
                                </motion.div>
                            )}

                            {/* Charts & Viewer */}
                            {stats ? (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="space-y-6"
                                >
                                    {/* Traffic Chart */}
                                    <TrafficChart data={stats.traffic_series || []} />

                                    {/* 3D Network Topology */}
                                    <div className="glass p-6 rounded-3xl bg-slate-950/60 border border-white/5">
                                        <h3 className="text-lg font-bold text-white mb-4 font-display">3D Network Topology</h3>
                                        <NetworkTopology fileId={fileId} />
                                    </div>

                                    {/* Geo Map */}
                                    {stats.top_source_ips && Object.keys(stats.top_source_ips).length > 0 && (
                                        <div className="glass p-6 rounded-3xl bg-slate-950/60 border border-white/5">
                                            <h3 className="text-lg font-bold text-white mb-4 font-display">Threat Origins</h3>
                                            <GeoMap ips={Object.keys(stats.top_source_ips)} />
                                        </div>
                                    )}

                                    {/* Packet Filter & Viewer */}
                                    <div id="packet-viewer">
                                        <PacketFilter onFilter={handleFilter} onExport={handleExport} loading={filterLoading} />
                                        <PacketViewer
                                            packets={filteredPackets || stats.traffic_series || []}
                                            onPacketSelect={handlePacketSelect}
                                        />
                                    </div>
                                </motion.div>
                            ) : (
                                <motion.div
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="glass p-1 rounded-3xl relative group h-[500px]"
                                >
                                    <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/20 to-purple-500/20 rounded-3xl blur opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                                    <div className="bg-slate-950/80 backdrop-blur-xl p-6 rounded-[20px] border border-white/5 relative h-full flex flex-col items-center justify-center">
                                        <h2 className="text-xl font-semibold mb-6 flex items-center gap-3 font-display">
                                            <Upload className="w-5 h-5 text-cyan-400" />
                                            <span className="bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">Import Traffic</span>
                                        </h2>
                                        <label className={`relative flex flex-col items-center justify-center w-full max-w-lg h-64 border-2 border-dashed border-slate-700/50 rounded-2xl cursor-pointer overflow-hidden transition-all duration-300 group-hover:border-cyan-500/30 group-hover:bg-cyan-500/5 ${loading ? 'opacity-50 pointer-events-none' : ''}`}>
                                            <div className="absolute inset-0 bg-grid opacity-10" />
                                            <div className="flex flex-col items-center justify-center pt-5 pb-6 relative z-10">
                                                <div className={`p-4 rounded-full bg-slate-900/50 mb-4 group-hover:scale-110 transition-transform duration-300 border border-white/5 ${loading ? 'animate-bounce' : ''}`}>
                                                    <Upload className="w-8 h-8 text-cyan-400" />
                                                </div>
                                                <p className="text-sm text-slate-400 font-medium">
                                                    {loading ? (
                                                        <span className="text-cyan-400 animate-pulse">Analyzing Packet Data...</span>
                                                    ) : (
                                                        <>
                                                            <span className="text-cyan-400 group-hover:text-cyan-300 transition-colors">Click to upload</span> or drag PCAP
                                                        </>
                                                    )}
                                                </p>
                                                <p className="text-xs text-slate-600 mt-2">Supports .pcap, .pcapng</p>
                                            </div>
                                            <input type="file" className="hidden" onChange={handleFileUpload} accept=".pcap,.pcapng" disabled={loading} />
                                        </label>
                                    </div>
                                </motion.div>
                            )}
                        </div>

                        {/* Right Column: Sidebar */}
                        <div className="col-span-12 lg:col-span-3 space-y-6">
                            {/* AI Insights */}
                            {analysis ? (
                                <AIInsights data={analysis} stats={stats} />
                            ) : (
                                <div className="glass p-8 rounded-3xl bg-slate-950/60 flex items-center justify-center h-64 border-dashed border-2 border-slate-800/50">
                                    <div className="flex flex-col items-center gap-4">
                                        <div className="w-12 h-12 rounded-2xl bg-slate-900/50 flex items-center justify-center border border-slate-800">
                                            <Shield className="w-6 h-6 text-slate-600" />
                                        </div>
                                        <p className="text-slate-500 text-xs font-medium uppercase tracking-wider">AI Analysis Pending</p>
                                    </div>
                                </div>
                            )}

                            {/* System Status */}
                            <SystemDashboard />

                            {/* History */}
                            <div className="h-[500px]">
                                <AnalysisHistory />
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* Packet Detail Modal */}
            <PacketDetail
                isOpen={isDetailOpen}
                onClose={() => setIsDetailOpen(false)}
                packet={selectedPacket}
                loading={detailLoading}
            />

            {/* AI Chat Assistant */}
            <AIChat context={viewMode === 'live' ? { live_packets: livePackets } : (analysis || stats)} />

            {/* Voice Command */}
            <VoiceCommand onCommand={(text) => console.log("Voice:", text)} />

            {/* Theme Switcher */}
            <ThemeSwitcher />
        </main>
    );
}
