"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { ThemeType, Theme, getTheme } from '@/lib/themes';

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
        if (savedTheme && ['dark', 'neon', 'solarized'].includes(savedTheme)) {
            setCurrentTheme(savedTheme);
            setThemeConfig(getTheme(savedTheme));
            applyThemeToDocument(savedTheme);
        }
    }, []);

    const setTheme = (newTheme: ThemeType) => {
        setCurrentTheme(newTheme);
        setThemeConfig(getTheme(newTheme));
        localStorage.setItem('netsentryTheme', newTheme);
        applyThemeToDocument(newTheme);
    };

    const applyThemeToDocument = (themeName: ThemeType) => {
        const themeConfig = getTheme(themeName);
        const root = document.documentElement;

        // Apply CSS custom properties
        Object.entries(themeConfig.colors).forEach(([key, value]) => {
            root.style.setProperty(`--color-${key}`, value);
        });

        // Apply theme class to body
        document.body.className = `theme-${themeName}`;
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
