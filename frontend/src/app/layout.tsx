import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });

export const metadata: Metadata = {
    title: "NetSentry AI | Advanced Network Analysis",
    description: "Next-generation AI-powered network traffic analyzer.",
};

import { ToastProvider } from "@/components/ui/Toast";
import { ThemeProvider } from "@/contexts/ThemeContext";
import ErrorBoundary from "@/components/ErrorBoundary";

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" className="dark">
            <body className={`${inter.variable} ${outfit.variable} font-sans bg-slate-950 antialiased selection:bg-cyan-500/30`}>
                <div className="fixed inset-0 z-0 pointer-events-none bg-grid opacity-20" />
                <div className="fixed inset-0 z-0 pointer-events-none bg-gradient-to-tr from-cyan-500/10 via-purple-500/10 to-blue-500/10 blur-3xl" />
                <div className="relative z-10">
                    <ThemeProvider>
                        <ToastProvider>
                            <ErrorBoundary>
                                {children}
                            </ErrorBoundary>
                        </ToastProvider>
                    </ThemeProvider>
                </div>
            </body>
        </html>
    );
}
