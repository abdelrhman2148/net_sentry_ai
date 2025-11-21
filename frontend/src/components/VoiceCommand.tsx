"use client";

import { useState, useRef } from "react";
import { Mic, MicOff, Loader2 } from "lucide-react";
import { useToast } from "./ui/Toast";

export default function VoiceCommand({ onCommand }: { onCommand?: (text: string) => void }) {
    const [isRecording, setIsRecording] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [transcription, setTranscription] = useState("");
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<Blob[]>([]);
    const { showToast } = useToast();

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            chunksRef.current = [];

            mediaRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) {
                    chunksRef.current.push(e.data);
                }
            };

            mediaRecorder.onstop = async () => {
                const audioBlob = new Blob(chunksRef.current, { type: "audio/wav" });
                await sendAudioToBackend(audioBlob);
                stream.getTracks().forEach(track => track.stop());
            };

            mediaRecorder.start();
            setIsRecording(true);
            showToast("Recording started...", "success");
        } catch (error) {
            console.error("Error accessing microphone:", error);
            showToast("Microphone access denied", "error");
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
        }
    };

    const sendAudioToBackend = async (audioBlob: Blob) => {
        setIsProcessing(true);
        try {
            const formData = new FormData();
            formData.append("file", audioBlob, "recording.wav");

            const token = localStorage.getItem("token");
            const response = await fetch("http://localhost:8000/api/voice/command", {
                method: "POST",
                headers: token ? { Authorization: `Bearer ${token}` } : {},
                body: formData,
            });

            if (!response.ok) throw new Error("Voice processing failed");

            const data = await response.json();
            setTranscription(data.transcription);
            showToast(`Transcribed: ${data.transcription}`, "success");

            if (onCommand) {
                onCommand(data.transcription);
            }
        } catch (error) {
            console.error("Error processing audio:", error);
            showToast("Failed to process voice command", "error");
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="fixed bottom-24 right-8 z-50">
            <div className="glass p-4 rounded-2xl bg-slate-950/80 border border-white/10 shadow-2xl">
                <div className="flex flex-col items-center gap-3">
                    <button
                        onClick={isRecording ? stopRecording : startRecording}
                        disabled={isProcessing}
                        className={`relative p-4 rounded-full transition-all duration-300 ${isRecording
                                ? "bg-red-500 hover:bg-red-600 animate-pulse"
                                : "bg-cyan-500 hover:bg-cyan-600"
                            } disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-cyan-500/50`}
                    >
                        {isProcessing ? (
                            <Loader2 className="w-6 h-6 text-white animate-spin" />
                        ) : isRecording ? (
                            <MicOff className="w-6 h-6 text-white" />
                        ) : (
                            <Mic className="w-6 h-6 text-white" />
                        )}
                    </button>

                    <p className="text-xs text-slate-400 font-medium">
                        {isProcessing
                            ? "Processing..."
                            : isRecording
                                ? "Recording... (click to stop)"
                                : "Voice Command"}
                    </p>

                    {transcription && (
                        <div className="mt-2 p-3 bg-slate-900/50 rounded-lg max-w-xs">
                            <p className="text-xs text-cyan-400 font-mono">{transcription}</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
