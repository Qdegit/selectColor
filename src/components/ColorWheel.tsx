'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { hexToHSL, hslToHex, getAllHarmonies, ColorHarmony } from '@/lib/services/colorService';

interface ColorWheelProps {
  selectedColor: string;
  onColorChange: (color: string) => void;
  secondaryColor?: string;
  onSecondaryColorChange?: (color: string) => void;
  size?: number;
  className?: string;
}

export function ColorWheel({
  selectedColor,
  onColorChange,
  secondaryColor,
  onSecondaryColorChange,
  size = 280,
  className
}: ColorWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isDraggingSecondary, setIsDraggingSecondary] = useState(false);
  const [lightness, setLightness] = useState(50);

  // 绘制色轮
  const drawWheel = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const centerX = size / 2;
    const centerY = size / 2;
    const radius = size / 2 - 10;

    // 清空画布
    ctx.clearRect(0, 0, size, size);

    // 绘制色轮
    for (let angle = 0; angle < 360; angle++) {
      const startAngle = (angle - 90) * Math.PI / 180;
      const endAngle = (angle - 89) * Math.PI / 180;

      for (let r = 0; r < radius; r++) {
        const saturation = (r / radius) * 100;
        const hue = angle;
        const color = hslToHex(hue, saturation, lightness);

        ctx.beginPath();
        ctx.arc(centerX, centerY, r, startAngle, endAngle);
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    // 绘制中心白色区域（低饱和度）
    ctx.beginPath();
    ctx.arc(centerX, centerY, 8, 0, Math.PI * 2);
    ctx.fillStyle = hslToHex(0, 0, lightness);
    ctx.fill();
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 1;
    ctx.stroke();
  }, [size, lightness]);

  // 获取色轮上的位置对应的颜色
  const getColorFromPosition = useCallback((clientX: number, clientY: number): { color: string; angle: number; distance: number } | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    const rect = canvas.getBoundingClientRect();
    const centerX = size / 2;
    const centerY = size / 2;
    const radius = size / 2 - 10;

    const x = clientX - rect.left - centerX;
    const y = clientY - rect.top - centerY;

    const distance = Math.sqrt(x * x + y * y);
    if (distance > radius) return null;

    let angle = Math.atan2(y, x) * 180 / Math.PI + 90;
    if (angle < 0) angle += 360;

    const saturation = (distance / radius) * 100;
    const color = hslToHex(angle, saturation, lightness);

    return { color, angle, distance: distance / radius };
  }, [size, lightness]);

  // 获取颜色在色轮上的位置
  const getPositionFromColor = useCallback((color: string): { x: number; y: number } | null => {
    const hsl = hexToHSL(color);
    const centerX = size / 2;
    const centerY = size / 2;
    const radius = size / 2 - 10;

    const angleRad = (hsl.h - 90) * Math.PI / 180;
    const distance = (hsl.s / 100) * radius;

    const x = centerX + Math.cos(angleRad) * distance;
    const y = centerY + Math.sin(angleRad) * distance;

    return { x, y };
  }, [size]);

  // 处理鼠标/触摸事件
  const handleStart = (e: React.MouseEvent | React.TouchEvent, isSecondary: boolean = false) => {
    e.preventDefault();
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;

    const result = getColorFromPosition(clientX, clientY);
    if (result) {
      if (isSecondary && onSecondaryColorChange) {
        setIsDraggingSecondary(true);
        onSecondaryColorChange(result.color);
      } else {
        setIsDragging(true);
        onColorChange(result.color);
      }
    }
  };

  const handleMove = useCallback((e: MouseEvent | TouchEvent) => {
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    const result = getColorFromPosition(clientX, clientY);
    if (result) {
      if (isDraggingSecondary && onSecondaryColorChange) {
        onSecondaryColorChange(result.color);
      } else if (isDragging) {
        onColorChange(result.color);
      }
    }
  }, [isDragging, isDraggingSecondary, getColorFromPosition, onColorChange, onSecondaryColorChange]);

  const handleEnd = useCallback(() => {
    setIsDragging(false);
    setIsDraggingSecondary(false);
  }, []);

  // 添加/移除事件监听
  useEffect(() => {
    if (isDragging || isDraggingSecondary) {
      window.addEventListener('mousemove', handleMove);
      window.addEventListener('mouseup', handleEnd);
      window.addEventListener('touchmove', handleMove);
      window.addEventListener('touchend', handleEnd);

      return () => {
        window.removeEventListener('mousemove', handleMove);
        window.removeEventListener('mouseup', handleEnd);
        window.removeEventListener('touchmove', handleMove);
        window.removeEventListener('touchend', handleEnd);
      };
    }
  }, [isDragging, isDraggingSecondary, handleMove, handleEnd]);

  // 绘制色轮和标记点
  useEffect(() => {
    drawWheel();

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 绘制主颜色选择点
    const primaryPos = getPositionFromColor(selectedColor);
    if (primaryPos) {
      ctx.beginPath();
      ctx.arc(primaryPos.x, primaryPos.y, 8, 0, Math.PI * 2);
      ctx.fillStyle = selectedColor;
      ctx.fill();
      ctx.strokeStyle = 'white';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,0,0.3)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // 绘制次颜色选择点
    if (secondaryColor) {
      const secondaryPos = getPositionFromColor(secondaryColor);
      if (secondaryPos) {
        ctx.beginPath();
        ctx.arc(secondaryPos.x, secondaryPos.y, 8, 0, Math.PI * 2);
        ctx.fillStyle = secondaryColor;
        ctx.fill();
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.strokeStyle = 'rgba(0,0,0,0.3)';
        ctx.lineWidth = 1;
        ctx.stroke();

        // 绘制连接线
        if (primaryPos) {
          ctx.beginPath();
          ctx.moveTo(primaryPos.x, primaryPos.y);
          ctx.lineTo(secondaryPos.x, secondaryPos.y);
          ctx.strokeStyle = 'rgba(0,0,0,0.2)';
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 5]);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }
    }
  }, [selectedColor, secondaryColor, drawWheel, getPositionFromColor]);

  return (
    <div className={cn("flex flex-col items-center gap-4", className)}>
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={size}
          height={size}
          className="cursor-crosshair rounded-full shadow-lg"
          onMouseDown={(e) => handleStart(e, false)}
          onContextMenu={(e) => {
            e.preventDefault();
            if (onSecondaryColorChange) {
              handleStart(e, true);
            }
          }}
          onTouchStart={(e) => handleStart(e, false)}
        />
        <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 text-xs text-muted-foreground">
          左键选择主色，右键选择次色
        </div>
      </div>

      {/* 明度滑块 */}
      <div className="w-full max-w-[200px] space-y-2">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>暗</span>
          <span>明度</span>
          <span>亮</span>
        </div>
        <input
          type="range"
          min="10"
          max="90"
          value={lightness}
          onChange={(e) => setLightness(Number(e.target.value))}
          className="w-full h-2 bg-gradient-to-r from-black via-gray-500 to-white rounded-lg appearance-none cursor-pointer"
          style={{
            background: `linear-gradient(to right, #000, ${hslToHex(hexToHSL(selectedColor).h, hexToHSL(selectedColor).s, 50)}, #fff)`
          }}
        />
      </div>
    </div>
  );
}

// 配色方案推荐组件
interface HarmonyRecommendationsProps {
  baseColor: string;
  onSelectHarmony: (colors: string[]) => void;
  className?: string;
}

export function HarmonyRecommendations({ baseColor, onSelectHarmony, className }: HarmonyRecommendationsProps) {
  const [harmonies, setHarmonies] = useState<ColorHarmony[]>([]);

  useEffect(() => {
    setHarmonies(getAllHarmonies(baseColor));
  }, [baseColor]);

  return (
    <div className={cn("space-y-3", className)}>
      <h3 className="text-sm font-medium text-muted-foreground">推荐配色方案</h3>
      <div className="grid grid-cols-1 gap-2">
        {harmonies.map((harmony) => (
          <button
            key={harmony.type}
            onClick={() => onSelectHarmony(harmony.colors)}
            className="flex items-center gap-3 p-2 rounded-lg border border-border hover:bg-muted/50 transition-colors text-left"
          >
            <div className="flex -space-x-1">
              {harmony.colors.map((color, idx) => (
                <div
                  key={idx}
                  className="w-6 h-6 rounded-full border-2 border-white shadow-sm"
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium truncate">{harmony.name}</div>
              <div className="text-xs text-muted-foreground truncate">{harmony.description}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

// 颜色预览组件
interface ColorPreviewProps {
  primaryColor: string;
  secondaryColor?: string;
  className?: string;
}

export function ColorPreview({ primaryColor, secondaryColor, className }: ColorPreviewProps) {
  const hsl1 = hexToHSL(primaryColor);
  const hsl2 = secondaryColor ? hexToHSL(secondaryColor) : null;

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex gap-4">
        {/* 主色 */}
        <div className="flex-1 space-y-2">
          <div className="text-xs text-muted-foreground text-center">主色</div>
          <div
            className="h-16 rounded-xl shadow-md border-2 border-white"
            style={{ backgroundColor: primaryColor }}
          />
          <div className="text-center font-mono text-xs">{primaryColor}</div>
          <div className="text-xs text-muted-foreground text-center">
            H:{Math.round(hsl1.h)}° S:{Math.round(hsl1.s)}% L:{Math.round(hsl1.l)}%
          </div>
        </div>

        {/* 次色 */}
        {secondaryColor && (
          <div className="flex-1 space-y-2">
            <div className="text-xs text-muted-foreground text-center">次色</div>
            <div
              className="h-16 rounded-xl shadow-md border-2 border-white"
              style={{ backgroundColor: secondaryColor }}
            />
            <div className="text-center font-mono text-xs">{secondaryColor}</div>
            {hsl2 && (
              <div className="text-xs text-muted-foreground text-center">
                H:{Math.round(hsl2.h)}° S:{Math.round(hsl2.s)}% L:{Math.round(hsl2.l)}%
              </div>
            )}
          </div>
        )}
      </div>

      {/* 渐变预览 */}
      {secondaryColor && (
        <div className="space-y-2">
          <div className="text-xs text-muted-foreground text-center">渐变效果</div>
          <div
            className="h-12 rounded-xl shadow-md"
            style={{
              background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`
            }}
          />
        </div>
      )}
    </div>
  );
}
