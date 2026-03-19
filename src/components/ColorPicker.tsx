'use client';

import React, { useState, useEffect } from 'react';
import { ColorWheel, HarmonyRecommendations, ColorPreview } from './ColorWheel';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { 
  getAllHarmonies, 
  generateHarmonyColors, 
  hexToHSL, 
  hslToHex,
  HarmonyType 
} from '@/lib/services/colorService';
import { 
  Palette, 
  Sparkles, 
  Shuffle, 
  Check, 
  Plus,
  Trash2,
  RefreshCw
} from 'lucide-react';

export type SelectionMode = 'free' | 'recommend';

interface ColorPickerProps {
  colors: string[];
  onColorsChange: (colors: string[]) => void;
  maxColors?: number;
  className?: string;
}

export function ColorPicker({ 
  colors, 
  onColorsChange, 
  maxColors = 8,
  className 
}: ColorPickerProps) {
  const [mode, setMode] = useState<SelectionMode>('free');
  const [primaryColor, setPrimaryColor] = useState(colors[0] || '#5135FF');
  const [secondaryColor, setSecondaryColor] = useState(colors[1] || '#FF5828');
  const [selectedHarmony, setSelectedHarmony] = useState<HarmonyType>('complementary');
  const [recommendedColors, setRecommendedColors] = useState<string[]>([]);

  // 当主色变化时，更新推荐颜色
  useEffect(() => {
    if (mode === 'recommend') {
      const harmonyColors = generateHarmonyColors(primaryColor, selectedHarmony);
      setRecommendedColors(harmonyColors);
      
      // 自动更新颜色列表
      const newColors = [primaryColor, ...harmonyColors.slice(1)];
      onColorsChange(newColors.slice(0, maxColors));
    }
  }, [primaryColor, selectedHarmony, mode]);

  // 当切换到自由模式时，同步当前颜色
  useEffect(() => {
    if (mode === 'free') {
      setPrimaryColor(colors[0] || '#5135FF');
      setSecondaryColor(colors[1] || '#FF5828');
    }
  }, [mode, colors]);

  // 处理主色变化
  const handlePrimaryColorChange = (color: string) => {
    setPrimaryColor(color);
    if (mode === 'free') {
      const newColors = [color, secondaryColor, ...colors.slice(2)];
      onColorsChange(newColors.slice(0, maxColors));
    }
  };

  // 处理次色变化
  const handleSecondaryColorChange = (color: string) => {
    setSecondaryColor(color);
    if (mode === 'free') {
      const newColors = [primaryColor, color, ...colors.slice(2)];
      onColorsChange(newColors.slice(0, maxColors));
    }
  };

  // 处理配色方案选择
  const handleHarmonySelect = (harmonyColors: string[]) => {
    onColorsChange(harmonyColors.slice(0, maxColors));
  };

  // 随机颜色
  const handleRandomColors = () => {
    const randomColor = () => '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0').toUpperCase();
    const newPrimary = randomColor();
    const newSecondary = randomColor();
    setPrimaryColor(newPrimary);
    setSecondaryColor(newSecondary);
    onColorsChange([newPrimary, newSecondary, ...colors.slice(2)].slice(0, maxColors));
  };

  // 添加颜色
  const handleAddColor = () => {
    if (colors.length < maxColors) {
      const newColor = secondaryColor || primaryColor;
      onColorsChange([...colors, newColor]);
    }
  };

  // 移除颜色
  const handleRemoveColor = (index: number) => {
    if (colors.length > 2) {
      const newColors = colors.filter((_, i) => i !== index);
      onColorsChange(newColors);
    }
  };

  // 更新特定索引的颜色
  const handleColorChange = (index: number, color: string) => {
    const newColors = [...colors];
    newColors[index] = color;
    onColorsChange(newColors);
    
    if (index === 0) setPrimaryColor(color);
    if (index === 1) setSecondaryColor(color);
  };

  const harmonies = getAllHarmonies(primaryColor);

  return (
    <div className={cn("space-y-6", className)}>
      {/* 模式切换 */}
      <Tabs value={mode} onValueChange={(v) => setMode(v as SelectionMode)} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="free" className="flex items-center gap-2">
            <Palette className="w-4 h-4" />
            自由选择
          </TabsTrigger>
          <TabsTrigger value="recommend" className="flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            推荐选择
          </TabsTrigger>
        </TabsList>

        {/* 自由选择模式 */}
        <TabsContent value="free" className="space-y-4 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* 色轮 */}
            <div className="flex justify-center">
              <ColorWheel
                selectedColor={primaryColor}
                onColorChange={handlePrimaryColorChange}
                secondaryColor={secondaryColor}
                onSecondaryColorChange={handleSecondaryColorChange}
                size={240}
              />
            </div>

            {/* 颜色预览和编辑 */}
            <div className="space-y-4">
              <ColorPreview 
                primaryColor={primaryColor} 
                secondaryColor={secondaryColor} 
              />
              
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleRandomColors}
                  className="flex-1"
                >
                  <Shuffle className="w-4 h-4 mr-2" />
                  随机颜色
                </Button>
              </div>
            </div>
          </div>

          {/* 颜色列表 */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">颜色列表</span>
              <span className="text-xs text-muted-foreground">{colors.length}/{maxColors}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {colors.map((color, index) => (
                <div 
                  key={index} 
                  className={cn(
                    "group relative flex items-center gap-2 p-2 rounded-lg border transition-all",
                    index === 0 ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
                  )}
                >
                  <div className="relative">
                    <Input
                      type="color"
                      value={color}
                      onChange={(e) => handleColorChange(index, e.target.value)}
                      className="w-10 h-10 p-1 rounded-lg cursor-pointer"
                    />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-mono text-xs">{color}</span>
                    <span className="text-xs text-muted-foreground">
                      {index === 0 ? '主色' : index === 1 ? '次色' : `颜色 ${index + 1}`}
                    </span>
                  </div>
                  {colors.length > 2 && (
                    <button
                      onClick={() => handleRemoveColor(index)}
                      className="opacity-0 group-hover:opacity-100 p-1 text-muted-foreground hover:text-destructive transition-opacity"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
              {colors.length < maxColors && (
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleAddColor}
                  className="h-[60px] w-[60px] border-dashed"
                >
                  <Plus className="w-5 h-5" />
                </Button>
              )}
            </div>
          </div>
        </TabsContent>

        {/* 推荐选择模式 */}
        <TabsContent value="recommend" className="space-y-4 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* 色轮 - 只选择主色 */}
            <div className="flex flex-col items-center gap-4">
              <ColorWheel
                selectedColor={primaryColor}
                onColorChange={setPrimaryColor}
                size={240}
              />
              <div className="text-center">
                <div className="text-sm font-medium">选择主色</div>
                <div className="text-xs text-muted-foreground">系统将为您推荐配色方案</div>
              </div>
            </div>

            {/* 配色方案选择 */}
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">配色方案类型</label>
                <div className="grid grid-cols-2 gap-2">
                  {harmonies.map((harmony) => (
                    <button
                      key={harmony.type}
                      onClick={() => setSelectedHarmony(harmony.type)}
                      className={cn(
                        "p-3 rounded-lg border text-left transition-all",
                        selectedHarmony === harmony.type 
                          ? "border-primary bg-primary/5 ring-1 ring-primary" 
                          : "border-border hover:border-primary/50"
                      )}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <div className="flex -space-x-1">
                          {harmony.colors.slice(0, 3).map((color, idx) => (
                            <div
                              key={idx}
                              className="w-4 h-4 rounded-full border border-white"
                              style={{ backgroundColor: color }}
                            />
                          ))}
                        </div>
                        <span className="text-sm font-medium">{harmony.name}</span>
                        {selectedHarmony === harmony.type && (
                          <Check className="w-4 h-4 text-primary ml-auto" />
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">{harmony.description}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* 当前推荐颜色预览 */}
              <div className="space-y-2">
                <label className="text-sm font-medium">推荐颜色</label>
                <div className="flex flex-wrap gap-2">
                  {recommendedColors.map((color, index) => (
                    <div
                      key={index}
                      className="flex flex-col items-center gap-1"
                    >
                      <div
                        className="w-12 h-12 rounded-xl shadow-md border-2 border-white"
                        style={{ backgroundColor: color }}
                      />
                      <span className="text-xs font-mono">{color}</span>
                      <span className="text-xs text-muted-foreground">
                        {index === 0 ? '主色' : `推荐 ${index}`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
