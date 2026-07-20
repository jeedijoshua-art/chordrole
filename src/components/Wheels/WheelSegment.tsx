import React from 'react';

interface WheelSegmentProps {
  startAngle: number;
  endAngle: number;
  innerRadius: number;
  outerRadius: number;
  label: string;
  cx: number;
  cy: number;
}

// Convert polar coordinates to Cartesian coordinates
function polarToCartesian(centerX: number, centerY: number, radius: number, angleInDegrees: number) {
  // SVG coordinates: -90 degrees is top
  const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
  return {
    x: centerX + (radius * Math.cos(angleInRadians)),
    y: centerY + (radius * Math.sin(angleInRadians))
  };
}

function describeArc(x: number, y: number, innerRadius: number, outerRadius: number, startAngle: number, endAngle: number) {
  const startOuter = polarToCartesian(x, y, outerRadius, endAngle);
  const endOuter = polarToCartesian(x, y, outerRadius, startAngle);
  
  const startInner = polarToCartesian(x, y, innerRadius, endAngle);
  const endInner = polarToCartesian(x, y, innerRadius, startAngle);

  const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";

  const d = [
    "M", startOuter.x, startOuter.y,
    "A", outerRadius, outerRadius, 0, largeArcFlag, 0, endOuter.x, endOuter.y,
    "L", endInner.x, endInner.y,
    "A", innerRadius, innerRadius, 0, largeArcFlag, 1, startInner.x, startInner.y,
    "Z"
  ].join(" ");

  return d;
}

export const WheelSegment = React.forwardRef<SVGPathElement, WheelSegmentProps>(({
  startAngle,
  endAngle,
  innerRadius,
  outerRadius,
  cx,
  cy
}, ref) => {
  // Add a small gap between segments
  const gap = 1.5;
  const pathData = describeArc(cx, cy, innerRadius, outerRadius, startAngle + gap, endAngle - gap);

  return (
    <path
      ref={ref}
      d={pathData}
      fill="rgba(15, 23, 42, 0.45)" // slate-900 with transparency
      stroke="rgba(6, 182, 212, 0.3)" // cyan-500 edge
      strokeWidth="1.5"
      className="transition-all duration-300 hover:fill-[rgba(6,182,212,0.25)] hover:stroke-[rgba(6,182,212,0.9)] cursor-pointer drop-shadow-[0_0_8px_rgba(6,182,212,0.1)] hover:drop-shadow-[0_0_12px_rgba(6,182,212,0.4)]"
    />
  );
});
