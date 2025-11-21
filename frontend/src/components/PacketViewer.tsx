"use client";

import { FileText } from "lucide-react";

interface Packet {
    timestamp: number;
    src: string;
    dst: string;
    protocol: string;
    length: number;
}

interface PacketViewerProps {
    packets: Packet[];
    onPacketSelect?: (packetIndex: number) => void;
}

export default function PacketViewer({ packets, onPacketSelect }: PacketViewerProps) {
    return (
        <div className="glass rounded-3xl bg-slate-950/60 overflow-hidden border border-white/5 h-[600px] flex flex-col">
            <div className="p-6 border-b border-white/5 flex items-center justify-between shrink-0">
                <h3 className="text-lg font-semibold flex items-center gap-3 font-display">
                    <FileText className="w-5 h-5 text-blue-400" />
                    Packet Inspector
                </h3>
                <span className="text-xs text-slate-500 font-mono bg-slate-900/50 px-3 py-1 rounded-full border border-white/5">
                    {packets.length} Packets
                </span>
            </div>

            {/* Header Row */}
            <div className="flex items-center bg-slate-900/50 text-xs text-slate-500 uppercase font-medium tracking-wider shrink-0 border-b border-white/5">
                <div className="w-[15%] px-6 py-4">Time</div>
                <div className="w-[25%] px-6 py-4">Source</div>
                <div className="w-[25%] px-6 py-4">Destination</div>
                <div className="w-[15%] px-6 py-4">Protocol</div>
                <div className="w-[20%] px-6 py-4">Length</div>
            </div>

            {/* Scrollable Packet List */}
            <div className="flex-1 overflow-y-auto">
                {packets.map((pkt, index) => (
                    <div
                        key={index}
                        onClick={() => onPacketSelect && onPacketSelect(index)}
                        className="flex items-center border-b border-white/5 hover:bg-white/5 transition-colors group cursor-pointer text-sm text-slate-400"
                    >
                        <div className="w-[15%] px-6 py-4 font-mono text-xs text-slate-500 group-hover:text-cyan-400 transition-colors truncate">
                            {pkt.timestamp.toFixed(4)}
                        </div>
                        <div className="w-[25%] px-6 py-4 font-mono text-xs truncate">{pkt.src}</div>
                        <div className="w-[25%] px-6 py-4 font-mono text-xs truncate">{pkt.dst}</div>
                        <div className="w-[15%] px-6 py-4">
                            <span className={`px-2.5 py-1 rounded-md text-xs font-bold tracking-wide border ${pkt.protocol === 'TCP' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                                    pkt.protocol === 'UDP' ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' :
                                        'bg-slate-700/50 text-slate-400 border-slate-600/50'
                                }`}>
                                {pkt.protocol}
                            </span>
                        </div>
                        <div className="w-[20%] px-6 py-4 font-mono text-xs text-slate-500">{pkt.length} B</div>
                    </div>
                ))}
            </div>
        </div>
    );
}
