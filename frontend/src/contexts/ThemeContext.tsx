"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { ThemeType, Theme, getTheme, applyThemeVariables } from '@/lib/themes';

interface ThemeContextType {
    currentTheme: ThemeType;
    theme: Theme;
    setTheme: (theme: ThemeType) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const [currentTheme, setCurrentTheme] = useState<ThemeType>('dark');
    const [theme, setThemeConfig] = useState<Theme>(getTheme('dark'));

    // Load theme from localStorage on mount
    useEffect(() => {
        const savedTheme = localStorage.getItem('netsentryTheme') as ThemeType;
        if (savedTheme && ['dark', 'neon', 'solarized', 'arctic', 'ember'].includes(savedTheme)) {
            setCurrentTheme(savedTheme);
            const themeConfig = getTheme(savedTheme);
            setThemeConfig(themeConfig);
            applyThemeToDocument(themeConfig);
        }
    }, []);

    const setTheme = (newTheme: ThemeType) => {
        setCurrentTheme(newTheme);
        const themeConfig = getTheme(newTheme);
        setThemeConfig(themeConfig);
        localStorage.setItem('netsentryTheme', newTheme);
        applyThemeToDocument(themeConfig);
    };

    const applyThemeToDocument = (themeConfig: Theme) => {
        // Use the helper function from themes.ts
        applyThemeVariables(themeConfig);

        // Apply theme class to body
        document.body.className = `theme-${themeConfig.name}`;
    };

    return (
        <ThemeContext.Provider value={{ currentTheme, theme, setTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (context === undefined) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
}
