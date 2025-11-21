"use client";

import { useEffect, useRef, useState } from "react";
import ForceGraph3D from "react-force-graph-3d";
import * as THREE from "three";

interface LivePacket {
    src: string;
    dst: string;
    protocol: number;
    timestamp: number;
    length: number;
}

interface NetworkTopologyProps {
    fileId: string | null;
    livePackets?: LivePacket[];
    gesture?: { type: string, data?: any } | null;
}

export default function NetworkTopology({ fileId, livePackets, gesture }: NetworkTopologyProps) {
    const [graphData, setGraphData] = useState<any>({ nodes: [], links: [] });
    const [loading, setLoading] = useState(false);
    const fgRef = useRef<any>(null);

    // Fetch topology from API for static analysis
    useEffect(() => {
        if (!fileId || livePackets) return;

        const fetchTopology = async () => {
            setLoading(true);
            try {
                const token = localStorage.getItem("token");
                const response = await fetch(`http://localhost:8000/api/topology/${fileId}`, {
                    headers: token ? { Authorization: `Bearer ${token}` } : {},
                });

                if (!response.ok) throw new Error("Failed to fetch topology");

                const data = await response.json();

                // Transform NetworkX node_link_data to force-graph format
                const nodes = data.nodes.map((node: any) => ({
                    id: node.id,
                    name: node.id,
                    val: 10,
                }));

                const links = data.links.map((link: any) => ({
                    source: link.source,
                    target: link.target,
                }));

                setGraphData({ nodes, links });
            } catch (error) {
                console.error("Error fetching topology:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchTopology();
    }, [fileId, livePackets]);

    // Transform live packets into graph data
    useEffect(() => {
        if (!livePackets || livePackets.length === 0) return;

        const nodeSet = new Set<string>();
        const linkMap = new Map<string, number>();

        livePackets.forEach(packet => {
            nodeSet.add(packet.src);
            nodeSet.add(packet.dst);

            const linkKey = `${packet.src}->${packet.dst}`;
            linkMap.set(linkKey, (linkMap.get(linkKey) || 0) + 1);
        });

        const nodes = Array.from(nodeSet).map(ip => ({
            id: ip,
            name: ip,
            val: 10,
        }));

        const links = Array.from(linkMap.entries()).map(([key, count]) => {
            const [source, target] = key.split('->');
            return { source, target, value: count };
        });

        setGraphData({ nodes, links });
    }, [livePackets]);

    const handleNodeClick = (node: any) => {
        console.log("Node clicked:", node);
        // Future: Show IP details, threat score, etc.
    };

    // Gesture Control Logic
    useEffect(() => {
        if (!gesture || !fgRef.current) return;

        const { type, data } = gesture;
        const camera = fgRef.current.camera();

        // Smooth transitions
        const currentPos = camera.position;

        if (type === 'PINCH') {
            // Zoom In
            // Move camera 5% closer to origin
            camera.position.multiplyScalar(0.95);
        } else if (type === 'OPEN_PALM') {
            // Zoom Out
            camera.position.multiplyScalar(1.05);
        } else if (type === 'CLOSED_FIST') {
            // Reset View
            camera.position.set(0, 0, 200);
            camera.lookAt(0, 0, 0);
        }

        // Ensure we don't get too close or too far
        if (camera.position.length() < 50) camera.position.setLength(50);
        if (camera.position.length() > 1000) camera.position.setLength(1000);

        fgRef.current.refresh();
    }, [gesture]);

    if (!fileId && !livePackets) {
        return (
            <div className="h-[600px] flex items-center justify-center bg-slate-950/60 rounded-3xl border border-white/5">
                <p className="text-slate-500 text-sm">Upload a PCAP file or start live monitoring to view network topology</p>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="h-[600px] flex items-center justify-center bg-slate-950/60 rounded-3xl border border-white/5">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-8 h-8 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
                    <p className="text-slate-400 text-sm">Generating 3D topology...</p>
                </div>
            </div>
        );
    }

    if (graphData.nodes.length === 0) {
        return (
            <div className="h-[600px] flex items-center justify-center bg-slate-950/60 rounded-3xl border border-white/5">
                <p className="text-slate-500 text-sm">No network data available</p>
            </div>
        );
    }

    return (
        <div className="h-[600px] bg-slate-950/60 rounded-3xl border border-white/5 overflow-hidden relative">
            {/* Gesture Feedback Indicator */}
            {gesture && (
                <div className="absolute top-4 right-4 z-10 px-3 py-1 rounded-full bg-cyan-500/20 border border-cyan-500/50 text-cyan-300 text-xs font-bold animate-pulse">
                    GESTURE: {gesture.type}
                </div>
            )}

            <ForceGraph3D
                ref={fgRef}
                graphData={graphData}
                nodeLabel="name"
                nodeAutoColorBy="id"
                linkDirectionalParticles={2}
                linkDirectionalParticleWidth={2}
                linkDirectionalParticleSpeed={0.005}
                onNodeClick={handleNodeClick}
                backgroundColor="#0f172a00"
                nodeThreeObject={(node: any) => {
                    const sprite = new THREE.Sprite(
                        new THREE.SpriteMaterial({
                            map: new THREE.CanvasTexture((() => {
                                const canvas = document.createElement("canvas");
                                const ctx = canvas.getContext("2d")!;
                                canvas.width = 256;
                                canvas.height = 256;

                                // Draw circle
                                ctx.beginPath();
                                ctx.arc(128, 128, 100, 0, 2 * Math.PI);
                                ctx.fillStyle = "#06b6d4";
                                ctx.fill();
                                ctx.strokeStyle = "#fff";
                                ctx.lineWidth = 8;
                                ctx.stroke();

                                // Draw text
                                ctx.fillStyle = "#fff";
                                ctx.font = "bold 48px Arial";
                                ctx.textAlign = "center";
                                ctx.textBaseline = "middle";
                                const text = node.name.split(".").pop() || "?";
                                ctx.fillText(text, 128, 128);

                                return canvas;
                            })()),
                        })
                    );
                    sprite.scale.set(12, 12, 1);
                    return sprite;
                }}
            />
        </div>
    );
}
