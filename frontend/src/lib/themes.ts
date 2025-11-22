// Enhanced Theme System for NetSentry AI - Phase 10
// Includes semantic colors, severity levels, and comprehensive design tokens

export type ThemeType = 'dark' | 'neon' | 'solarized' | 'arctic' | 'ember';

export interface SeverityColors {
    bg: string;
    text: string;
    border: string;
    glow: string;
}

export interface ActionColors {
    bg: string;
    text: string;
    border: string;
    hover: string;
    active: string;
}

export interface FeedbackColors {
    bg: string;
    text: string;
    border: string;
    icon: string;
}

export interface Theme {
    name: ThemeType;
    displayName: string;

    // Base colors
    bg: string;  // Main background
    text: string;  // Main text color

    colors: {
        // Background colors
        bgPrimary: string;
        bgSecondary: string;
        bgTertiary: string;
        bgGlass: string;
        bgHover: string;

        // Text colors
        textPrimary: string;
        textSecondary: string;
        textTertiary: string;
        textAccent: string;
        textMuted: string;

        // Accent colors
        accentPrimary: string;
        accentSecondary: string;
        accentTertiary: string;
        accentGlow: string;

        // Severity levels (for threats)
        critical: SeverityColors;
        high: SeverityColors;
        medium: SeverityColors;
        low: SeverityColors;

        // Action colors
        primary: ActionColors;
        secondary: ActionColors;
        tertiary: ActionColors;

        // Feedback colors
        success: FeedbackColors;
        warning: FeedbackColors;
        error: FeedbackColors;
        info: FeedbackColors;

        // Border colors
        borderPrimary: string;
        borderSecondary: string;
        borderGlow: string;

        // Chart colors
        chartPrimary: string;
        chartSecondary: string;
        chartTertiary: string;
        chartQuaternary: string;
    };

    // Shadows
    shadows: {
        xs: string;
        sm: string;
        md: string;
        lg: string;
        xl: string;
        '2xl': string;
        glow: string;
        glowStrong: string;
    };

    // Spacing (in px)
    spacing: {
        xs: number;
        sm: number;
        md: number;
        lg: number;
        xl: number;
        '2xl': number;
        '3xl': number;
    };

    // Border radius
    radius: {
        sm: string;
        md: string;
        lg: string;
        xl: string;
        '2xl': string;
        full: string;
    };
}

export const themes: Record<ThemeType, Theme> = {
    dark: {
        name: 'dark',
        displayName: 'Dark Matter',
        bg: '#0f172a',
        text: '#ffffff',
        colors: {
            bgPrimary: '#0f172a',
            bgSecondary: '#1e293b',
            bgTertiary: '#334155',
            bgGlass: 'rgba(15, 23, 42, 0.8)',
            bgHover: '#1e293b',

            textPrimary: '#ffffff',
            textSecondary: '#cbd5e1',
            textTertiary: '#94a3b8',
            textAccent: '#06b6d4',
            textMuted: '#64748b',

            accentPrimary: '#06b6d4',
            accentSecondary: '#0ea5e9',
            accentTertiary: '#3b82f6',
            accentGlow: 'rgba(6, 182, 212, 0.5)',

            critical: {
                bg: 'rgba(239, 68, 68, 0.1)',
                text: '#fca5a5',
                border: 'rgba(239, 68, 68, 0.3)',
                glow: 'rgba(239, 68, 68, 0.4)',
            },
            high: {
                bg: 'rgba(251, 146, 60, 0.1)',
                text: '#fdba74',
                border: 'rgba(251, 146, 60, 0.3)',
                glow: 'rgba(251, 146, 60, 0.4)',
            },
            medium: {
                bg: 'rgba(250, 204, 21, 0.1)',
                text: '#fde047',
                border: 'rgba(250, 204, 21, 0.3)',
                glow: 'rgba(250, 204, 21, 0.4)',
            },
            low: {
                bg: 'rgba(59, 130, 246, 0.1)',
                text: '#93c5fd',
                border: 'rgba(59, 130, 246, 0.3)',
                glow: 'rgba(59, 130, 246, 0.4)',
            },

            primary: {
                bg: '#06b6d4',
                text: '#ffffff',
                border: '#0891b2',
                hover: '#0891b2',
                active: '#0e7490',
            },
            secondary: {
                bg: '#334155',
                text: '#ffffff',
                border: '#475569',
                hover: '#475569',
                active: '#64748b',
            },
            tertiary: {
                bg: 'transparent',
                text: '#06b6d4',
                border: '#06b6d4',
                hover: 'rgba(6, 182, 212, 0.1)',
                active: 'rgba(6, 182, 212, 0.2)',
            },

            success: {
                bg: 'rgba(16, 185, 129, 0.1)',
                text: '#10b981',
                border: 'rgba(16, 185, 129, 0.3)',
                icon: '#34d399',
            },
            warning: {
                bg: 'rgba(245, 158, 11, 0.1)',
                text: '#f59e0b',
                border: 'rgba(245, 158, 11, 0.3)',
                icon: '#fbbf24',
            },
            error: {
                bg: 'rgba(239, 68, 68, 0.1)',
                text: '#ef4444',
                border: 'rgba(239, 68, 68, 0.3)',
                icon: '#f87171',
            },
            info: {
                bg: 'rgba(59, 130, 246, 0.1)',
                text: '#3b82f6',
                border: 'rgba(59, 130, 246, 0.3)',
                icon: '#60a5fa',
            },

            borderPrimary: 'rgba(255, 255, 255, 0.1)',
            borderSecondary: 'rgba(255, 255, 255, 0.05)',
            borderGlow: 'rgba(6, 182, 212, 0.3)',

            chartPrimary: '#06b6d4',
            chartSecondary: '#8b5cf6',
            chartTertiary: '#ec4899',
            chartQuaternary: '#10b981',
        },
        shadows: {
            xs: '0 1px 2px rgba(0, 0, 0, 0.05)',
            sm: '0 2px 4px rgba(0, 0, 0, 0.1)',
            md: '0 4px 8px rgba(0, 0, 0, 0.15)',
            lg: '0 8px 16px rgba(0, 0, 0, 0.2)',
            xl: '0 16px 32px rgba(0, 0, 0, 0.25)',
            '2xl': '0 24px 48px rgba(0, 0, 0, 0.3)',
            glow: '0 0 20px rgba(6, 182, 212, 0.5)',
            glowStrong: '0 0 40px rgba(6, 182, 212, 0.7)',
        },
        spacing: {
            xs: 4,
            sm: 8,
            md: 16,
            lg: 24,
            xl: 32,
            '2xl': 48,
            '3xl': 64,
        },
        radius: {
            sm: '0.375rem',
            md: '0.5rem',
            lg: '0.75rem',
            xl: '1rem',
            '2xl': '1.5rem',
            full: '9999px',
        },
    },

    neon: {
        name: 'neon',
        displayName: 'Neon Nights',
        bg: '#0a0118',
        text: '#ffffff',
        colors: {
            bgPrimary: '#0a0118',
            bgSecondary: '#1a0b2e',
            bgTertiary: '#2d1b4e',
            bgGlass: 'rgba(10, 1, 24, 0.85)',
            bgHover: '#1a0b2e',

            textPrimary: '#ffffff',
            textSecondary: '#e9d5ff',
            textTertiary: '#c4b5fd',
            textAccent: '#a855f7',
            textMuted: '#9333ea',

            accentPrimary: '#a855f7',
            accentSecondary: '#ec4899',
            accentTertiary: '#f472b6',
            accentGlow: 'rgba(168, 85, 247, 0.6)',

            critical: {
                bg: 'rgba(244, 63, 94, 0.15)',
                text: '#fb7185',
                border: 'rgba(244, 63, 94, 0.4)',
                glow: 'rgba(244, 63, 94, 0.5)',
            },
            high: {
                bg: 'rgba(251, 146, 60, 0.15)',
                text: '#fb923c',
                border: 'rgba(251, 146, 60, 0.4)',
                glow: 'rgba(251, 146, 60, 0.5)',
            },
            medium: {
                bg: 'rgba(251, 191, 36, 0.15)',
                text: '#fbbf24',
                border: 'rgba(251, 191, 36, 0.4)',
                glow: 'rgba(251, 191, 36, 0.5)',
            },
            low: {
                bg: 'rgba(139, 92, 246, 0.15)',
                text: '#a78bfa',
                border: 'rgba(139, 92, 246, 0.4)',
                glow: 'rgba(139, 92, 246, 0.5)',
            },

            primary: {
                bg: '#a855f7',
                text: '#ffffff',
                border: '#9333ea',
                hover: '#9333ea',
                active: '#7e22ce',
            },
            secondary: {
                bg: '#2d1b4e',
                text: '#ffffff',
                border: '#4c1d95',
                hover: '#4c1d95',
                active: '#5b21b6',
            },
            tertiary: {
                bg: 'transparent',
                text: '#a855f7',
                border: '#a855f7',
                hover: 'rgba(168, 85, 247, 0.1)',
                active: 'rgba(168, 85, 247, 0.2)',
            },

            success: {
                bg: 'rgba(34, 197, 94, 0.15)',
                text: '#22c55e',
                border: 'rgba(34, 197, 94, 0.4)',
                icon: '#4ade80',
            },
            warning: {
                bg: 'rgba(251, 191, 36, 0.15)',
                text: '#fbbf24',
                border: 'rgba(251, 191, 36, 0.4)',
                icon: '#fde047',
            },
            error: {
                bg: 'rgba(244, 63, 94, 0.15)',
                text: '#f43f5e',
                border: 'rgba(244, 63, 94, 0.4)',
                icon: '#fb7185',
            },
            info: {
                bg: 'rgba(139, 92, 246, 0.15)',
                text: '#8b5cf6',
                border: 'rgba(139, 92, 246, 0.4)',
                icon: '#a78bfa',
            },

            borderPrimary: 'rgba(168, 85, 247, 0.2)',
            borderSecondary: 'rgba(168, 85, 247, 0.1)',
            borderGlow: 'rgba(236, 72, 153, 0.4)',

            chartPrimary: '#a855f7',
            chartSecondary: '#ec4899',
            chartTertiary: '#f472b6',
            chartQuaternary: '#22c55e',
        },
        shadows: {
            xs: '0 1px 2px rgba(168, 85, 247, 0.05)',
            sm: '0 2px 4px rgba(168, 85, 247, 0.1)',
            md: '0 4px 8px rgba(168, 85, 247, 0.15)',
            lg: '0 8px 16px rgba(168, 85, 247, 0.2)',
            xl: '0 16px 32px rgba(168, 85, 247, 0.25)',
            '2xl': '0 24px 48px rgba(168, 85, 247, 0.3)',
            glow: '0 0 20px rgba(168, 85, 247, 0.6)',
            glowStrong: '0 0 40px rgba(168, 85, 247, 0.8)',
        },
        spacing: {
            xs: 4,
            sm: 8,
            md: 16,
            lg: 24,
            xl: 32,
            '2xl': 48,
            '3xl': 64,
        },
        radius: {
            sm: '0.375rem',
            md: '0.5rem',
            lg: '0.75rem',
            xl: '1rem',
            '2xl': '1.5rem',
            full: '9999px',
        },
    },

    solarized: {
        name: 'solarized',
        displayName: 'Solarized Dark',
        bg: '#002b36',
        text: '#fdf6e3',
        colors: {
            bgPrimary: '#002b36',
            bgSecondary: '#073642',
            bgTertiary: '#586e75',
            bgGlass: 'rgba(0, 43, 54, 0.85)',
            bgHover: '#073642',

            textPrimary: '#fdf6e3',
            textSecondary: '#93a1a1',
            textTertiary: '#839496',
            textAccent: '#2aa198',
            textMuted: '#657b83',

            accentPrimary: '#2aa198',
            accentSecondary: '#268bd2',
            accentTertiary: '#6c71c4',
            accentGlow: 'rgba(42, 161, 152, 0.4)',

            critical: {
                bg: 'rgba(220, 50, 47, 0.15)',
                text: '#dc322f',
                border: 'rgba(220, 50, 47, 0.3)',
                glow: 'rgba(220, 50, 47, 0.4)',
            },
            high: {
                bg: 'rgba(203, 75, 22, 0.15)',
                text: '#cb4b16',
                border: 'rgba(203, 75, 22, 0.3)',
                glow: 'rgba(203, 75, 22, 0.4)',
            },
            medium: {
                bg: 'rgba(181, 137, 0, 0.15)',
                text: '#b58900',
                border: 'rgba(181, 137, 0, 0.3)',
                glow: 'rgba(181, 137, 0, 0.4)',
            },
            low: {
                bg: 'rgba(38, 139, 210, 0.15)',
                text: '#268bd2',
                border: 'rgba(38, 139, 210, 0.3)',
                glow: 'rgba(38, 139, 210, 0.4)',
            },

            primary: {
                bg: '#2aa198',
                text: '#fdf6e3',
                border: '#268bd2',
                hover: '#268bd2',
                active: '#2075c7',
            },
            secondary: {
                bg: '#073642',
                text: '#fdf6e3',
                border: '#586e75',
                hover: '#586e75',
                active: '#657b83',
            },
            tertiary: {
                bg: 'transparent',
                text: '#2aa198',
                border: '#2aa198',
                hover: 'rgba(42, 161, 152, 0.1)',
                active: 'rgba(42, 161, 152, 0.2)',
            },

            success: {
                bg: 'rgba(133, 153, 0, 0.15)',
                text: '#859900',
                border: 'rgba(133, 153, 0, 0.3)',
                icon: '#859900',
            },
            warning: {
                bg: 'rgba(203, 75, 22, 0.15)',
                text: '#cb4b16',
                border: 'rgba(203, 75, 22, 0.3)',
                icon: '#cb4b16',
            },
            error: {
                bg: 'rgba(220, 50, 47, 0.15)',
                text: '#dc322f',
                border: 'rgba(220, 50, 47, 0.3)',
                icon: '#dc322f',
            },
            info: {
                bg: 'rgba(38, 139, 210, 0.15)',
                text: '#268bd2',
                border: 'rgba(38, 139, 210, 0.3)',
                icon: '#268bd2',
            },

            borderPrimary: 'rgba(147, 161, 161, 0.2)',
            borderSecondary: 'rgba(147, 161, 161, 0.1)',
            borderGlow: 'rgba(42, 161, 152, 0.3)',

            chartPrimary: '#2aa198',
            chartSecondary: '#268bd2',
            chartTertiary: '#6c71c4',
            chartQuaternary: '#859900',
        },
        shadows: {
            xs: '0 1px 2px rgba(0, 0, 0, 0.2)',
            sm: '0 2px 4px rgba(0, 0, 0, 0.25)',
            md: '0 4px 8px rgba(0, 0, 0, 0.3)',
            lg: '0 8px 16px rgba(0, 0, 0, 0.35)',
            xl: '0 16px 32px rgba(0, 0, 0, 0.4)',
            '2xl': '0 24px 48px rgba(0, 0, 0, 0.45)',
            glow: '0 0 20px rgba(42, 161, 152, 0.4)',
            glowStrong: '0 0 40px rgba(42, 161, 152, 0.6)',
        },
        spacing: {
            xs: 4,
            sm: 8,
            md: 16,
            lg: 24,
            xl: 32,
            '2xl': 48,
            '3xl': 64,
        },
        radius: {
            sm: '0.375rem',
            md: '0.5rem',
            lg: '0.75rem',
            xl: '1rem',
            '2xl': '1.5rem',
            full: '9999px',
        },
    },

    arctic: {
        name: 'arctic',
        displayName: 'Arctic Light',
        bg: '#f8fafc',
        text: '#0f172a',
        colors: {
            bgPrimary: '#f8fafc',
            bgSecondary: '#f1f5f9',
            bgTertiary: '#e2e8f0',
            bgGlass: 'rgba(248, 250, 252, 0.9)',
            bgHover: '#f1f5f9',

            textPrimary: '#0f172a',
            textSecondary: '#475569',
            textTertiary: '#64748b',
            textAccent: '#0891b2',
            textMuted: '#94a3b8',

            accentPrimary: '#0891b2',
            accentSecondary: '#0ea5e9',
            accentTertiary: '#06b6d4',
            accentGlow: 'rgba(8, 145, 178, 0.3)',

            critical: {
                bg: 'rgba(239, 68, 68, 0.1)',
                text: '#dc2626',
                border: 'rgba(239, 68, 68, 0.3)',
                glow: 'rgba(239, 68, 68, 0.2)',
            },
            high: {
                bg: 'rgba(249, 115, 22, 0.1)',
                text: '#ea580c',
                border: 'rgba(249, 115, 22, 0.3)',
                glow: 'rgba(249, 115, 22, 0.2)',
            },
            medium: {
                bg: 'rgba(234, 179, 8, 0.1)',
                text: '#ca8a04',
                border: 'rgba(234, 179, 8, 0.3)',
                glow: 'rgba(234, 179, 8, 0.2)',
            },
            low: {
                bg: 'rgba(59, 130, 246, 0.1)',
                text: '#2563eb',
                border: 'rgba(59, 130, 246, 0.3)',
                glow: 'rgba(59, 130, 246, 0.2)',
            },

            primary: {
                bg: '#0891b2',
                text: '#ffffff',
                border: '#0e7490',
                hover: '#0e7490',
                active: '#155e75',
            },
            secondary: {
                bg: '#e2e8f0',
                text: '#0f172a',
                border: '#cbd5e1',
                hover: '#cbd5e1',
                active: '#94a3b8',
            },
            tertiary: {
                bg: 'transparent',
                text: '#0891b2',
                border: '#0891b2',
                hover: 'rgba(8, 145, 178, 0.05)',
                active: 'rgba(8, 145, 178, 0.1)',
            },

            success: {
                bg: 'rgba(22, 163, 74, 0.1)',
                text: '#16a34a',
                border: 'rgba(22, 163, 74, 0.3)',
                icon: '#22c55e',
            },
            warning: {
                bg: 'rgba(234, 179, 8, 0.1)',
                text: '#ca8a04',
                border: 'rgba(234, 179, 8, 0.3)',
                icon: '#eab308',
            },
            error: {
                bg: 'rgba(220, 38, 38, 0.1)',
                text: '#dc2626',
                border: 'rgba(220, 38, 38, 0.3)',
                icon: '#ef4444',
            },
            info: {
                bg: 'rgba(37, 99, 235, 0.1)',
                text: '#2563eb',
                border: 'rgba(37, 99, 235, 0.3)',
                icon: '#3b82f6',
            },

            borderPrimary: 'rgba(15, 23, 42, 0.1)',
            borderSecondary: 'rgba(15, 23, 42, 0.05)',
            borderGlow: 'rgba(8, 145, 178, 0.3)',

            chartPrimary: '#0891b2',
            chartSecondary: '#8b5cf6',
            chartTertiary: '#ec4899',
            chartQuaternary: '#22c55e',
        },
        shadows: {
            xs: '0 1px 2px rgba(15, 23, 42, 0.05)',
            sm: '0 2px 4px rgba(15, 23, 42, 0.08)',
            md: '0 4px 8px rgba(15, 23, 42, 0.1)',
            lg: '0 8px 16px rgba(15, 23, 42, 0.12)',
            xl: '0 16px 32px rgba(15, 23, 42, 0.15)',
            '2xl': '0 24px 48px rgba(15, 23, 42, 0.18)',
            glow: '0 0 20px rgba(8, 145, 178, 0.3)',
            glowStrong: '0 0 40px rgba(8, 145, 178, 0.5)',
        },
        spacing: {
            xs: 4,
            sm: 8,
            md: 16,
            lg: 24,
            xl: 32,
            '2xl': 48,
            '3xl': 64,
        },
        radius: {
            sm: '0.375rem',
            md: '0.5rem',
            lg: '0.75rem',
            xl: '1rem',
            '2xl': '1.5rem',
            full: '9999px',
        },
    },

    ember: {
        name: 'ember',
        displayName: 'Ember Glow',
        bg: '#1a0f0a',
        text: '#fef3c7',
        colors: {
            bgPrimary: '#1a0f0a',
            bgSecondary: '#2d1810',
            bgTertiary: '#44271a',
            bgGlass: 'rgba(26, 15, 10, 0.85)',
            bgHover: '#2d1810',

            textPrimary: '#fef3c7',
            textSecondary: '#fde68a',
            textTertiary: '#fcd34d',
            textAccent: '#fb923c',
            textMuted: '#f59e0b',

            accentPrimary: '#fb923c',
            accentSecondary: '#f97316',
            accentTertiary: '#ea580c',
            accentGlow: 'rgba(251, 146, 60, 0.5)',

            critical: {
                bg: 'rgba(239, 68, 68, 0.15)',
                text: '#fca5a5',
                border: 'rgba(239, 68, 68, 0.4)',
                glow: 'rgba(239, 68, 68, 0.5)',
            },
            high: {
                bg: 'rgba(251, 146, 60, 0.15)',
                text: '#fdba74',
                border: 'rgba(251, 146, 60, 0.4)',
                glow: 'rgba(251, 146, 60, 0.5)',
            },
            medium: {
                bg: 'rgba(251, 191, 36, 0.15)',
                text: '#fde047',
                border: 'rgba(251, 191, 36, 0.4)',
                glow: 'rgba(251, 191, 36, 0.5)',
            },
            low: {
                bg: 'rgba(96, 165, 250, 0.15)',
                text: '#93c5fd',
                border: 'rgba(96, 165, 250, 0.4)',
                glow: 'rgba(96, 165, 250, 0.5)',
            },

            primary: {
                bg: '#fb923c',
                text: '#1a0f0a',
                border: '#f97316',
                hover: '#f97316',
                active: '#ea580c',
            },
            secondary: {
                bg: '#44271a',
                text: '#fef3c7',
                border: '#78350f',
                hover: '#78350f',
                active: '#92400e',
            },
            tertiary: {
                bg: 'transparent',
                text: '#fb923c',
                border: '#fb923c',
                hover: 'rgba(251, 146, 60, 0.1)',
                active: 'rgba(251, 146, 60, 0.2)',
            },

            success: {
                bg: 'rgba(34, 197, 94, 0.15)',
                text: '#4ade80',
                border: 'rgba(34, 197, 94, 0.4)',
                icon: '#22c55e',
            },
            warning: {
                bg: 'rgba(251, 191, 36, 0.15)',
                text: '#fde047',
                border: 'rgba(251, 191, 36, 0.4)',
                icon: '#fbbf24',
            },
            error: {
                bg: 'rgba(239, 68, 68, 0.15)',
                text: '#fca5a5',
                border: 'rgba(239, 68, 68, 0.4)',
                icon: '#f87171',
            },
            info: {
                bg: 'rgba(96, 165, 250, 0.15)',
                text: '#93c5fd',
                border: 'rgba(96, 165, 250, 0.4)',
                icon: '#60a5fa',
            },

            borderPrimary: 'rgba(251, 146, 60, 0.2)',
            borderSecondary: 'rgba(251, 146, 60, 0.1)',
            borderGlow: 'rgba(251, 146, 60, 0.4)',

            chartPrimary: '#fb923c',
            chartSecondary: '#f59e0b',
            chartTertiary: '#fbbf24',
            chartQuaternary: '#22c55e',
        },
        shadows: {
            xs: '0 1px 2px rgba(251, 146, 60, 0.05)',
            sm: '0 2px 4px rgba(251, 146, 60, 0.1)',
            md: '0 4px 8px rgba(251, 146, 60, 0.15)',
            lg: '0 8px 16px rgba(251, 146, 60, 0.2)',
            xl: '0 16px 32px rgba(251, 146, 60, 0.25)',
            '2xl': '0 24px 48px rgba(251, 146, 60, 0.3)',
            glow: '0 0 20px rgba(251, 146, 60, 0.5)',
            glowStrong: '0 0 40px rgba(251, 146, 60, 0.7)',
        },
        spacing: {
            xs: 4,
            sm: 8,
            md: 16,
            lg: 24,
            xl: 32,
            '2xl': 48,
            '3xl': 64,
        },
        radius: {
            sm: '0.375rem',
            md: '0.5rem',
            lg: '0.75rem',
            xl: '1rem',
            '2xl': '1.5rem',
            full: '9999px',
        },
    },
};

export const getTheme = (themeName: ThemeType): Theme => {
    return themes[themeName] || themes.dark;
};

// Helper function to apply theme CSS variables
export const applyThemeVariables = (theme: Theme): void => {
    const root = document.documentElement;

    // Base colors
    root.style.setProperty('--color-bg', theme.bg);
    root.style.setProperty('--color-text', theme.text);

    // Background colors
    root.style.setProperty('--color-bgPrimary', theme.colors.bgPrimary);
    root.style.setProperty('--color-bgSecondary', theme.colors.bgSecondary);
    root.style.setProperty('--color-bgTertiary', theme.colors.bgTertiary);
    root.style.setProperty('--color-bgGlass', theme.colors.bgGlass);
    root.style.setProperty('--color-bgHover', theme.colors.bgHover);

    // Text colors
    root.style.setProperty('--color-textPrimary', theme.colors.textPrimary);
    root.style.setProperty('--color-textSecondary', theme.colors.textSecondary);
    root.style.setProperty('--color-textTertiary', theme.colors.textTertiary);
    root.style.setProperty('--color-textAccent', theme.colors.textAccent);
    root.style.setProperty('--color-textMuted', theme.colors.textMuted);

    // Accent colors
    root.style.setProperty('--color-accentPrimary', theme.colors.accentPrimary);
    root.style.setProperty('--color-accentSecondary', theme.colors.accentSecondary);
    root.style.setProperty('--color-accentTertiary', theme.colors.accentTertiary);
    root.style.setProperty('--color-accentGlow', theme.colors.accentGlow);

    // Border colors
    root.style.setProperty('--color-borderPrimary', theme.colors.borderPrimary);
    root.style.setProperty('--color-borderSecondary', theme.colors.borderSecondary);
    root.style.setProperty('--color-borderGlow', theme.colors.borderGlow);

    // Shadows
    root.style.setProperty('--shadow-xs', theme.shadows.xs);
    root.style.setProperty('--shadow-sm', theme.shadows.sm);
    root.style.setProperty('--shadow-md', theme.shadows.md);
    root.style.setProperty('--shadow-lg', theme.shadows.lg);
    root.style.setProperty('--shadow-xl', theme.shadows.xl);
    root.style.setProperty('--shadow-2xl', theme.shadows['2xl']);
    root.style.setProperty('--shadow-glow', theme.shadows.glow);
    root.style.setProperty('--shadow-glowStrong', theme.shadows.glowStrong);

    // Border radius
    root.style.setProperty('--radius-sm', theme.radius.sm);
    root.style.setProperty('--radius-md', theme.radius.md);
    root.style.setProperty('--radius-lg', theme.radius.lg);
    root.style.setProperty('--radius-xl', theme.radius.xl);
    root.style.setProperty('--radius-2xl', theme.radius['2xl']);
    root.style.setProperty('--radius-full', theme.radius.full);
};
