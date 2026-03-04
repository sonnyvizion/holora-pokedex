import React, { useRef, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { createWorker } from 'tesseract.js';
import './Scanner.css';

interface ScannerProps {
  onScan?: (query: string) => void;
  autoNavigate?: boolean;
}

type ScanState = 'idle' | 'camera' | 'capturing' | 'processing' | 'done' | 'error';

const Scanner: React.FC<ScannerProps> = ({ onScan, autoNavigate = true }) => {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [state, setState] = useState<ScanState>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [ocrResult, setOcrResult] = useState('');
  const [detectedQuery, setDetectedQuery] = useState('');

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  const startCamera = async () => {
    setErrorMsg('');
    setState('camera');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    } catch {
      setState('error');
      setErrorMsg("Impossible d'accéder à la caméra. Vérifiez les permissions.");
    }
  };

  const captureAndOcr = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    setState('capturing');

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(video, 0, 0);

    stopCamera();
    setState('processing');

    try {
      const worker = await createWorker('eng', 1, {
        logger: () => {},
      });
      const { data } = await worker.recognize(canvas);
      await worker.terminate();

      const text = data.text;
      setOcrResult(text);

      // Chercher numéro de carte (ex: 010/217, 10/217)
      const numberMatch = text.match(/\b(\d{1,3}\/\d{2,3})\b/);
      // Chercher aussi format sans slash (ex: 010 217)
      const numberMatch2 = text.match(/\b(\d{3})\s+(\d{2,3})\b/);

      if (numberMatch) {
        const query = numberMatch[1];
        setDetectedQuery(query);
        setState('done');
        if (onScan) onScan(query);
        if (autoNavigate) navigate(`/search?q=${encodeURIComponent(query)}`);
      } else if (numberMatch2) {
        const query = `${numberMatch2[1]}/${numberMatch2[2]}`;
        setDetectedQuery(query);
        setState('done');
        if (onScan) onScan(query);
        if (autoNavigate) navigate(`/search?q=${encodeURIComponent(query)}`);
      } else {
        // Fallback: prendre la première ligne non vide comme nom de carte
        const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 2);
        if (lines.length > 0) {
          const query = lines[0];
          setDetectedQuery(query);
          setState('done');
          if (onScan) onScan(query);
          if (autoNavigate) navigate(`/search?q=${encodeURIComponent(query)}`);
        } else {
          setState('error');
          setErrorMsg("Aucun texte détecté. Essayez de mieux cadrer la carte.");
        }
      }
    } catch {
      setState('error');
      setErrorMsg("Erreur OCR. Réessayez.");
    }
  };

  const reset = () => {
    stopCamera();
    setState('idle');
    setOcrResult('');
    setDetectedQuery('');
    setErrorMsg('');
  };

  return (
    <div className="scanner-wrapper">
      {/* Vue caméra */}
      {(state === 'camera' || state === 'capturing') && (
        <div className="scanner-camera-view">
          <video ref={videoRef} className="scanner-video" playsInline muted />
          <div className="scanner-overlay">
            <div className="scanner-frame" />
            <p className="scanner-hint">Cadrez toute la carte</p>
          </div>
          <button
            className="scanner-capture-btn"
            onClick={captureAndOcr}
            disabled={state === 'capturing'}
          >
            📸 Capturer
          </button>
        </div>
      )}

      {/* Canvas caché pour capture */}
      <canvas ref={canvasRef} style={{ display: 'none' }} />

      {/* État initial */}
      {state === 'idle' && (
        <div className="scanner-start">
          <div className="scanner-icon">📷</div>
          <p>Prenez une photo de votre carte Pokémon pour l'identifier automatiquement</p>
          <button className="scanner-start-btn" onClick={startCamera}>
            Ouvrir la caméra
          </button>
        </div>
      )}

      {/* Traitement OCR */}
      {state === 'processing' && (
        <div className="scanner-processing">
          <div className="scanner-spinner" />
          <p>Analyse en cours...</p>
          {ocrResult && <p className="scanner-raw">Texte détecté: {ocrResult.slice(0, 100)}</p>}
        </div>
      )}

      {/* Succès */}
      {state === 'done' && (
        <div className="scanner-success">
          <p>✅ Détecté: <strong>{detectedQuery}</strong></p>
          <button onClick={reset}>Scanner une autre carte</button>
        </div>
      )}

      {/* Erreur */}
      {state === 'error' && (
        <div className="scanner-error">
          <p>❌ {errorMsg}</p>
          <button onClick={reset}>Réessayer</button>
        </div>
      )}

      {/* Séparateur + saisie manuelle */}
      {(state === 'idle' || state === 'error') && (
        <div className="scanner-manual-input">
          <p className="separator">ou saisissez le numéro</p>
          <form onSubmit={e => {
            e.preventDefault();
            const input = (e.currentTarget.querySelector('input') as HTMLInputElement);
            const val = input.value.trim();
            if (val) {
              if (onScan) onScan(val);
              if (autoNavigate) navigate(`/search?q=${encodeURIComponent(val)}`);
              input.value = '';
            }
          }}>
            <input type="text" placeholder="010/217 ou Charizard" />
            <button type="submit">Chercher</button>
          </form>
        </div>
      )}
    </div>
  );
};

export default Scanner;
