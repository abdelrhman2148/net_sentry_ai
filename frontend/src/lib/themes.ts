// Theme configurations for NetSentry AI
export type ThemeType = 'dark' | 'neon' | 'solarized';

export interface Theme {
    name: ThemeType;
    displayName: string;
    colors: {
        // Background colors
        bgPrimary: string;
        bgSecondary: string;
        bgTertiary: string;
        bgGlass: string;

        // Text colors
        textPrimary: string;
        textSecondary: string;
        textAccent: string;

        // Accent colors
        accentPrimary: string;
        accentSecondary: string;
        accentGlow: string;

        // Status colors
        success: string;
        warning: string;
        danger: string;
        info: string;

        // Border colors
        borderPrimary: string;
        borderGlow: string;

        // Chart colors
        chartPrimary: string;
        chartSecondary: string;
    };
}

export const themes: Record<ThemeType, Theme> = {
    dark: {
        name: 'dark',
        displayName: 'Dark Matter',
        colors: {
            bgPrimary: '#0f172a',
            bgSecondary: '#1e293b',
            bgTertiary: '#334155',
            bgGlass: 'rgba(15, 23, 42, 0.8)',

            textPrimary: '#ffffff',
            textSecondary: '#cbd5e1',
            textAccent: '#06b6d4',

            accentPrimary: '#06b6d4',
            accentSecondary: '#0ea5e9',
            accentGlow: 'rgba(6, 182, 212, 0.5)',

            success: '#10b981',
            warning: '#f59e0b',
            danger: '#ef4444',
            info: '#3b82f6',

            borderPrimary: 'rgba(255, 255, 255, 0.1)',
            borderGlow: 'rgba(6, 182, 212, 0.3)',

            chartPrimary: '#06b6d4',
            chartSecondary: '#8b5cf6',
        }
    },

    neon: {
        name: 'neon',
        displayName: 'Neon Nights',
        colors: {
            bgPrimary: '#0a0118',
            bgSecondary: '#1a0b2e',
            bgTertiary: '#2d1b4e',
            bgGlass: 'rgba(10, 1, 24, 0.85)',

            textPrimary: '#ffffff',
            textSecondary: '#e9d5ff',
            textAccent: '#a855f7',

            accentPrimary: '#a855f7',
            accentSecondary: '#ec4899',
            accentGlow: 'rgba(168, 85, 247, 0.6)',

            success: '#22c55e',
            warning: '#fbbf24',
            danger: '#f43f5e',
            info: '#8b5cf6',

            borderPrimary: 'rgba(168, 85, 247, 0.2)',
            borderGlow: 'rgba(236, 72, 153, 0.4)',

            chartPrimary: '#a855f7',
            chartSecondary: '#ec4899',
        }
    },

    solarized: {
        name: 'solarized',
        displayName: 'Solarized Dark',
        colors: {
            bgPrimary: '#002b36',
            bgSecondary: '#073642',
            bgTertiary: '#586e75',
            bgGlass: 'rgba(0, 43, 54, 0.85)',

            textPrimary: '#fdf6e3',
            textSecondary: '#93a1a1',
            textAccent: '#2aa198',

            accentPrimary: '#2aa198',
            accentSecondary: '#268bd2',
            accentGlow: 'rgba(42, 161, 152, 0.4)',

            success: '#859900',
            warning: '#cb4b16',
            danger: '#dc322f',
            info: '#268bd2',

            borderPrimary: 'rgba(147, 161, 161, 0.2)',
            borderGlow: 'rgba(42, 161, 152, 0.3)',

            chartPrimary: '#2aa198',
            chartSecondary: '#268bd2',
        }
    }
};

export const getTheme = (themeName: ThemeType): Theme => {
    return themes[themeName] || themes.dark;
};
