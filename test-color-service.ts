/**
 * 色彩服务测试程序
 * 用于验证色彩转换和配色推荐算法的正确性
 */

import {
  hexToHSL,
  hslToHex,
  hexToRGB,
  rgbToHex,
  getComplementaryColors,
  getAnalogousColors,
  getTriadicColors,
  getSplitComplementaryColors,
  getTetradicColors,
  getMonochromaticColors,
  generateHarmonyColors,
  getAllHarmonies,
  getContrastRatio,
  getColorFromWheelPosition,
  isWarmColor,
  getColorTemperature,
  type HarmonyType
} from './src/lib/services/colorService';

// 测试工具函数
function assertEqual(actual: any, expected: any, message: string): boolean {
  const actualStr = JSON.stringify(actual);
  const expectedStr = JSON.stringify(expected);
  if (actualStr !== expectedStr) {
    console.error(`❌ FAILED: ${message}`);
    console.error(`   Expected: ${expectedStr}`);
    console.error(`   Actual:   ${actualStr}`);
    return false;
  }
  console.log(`✅ PASSED: ${message}`);
  return true;
}

function assertApprox(actual: number, expected: number, tolerance: number, message: string): boolean {
  if (Math.abs(actual - expected) > tolerance) {
    console.error(`❌ FAILED: ${message}`);
    console.error(`   Expected: ${expected} (±${tolerance})`);
    console.error(`   Actual:   ${actual}`);
    return false;
  }
  console.log(`✅ PASSED: ${message}`);
  return true;
}

function assertTrue(condition: boolean, message: string): boolean {
  if (!condition) {
    console.error(`❌ FAILED: ${message}`);
    return false;
  }
  console.log(`✅ PASSED: ${message}`);
  return true;
}

// 运行所有测试
async function runTests() {
  console.log('\n🎨 色彩服务测试程序\n');
  console.log('=' .repeat(50));
  
  let passed = 0;
  let failed = 0;

  // 测试1: 十六进制转HSL
  console.log('\n📌 测试: 十六进制转HSL');
  {
    const hsl = hexToHSL('#FF0000');
    if (assertApprox(hsl.h, 0, 1, '红色色相应为0°') &&
        assertApprox(hsl.s, 100, 1, '红色饱和度应为100%') &&
        assertApprox(hsl.l, 50, 1, '红色明度应为50%')) {
      passed++;
    } else {
      failed++;
    }
  }
  {
    const hsl = hexToHSL('#00FF00');
    if (assertApprox(hsl.h, 120, 1, '绿色色相应为120°') &&
        assertApprox(hsl.s, 100, 1, '绿色饱和度应为100%') &&
        assertApprox(hsl.l, 50, 1, '绿色明度应为50%')) {
      passed++;
    } else {
      failed++;
    }
  }
  {
    const hsl = hexToHSL('#0000FF');
    if (assertApprox(hsl.h, 240, 1, '蓝色色相应为240°') &&
        assertApprox(hsl.s, 100, 1, '蓝色饱和度应为100%') &&
        assertApprox(hsl.l, 50, 1, '蓝色明度应为50%')) {
      passed++;
    } else {
      failed++;
    }
  }

  // 测试2: HSL转十六进制
  console.log('\n📌 测试: HSL转十六进制');
  {
    const hex = hslToHex(0, 100, 50);
    if (assertEqual(hex, '#FF0000', 'HSL(0,100,50)应转为#FF0000')) passed++; else failed++;
  }
  {
    const hex = hslToHex(120, 100, 50);
    if (assertEqual(hex, '#00FF00', 'HSL(120,100,50)应转为#00FF00')) passed++; else failed++;
  }
  {
    const hex = hslToHex(240, 100, 50);
    if (assertEqual(hex, '#0000FF', 'HSL(240,100,50)应转为#0000FF')) passed++; else failed++;
  }

  // 测试3: 往返转换
  console.log('\n📌 测试: 往返转换');
  {
    const original = '#9C27B0';
    const hsl = hexToHSL(original);
    const converted = hslToHex(hsl.h, hsl.s, hsl.l);
    if (assertEqual(converted, original, '十六进制->HSL->十六进制应保持一致')) passed++; else failed++;
  }

  // 测试4: RGB转换
  console.log('\n📌 测试: RGB转换');
  {
    const rgb = hexToRGB('#FF5733');
    if (assertEqual(rgb.r, 255, '红色分量应为255') &&
        assertEqual(rgb.g, 87, '绿色分量应为87') &&
        assertEqual(rgb.b, 51, '蓝色分量应为51')) {
      passed++;
    } else {
      failed++;
    }
  }
  {
    const hex = rgbToHex(255, 87, 51);
    if (assertEqual(hex, '#FF5733', 'RGB(255,87,51)应转为#FF5733')) passed++; else failed++;
  }

  // 测试5: 互补色
  console.log('\n📌 测试: 互补色生成');
  {
    const colors = getComplementaryColors('#FF0000');
    if (assertEqual(colors.length, 2, '互补色应返回2种颜色') &&
        assertEqual(colors[0], '#FF0000', '第一个颜色应为主色')) {
      // 红色的互补色应该是青色(约180°)
      const hsl = hexToHSL(colors[1]);
      if (assertApprox(hsl.h, 180, 10, '红色的互补色色相应约为180°(青色)')) {
        passed++;
      } else {
        failed++;
      }
    } else {
      failed++;
    }
  }

  // 测试6: 类似色
  console.log('\n📌 测试: 类似色生成');
  {
    const colors = getAnalogousColors('#FF0000');
    if (assertEqual(colors.length, 3, '类似色应返回3种颜色')) passed++; else failed++;
    
    // 检查色相间隔（考虑色轮循环）
    const hsl0 = hexToHSL(colors[0]);
    const hsl1 = hexToHSL(colors[1]);
    const hsl2 = hexToHSL(colors[2]);
    
    // 计算色相间隔（考虑色轮360度循环）
    const hueDiff = (h1: number, h2: number) => {
      const diff = Math.abs(h1 - h2);
      return Math.min(diff, 360 - diff);
    };
    
    const diff1 = hueDiff(hsl1.h, hsl0.h);
    const diff2 = hueDiff(hsl2.h, hsl1.h);
    
    if (assertApprox(diff1, 30, 5, '相邻类似色色相间隔应约为30°') &&
        assertApprox(diff2, 30, 5, '相邻类似色色相间隔应约为30°')) {
      passed++;
    } else {
      failed++;
    }
  }

  // 测试7: 三色搭配
  console.log('\n📌 测试: 三色搭配生成');
  {
    const colors = getTriadicColors('#FF0000');
    if (assertEqual(colors.length, 3, '三色搭配应返回3种颜色')) passed++; else failed++;
    
    // 检查色相间隔
    const hsl0 = hexToHSL(colors[0]);
    const hsl1 = hexToHSL(colors[1]);
    const hsl2 = hexToHSL(colors[2]);
    
    const diff1 = (hsl1.h - hsl0.h + 360) % 360;
    const diff2 = (hsl2.h - hsl1.h + 360) % 360;
    
    if (assertApprox(diff1, 120, 5, '三色搭配色相间隔应约为120°') &&
        assertApprox(diff2, 120, 5, '三色搭配色相间隔应约为120°')) {
      passed++;
    } else {
      failed++;
    }
  }

  // 测试8: 分裂互补色
  console.log('\n📌 测试: 分裂互补色生成');
  {
    const colors = getSplitComplementaryColors('#FF0000');
    if (assertEqual(colors.length, 3, '分裂互补色应返回3种颜色')) passed++; else failed++;
  }

  // 测试9: 四色搭配
  console.log('\n📌 测试: 四色搭配生成');
  {
    const colors = getTetradicColors('#FF0000');
    if (assertEqual(colors.length, 4, '四色搭配应返回4种颜色')) passed++; else failed++;
    
    // 检查色相间隔
    const hues = colors.map(c => hexToHSL(c).h);
    const sortedHues = [...hues].sort((a, b) => a - b);
    
    if (assertApprox((sortedHues[1] - sortedHues[0] + 360) % 360, 90, 10, '四色搭配色相间隔应约为90°')) {
      passed++;
    } else {
      failed++;
    }
  }

  // 测试10: 单色系
  console.log('\n📌 测试: 单色系生成');
  {
    const colors = getMonochromaticColors('#FF0000');
    if (assertEqual(colors.length, 5, '单色系应返回5种颜色')) passed++; else failed++;
    
    // 检查所有颜色的色相是否相同
    const hues = colors.map(c => hexToHSL(c).h);
    const allSameHue = hues.every(h => Math.abs(h - hues[0]) < 5);
    if (assertTrue(allSameHue, '单色系所有颜色色相应基本相同')) passed++; else failed++;
  }

  // 测试11: 所有配色方案
  console.log('\n📌 测试: 获取所有配色方案');
  {
    const harmonies = getAllHarmonies('#5135FF');
    if (assertEqual(harmonies.length, 6, '应返回6种配色方案')) passed++; else failed++;
    
    const types = harmonies.map(h => h.type);
    const expectedTypes = ['complementary', 'analogous', 'triadic', 'split-complementary', 'tetradic', 'monochromatic'];
    if (assertEqual(types.sort(), expectedTypes.sort(), '应包含所有配色方案类型')) passed++; else failed++;
  }

  // 测试12: 对比度计算
  console.log('\n📌 测试: 对比度计算');
  {
    const contrast = getContrastRatio('#FFFFFF', '#000000');
    if (assertApprox(contrast, 21, 0.5, '黑白对比度应约为21:1')) passed++; else failed++;
  }
  {
    const contrast = getContrastRatio('#FFFFFF', '#FFFFFF');
    if (assertApprox(contrast, 1, 0.1, '相同颜色对比度应约为1:1')) passed++; else failed++;
  }

  // 测试13: 色温判断
  console.log('\n📌 测试: 色温判断');
  {
    if (assertEqual(isWarmColor('#FF0000'), true, '红色应为暖色')) passed++; else failed++;
    if (assertEqual(isWarmColor('#FF8C00'), true, '橙色应为暖色')) passed++; else failed++;
    if (assertEqual(isWarmColor('#0000FF'), false, '蓝色应为冷色')) passed++; else failed++;
    if (assertEqual(isWarmColor('#00CED1'), false, '青色应为冷色')) passed++; else failed++;
  }
  {
    if (assertEqual(getColorTemperature('#FF0000'), 'warm', '红色色温应为warm')) passed++; else failed++;
    if (assertEqual(getColorTemperature('#0000FF'), 'cool', '蓝色色温应为cool')) passed++; else failed++;
  }

  // 测试14: 色轮位置
  console.log('\n📌 测试: 色轮位置颜色计算');
  {
    const color = getColorFromWheelPosition(0, 1, 50);
    const hsl = hexToHSL(color);
    if (assertApprox(hsl.h, 0, 1, '角度0°应产生红色')) passed++; else failed++;
    if (assertApprox(hsl.s, 100, 1, '距离1应产生100%饱和度')) passed++; else failed++;
  }
  {
    const color = getColorFromWheelPosition(120, 1, 50);
    const hsl = hexToHSL(color);
    if (assertApprox(hsl.h, 120, 1, '角度120°应产生绿色')) passed++; else failed++;
  }

  // 测试15: generateHarmonyColors函数
  console.log('\n📌 测试: generateHarmonyColors函数');
  {
    const complementary = generateHarmonyColors('#FF0000', 'complementary');
    if (assertEqual(complementary.length, 2, '互补色方案应返回2种颜色')) passed++; else failed++;
    
    const analogous = generateHarmonyColors('#FF0000', 'analogous');
    if (assertEqual(analogous.length, 3, '类似色方案应返回3种颜色')) passed++; else failed++;
    
    const triadic = generateHarmonyColors('#FF0000', 'triadic');
    if (assertEqual(triadic.length, 3, '三色方案应返回3种颜色')) passed++; else failed++;
  }

  // 总结
  console.log('\n' + '='.repeat(50));
  console.log(`\n📊 测试结果汇总:`);
  console.log(`   ✅ 通过: ${passed}`);
  console.log(`   ❌ 失败: ${failed}`);
  console.log(`   📈 成功率: ${((passed / (passed + failed)) * 100).toFixed(1)}%`);
  
  if (failed === 0) {
    console.log('\n🎉 所有测试通过!色彩服务工作正常。\n');
    process.exit(0);
  } else {
    console.log('\n⚠️ 部分测试失败，请检查实现。\n');
    process.exit(1);
  }
}

// 运行测试
runTests().catch(console.error);
