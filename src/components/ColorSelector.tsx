'use client';

import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { ColorWheel } from './ColorWheel';
import { getBestComplementaryColor } from '@/lib/utils';
import { RefreshCw, Palette, Sparkles } from 'lucide-react';

interface ColorSelectorProps {
  colors: string[];
  onChange: (colors: string[]) => void;
}

export function ColorSelector({ colors, onChange }: ColorSelectorProps) {
  const [mode, setMode] = useState<'free' | 'recommended'>('free');

  const handleColorChange = useCallback((newColor1: string, newColor2: string) => {
    onChange([newColor1, newColor2, ...colors.slice(2)]);
  }, [colors, onChange]);

  const handleModeChange = useCallback((newMode: 'free' | 'recommended') => {
    setMode(newMode);
    if (newMode === 'recommended') {
      const recommendedColor = getBestComplementaryColor(colors[0]);
      handleColorChange(colors[0], recommendedColor);
    }
  }, [colors, handleColorChange]);

  const randomizeColors = useCallback(() => {
    const randomHex = () => '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
    const newColor1 = randomHex();
    if (mode === 'recommended') {
      handleColorChange(newColor1, getBestComplementaryColor(newColor1));
    } else {
      handleColorChange(newColor1, randomHex());
    }
  }, [mode, handleColorChange]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-2 border-b border-border">
        <div className="flex items-center gap-2">
          <Palette className="w-5 h-5 text-primary" />
          <h2 className="font-display font-semibold text-lg">Color Wheel</h2>
        </div>
      </div>

      <div className="flex gap-2">
        <Button
          variant={mode === 'free' ? 'default' : 'outline'}
          onClick={() => handleModeChange('free')}
          className="flex-1"
        >
          <Palette className="w-4 h-4 mr-2" />
          Free Mode
        </Button>
        <Button
          variant={mode === 'recommended' ? 'default' : 'outline'}
          onClick={() => handleModeChange('recommended')}
          className="flex-1"
        >
          <Sparkles className="w-4 h-4 mr-2" />
          Recommended
        </Button>
      </div>

      <div className="flex justify-center">
        <ColorWheel
          color1={colors[0]}
          color2={colors[1]}
          mode={mode}
          onChange={handleColorChange}
        />
      </div>

      <div className="flex justify-center">
        <Button variant="outline" onClick={randomizeColors} className="w-full">
          <RefreshCw className="w-4 h-4 mr-2" />
          Randomize Colors
        </Button>
      </div>

      <div className="p-4 bg-muted/30 rounded-lg border border-border">
        <p className="text-sm text-muted-foreground">
          {mode === 'free' 
            ? 'Free Mode: Drag either color marker to select any two colors independently.'
            : 'Recommended Mode: Drag the first color marker, and the system will automatically recommend the best complementary color for you.'}
        </p>
      </div>
    </div>
  );
}
