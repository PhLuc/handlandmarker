// The connections between landmarks for drawing the hand skeleton
export const HAND_CONNECTIONS = [
    [0, 1], [1, 2], [2, 3], [3, 4], // Thumb
    [0, 5], [5, 6], [6, 7], [7, 8], // Index finger
    [5, 9], [9, 10], [10, 11], [11, 12], // Middle finger
    [9, 13], [13, 14], [14, 15], [15, 16], // Ring finger
    [13, 17], [0, 17], [17, 18], [18, 19], [19, 20] // Pinky and palm base
  ];
  
  /**
   * Draws the hand landmarks and connections on a canvas
   * @param {CanvasRenderingContext2D} ctx - The canvas 2D context
   * @param {Object} results - The results from hand landmarker
   */
  export function drawHandLandmarks(ctx, results) {
    if (!ctx || !results || !results.landmarks) return;
  
    const canvas = ctx.canvas;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  
    // Draw each hand
    for (let i = 0; i < results.landmarks.length; i++) {
      const landmarks = results.landmarks[i];
      const isRightHand = results.handednesses[i][0].categoryName === 'Right';
      
      // Select color based on left/right hand
      const color = isRightHand ? '#3b82f6' : '#10b981'; // Blue for Right, Green for Left
      
      // Draw Connections (Bones)
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#ffffff';
      
      for (const [startIdx, endIdx] of HAND_CONNECTIONS) {
        const startPoint = landmarks[startIdx];
        const endPoint = landmarks[endIdx];
  
        ctx.beginPath();
        ctx.moveTo(startPoint.x * canvas.width, startPoint.y * canvas.height);
        ctx.lineTo(endPoint.x * canvas.width, endPoint.y * canvas.height);
        ctx.stroke();
      }
  
      // Draw Joints (Landmarks)
      ctx.fillStyle = color;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
  
      for (let j = 0; j < landmarks.length; j++) {
        const point = landmarks[j];
        const x = point.x * canvas.width;
        const y = point.y * canvas.height;
  
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, 2 * Math.PI);
        ctx.fill();
        ctx.stroke();
      }
    }
  }
  
