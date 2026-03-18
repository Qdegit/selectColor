'use client';

import { useState, useRef, useEffect } from 'react';
import { hexToHsl, hslToHex, getBestComplementaryColor } from '@/lib/utils';

interface ColorWheelProps {
  color1: string;
  color2: string;
  mode: 'free' | 'recommended';
  onChange: (color1: string, color2: string) => void;
}

export function ColorWheel({ color1, color2, mode, onChange }: ColorWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDragging, setIsDragging] = useState<1 | 2 | null>(null);
  const size = 280;
  const center = size / 2;
  const radius = center - 20;

  const drawWheel = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, size, size);

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const dx = x - center;
        const dy = y - center;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist <= radius) {
          let hue = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
          if (hue < 0) hue += 360;
          const saturation = (dist / radius) * 100;
          const lightness = 50;
          
          ctx.fillStyle = hslToHex(hue, saturation, lightness);
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }

    ctx.beginPath();
    ctx.arc(center, center, radius, 0, 2 * Math.PI);
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 2;
    ctx.stroke();

    const hsl1 = hexToHsl(color1);
    const angle1 = (hsl1.h - 90) * (Math.PI / 180);
    const dist1 = (hsl1.s / 100) * radius;
    const x1 = center + Math.cos(angle1) * dist1;
    const y1 = center + Math.sin(angle1) * dist1;

    ctx.beginPath();
    ctx.arc(x1, y1, 14, 0, 2 * Math.PI);
    ctx.fillStyle = color1;
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = '#00000030';
    ctx.lineWidth = 1;
    ctx.stroke();

    const hsl2 = hexToHsl(color2);
    const angle2 = (hsl2.h - 90) * (Math.PI / 180);
    const dist2 = (hsl2.s / 100) * radius;
    const x2 = center + Math.cos(angle2) * dist2;
    const y2 = center + Math.sin(angle2) * dist2;

    ctx.beginPath();
    ctx.arc(x2, y2, 14, 0, 2 * Math.PI);
    ctx.fillStyle = color2;
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = '#00000030';
    ctx.lineWidth = 1;
    ctx.stroke();

    if (mode === 'recommended') {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = '#ffffff80';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  };

  useEffect(() => {
    drawWheel();
  }, [color1, color2]); // eslint-disable-line react-hooks/exhaustive-deps

  const getColorFromPosition = (x: number, y: number) => {
    const dx = x - center;
    const dy = y - center;
    const dist = Math.min(Math.sqrt(dx * dx + dy * dy), radius);
    let hue = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
    if (hue < 0) hue += 360;
    const saturation = (dist / radius) * 100;
    return hslToHex(hue, saturation, 50);
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const hsl1 = hexToHsl(color1);
    const angle1 = (hsl1.h - 90) * (Math.PI / 180);
    const dist1 = (hsl1.s / 100) * radius;
    const x1 = center + Math.cos(angle1) * dist1;
    const y1 = center + Math.sin(angle1) * dist1;
    
    const distTo1 = Math.sqrt((x - x1) ** 2 + (y - y1) ** 2);
    
    const hsl2 = hexToHsl(color2);
    const angle2 = (hsl2.h - 90) * (Math.PI / 180);
    const dist2 = (hsl2.s / 100) * radius;
    const x2 = center + Math.cos(angle2) * dist2;
    const y2 = center + Math.sin(angle2) * dist2;
    
    const distTo2 = Math.sqrt((x - x2) ** 2 + (y - y2) ** 2);
    
    if (distTo1 < 20) {
      setIsDragging(1);
    } else if (distTo2 < 20 && mode === 'free') {
      setIsDragging(2);
    } else if (mode === 'free') {
      const newColor = getColorFromPosition(x, y);
      setIsDragging(1);
      onChange(newColor, color2);
    } else {
      const newColor1 = getColorFromPosition(x, y);
      const newColor2 = getBestComplementaryColor(newColor1);
      setIsDragging(1);
      onChange(newColor1, newColor2);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging) return;
    
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    if (mode === 'free') {
      const newColor = getColorFromPosition(x, y);
      if (isDragging === 1) {
        onChange(newColor, color2);
      } else {
        onChange(color1, newColor);
      }
    } else {
      if (isDragging === 1) {
        const newColor1 = getColorFromPosition(x, y);
        const newColor2 = getBestComplementaryColor(newColor1);
        onChange(newColor1, newColor2);
      }
    }
  };

  const handleMouseUp = () => {
    setIsDragging(null);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className="cursor-crosshair rounded-full shadow-lg"
      />
      <div className="flex gap-4">
        <div className="flex items-center gap-2">
          <div
            className="w-10 h-10 rounded-full border-2 border-white shadow-md"
            style={{ backgroundColor: color1 }}
          />
          <span className="font-mono text-sm">{color1.toUpperCase()}</span>
        </div>
        <div className="flex items-center gap-2">
          <div
            className="w-10 h-10 rounded-full border-2 border-white shadow-md"
            style={{ backgroundColor: color2 }}
          />
          <span className="font-mono text-sm">{color2.toUpperCase()}</span>
        </div>
      </div>
    </div>
  );
}
