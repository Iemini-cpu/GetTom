
import React, { useState, useCallback } from 'react';
import { useAudioAnalysis } from './hooks/useAudioAnalysis';
import { Visualizer } from './components/Visualizer';

const MicIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 mr-3" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.49 6-3.31 6-6.72h-1.7z" />
    </svg>
);

const StopIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 mr-3" viewBox="0 0 24 24" fill="currentColor">
        <path d="M6 6h12v12H6z" />
    </svg>
);


export default function App() {
    const { 
        isListening, 
        analyserNode, 
        detectedKey, 
        startListening, 
        stopListening,
        error 
    } = useAudioAnalysis();

    const [isPermissionRequested, setIsPermissionRequested] = useState(false);

    const handleToggleListening = useCallback(() => {
        if (isListening) {
            stopListening();
        } else {
            startListening();
            setIsPermissionRequested(true);
        }
    }, [isListening, startListening, stopListening]);

    return (
        <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center p-4 font-sans">
            <header className="text-center mb-8">
                <h1 className="text-4xl md:text-5xl font-bold text-cyan-400 tracking-tight">
                    Reconhecedor de Tom
                </h1>
                <p className="text-gray-400 mt-2 text-lg">
                    Analise o tom de qualquer música em tempo real
                </p>
            </header>

            <main className="w-full max-w-2xl bg-gray-800 rounded-2xl shadow-2xl p-6 md:p-8 flex flex-col items-center space-y-8">
                <div className="w-full h-40 bg-gray-900/50 rounded-lg overflow-hidden">
                    <Visualizer analyserNode={analyserNode} isListening={isListening} />
                </div>

                <div className="text-center">
                    <p className="text-gray-400 text-sm uppercase tracking-widest">Tom Detectado</p>
                    <div className="text-6xl md:text-7xl font-bold text-white mt-2 transition-opacity duration-300 h-20 flex items-center justify-center"
                         style={{ opacity: detectedKey ? 1 : 0.3 }}>
                        {detectedKey || (isListening ? '...' : '--')}
                    </div>
                </div>

                <button
                    onClick={handleToggleListening}
                    className={`
                        w-full md:w-auto px-12 py-4 rounded-full text-xl font-semibold flex items-center justify-center transition-all duration-300 ease-in-out
                        focus:outline-none focus:ring-4
                        ${isListening 
                            ? 'bg-red-600 hover:bg-red-700 focus:ring-red-500/50' 
                            : 'bg-cyan-500 hover:bg-cyan-600 focus:ring-cyan-500/50'
                        }
                    `}
                >
                    {isListening ? <StopIcon /> : <MicIcon />}
                    {isListening ? 'Parar de Ouvir' : 'Começar a Ouvir'}
                </button>

                {error && (
                    <div className="mt-4 text-center text-red-400 bg-red-900/50 p-3 rounded-lg">
                        <p><strong>Erro:</strong> {error}</p>
                        {isPermissionRequested && <p className="text-sm mt-1">Por favor, permita o acesso ao microfone nas configurações do seu navegador.</p>}
                    </div>
                )}
            </main>
            <footer className="text-center mt-8 text-gray-500 text-sm">
                <p>Criado com React, Tailwind CSS e Web Audio API.</p>
            </footer>
        </div>
    );
}
