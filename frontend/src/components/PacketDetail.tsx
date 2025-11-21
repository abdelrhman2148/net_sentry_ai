"use client";

import { X, Layers, Binary, FileText, Clock } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface PacketDetailProps {
    isOpen: boolean;
    onClose: () => void;
    packet: any;
    loading: boolean;
}

export default function PacketDetail({ isOpen, onClose, packet, loading }: PacketDetailProps) {
    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    className="w-full max-w-4xl max-h-[85vh] overflow-hidden rounded-3xl border border-white/10 bg-slate-950/90 shadow-2xl flex flex-col"
                >
                    {/* Header */}
                    <div className="flex items-center justify-between p-6 border-b border-white/5 bg-white/5">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/20">
                                <Binary className="w-5 h-5 text-cyan-400" />
                            </div>
                            <div>
                                <h2 className="text-lg font-semibold text-slate-100">Packet Inspection</h2>
                                <p className="text-xs text-slate-400 uppercase tracking-wider">Deep Dive Analysis</p>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center h-64 space-y-4">
                                <div className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
                                <p className="text-slate-400 text-sm">Decoding packet data...</p>
                            </div>
                        ) : packet ? (
                            <>
                                {/* Summary Section */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="p-4 rounded-2xl bg-slate-900/50 border border-white/5">
                                        <div className="flex items-center gap-2 text-slate-400 mb-2">
                                            <Clock className="w-4 h-4" />
                                            <span className="text-xs uppercase tracking-wider font-semibold">Timestamp</span>
                                        </div>
                                        <p className="text-slate-200 font-mono text-sm">{new Date(packet.time * 1000).toISOString()}</p>
                                    </div>
                                    <div className="p-4 rounded-2xl bg-slate-900/50 border border-white/5 md:col-span-2">
                                        <div className="flex items-center gap-2 text-slate-400 mb-2">
                                            <FileText className="w-4 h-4" />
                                            <span className="text-xs uppercase tracking-wider font-semibold">Summary</span>
                                        </div>
                                        <p className="text-slate-200 font-mono text-sm break-all">{packet.summary}</p>
                                    </div>
                                </div>

                                {/* Threat Intelligence Section */}
                                {packet.threat_intel && (
                                    <div>
                                        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-300 mb-4 uppercase tracking-wider">
                                            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                                            Threat Intelligence
                                        </h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {/* Source IP Reputation */}
                                            <div className="p-4 rounded-2xl bg-slate-900/50 border border-white/5">
                                                <div className="flex justify-between items-start mb-3">
                                                    <span className="text-xs font-bold text-slate-400 uppercase">Source Reputation</span>
                                                    <span className={`px-2 py-0.5 rounded text-xs font-bold ${packet.threat_intel.src.risk === 'High' ? 'bg-red-500/20 text-red-400' :
                                                            packet.threat_intel.src.risk === 'Medium' ? 'bg-orange-500/20 text-orange-400' :
                                                                'bg-emerald-500/20 text-emerald-400'
                                                        }`}>
                                                        {packet.threat_intel.src.risk} Risk
                                                    </span>
                                                </div>
                                                <div className="space-y-2 text-sm">
                                                    <div className="flex justify-between">
                                                        <span className="text-slate-500">Score</span>
                                                        <span className="text-slate-200 font-mono">{packet.threat_intel.src.score}/100</span>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <span className="text-slate-500">ISP</span>
                                                        <span className="text-slate-200 truncate max-w-[150px]" title={packet.threat_intel.src.isp}>{packet.threat_intel.src.isp}</span>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <span className="text-slate-500">Country</span>
                                                        <span className="text-slate-200">{packet.threat_intel.src.country}</span>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <span className="text-slate-500">Source</span>
                                                        <span className="text-slate-200 text-xs">{packet.threat_intel.src.source}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Destination IP Reputation */}
                                            <div className="p-4 rounded-2xl bg-slate-900/50 border border-white/5">
                                                <div className="flex justify-between items-start mb-3">
                                                    <span className="text-xs font-bold text-slate-400 uppercase">Destination Reputation</span>
                                                    <span className={`px-2 py-0.5 rounded text-xs font-bold ${packet.threat_intel.dst.risk === 'High' ? 'bg-red-500/20 text-red-400' :
                                                            packet.threat_intel.dst.risk === 'Medium' ? 'bg-orange-500/20 text-orange-400' :
                                                                'bg-emerald-500/20 text-emerald-400'
                                                        }`}>
                                                        {packet.threat_intel.dst.risk} Risk
                                                    </span>
                                                </div>
                                                <div className="space-y-2 text-sm">
                                                    <div className="flex justify-between">
                                                        <span className="text-slate-500">Score</span>
                                                        <span className="text-slate-200 font-mono">{packet.threat_intel.dst.score}/100</span>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <span className="text-slate-500">ISP</span>
                                                        <span className="text-slate-200 truncate max-w-[150px]" title={packet.threat_intel.dst.isp}>{packet.threat_intel.dst.isp}</span>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <span className="text-slate-500">Country</span>
                                                        <span className="text-slate-200">{packet.threat_intel.dst.country}</span>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <span className="text-slate-500">Source</span>
                                                        <span className="text-slate-200 text-xs">{packet.threat_intel.dst.source}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                                <div>
                                    <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-300 mb-4 uppercase tracking-wider">
                                        <Layers className="w-4 h-4 text-purple-400" />
                                        Protocol Layers
                                    </h3>
                                    <div className="space-y-3">
                                        {packet.layers?.map((layer: any, idx: number) => (
                                            <div key={idx} className="rounded-xl border border-white/5 overflow-hidden">
                                                <div className="bg-white/5 px-4 py-2 text-xs font-bold text-slate-300 uppercase tracking-wider border-b border-white/5">
                                                    {layer.name}
                                                </div>
                                                <div className="p-4 bg-slate-900/30 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2">
                                                    {Object.entries(layer.fields).map(([key, value]) => (
                                                        <div key={key} className="flex justify-between text-sm border-b border-white/5 last:border-0 py-1">
                                                            <span className="text-slate-500 font-medium">{key}</span>
                                                            <span className="text-slate-300 font-mono text-right truncate ml-4" title={String(value)}>
                                                                {String(value)}
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Payload Section */}
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    <div>
                                        <h3 className="text-sm font-semibold text-slate-300 mb-4 uppercase tracking-wider">Hex Dump</h3>
                                        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-slate-400 leading-relaxed break-all h-64 overflow-y-auto custom-scrollbar">
                                            {packet.payload_hex || "No Payload"}
                                        </div>
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-semibold text-slate-300 mb-4 uppercase tracking-wider">ASCII / Text</h3>
                                        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-slate-400 leading-relaxed break-all h-64 overflow-y-auto custom-scrollbar">
                                            {packet.payload_text || "No Payload"}
                                        </div>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="text-center text-slate-500 py-12">
                                Failed to load packet details.
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
