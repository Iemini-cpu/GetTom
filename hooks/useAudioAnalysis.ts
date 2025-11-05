
import { useState, useRef, useCallback, useEffect } from 'react';
import { detectKey, NOTES } from '../utils/musicTheory';

export const useAudioAnalysis = () => {
    const [isListening, setIsListening] = useState(false);
    const [analyserNode, setAnalyserNode] = useState<AnalyserNode | null>(null);
    const [detectedKey, setDetectedKey] = useState<string>('');
    const [error, setError] = useState<string>('');

    const audioContextRef = useRef<AudioContext | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const sourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);
    const animationFrameId = useRef<number>(0);
    const noteStrengths = useRef(new Array(12).fill(0));
    const lastUpdateTime = useRef(0);

    const processAudio = useCallback((analyser: AnalyserNode, audioCtx: AudioContext) => {
        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        analyser.getByteFrequencyData(dataArray);

        for (let i = 0; i < bufferLength; i++) {
            const freq = (i * audioCtx.sampleRate) / (bufferLength * 2);
            const noteIndex = Math.round(12 * (Math.log(freq / 440) / Math.log(2)) + 69) % 12;

            if (isFinite(noteIndex)) {
                noteStrengths.current[noteIndex] += dataArray[i];
            }
        }
        
        const now = Date.now();
        if (now - lastUpdateTime.current > 1000) { // Update key every second
            const key = detectKey(noteStrengths.current);
            setDetectedKey(key);
            noteStrengths.current.fill(0); // Reset for next analysis window
            lastUpdateTime.current = now;
        }

        animationFrameId.current = requestAnimationFrame(() => processAudio(analyser, audioCtx));
    }, []);

    const startListening = useCallback(async () => {
        setError('');
        setDetectedKey('');
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                streamRef.current = stream;

                const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
                audioContextRef.current = audioCtx;
                
                const source = audioCtx.createMediaStreamSource(stream);
                sourceNodeRef.current = source;
                
                const analyser = audioCtx.createAnalyser();
                analyser.fftSize = 2048;
                source.connect(analyser);

                setAnalyserNode(analyser);
                setIsListening(true);
                lastUpdateTime.current = Date.now();

                animationFrameId.current = requestAnimationFrame(() => processAudio(analyser, audioCtx));

            } catch (err) {
                console.error("Error accessing microphone.", err);
                setError("Não foi possível acessar o microfone.");
            }
        } else {
            setError("O acesso à mídia não é suportado neste navegador.");
        }
    }, [processAudio]);

    const stopListening = useCallback(() => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
        if (sourceNodeRef.current) {
            sourceNodeRef.current.disconnect();
            sourceNodeRef.current = null;
        }
        if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
            audioContextRef.current.close();
            audioContextRef.current = null;
        }
        if (animationFrameId.current) {
            cancelAnimationFrame(animationFrameId.current);
        }
        setIsListening(false);
        setAnalyserNode(null);
        noteStrengths.current.fill(0);
        // Do not clear detected key, so it shows the last result
    }, []);

    useEffect(() => {
        return () => {
            stopListening();
        };
    }, [stopListening]);

    return { isListening, analyserNode, detectedKey, startListening, stopListening, error };
};
