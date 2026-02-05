import React, { useRef, useState, useEffect } from 'react';
import { BrutalButton } from './BrutalButton';

interface ScannerProps {
  onCapture: (imageSrc: string) => void;
  onCancel: () => void;
}

export const Scanner: React.FC<ScannerProps> = ({ onCapture, onCancel }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    startCamera();
    return () => stopCamera();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startCamera = async () => {
    setError(null);
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false,
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Camera access denied or unavailable", err);
      // Don't show generic error, just fallback to upload UI being prominent
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      // Match canvas size to video actual size
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imageSrc = canvas.toDataURL('image/jpeg', 0.8);
        onCapture(imageSrc);
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    processFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    processFile(file);
  };

  const processFile = (file: File | undefined) => {
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          onCapture(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div 
      className={`relative w-full h-full flex flex-col bg-black text-white ${isDragging ? 'opacity-50' : ''}`}
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
    >
      {/* Viewfinder Layer */}
      <div className="flex-grow relative overflow-hidden flex items-center justify-center bg-[#111]">
        {stream ? (
           <video
             ref={videoRef}
             autoPlay
             playsInline
             className="absolute min-w-full min-h-full object-cover filter grayscale contrast-125" 
           />
        ) : (
          <div className="p-8 text-center">
            <p className="text-xl font-bold uppercase mb-4 font-mono">Camera Offline</p>
            <p className="text-sm font-mono mb-8">Drag & Drop Image or Upload</p>
          </div>
        )}
        
        {/* Brutalist Overlay Grid */}
        <div className="absolute inset-0 pointer-events-none border-[10px] border-black z-10"></div>
        <div className="absolute inset-0 pointer-events-none grid grid-cols-3 grid-rows-3 opacity-30 z-10">
            <div className="border-r border-b border-white"></div>
            <div className="border-r border-b border-white"></div>
            <div className="border-b border-white"></div>
            <div className="border-r border-b border-white"></div>
            <div className="border-r border-b border-white"></div>
            <div className="border-b border-white"></div>
            <div className="border-r border-white"></div>
            <div className="border-r border-white"></div>
            <div></div>
        </div>
      </div>

      {/* Control Deck */}
      <div className="bg-white border-t-4 border-black p-4 flex flex-col gap-4 z-20">
        <div className="grid grid-cols-2 gap-4">
           {stream && (
             <BrutalButton 
               label="CAPTURE" 
               className="col-span-2 bg-black text-white hover:bg-white hover:text-black border-black"
               onClick={capturePhoto} 
             />
           )}
           <input
              type="file"
              accept="image/*"
              className="hidden"
              ref={fileInputRef}
              onChange={handleFileUpload}
           />
           <BrutalButton 
              label="UPLOAD" 
              className={!stream ? "col-span-2" : ""}
              onClick={() => fileInputRef.current?.click()} 
           />
           {stream && (
               <button 
                onClick={onCancel}
                className="border-4 border-black font-bold uppercase p-4 hover:bg-red-600 hover:text-white transition-colors rounded-none"
               >
                 ABORT
               </button>
           )}
             {!stream && (
               <button 
                onClick={onCancel}
                className="col-span-2 border-4 border-black font-bold uppercase p-4 hover:bg-red-600 hover:text-white transition-colors rounded-none"
               >
                 BACK
               </button>
           )}
        </div>
      </div>
      
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};