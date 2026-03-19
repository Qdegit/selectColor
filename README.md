# Gradient Background Generator

A powerful Next.js application for creating stunning SVG gradient backgrounds with real-time preview, interactive color wheel, and intelligent color harmony recommendations.

## Features

- **🎨 Interactive Color Wheel**: Visual color selection with real-time preview
- **🔄 Dual Selection Modes**:
  - **Free Selection Mode**: Manually pick colors on the color wheel (left-click for primary, right-click for secondary)
  - **Recommendation Mode**: AI-powered color harmony suggestions based on color theory
- **🎯 Color Harmony Algorithms**: 6 professional color schemes
  - **Complementary**: Colors opposite on the color wheel (180° apart) for strong contrast
  - **Analogous**: Adjacent colors (±30°) for harmonious, soft combinations
  - **Triadic**: Three equally spaced colors (120° apart) for balanced richness
  - **Split-Complementary**: Primary color plus colors adjacent to its complement
  - **Tetradic**: Four colors in a rectangular pattern (90° apart) for vibrant designs
  - **Monochromatic**: Variations in lightness and saturation of a single hue
- **Real-time Preview**: See your gradient backgrounds update instantly
- **Custom Color Palettes**: Add up to 8 colors to create unique gradients
- **Preset Templates**: Choose from professionally designed color combinations
- **API Integration**: Generate gradients programmatically via REST API
- **SVG Export**: Download your creations as high-quality SVG files
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

```bash
npm install
# or
yarn install
```

### Development

Run the Next.js development server:

```bash
npm run dev
# or
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Color Selection Modes

### Free Selection Mode

In this mode, you have complete control over color selection:

1. **Left-click** on the color wheel to select the **primary color**
2. **Right-click** on the color wheel to select the **secondary color**
3. Adjust the **lightness slider** to change the brightness
4. View real-time color values (HEX and HSL)
5. Add more colors to your palette (up to 8)

### Recommendation Mode

Let the system recommend harmonious color combinations:

1. Select your **primary color** on the color wheel
2. Choose a **color harmony type**:
   - **Complementary**: High contrast, perfect for attention-grabbing designs
   - **Analogous**: Smooth transitions, ideal for calming visuals
   - **Triadic**: Balanced and vibrant, great for playful designs
   - **Split-Complementary**: Strong contrast with less tension
   - **Tetradic**: Rich and complex, for sophisticated palettes
   - **Monochromatic**: Elegant simplicity with depth
3. The system automatically generates harmonious colors
4. Preview the gradient effect instantly

## Color Theory Algorithms

This application implements professional color theory algorithms:

### Color Space Conversions
- **HEX ↔ HSL**: Accurate color space transformations
- **HEX ↔ RGB**: Standard RGB conversions
- **WCAG Contrast Ratio**: Calculate accessibility-compliant contrast

### Harmony Calculations
All algorithms are based on the HSL color wheel (360°):

| Harmony Type | Angle Offset | Use Case |
|-------------|--------------|----------|
| Complementary | 180° | High contrast, call-to-action buttons |
| Analogous | ±30° | Natural, organic designs |
| Triadic | 120°, 240° | Balanced, playful interfaces |
| Split-Complementary | 150°, 210° | Strong but harmonious contrast |
| Tetradic | 90°, 180°, 270° | Complex, colorful designs |
| Monochromatic | 0° (varying L/S) | Minimalist, elegant aesthetics |

## Testing

Run the color service test suite to verify all algorithms:

```bash
npx tsx test-color-service.ts
```

This comprehensive test suite validates:
- ✅ Color space conversions (HEX ↔ HSL ↔ RGB)
- ✅ All 6 color harmony algorithms
- ✅ Contrast ratio calculations
- ✅ Color temperature detection
- ✅ Color wheel position calculations

Expected output:
```
🎨 色彩服务测试程序
==================================================
📌 测试: 十六进制转HSL
✅ PASSED: 红色色相应为0°
...
📊 测试结果汇总:
   ✅ 通过: 35
   ❌ 失败: 0
   📈 成功率: 100.0%
🎉 所有测试通过!色彩服务工作正常。
```

## Preview

Preview the application locally on the Cloudflare runtime:

```bash
npm run preview
# or
yarn preview
```

## Deploy

Deploy the application to Cloudflare:

```bash
npm run deploy
# or
yarn deploy
```

## Custom Domain

The deployed application is available at:

**gbg.nuclearrockstone.xyz**

Configure your DNS and Cloudflare settings accordingly (add the appropriate CNAME/A records and route the domain to your Cloudflare deployment).

## API Usage

Generate gradients programmatically using the REST API:

```
GET https://gbg.nuclearrockstone.xyz/api?colors=hex_FF0000&colors=hex_00FF00&width=800&height=600
```

### Parameters:
- `colors`: Hex colors with `hex_` prefix (e.g., `hex_FF0000` for red)
- `width`: Image width in pixels (100-2000)
- `height`: Image height in pixels (100-2000)

### Example with curl:

```bash
curl "https://gbg.nuclearrockstone.xyz/api?colors=hex_5135FF&colors=hex_FF5828&width=1200&height=800" \
  --output gradient.svg
```

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   └── route.ts          # API endpoint for SVG generation
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx              # Main application page
├── components/
│   ├── ui/                   # UI components (Button, Input, Tabs)
│   ├── ColorWheel.tsx        # Interactive color wheel component
│   └── ColorPicker.tsx       # Main color picker with dual modes
├── hooks/
│   └── useGradientGenerator.tsx
├── lib/
│   ├── services/
│   │   ├── colorService.ts   # Color theory algorithms
│   │   └── gradientGenerator.ts
│   ├── constants.ts
│   └── utils.ts
test-color-service.ts         # Test suite for color algorithms
```

## Technologies

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **UI Components**: Radix UI + shadcn/ui
- **Icons**: Lucide React
- **Deployment**: Cloudflare Pages via OpenNext

## Learn More

To learn more about the technologies used:

- [Next.js Documentation](https://nextjs.org/docs)
- [Color Theory Basics](https://en.wikipedia.org/wiki/Color_theory)
- [HSL Color Space](https://en.wikipedia.org/wiki/HSL_and_HSV)
- [WCAG Contrast Guidelines](https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html)

## License

This project is open source and available under the MIT License.
