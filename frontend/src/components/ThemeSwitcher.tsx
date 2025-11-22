"use client";

import { useState } from 'react';
import { Palette, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '@/contexts/ThemeContext';
import { ThemeType } from '@/lib/themes';

export default function ThemeSwitcher() {
    const [isOpen, setIsOpen] = useState(false);
    const { currentTheme, setTheme } = useTheme();

    const themes: { name: ThemeType; displayName: string; preview: string }[] = [
        { name: 'dark', displayName: 'Dark Matter', preview: 'linear-gradient(135deg, #0f172a 0%, #06b6d4 100%)' },
        { name: 'neon', displayName: 'Neon Nights', preview: 'linear-gradient(135deg, #0a0118 0%, #a855f7 50%, #ec4899 100%)' },
        { name: 'solarized', displayName: 'Solarized Dark', preview: 'linear-gradient(135deg, #002b36 0%, #2aa198 100%)' },
        { name: 'arctic', displayName: 'Arctic Light', preview: 'linear-gradient(135deg, #f8fafc 0%, #0891b2 100%)' },
        { name: 'ember', displayName: 'Ember Glow', preview: 'linear-gradient(135deg, #1a0f0a 0%, #fb923c 50%, #f59e0b 100%)' },
    ];

    return (
        <div className="fixed top-24 right-8 z-50">
            {/* Toggle Button */}
            <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsOpen(!isOpen)}
                className="p-4 rounded-full bg-slate-950/80 border border-white/10 shadow-2xl hover:shadow-cyan-500/30 transition-all"
                style={{ background: 'var(--color-bgGlass)' }}
            >
                <Palette className="w-6 h-6" style={{ color: 'var(--color-accentPrimary)' }} />
            </motion.button>

            {/* Theme Selector Panel */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="absolute top-16 right-0 w-64 p-4 rounded-2xl border shadow-2xl backdrop-blur-xl"
                        style={{
                            background: 'var(--color-bgGlass)',
                            borderColor: 'var(--color-borderPrimary)',
                        }}
                    >
                        <h3 className="text-sm font-bold mb-3 uppercase tracking-wider" style={{ color: 'var(--color-textSecondary)' }}>
                            Select Theme
                        </h3>

                        <div className="space-y-2">
                            {themes.map((theme) => (
                                <button
                                    key={theme.name}
                                    onClick={() => {
                                        setTheme(theme.name);
                                        setIsOpen(false);
                                    }}
                                    className="w-full flex items-center gap-3 p-3 rounded-xl transition-all hover:scale-[1.02] border"
                                    style={{
                                        background: currentTheme === theme.name ? 'var(--color-bgTertiary)' : 'var(--color-bgSecondary)',
                                        borderColor: currentTheme === theme.name ? 'var(--color-accentPrimary)' : 'var(--color-borderPrimary)',
                                    }}
                                >
                                    {/* Color Preview */}
                                    <div
                                        className="w-10 h-10 rounded-lg border-2 border-white/20"
                                        style={{ background: theme.preview }}
                                    />

                                    {/* Theme Name */}
                                    <span className="flex-1 text-left font-medium" style={{ color: 'var(--color-textPrimary)' }}>
                                        {theme.displayName}
                                    </span>

                                    {/* Selected Indicator */}
                                    {currentTheme === theme.name && (
                                        <Check className="w-5 h-5" style={{ color: 'var(--color-accentPrimary)' }} />
                                    )}
                                </button>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
