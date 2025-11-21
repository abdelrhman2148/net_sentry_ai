"use client";

import { useState } from "react";
import { Search, Filter, X, Download } from "lucide-react";

interface PacketFilterProps {
    onFilter: (filters: { protocol: string; src_ip: string; dst_ip: string }) => void;
    onExport?: () => void;
    loading: boolean;
}

export default function PacketFilter({ onFilter, onExport, loading }: PacketFilterProps) {
    const [protocol, setProtocol] = useState("");
    const [srcIp, setSrcIp] = useState("");
    const [dstIp, setDstIp] = useState("");

    const handleSearch = () => {
        onFilter({ protocol, src_ip: srcIp, dst_ip: dstIp });
    };

    const handleClear = () => {
        setProtocol("");
        setSrcIp("");
        setDstIp("");
        onFilter({ protocol: "", src_ip: "", dst_ip: "" });
    };

    return (
        <div className="glass p-6 rounded-3xl bg-slate-950/60 border border-white/5 mb-6">
            <div className="flex items-center gap-3 mb-4">
                <Filter className="w-5 h-5 text-cyan-400" />
                <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Packet Filter</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="relative">
                    <input
                        type="text"
                        placeholder="Protocol (e.g., TCP)"
                        value={protocol}
                        onChange={(e) => setProtocol(e.target.value)}
                        className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-cyan-500/50 transition-colors"
                    />
                </div>
                <div className="relative">
                    <input
                        type="text"
                        placeholder="Source IP"
                        value={srcIp}
                        onChange={(e) => setSrcIp(e.target.value)}
                        className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-cyan-500/50 transition-colors"
                    />
                </div>
                <div className="relative">
                    <input
                        type="text"
                        placeholder="Destination IP"
                        value={dstIp}
                        onChange={(e) => setDstIp(e.target.value)}
                        className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-cyan-500/50 transition-colors"
                    />
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={handleSearch}
                        disabled={loading}
                        className="flex-1 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/20 rounded-xl px-4 py-2 text-sm font-medium transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                        <Search className="w-4 h-4" />
                        Filter
                    </button>
                    {onExport && (
                        <button
                            onClick={onExport}
                            disabled={loading}
                            className="bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-500/20 rounded-xl px-4 py-2 transition-all disabled:opacity-50 flex items-center justify-center"
                            title="Export Filtered PCAP"
                        >
                            <Download className="w-4 h-4" />
                        </button>
                    )}
                    <button
                        onClick={handleClear}
                        disabled={loading}
                        className="bg-slate-800/50 hover:bg-slate-800 text-slate-400 border border-slate-700 rounded-xl px-4 py-2 transition-all disabled:opacity-50"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    );
}
