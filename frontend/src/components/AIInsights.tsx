"use client";

import { motion } from "framer-motion";
import { Shield, AlertTriangle, CheckCircle, Info, Download } from "lucide-react";
import { useState } from "react";

interface AIInsightsProps {
    data: {
        analysis: string;
        recommendations: string[];
        severity: "Low" | "Medium" | "High" | "Critical";
        summary: string;
    };
    stats?: any; // Added stats prop
}

export default function AIInsights({ data, stats }: AIInsightsProps) {
    const [exporting, setExporting] = useState(false);

    const handleExport = async () => {
        if (!stats) return;
        setExporting(true);
        try {
            const html2canvas = (await import('html2canvas')).default;
            const jsPDF = (await import('jspdf')).default;

            const element = document.getElementById('ai-insights-container');
            if (!element) return;

            const canvas = await html2canvas(element, {
                scale: 2,
                backgroundColor: '#0f172a', // Match dark theme
            });

            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'px',
                format: [canvas.width, canvas.height]
            });

            pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
            pdf.save(`NetSentry_Report_${new Date().getTime()}.pdf`);
        } catch (error) {
            console.error("Export failed:", error);
        } finally {
            setExporting(false);
        }
    };

    const handleExportPDF = async () => {
        if (!stats) return;
        setExporting(true);
        try {
            const res = await fetch('http://localhost:8000/report/generate/pdf', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ stats, analysis: data })
            });

            if (res.ok) {
                const blob = await res.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `NetSentry_Executive_Report_${new Date().getTime()}.pdf`;
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);
            }
        } catch (error) {
            console.error("PDF Export failed:", error);
        } finally {
            setExporting(false);
        }
    };

    const severityColor = {
        Low: "text-emerald-400 bg-emerald-500/5 border-emerald-500/20 shadow-[0_0_30px_rgba(16,185,129,0.1)]",
        Medium: "text-yellow-400 bg-yellow-500/5 border-yellow-500/20 shadow-[0_0_30px_rgba(234,179,8,0.1)]",
        High: "text-orange-400 bg-orange-500/5 border-orange-500/20 shadow-[0_0_30px_rgba(249,115,22,0.1)]",
        Critical: "text-red-400 bg-red-500/5 border-red-500/20 shadow-[0_0_30px_rgba(239,68,68,0.1)]",
    };

    return (
        <motion.div
            id="ai-insights-container"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-6"
        >
            {/* Summary Card */}
            <div className={`p-8 rounded-3xl border backdrop-blur-xl relative overflow-hidden group ${severityColor[data.severity || "Low"] || severityColor["Low"]}`}>
                <div className="absolute inset-0 bg-gradient-to-r from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                <div className="flex items-start justify-between mb-6 relative z-10">
                    <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-2xl bg-slate-950/50 border border-white/10`}>
                            <Shield className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="text-xl font-semibold font-display">Security Assessment</h3>
                            <p className="text-xs opacity-70 uppercase tracking-wider mt-1">AI-Powered Analysis</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        {stats?.anomaly_count !== undefined && (
                            <span className="px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border border-red-500/20 bg-red-500/10 text-red-400">
                                {stats.anomaly_count} Anomalies
                            </span>
                        )}
                        {stats && (
                            <>
                                <button
                                    onClick={handleExport}
                                    disabled={exporting}
                                    className="flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border border-white/10 bg-slate-950/50 hover:bg-white/10 transition-colors disabled:opacity-50"
                                >
                                    <Download size={14} />
                                    Screenshot
                                </button>
                                <button
                                    onClick={handleExportPDF}
                                    disabled={exporting}
                                    className="flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border border-cyan-500/20 bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/20 transition-colors disabled:opacity-50"
                                >
                                    <FileText size={14} />
                                    Executive Report
                                </button>
                            </>
                        )}
                        <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border ${severityColor[data.severity || "Low"]?.split(' ')[2] || "border-emerald-500/20"} bg-slate-950/50`}>
                            {data.severity || "Low"} Risk
                        </span>
                    </div>
                </div>
                <p className="text-base opacity-90 leading-relaxed font-light relative z-10">
                    {data.summary}
                </p>
            </div>

            {/* Detailed Analysis */}
            {/* Detailed Analysis & Recommendations */}
            <div className="space-y-6">
                <div className="glass p-8 rounded-3xl bg-slate-950/60 border border-white/10">
                    <h4 className="text-lg font-semibold text-slate-200 mb-6 flex items-center gap-3 font-display">
                        <Info className="w-5 h-5 text-blue-400" />
                        Detailed Analysis
                    </h4>
                    <div className="text-base text-slate-300 space-y-4 whitespace-pre-wrap leading-relaxed font-light tracking-wide">
                        {data.analysis}
                    </div>
                </div>

                <div className="glass p-8 rounded-3xl bg-slate-950/60 border border-white/10">
                    <h4 className="text-lg font-semibold text-slate-200 mb-6 flex items-center gap-3 font-display">
                        <CheckCircle className="w-5 h-5 text-emerald-400" />
                        Strategic Recommendations
                    </h4>
                    <ul className="space-y-3">
                        {(data.recommendations || []).map((rec, index) => (
                            <li key={index} className="flex items-start gap-4 p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-all group">
                                <span className="mt-1 w-2 h-2 rounded-full bg-cyan-400 shrink-0 group-hover:shadow-[0_0_10px_rgba(34,211,238,0.8)] transition-shadow" />
                                <span className="text-sm text-slate-300 group-hover:text-white transition-colors leading-relaxed break-words">{rec}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </motion.div>
    );
}
