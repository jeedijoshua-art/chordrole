import React, { useRef } from 'react';
import { WheelSegment } from './WheelSegment';
import { WheelLabel } from './WheelLabel';
import { useWheelInteraction } from '../../hooks/useWheelInteraction';
import type { CursorState } from '../../hooks/useGestureCursor';

interface MusicWheelProps {
  labels: string[];
  size?: number;
  cursorStateRef?: React.RefObject<CursorState>;
  onChange?: (index: number | null) => void;
}

export const MusicWheel: React.FC<MusicWheelProps> = ({ labels, size = 400, cursorStateRef, onChange }) => {
  const cx = size / 2;
  const cy = size / 2;
  const outerRadius = size / 2 - 10;
  const innerRadius = size * 0.22; // Hub size
  const degreesPerSegment = 360 / labels.length;

  const svgRef = useRef<SVGSVGElement>(null);
  const segmentRefs = useRef<(SVGPathElement | null)[]>([]);
  const centerTextRef = useRef<SVGTextElement>(null);

  // Initialize refs array
  if (segmentRefs.current.length !== labels.length) {
    segmentRefs.current = Array(labels.length).fill(null);
  }

  // Hook up the interaction if cursor is provided
  if (cursorStateRef) {
    useWheelInteraction({
      cursorStateRef,
      wheelRef: svgRef,
      segmentRefs,
      centerTextRef,
      labels,
      onChange
    });
  }

  return (
    <div 
      className="relative flex items-center justify-center rounded-full"
      style={{ width: size, height: size }}
    >
      {/* Background blur using HTML div behind the SVG for the glassmorphism frosted effect */}
      <div className="absolute inset-0 rounded-full backdrop-blur-[10px] bg-slate-900/40 shadow-[0_0_40px_rgba(6,182,212,0.15)] pointer-events-none" />
      
      <svg ref={svgRef} width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="relative z-10 overflow-visible drop-shadow-xl">
        <defs>
          {/* Subtle gradient for the center hub */}
          <radialGradient id="hubGradient" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
            <stop offset="0%" stopColor="rgba(30, 41, 59, 1)" />
            <stop offset="100%" stopColor="rgba(15, 23, 42, 1)" />
          </radialGradient>
        </defs>

        {labels.map((label, index) => {
          const startAngle = index * degreesPerSegment;
          const endAngle = startAngle + degreesPerSegment;
          return (
            <g key={label} className="group origin-center transition-transform duration-300 hover:scale-[1.02]">
              <WheelSegment
                ref={(el) => { segmentRefs.current[index] = el; }}
                startAngle={startAngle}
                endAngle={endAngle}
                innerRadius={innerRadius}
                outerRadius={outerRadius}
                label={label}
                cx={cx}
                cy={cy}
              />
              <WheelLabel
                label={label}
                startAngle={startAngle}
                endAngle={endAngle}
                innerRadius={innerRadius}
                outerRadius={outerRadius}
                cx={cx}
                cy={cy}
              />
            </g>
          );
        })}

        {/* Center Hub */}
        <circle 
          cx={cx} 
          cy={cy} 
          r={innerRadius - 4} 
          fill="url(#hubGradient)" 
          stroke="rgba(6, 182, 212, 0.4)"
          strokeWidth="2"
          className="drop-shadow-lg"
        />
        <circle 
          cx={cx} 
          cy={cy} 
          r={innerRadius - 12} 
          fill="none" 
          stroke="rgba(6, 182, 212, 0.15)"
          strokeWidth="1"
        />
        
        {/* Dynamic Center Text */}
        <text
          ref={centerTextRef}
          x={cx}
          y={cy}
          textAnchor="middle"
          dominantBaseline="middle"
          fill="white"
          className="font-light tracking-wider select-none pointer-events-none transition-all duration-300"
          style={{ fontSize: '20px', opacity: 0.5 }}
        >
          ---
        </text>
      </svg>
    </div>
  );
};
