"use client";

import React, { Component, ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
    children: ReactNode;
    fallback?: ReactNode;
}

interface State {
    hasError: boolean;
    error: Error | null;
}

export default class ErrorBoundary extends Component<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
        console.error('ErrorBoundary caught an error:', error, errorInfo);
    }

    handleReset = () => {
        this.setState({ hasError: false, error: null });
    };

    render() {
        if (this.state.hasError) {
            if (this.props.fallback) {
                return this.props.fallback;
            }

            return (
                <div className="min-h-screen flex items-center justify-center p-8" style={{
                    background: 'var(--color-bgPrimary, #0f172a)'
                }}>
                    <div className="max-w-md w-full p-8 rounded-3xl border backdrop-blur-xl" style={{
                        background: 'var(--color-bgGlass, rgba(15, 23, 42, 0.8))',
                        borderColor: 'var(--color-borderPrimary, rgba(255, 255, 255, 0.1))'
                    }}>
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-3 rounded-full" style={{
                                background: 'var(--color-danger, #ef4444)20'
                            }}>
                                <AlertTriangle className="w-8 h-8" style={{
                                    color: 'var(--color-danger, #ef4444)'
                                }} />
                            </div>
                            <h2 className="text-2xl font-bold font-display" style={{
                                color: 'var(--color-textPrimary, #ffffff)'
                            }}>
                                Something went wrong
                            </h2>
                        </div>

                        <p className="mb-6" style={{
                            color: 'var(--color-textSecondary, #cbd5e1)'
                        }}>
                            An unexpected error occurred. Please try refreshing the page or contact support if the problem persists.
                        </p>

                        {this.state.error && (
                            <details className="mb-6">
                                <summary className="cursor-pointer text-sm mb-2" style={{
                                    color: 'var(--color-textSecondary, #cbd5e1)'
                                }}>
                                    Error details
                                </summary>
                                <pre className="text-xs p-3 rounded-lg overflow-auto" style={{
                                    background: 'var(--color-bgSecondary, #1e293b)',
                                    color: 'var(--color-danger, #ef4444)'
                                }}>
                                    {this.state.error.toString()}
                                </pre>
                            </details>
                        )}

                        <button
                            onClick={this.handleReset}
                            className="w-full px-6 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all hover:scale-105"
                            style={{
                                background: 'var(--color-accentPrimary, #06b6d4)',
                                color: '#ffffff'
                            }}
                        >
                            <RefreshCw className="w-5 h-5" />
                            Try Again
                        </button>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}
