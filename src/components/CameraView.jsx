import React, { useRef, useEffect } from 'react';
import { Camera, CameraOff, AlertCircle } from 'lucide-react';
import { useHandLandmarker } from '../hooks/useHandLandmarker';
import { drawHandLandmarks } from '../utils/drawHandLandmarks';

export default function CameraView({ 
  isCameraOn, 
  showLandmarks, 
  mode, 
  onHandDataUpdate,
  cameraError,
  setCameraError
}) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  // Initialize Custom Hook for Hand Landmarker
  const { isReady, error: modelError, handData } = useHandLandmarker(
    videoRef, 
    canvasRef, 
    mode, 
    null, 
    { showLandmarks, enableRecognition: isCameraOn }
  );

  // Start / Stop Camera
  useEffect(() => {
    let active = true;

    const startCamera = async () => {
      try {
        setCameraError(null);
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { width: 1280, height: 720, facingMode: "user" } 
        });
        
        if (active && videoRef.current) {
          videoRef.current.srcObject = stream;
          streamRef.current = stream;
          // Important: play video so requestAnimationFrame can start processing frames
          await videoRef.current.play().catch(e => console.log("Play interrupted", e));
        } else {
          // If component unmounted or stopped before promise resolved
          stream.getTracks().forEach(t => t.stop());
        }
      } catch (err) {
        console.error("Camera access error:", err);
        if (active) {
          setCameraError("Camera access denied or unavailable. Please check permissions.");
        }
      }
    };

    const stopCamera = () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
      // Clear canvas
      if (canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      }
    };

    if (isCameraOn) {
      startCamera();
    } else {
      stopCamera();
    }

    return () => {
      active = false;
      stopCamera();
    };
  }, [isCameraOn, setCameraError]);

  // Handle Hand Data Updates
  useEffect(() => {
    if (handData && handData.rawResults) {
      // Send data to parent for rule-based logic and UI updates
      onHandDataUpdate(handData);
    } else {
      onHandDataUpdate({ handsCount: 0, hands: [], rawResults: null });
    }
  }, [handData, onHandDataUpdate]);

  return (
    <div className="camera-section">
      <div className="video-container">
        {/* Video Element for Webcam */}
        <video 
          ref={videoRef} 
          className="video-element" 
          playsInline 
          muted 
          autoPlay 
        />
        
        {/* Canvas for Drawing Landmarks */}
        <canvas 
          ref={canvasRef} 
          className="canvas-overlay" 
        />

        {/* Overlays */}
        {!isCameraOn && !cameraError && (
          <div className="placeholder-overlay">
            <CameraOff size={48} color="#94a3b8" style={{ marginBottom: '1rem' }} />
            <p>Camera is stopped</p>
            <p style={{ fontSize: '0.875rem', color: '#cbd5e1' }}>Click "Start Camera" to begin</p>
          </div>
        )}

        {isCameraOn && !isReady && !modelError && !cameraError && (
          <div className="loading-overlay">
            <div style={{
              border: '4px solid rgba(255,255,255,0.3)',
              borderRadius: '50%',
              borderTop: '4px solid white',
              width: '40px',
              height: '40px',
              animation: 'spin 1s linear infinite',
              marginBottom: '1rem'
            }} />
            <p>Loading AI Model...</p>
            <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
          </div>
        )}

        {(cameraError || modelError) && (
          <div className="error-overlay">
            <AlertCircle size={48} color="#ef4444" style={{ marginBottom: '1rem' }} />
            <p style={{ color: '#fca5a5', fontWeight: 'bold' }}>Error Encountered</p>
            <p style={{ marginTop: '0.5rem', fontSize: '0.875rem' }}>{cameraError || modelError}</p>
          </div>
        )}
        
        {/* Small Info overlay on video */}
        {isCameraOn && isReady && handData?.handsCount > 0 && (
          <div className="info-overlay">
            <p>Hands Detected: <strong>{handData.handsCount}</strong></p>
            {handData.hands.map((h, i) => (
              <p key={i}>
                Hand {i+1}: <strong>{h.handedness}</strong>
              </p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
