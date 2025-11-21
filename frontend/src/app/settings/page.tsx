"use client";

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Settings as SettingsIcon, Key, Palette, Save } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function Settings() {
    const router = useRouter();
    const [geminiKey, setGeminiKey] = useState('');
    const [abuseIpKey, setAbuseIpKey] = useState('');
    const [saved, setSaved] = useState(false);

    const handleSave = () => {
        // In a real app, you'd save these to localStorage or backend
        localStorage.setItem('gemini_api_key', geminiKey);
        localStorage.setItem('abuseipdb_api_key', abuseIpKey);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
                >
                    <button
                        onClick={() => router.back()}
                        className="text-cyan-400 hover:text-cyan-300 mb-4 flex items-center gap-2 transition-colors"
                    >
                        ← Back to Dashboard
                    </button>
                    <h1 className="text-4xl font-bold text-white mb-2 font-display">Settings</h1>
                    <p className="text-slate-400">Configure your NetSentry AI instance</p>
                </motion.div>

                {/* API Keys Section */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass p-8 rounded-3xl bg-slate-950/60 border border-white/10 mb-6"
                >
                    <div className="flex items-center gap-3 mb-6">
                        <Key className="w-5 h-5 text-cyan-400" />
                        <h2 className="text-2xl font-semibold font-display">API Keys</h2>
                    </div>

                    <div className="space-y-6">
                        {/* Gemini API Key */}
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                Google Gemini API Key
                            </label>
                            <input
                                type="password"
                                value={geminiKey}
                                onChange={(e) => setGeminiKey(e.target.value)}
                                placeholder="Enter your Gemini API key"
                                className="w-full px-4 py-3 rounded-xl bg-slate-900/50 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition-colors"
                            />
                            <p className="text-xs text-slate-500 mt-2">
                                Get your API key from <a href="https://makersuite.google.com/app/apikey" target="_blank" className="text-cyan-400 hover:underline">Google AI Studio</a>
                            </p>
                        </div>

                        {/* AbuseIPDB Key */}
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                AbuseIPDB API Key
                            </label>
                            <input
                                type="password"
                                value={abuseIpKey}
                                onChange={(e) => setAbuseIpKey(e.target.value)}
                                placeholder="Enter your AbuseIPDB API key"
                                className="w-full px-4 py-3 rounded-xl bg-slate-900/50 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition-colors"
                            />
                            <p className="text-xs text-slate-500 mt-2">
                                Get your API key from <a href="https://www.abuseipdb.com/api" target="_blank" className="text-cyan-400 hover:underline">AbuseIPDB</a>
                            </p>
                        </div>
                    </div>
                </motion.div>

                {/* Save Button */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex justify-end"
                >
                    <button
                        onClick={handleSave}
                        className={`px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all ${saved
                                ? 'bg-emerald-500 text-white'
                                : 'bg-cyan-500 hover:bg-cyan-400 text-white'
                            }`}
                    >
                        <Save size={18} />
                        {saved ? 'Saved!' : 'Save Settings'}
                    </button>
                </motion.div>
            </div>
        </div>
    );
}
