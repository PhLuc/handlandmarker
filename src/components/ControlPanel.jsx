import React from 'react';
import { Camera, CameraOff, Eye, EyeOff, Settings } from 'lucide-react';

export default function ControlPanel({
  isCameraOn,
  setIsCameraOn,
  showLandmarks,
  setShowLandmarks,
  showDebug,
  setShowDebug,
  mode,
  setMode,
  cameraError,
  modelStatus, // 'loading', 'ready', 'error'
  handData,
}) {
  return (
    <div className="side-panel">
      
      {/* Settings Card */}
      <div className="panel-card">
        <h2><Settings size={20} /> Controls</h2>
        
        {/* Camera Toggle */}
        {isCameraOn ? (
          <button className="btn btn-danger" onClick={() => setIsCameraOn(false)}>
            <CameraOff size={18} /> Stop Camera
          </button>
        ) : (
          <button className="btn btn-primary" onClick={() => setIsCameraOn(true)}>
            <Camera size={18} /> Start Camera
          </button>
        )}

        {/* Landmarks Toggle */}
        <button 
          className={`btn ${showLandmarks ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setShowLandmarks(!showLandmarks)}
        >
          {showLandmarks ? <Eye size={18} /> : <EyeOff size={18} />} 
          {showLandmarks ? 'Hide Landmarks' : 'Show Landmarks'}
        </button>

        {/* Mode Selector */}
        <div className="form-group" style={{ marginTop: '1rem' }}>
          <label htmlFor="modeSelect">Recognition Mode</label>
          <select 
            id="modeSelect" 
            className="select-input"
            value={mode}
            onChange={(e) => setMode(e.target.value)}
          >
            <option value="detect-only">Hand Detect Only</option>
            <option value="gesture">Detect + Gesture Recognition</option>
          </select>
        </div>
      </div>

      {/* Status Card */}
      <div className="panel-card">
        <h2>Status Indicators</h2>
        <div className="status-list">
          <div className="status-item">
            <span>Camera</span>
            {cameraError ? (
              <span className="status-badge status-error">Error</span>
            ) : isCameraOn ? (
              <span className="status-badge status-success">Ready</span>
            ) : (
              <span className="status-badge status-neutral">Stopped</span>
            )}
          </div>
          <div className="status-item">
            <span>AI Model</span>
            {modelStatus === 'error' ? (
              <span className="status-badge status-error">Error</span>
            ) : modelStatus === 'ready' ? (
              <span className="status-badge status-success">Loaded</span>
            ) : modelStatus === 'loading' && isCameraOn ? (
              <span className="status-badge status-warning">Loading...</span>
            ) : (
              <span className="status-badge status-neutral">Waiting</span>
            )}
          </div>
        </div>
      </div>

      {/* Debug Card */}
      <div className="panel-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2 style={{ margin: 0 }}>Debug Panel</h2>
          <button 
            style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem', borderRadius: '0.25rem' }}
            className={`btn ${showDebug ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setShowDebug(!showDebug)}
          >
            {showDebug ? 'Hide' : 'Show'}
          </button>
        </div>
        
        {showDebug && (
          <div className="debug-panel">
            {handData && handData.handsCount > 0 ? (
              JSON.stringify({
                handsCount: handData.handsCount,
                hands: handData.hands
              }, null, 2)
            ) : (
              'No hands detected'
            )}
          </div>
        )}
      </div>

    </div>
  );
}
