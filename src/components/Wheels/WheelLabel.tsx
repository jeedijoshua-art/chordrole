import React from 'react';

interface WheelLabelProps {
  label: string;
  startAngle: number;
  endAngle: number;
  innerRadius: number;
  outerRadius: number;
  cx: number;
  cy: number;
}

export const WheelLabel: React.FC<WheelLabelProps> = ({
  label,
  startAngle,
  endAngle,
  innerRadius,
  outerRadius,
  cx,
  cy
}) => {
  // Calculate center of the wedge for the text
  const midAngle = startAngle + (endAngle - startAngle) / 2;
  const midRadius = innerRadius + (outerRadius - innerRadius) / 2;
  
  // SVG coordinates: -90 degrees is top
  const angleInRadians = (midAngle - 90) * Math.PI / 180.0;
  const x = cx + (midRadius * Math.cos(angleInRadians));
  const y = cy + (midRadius * Math.sin(angleInRadians));

  return (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      dominantBaseline="middle"
      fill="rgba(255, 255, 255, 0.9)"
      className="font-light tracking-wider select-none pointer-events-none drop-shadow-sm transition-all duration-300 group-hover:fill-white group-hover:drop-shadow-[0_0_8px_rgba(6,182,212,0.8)]"
      style={{
        fontSize: label.length > 3 ? '15px' : '18px',
      }}
    >
      {label}
    </text>
  );
};
