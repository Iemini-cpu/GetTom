
import React, { useRef, useEffect } from 'react';

interface VisualizerProps {
  analyserNode: AnalyserNode | null;
  isListening: boolean;
}

export const Visualizer: React.FC<VisualizerProps> = ({ analyserNode, isListening }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameId = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const canvasCtx = canvas.getContext('2d');
    if (!canvasCtx) return;

    const draw = () => {
      if (!analyserNode || !isListening) {
        // Clear canvas when not listening
        canvasCtx.fillStyle = 'rgb(31 41 55)'; // bg-gray-800
        canvasCtx.fillRect(0, 0, canvas.width, canvas.height);
        return;
      }

      animationFrameId.current = requestAnimationFrame(draw);

      const bufferLength = analyserNode.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      analyserNode.getByteTimeDomainData(dataArray);

      canvasCtx.fillStyle = 'rgb(31 41 55)';
      canvasCtx.fillRect(0, 0, canvas.width, canvas.height);

      canvasCtx.lineWidth = 2;
      canvasCtx.strokeStyle = 'rgb(34 211 238)'; // text-cyan-400

      canvasCtx.beginPath();

      const sliceWidth = (canvas.width * 1.0) / bufferLength;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i] / 128.0;
        const y = (v * canvas.height) / 2;

        if (i === 0) {
          canvasCtx.moveTo(x, y);
        } else {
          canvasCtx.lineTo(x, y);
        }

        x += sliceWidth;
      }

      canvasCtx.lineTo(canvas.width, canvas.height / 2);
      canvasCtx.stroke();
    };
    
    // Initial draw to clear the canvas or start animation
    draw();

    return () => {
      cancelAnimationFrame(animationFrameId.current);
    };
  }, [analyserNode, isListening]);

  return <canvas ref={canvasRef} className="w-full h-full" />;
};
