"use client";

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import { Maximize2, Minimize2, Share2 } from 'lucide-react';

// Dynamically import ForceGraph2D to avoid SSR issues
const ForceGraph2D = dynamic(() => import('react-force-graph-2d'), {
    ssr: false
});

interface TopologyGraphProps {
    data: {
        nodes: any[];
        links: any[];
    };
}

export default function TopologyGraph({ data }: TopologyGraphProps) {
    const fgRef = useRef<any>();
    const [isFullscreen, setIsFullscreen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const [dimensions, setDimensions] = useState({ width: 800, height: 600 });

    useEffect(() => {
        const updateDimensions = () => {
            if (containerRef.current) {
                setDimensions({
                    width: containerRef.current.clientWidth,
                    height: containerRef.current.clientHeight
                });
            }
        };

        window.addEventListener('resize', updateDimensions);
        updateDimensions();

        return () => window.removeEventListener('resize', updateDimensions);
    }, [isFullscreen]);

    const handleNodeClick = (node: any) => {
        // Center view on node
        fgRef.current?.centerAt(node.x, node.y, 1000);
        fgRef.current?.zoom(8, 2000);
    };

    return (
        <motion.div
            ref={containerRef}
            layout
            className={`relative rounded-3xl border border-white/10 bg-slate-950/50 backdrop-blur-xl overflow-hidden transition-all duration-500 ${isFullscreen ? 'fixed inset-0 z-50 m-0 rounded-none' : 'h-[600px] w-full'
                }`}
        >
            <div className="absolute top-6 left-6 z-10 flex items-center gap-3 pointer-events-none">
                <div className="p-2 rounded-xl bg-slate-900/80 border border-white/10 backdrop-blur-md">
                    <Share2 className="w-5 h-5 text-cyan-400" />
                </div>
                <div>
                    <h3 className="text-lg font-semibold font-display text-white">Network Topology</h3>
                    <p className="text-xs text-slate-400 uppercase tracking-wider">Interactive Graph</p>
                </div>
            </div>

            <button
                onClick={() => setIsFullscreen(!isFullscreen)}
                className="absolute top-6 right-6 z-10 p-2 rounded-xl bg-slate-900/80 border border-white/10 hover:bg-white/10 transition-colors text-slate-400 hover:text-white"
            >
                {isFullscreen ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
            </button>

            {typeof window !== 'undefined' && (
                <ForceGraph2D
                    ref={fgRef}
                    width={dimensions.width}
                    height={dimensions.height}
                    graphData={data}
                    nodeLabel="id"
                    nodeColor={(node: any) => node.group === 'source' ? '#22d3ee' : '#f472b6'}
                    nodeRelSize={6}
                    linkColor={() => 'rgba(255,255,255,0.2)'}
                    linkDirectionalParticles={2}
                    linkDirectionalParticleSpeed={0.005}
                    backgroundColor="rgba(0,0,0,0)"
                    onNodeClick={handleNodeClick}
                    cooldownTicks={100}
                />
            )}
        </motion.div>
    );
}
