export function pointInsideCircle(px: number, py: number, cx: number, cy: number, radius: number): boolean {
  const dx = px - cx;
  const dy = py - cy;
  return (dx * dx + dy * dy) <= (radius * radius);
}

export function calculateAngle(px: number, py: number, cx: number, cy: number): number {
  // SVG coordinates have +y going down.
  // We want 0 degrees to be at the top (-y).
  // Math.atan2(y, x) gives angle from +x axis.
  // We offset it so that top is 0.
  
  const dx = px - cx;
  const dy = py - cy;
  
  // Angle in radians from top
  let angle = Math.atan2(dy, dx) * (180 / Math.PI);
  
  // atan2 gives [-180, 180], where 0 is right.
  // We want 0 to be top.
  // So add 90.
  angle += 90;
  
  if (angle < 0) {
    angle += 360;
  }
  
  return angle;
}

export function angleToSegment(angle: number, totalSegments: number): number {
  const degreesPerSegment = 360 / totalSegments;
  // Segment 0 is from 0 to degreesPerSegment.
  return Math.floor(angle / degreesPerSegment);
}
