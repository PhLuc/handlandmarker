import React, { useState, useCallback, useRef } from 'react';
import CameraView from './components/CameraView';
import ControlPanel from './components/ControlPanel';
import GestureBadge from './components/GestureBadge';
import { detectGesture } from './utils/gestureRules';

export default function App() {
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [showLandmarks, setShowLandmarks] = useState(true);
  const [showDebug, setShowDebug] = useState(false);
  const [mode, setMode] = useState('gesture'); // 'detect-only' | 'gesture'
  const [cameraError, setCameraError] = useState(null);
  
  const [handData, setHandData] = useState({ handsCount: 0, hands: [], rawResults: null });
  const [currentGesture, setCurrentGesture] = useState(null);

  // Anti-flicker state
  const gestureHistoryRef = useRef([]);
  const HISTORY_LENGTH = 7; // Number of frames a gesture needs to be stable

  const handleHandDataUpdate = useCallback((data) => {
    setHandData(data);

    if (mode === 'gesture' && data.handsCount > 0 && data.rawResults?.landmarks?.length > 0) {
      // For simplicity, we only recognize gesture for the first detected hand
      const landmarks = data.rawResults.landmarks[0];
      const handedness = data.rawResults.handednesses[0][0].categoryName;
      
      const recognized = detectGesture(landmarks, handedness);
      
      if (recognized) {
        // Anti-flicker logic
        const history = gestureHistoryRef.current;
        history.push(recognized);
        if (history.length > HISTORY_LENGTH) {
          history.shift();
        }
        
        // Check if all items in history are the same
        const isStable = history.length === HISTORY_LENGTH && history.every(g => g === recognized);
        
        if (isStable) {
          setCurrentGesture(recognized);
        }
      } else {
        // If no gesture recognized, push null
        gestureHistoryRef.current.push(null);
        if (gestureHistoryRef.current.length > HISTORY_LENGTH) {
          gestureHistoryRef.current.shift();
        }
        // If stable null, clear
        const isStableNull = gestureHistoryRef.current.every(g => g === null);
        if (isStableNull) setCurrentGesture(null);
      }
    } else {
      // Clear gesture if no hand detected or wrong mode
      gestureHistoryRef.current = [];
      setCurrentGesture(null);
    }
  }, [mode]);

  // Determine Model Status based on camera and error
  let modelStatus = 'waiting';
  if (isCameraOn && !cameraError) {
    if (handData.rawResults === null && !handData.error) {
       modelStatus = 'loading';
    } else {
       modelStatus = 'ready';
    }
  }

  return (
    <div className="app-container">
      <header className="header">
        <h1>Hand Gesture Recognition</h1>
        <p>Real-time detection using MediaPipe Tasks Vision</p>
      </header>

      <main className="main-layout">
        {/* Left Column: Webcam and Canvas */}
        <CameraView 
          isCameraOn={isCameraOn} 
          showLandmarks={showLandmarks} 
          mode={mode}
          onHandDataUpdate={handleHandDataUpdate}
          cameraError={cameraError}
          setCameraError={setCameraError}
        />

        {/* Right Column: Controls and Results */}
        <div className="side-panel">
          <ControlPanel 
            isCameraOn={isCameraOn}
            setIsCameraOn={setIsCameraOn}
            showLandmarks={showLandmarks}
            setShowLandmarks={setShowLandmarks}
            showDebug={showDebug}
            setShowDebug={setShowDebug}
            mode={mode}
            setMode={setMode}
            cameraError={cameraError}
            modelStatus={modelStatus}
            handData={handData}
          />
          
          {mode === 'gesture' && (
            <GestureBadge gesture={currentGesture} />
          )}
        </div>
      </main>
    </div>
  );
}
