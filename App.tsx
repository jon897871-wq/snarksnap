import React, { useState } from 'react';
import { AppState, AnalysisResult } from './types';
import { analyzeImage } from './services/geminiService';
import { Scanner } from './components/Scanner';
import { BrutalButton } from './components/BrutalButton';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(AppState.LANDING);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>("");

  const handleCapture = async (imageSrc: string) => {
    setState(AppState.PROCESSING);
    
    // Convert base64 dataURL to raw base64 string
    const base64Data = imageSrc.split(',')[1];
    
    try {
      const commentary = await analyzeImage(base64Data);
      setResult({
        imageSrc,
        commentary
      });
      setState(AppState.RESULT);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Unknown error");
      setState(AppState.ERROR);
    }
  };

  const reset = () => {
    setResult(null);
    setState(AppState.LANDING);
    setErrorMsg("");
  };

  // --- Views ---

  if (state === AppState.LANDING) {
    return (
      <main className="min-h-screen bg-white text-black flex flex-col border-[6px] border-black m-0 md:m-4 box-border relative">
        <header className="flex-grow flex flex-col justify-center items-start p-6 md:p-12 border-b-4 border-black">
          <h1 className="text-8xl md:text-[12rem] font-black leading-[0.8] tracking-tighter uppercase break-words w-full">
            OBSERVE
          </h1>
          <div className="mt-8 md:mt-12 max-w-xl">
             <p className="text-lg md:text-2xl font-bold uppercase bg-black text-white inline-block p-2 mb-2">
               Protocol 1: Capture Reality.
             </p>
             <p className="text-lg md:text-2xl font-bold uppercase border-2 border-black inline-block p-2">
               Protocol 2: Accept Judgment.
             </p>
          </div>
        </header>
        
        <footer className="w-full">
          <div className="w-full h-full flex items-end">
            <BrutalButton 
               label="SCAN" 
               huge 
               onClick={() => setState(AppState.CAPTURE)}
            />
          </div>
        </footer>

        {/* Decorative Grid Lines */}
        <div className="absolute top-0 right-[20%] w-1 h-full bg-black hidden md:block pointer-events-none"></div>
        <div className="absolute top-[40%] left-0 w-full h-1 bg-black hidden md:block pointer-events-none"></div>
      </main>
    );
  }

  if (state === AppState.CAPTURE) {
    return (
      <main className="fixed inset-0 bg-black z-50">
        <Scanner onCapture={handleCapture} onCancel={() => setState(AppState.LANDING)} />
      </main>
    );
  }

  if (state === AppState.PROCESSING) {
    return (
      <main className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-4 border-[6px] border-white m-0 md:m-4">
        <div className="w-full max-w-4xl border-4 border-white p-8 md:p-16">
          <h2 className="text-6xl md:text-9xl font-black uppercase animate-pulse leading-none text-center">
            ANALYZING
          </h2>
          <div className="h-4 w-full bg-[#333] mt-8">
             <div className="h-full bg-white animate-[width_2s_ease-in-out_infinite]" style={{width: '100%'}}></div>
          </div>
          <p className="mt-8 font-mono text-center uppercase tracking-widest text-sm md:text-xl">
            Deconstructing Visual Clutter...
          </p>
        </div>
      </main>
    );
  }

  if (state === AppState.RESULT && result) {
    return (
      <main className="min-h-screen bg-white text-black flex flex-col md:grid md:grid-cols-2 border-[6px] border-black m-0 md:m-4 overflow-hidden">
        
        {/* Image Section - Left/Top */}
        <div className="relative border-b-4 md:border-b-0 md:border-r-4 border-black overflow-hidden bg-black flex items-center justify-center h-[50vh] md:h-auto">
          <img 
            src={result.imageSrc} 
            alt="Subject" 
            className="w-full h-full object-cover filter grayscale contrast-[1.4] brightness-[1.1]"
          />
          <div className="absolute inset-0 border-[10px] border-transparent md:border-white opacity-20 pointer-events-none"></div>
          
           {/* Stamp */}
          <div className="absolute top-4 left-4 bg-black text-white px-3 py-1 text-xs font-mono border border-white">
            FIG. {Math.floor(Math.random() * 1000)}
          </div>
        </div>

        {/* Text Section - Right/Bottom */}
        <div className="flex flex-col h-[50vh] md:h-auto">
          <div className="flex-grow p-6 md:p-12 overflow-y-auto">
             <h3 className="text-xl font-bold uppercase mb-4 underline decoration-4 decoration-black underline-offset-4">
               Assessment
             </h3>
             <p className="text-4xl md:text-6xl font-black leading-tight uppercase tracking-tight">
               "{result.commentary}"
             </p>
          </div>
          
          <div className="p-0 border-t-4 border-black">
             <BrutalButton 
               label="AGAIN" 
               className="w-full py-8 text-4xl hover:bg-black hover:text-white"
               onClick={reset}
             />
          </div>
        </div>
      </main>
    );
  }

  if (state === AppState.ERROR) {
     return (
      <main className="min-h-screen bg-red-600 text-white flex flex-col items-center justify-center p-4 border-[6px] border-black m-0 md:m-4">
        <h2 className="text-8xl font-black uppercase mb-8">FAILURE</h2>
        <p className="text-2xl font-mono border-2 border-black bg-black p-4 mb-12 max-w-lg text-center">
          {errorMsg || "System collapse. The aesthetic was too powerful."}
        </p>
        <BrutalButton 
          label="REBOOT" 
          className="bg-white text-black border-black hover:bg-black hover:text-white"
          onClick={reset}
        />
      </main>
     );
  }

  return null;
};

export default App;