"use client";

import { useEffect, useRef, useState } from "react";
import { FilesetResolver, HandLandmarker, DrawingUtils } from "@mediapipe/tasks-vision";
import { Camera, Hand, Scan, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface GestureControllerProps {
    onGesture: (gesture: string, data?: any) => void;
}

export default function GestureController({ onGesture }: GestureControllerProps) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [handLandmarker, setHandLandmarker] = useState<HandLandmarker | null>(null);
    const [webcamRunning, setWebcamRunning] = useState(false);
    const [loading, setLoading] = useState(true);
    const [detectedGesture, setDetectedGesture] = useState<string | null>(null);
    const [isOpen, setIsOpen] = useState(false);

    // Load MediaPipe HandLandmarker
    useEffect(() => {
        const loadHandLandmarker = async () => {
            try {
                const vision = await FilesetResolver.forVisionTasks(
                    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm"
                );
                const landmarker = await HandLandmarker.createFromOptions(vision, {
                    baseOptions: {
                        modelAssetPath: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
                        delegate: "GPU"
                    },
                    runningMode: "VIDEO",
                    numHands: 1
                });
                setHandLandmarker(landmarker);
                setLoading(false);
            } catch (error) {
                console.error("Failed to load HandLandmarker", error);
                setLoading(false);
            }
        };
        loadHandLandmarker();
    }, []);

    const toggleWebcam = async () => {
        if (!handLandmarker) return;

        if (webcamRunning) {
            setWebcamRunning(false);
            setIsOpen(false);
            const stream = videoRef.current?.srcObject as MediaStream;
            stream?.getTracks().forEach(track => track.stop());
            if (videoRef.current) videoRef.current.srcObject = null;
        } else {
            setIsOpen(true);
            setWebcamRunning(true);
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: true });
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                    videoRef.current.addEventListener("loadeddata", predictWebcam);
                }
            } catch (err) {
                console.error("Error accessing webcam", err);
                setWebcamRunning(false);
                setIsOpen(false);
            }
        }
    };

    const predictWebcam = async () => {
        if (!handLandmarker || !videoRef.current || !canvasRef.current) return;

        const video = videoRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");
        const drawingUtils = new DrawingUtils(ctx!);

        let lastVideoTime = -1;

        const renderLoop = async () => {
            if (!webcamRunning || !video.videoWidth) return;

            if (video.currentTime !== lastVideoTime) {
                lastVideoTime = video.currentTime;
                const results = handLandmarker.detectForVideo(video, performance.now());

                ctx!.clearRect(0, 0, canvas.width, canvas.height);

                if (results.landmarks) {
                    for (const landmarks of results.landmarks) {
                        drawingUtils.drawConnectors(landmarks, HandLandmarker.HAND_CONNECTIONS, {
                            color: "#00FF00",
                            lineWidth: 2
                        });
                        drawingUtils.drawLandmarks(landmarks, {
                            color: "#FF0000",
                            lineWidth: 1
                        });

                        // Simple Gesture Logic
                        const thumbTip = landmarks[4];
                        const indexTip = landmarks[8];
                        const middleTip = landmarks[12];
                        const ringTip = landmarks[16];
                        const pinkyTip = landmarks[20];
                        const wrist = landmarks[0];

                        // Calculate distance between thumb and index
                        const pinchDist = Math.hypot(thumbTip.x - indexTip.x, thumbTip.y - indexTip.y);

                        // Check if hand is open (fingers extended)
                        const isPalmOpen =
                            indexTip.y < landmarks[5].y &&
                            middleTip.y < landmarks[9].y &&
                            ringTip.y < landmarks[13].y &&
                            pinkyTip.y < landmarks[17].y;

                        let gesture = "UNKNOWN";

                        if (pinchDist < 0.05) {
                            gesture = "PINCH";
                            // Pass pinch coordinates for dragging/zooming
                            onGesture("PINCH", { x: (thumbTip.x + indexTip.x) / 2, y: (thumbTip.y + indexTip.y) / 2 });
                        } else if (isPalmOpen) {
                            gesture = "OPEN_PALM";
                            onGesture("OPEN_PALM");
                        } else {
                            gesture = "CLOSED_FIST";
                            onGesture("CLOSED_FIST");
                        }

                        setDetectedGesture(gesture);
                    }
                } else {
                    setDetectedGesture(null);
                }
            }

            if (webcamRunning) {
                requestAnimationFrame(renderLoop);
            }
        };

        renderLoop();
    };

    return (
        <>
            {/* Floating Toggle Button */}
            <button
                onClick={toggleWebcam}
                disabled={loading}
                className={`fixed bottom-6 right-20 z-50 p-4 rounded-full shadow-lg transition-all ${webcamRunning
                        ? 'bg-red-500 hover:bg-red-600 text-white'
                        : 'bg-cyan-500 hover:bg-cyan-600 text-white'
                    }`}
            >
                {loading ? (
                    <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : webcamRunning ? (
                    <X className="w-6 h-6" />
                ) : (
                    <Scan className="w-6 h-6" />
                )}
            </button>

            {/* Holographic Overlay */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="fixed bottom-24 right-6 z-50 w-64 h-48 rounded-2xl overflow-hidden border-2 border-cyan-500/50 bg-black/80 backdrop-blur-md shadow-[0_0_30px_rgba(6,182,212,0.3)]"
                    >
                        <div className="relative w-full h-full">
                            <video
                                ref={videoRef}
                                autoPlay
                                playsInline
                                className="absolute inset-0 w-full h-full object-cover opacity-50"
                            />
                            <canvas
                                ref={canvasRef}
                                className="absolute inset-0 w-full h-full object-cover"
                                width={256}
                                height={192}
                            />

                            {/* HUD Overlay */}
                            <div className="absolute inset-0 pointer-events-none p-3 flex flex-col justify-between">
                                <div className="flex justify-between items-center">
                                    <div className="flex items-center gap-1 text-[10px] font-mono text-cyan-400">
                                        <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                                        NEURAL LINK ACTIVE
                                    </div>
                                    <Hand className="w-4 h-4 text-cyan-400/50" />
                                </div>

                                {detectedGesture && (
                                    <div className="self-center px-3 py-1 rounded bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 text-xs font-bold tracking-wider backdrop-blur-sm">
                                        {detectedGesture}
                                    </div>
                                )}
                            </div>

                            {/* Scanlines */}
                            <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(6,182,212,0.1)_50%)] bg-[length:100%_4px] pointer-events-none" />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
