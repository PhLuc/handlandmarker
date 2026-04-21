import { useState, useEffect, useRef, useCallback } from 'react';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import { drawHandLandmarks } from '../utils/drawHandLandmarks';

export function useHandLandmarker(videoRef, canvasRef, mode, onGestureRecognized, options = {}) {
  const { showLandmarks = true, enableRecognition = true } = options;
  const optionsRef = useRef(options);
  
  useEffect(() => {
    optionsRef.current = options;
  }, [options]);
  
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState(null);
  const [handData, setHandData] = useState({ handsCount: 0, hands: [] });
  
  const landmarkerRef = useRef(null);
  const reqRef = useRef(null);
  const lastVideoTimeRef = useRef(-1);
  
  // Initialize MediaPipe HandLandmarker
  useEffect(() => {
    let isMounted = true;
    
    const initLandmarker = async () => {
      try {
        // Resolve the dependencies
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm"
        );
        
        // Create landmarker
        const landmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "/models/hand_landmarker.task", // Public folder model
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numHands: 2,
          minHandDetectionConfidence: 0.7,
          minHandPresenceConfidence: 0.7,
          minTrackingConfidence: 0.7
        });
        
        if (isMounted) {
          landmarkerRef.current = landmarker;
          setIsReady(true);
        }
      } catch (err) {
        console.error("Failed to initialize hand landmarker:", err);
        if (isMounted) setError(err.message || "Failed to load model");
      }
    };
    
    initLandmarker();
    
    return () => {
      isMounted = false;
      if (landmarkerRef.current) {
        landmarkerRef.current.close();
        landmarkerRef.current = null;
      }
    };
  }, []);

  // Prediction Loop
  const predictWebcam = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const landmarker = landmarkerRef.current;
    
    // Stop if dependencies aren't ready or video isn't playing
    if (!video || !canvas || !landmarker || video.readyState < 2) {
      reqRef.current = requestAnimationFrame(predictWebcam);
      return;
    }
    
    // Resize canvas to match video intrinsic size
    if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
    }
    
    // Only predict if we have a new video frame
    let startTimeMs = performance.now();
    if (lastVideoTimeRef.current !== video.currentTime) {
      lastVideoTimeRef.current = video.currentTime;
      
      const results = landmarker.detectForVideo(video, startTimeMs);
      
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // We will draw immediately and export results to the parent component
      if (results.landmarks && results.landmarks.length > 0) {
        
        // Draw synchronously to avoid flickering
        if (optionsRef.current.showLandmarks) {
          drawHandLandmarks(ctx, results);
        }

        // Extract basic data for the UI
        const handsInfo = results.landmarks.map((landmarks, idx) => {
          const handedness = results.handednesses[idx][0].categoryName;
          const indexTip = landmarks[8];
          const thumbTip = landmarks[4];
          return {
            handedness,
            indexTip: { x: indexTip.x.toFixed(3), y: indexTip.y.toFixed(3) },
            thumbTip: { x: thumbTip.x.toFixed(3), y: thumbTip.y.toFixed(3) },
            landmarks: landmarks
          };
        });
        
        setHandData({
          handsCount: results.landmarks.length,
          hands: handsInfo,
          rawResults: results // send raw results for drawing
        });
        
      } else {
        setHandData({ handsCount: 0, hands: [], rawResults: null });
      }
    }
    
    reqRef.current = requestAnimationFrame(predictWebcam);
  }, [videoRef, canvasRef]);
  
  // Start/Stop Loop based on options
  useEffect(() => {
    if (isReady && enableRecognition) {
      reqRef.current = requestAnimationFrame(predictWebcam);
    }
    
    return () => {
      if (reqRef.current) {
        cancelAnimationFrame(reqRef.current);
      }
    };
  }, [isReady, enableRecognition, predictWebcam]);
  
  return { isReady, error, handData };
}
