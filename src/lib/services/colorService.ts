/**
 * 色彩服务 - 提供色彩转换、色彩理论算法和配色推荐功能
 */

export type HarmonyType = 'complementary' | 'analogous' | 'triadic' | 'split-complementary' | 'tetradic' | 'monochromatic';

export interface ColorHarmony {
  type: HarmonyType;
  name: string;
  description: string;
  colors: string[];
}

/**
 * 将十六进制颜色转换为HSL对象
 */
export function hexToHSL(hex: string): { h: number; s: number; l: number } {
  let r = parseInt(hex.slice(1, 3), 16) / 255;
  let g = parseInt(hex.slice(3, 5), 16) / 255;
  let b = parseInt(hex.slice(5, 7), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }

  return { h: h * 360, s: s * 100, l: l * 100 };
}

/**
 * 将HSL对象转换为十六进制颜色
 */
export function hslToHex(h: number, s: number, l: number): string {
  h = h % 360;
  if (h < 0) h += 360;
  s = Math.max(0, Math.min(100, s));
  l = Math.max(0, Math.min(100, l));

  const sNorm = s / 100;
  const lNorm = l / 100;

  const c = (1 - Math.abs(2 * lNorm - 1)) * sNorm;
  const x = c * (1 - Math.abs((h / 60) % 2 - 1));
  const m = lNorm - c / 2;

  let r = 0, g = 0, b = 0;

  if (h < 60) { r = c; g = x; b = 0; }
  else if (h < 120) { r = x; g = c; b = 0; }
  else if (h < 180) { r = 0; g = c; b = x; }
  else if (h < 240) { r = 0; g = x; b = c; }
  else if (h < 300) { r = x; g = 0; b = c; }
  else { r = c; g = 0; b = x; }

  const toHex = (n: number) => {
    const hex = Math.round((n + m) * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

/**
 * 将十六进制颜色转换为RGB对象
 */
export function hexToRGB(hex: string): { r: number; g: number; b: number } {
  return {
    r: parseInt(hex.slice(1, 3), 16),
    g: parseInt(hex.slice(3, 5), 16),
    b: parseInt(hex.slice(5, 7), 16)
  };
}

/**
 * 将RGB对象转换为十六进制颜色
 */
export function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => {
    const hex = Math.max(0, Math.min(255, Math.round(n))).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

/**
 * 根据角度和距离计算色轮上的颜色
 */
export function getColorOnWheel(centerColor: string, angleOffset: number, saturationOffset: number = 0, lightnessOffset: number = 0): string {
  const hsl = hexToHSL(centerColor);
  const newHue = (hsl.h + angleOffset) % 360;
  const newSaturation = Math.max(0, Math.min(100, hsl.s + saturationOffset));
  const newLightness = Math.max(0, Math.min(100, hsl.l + lightnessOffset));
  return hslToHex(newHue, newSaturation, newLightness);
}

/**
 * 生成互补色（色轮上相对的颜色，角度差180度）
 */
export function getComplementaryColors(baseColor: string): string[] {
  return [baseColor, getColorOnWheel(baseColor, 180)];
}

/**
 * 生成类似色（色轮上相邻的颜色，角度差±30度）
 */
export function getAnalogousColors(baseColor: string): string[] {
  return [
    getColorOnWheel(baseColor, -30),
    baseColor,
    getColorOnWheel(baseColor, 30)
  ];
}

/**
 * 生成三色搭配（色轮上等距的三种颜色，角度差120度）
 */
export function getTriadicColors(baseColor: string): string[] {
  return [
    baseColor,
    getColorOnWheel(baseColor, 120),
    getColorOnWheel(baseColor, 240)
  ];
}

/**
 * 生成分裂互补色（主色 + 互补色两侧的颜色）
 */
export function getSplitComplementaryColors(baseColor: string): string[] {
  return [
    baseColor,
    getColorOnWheel(baseColor, 150),
    getColorOnWheel(baseColor, 210)
  ];
}

/**
 * 生成四色搭配（矩形配色，角度差90度）
 */
export function getTetradicColors(baseColor: string): string[] {
  return [
    baseColor,
    getColorOnWheel(baseColor, 90),
    getColorOnWheel(baseColor, 180),
    getColorOnWheel(baseColor, 270)
  ];
}

/**
 * 生成单色系（同一色相的不同明度和饱和度）
 */
export function getMonochromaticColors(baseColor: string): string[] {
  const hsl = hexToHSL(baseColor);
  return [
    hslToHex(hsl.h, hsl.s, Math.max(20, hsl.l - 30)),
    hslToHex(hsl.h, Math.max(30, hsl.s - 20), hsl.l),
    baseColor,
    hslToHex(hsl.h, Math.min(100, hsl.s + 20), hsl.l),
    hslToHex(hsl.h, hsl.s, Math.min(80, hsl.l + 30))
  ];
}

/**
 * 根据配色类型生成和谐色彩
 */
export function generateHarmonyColors(baseColor: string, type: HarmonyType): string[] {
  switch (type) {
    case 'complementary':
      return getComplementaryColors(baseColor);
    case 'analogous':
      return getAnalogousColors(baseColor);
    case 'triadic':
      return getTriadicColors(baseColor);
    case 'split-complementary':
      return getSplitComplementaryColors(baseColor);
    case 'tetradic':
      return getTetradicColors(baseColor);
    case 'monochromatic':
      return getMonochromaticColors(baseColor);
    default:
      return [baseColor];
  }
}

/**
 * 获取所有配色方案
 */
export function getAllHarmonies(baseColor: string): ColorHarmony[] {
  return [
    {
      type: 'complementary',
      name: '互补色',
      description: '色轮上相对的颜色，产生强烈对比',
      colors: getComplementaryColors(baseColor)
    },
    {
      type: 'analogous',
      name: '类似色',
      description: '色轮上相邻的颜色，和谐柔和',
      colors: getAnalogousColors(baseColor)
    },
    {
      type: 'triadic',
      name: '三色搭配',
      description: '色轮上等距的三种颜色，平衡且丰富',
      colors: getTriadicColors(baseColor)
    },
    {
      type: 'split-complementary',
      name: '分裂互补色',
      description: '主色加互补色两侧，对比强烈但和谐',
      colors: getSplitComplementaryColors(baseColor)
    },
    {
      type: 'tetradic',
      name: '四色搭配',
      description: '色轮上矩形分布的四种颜色，丰富多彩',
      colors: getTetradicColors(baseColor)
    },
    {
      type: 'monochromatic',
      name: '单色系',
      description: '同一色相的不同明度和饱和度，简洁优雅',
      colors: getMonochromaticColors(baseColor)
    }
  ];
}

/**
 * 计算两种颜色之间的对比度（基于WCAG标准）
 */
export function getContrastRatio(color1: string, color2: string): number {
  const rgb1 = hexToRGB(color1);
  const rgb2 = hexToRGB(color2);

  const luminance = (r: number, g: number, b: number) => {
    const [rs, gs, bs] = [r, g, b].map(c => {
      c = c / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
  };

  const l1 = luminance(rgb1.r, rgb1.g, rgb1.b);
  const l2 = luminance(rgb2.r, rgb2.g, rgb2.b);

  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);

  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * 根据色轮位置获取颜色（用于色轮选择）
 * angle: 0-360度，从顶部开始顺时针
 * distance: 0-1，距离中心的距离（饱和度）
 */
export function getColorFromWheelPosition(angle: number, distance: number, lightness: number = 50): string {
  const hue = angle % 360;
  const saturation = Math.min(100, distance * 100);
  return hslToHex(hue, saturation, lightness);
}

/**
 * 判断颜色是冷色还是暖色
 */
export function isWarmColor(color: string): boolean {
  const hsl = hexToHSL(color);
  // 暖色范围：0-60度（红到黄）和 300-360度（紫红到红）
  return (hsl.h >= 0 && hsl.h <= 60) || (hsl.h >= 300 && hsl.h <= 360);
}

/**
 * 获取颜色的色温描述
 */
export function getColorTemperature(color: string): 'warm' | 'cool' | 'neutral' {
  const hsl = hexToHSL(color);
  if ((hsl.h >= 0 && hsl.h <= 60) || (hsl.h >= 300 && hsl.h <= 360)) {
    return 'warm';
  } else if (hsl.h >= 120 && hsl.h <= 240) {
    return 'cool';
  }
  return 'neutral';
}
