/**
 * Utility to recognize basic hand gestures based on MediaPipe Hand Landmarker results.
 * We analyze the positions of finger tips relative to their respective lower joints (PIP/MCP).
 */

// Landmark indices for each finger's key points
const FINGERS = {
  THUMB: { tip: 4, ip: 3, mcp: 2, cmc: 1 },
  INDEX: { tip: 8, dip: 7, pip: 6, mcp: 5 },
  MIDDLE: { tip: 12, dip: 11, pip: 10, mcp: 9 },
  RING: { tip: 16, dip: 15, pip: 14, mcp: 13 },
  PINKY: { tip: 20, dip: 19, pip: 18, mcp: 17 },
};

/**
 * Calculates Euclidean distance between two 3D landmarks
 */
function getDistance(p1, p2) {
  return Math.sqrt(
    Math.pow(p1.x - p2.x, 2) +
    Math.pow(p1.y - p2.y, 2) +
    Math.pow(p1.z - p2.z, 2)
  );
}

/**
 * Determines if a finger (other than thumb) is extended (straightened).
 * We assume it's extended if the tip is further from the wrist (0) than the pip joint.
 * More robustly: the y-coordinate of tip is significantly above the pip joint
 * (smaller y means higher on screen in canvas coords).
 * @param {Array} landmarks - Hand landmarks
 * @param {Object} finger - Finger joint indices
 * @returns {boolean}
 */
function isFingerExtended(landmarks, finger) {
  // A simple rule: tip is above pip (y-axis inverted in canvas/mediapipe: 0 is top)
  // We also check z-axis/distance or simply tip.y < pip.y for upright hands.
  // To handle slight rotations, distance to wrist (0) can be used.
  const tip = landmarks[finger.tip];
  const pip = landmarks[finger.pip];
  const mcp = landmarks[finger.mcp];
  
  // Straight if tip is above pip, and pip is above mcp (for upright hand)
  // For robustness in any rotation, check distance from wrist (point 0)
  const wrist = landmarks[0];
  const tipDist = getDistance(tip, wrist);
  const pipDist = getDistance(pip, wrist);
  
  return tipDist > pipDist;
}

/**
 * Determines if the thumb is extended.
 * Thumb moves somewhat horizontally, so comparing X coordinates or distance is better.
 * @param {Array} landmarks - Hand landmarks
 * @param {boolean} isRightHand - Whether it's a right hand
 * @returns {boolean}
 */
function isThumbExtended(landmarks, isRightHand) {
  const tip = landmarks[FINGERS.THUMB.tip];
  const ip = landmarks[FINGERS.THUMB.ip];
  const mcp = landmarks[FINGERS.THUMB.mcp];
  const wrist = landmarks[0];

  // Thumb is tricky. We check if it's pointing away from the palm.
  // Comparing distance to pinky mcp (17) can be a good heuristic for "openness" of thumb
  const pinkyMcp = landmarks[17];
  const thumbOpenDist = getDistance(tip, pinkyMcp);
  const thumbClosedDist = getDistance(mcp, pinkyMcp);
  
  // If tip is further from pinky base than the thumb base, it's extended outward
  return thumbOpenDist > thumbClosedDist * 1.2;
}

/**
 * Main rule-based gesture detection
 * @param {Array} landmarks - Landmarks for ONE hand
 * @param {string} handedness - 'Right' or 'Left'
 * @returns {string|null} - The detected gesture name or null
 */
export function detectGesture(landmarks, handedness) {
  if (!landmarks || landmarks.length !== 21) return null;

  const isRightHand = handedness === 'Right';
  
  const thumbExt = isThumbExtended(landmarks, isRightHand);
  const indexExt = isFingerExtended(landmarks, FINGERS.INDEX);
  const middleExt = isFingerExtended(landmarks, FINGERS.MIDDLE);
  const ringExt = isFingerExtended(landmarks, FINGERS.RING);
  const pinkyExt = isFingerExtended(landmarks, FINGERS.PINKY);

  // Helper arrays
  const fingers = [indexExt, middleExt, ringExt, pinkyExt];
  const extendedCount = fingers.filter(Boolean).length;
  
  // Gesture: FIVE (Open Palm)
  if (thumbExt && extendedCount === 4) {
    return 'FIVE';
  }
  
  // Gesture: FIST (Closed Palm)
  if (!thumbExt && extendedCount === 0) {
    return 'FIST';
  }
  
  // Gesture: FOUR
  if (!thumbExt && extendedCount === 4) {
    return 'FOUR';
  }
  
  // Gesture: THREE
  if (!thumbExt && indexExt && middleExt && ringExt && !pinkyExt) {
    return 'THREE';
  }

  // Gesture: PEACE (V sign)
  if (!thumbExt && indexExt && middleExt && !ringExt && !pinkyExt) {
    return 'PEACE'; // V sign
  }

  // Gesture: TWO
  // Same as PEACE, but maybe we just map TWO to PEACE or differentiate?
  // Let's just output TWO for the same, or handle PEACE and TWO similarly.
  // The user requested both TWO and PEACE, maybe they are the same finger state.
  // We will return 'PEACE' which acts as 'TWO' if they just giơ 2 ngón.

  // Gesture: ONE
  if (!thumbExt && indexExt && !middleExt && !ringExt && !pinkyExt) {
    return 'ONE';
  }

  // Gesture: THUMBS_UP
  if (thumbExt && extendedCount === 0) {
    // Make sure thumb tip is pointing UP (y is smaller than mcp y)
    const thumbTipY = landmarks[FINGERS.THUMB.tip].y;
    const thumbMcpY = landmarks[FINGERS.THUMB.mcp].y;
    if (thumbTipY < thumbMcpY) {
      return 'THUMBS_UP';
    }
  }

  // Gesture: OK_SIGN
  // Index and thumb tips are touching, other fingers extended
  if (middleExt && ringExt && pinkyExt) {
    const thumbTip = landmarks[FINGERS.THUMB.tip];
    const indexTip = landmarks[FINGERS.INDEX.tip];
    const dist = getDistance(thumbTip, indexTip);
    // If distance between thumb tip and index tip is very small relative to wrist-indexMcp distance
    const refDist = getDistance(landmarks[0], landmarks[5]);
    if (dist < refDist * 0.4) {
      return 'OK_SIGN';
    }
  }

  // If 2 fingers are up, let's call it TWO if we want to differentiate from PEACE?
  // Actually the prompt says "TWO: giơ 2 ngón", "PEACE: dấu chữ V". They are basically the same structurally.
  // Let's just return 'TWO' if index and middle are up.
  if (!thumbExt && indexExt && middleExt && !ringExt && !pinkyExt) {
    return 'TWO'; // Will be mapped to TWO/PEACE logic in the UI
  }

  return null;
}
