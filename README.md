# Gradient Background Generator

A powerful Next.js application for creating stunning SVG gradient backgrounds with real-time preview and customizable color palettes.

## Features

- **Real-time Preview**: See your gradient backgrounds update instantly as you modify colors
- **Color Wheel Selection**: Choose colors from an interactive color wheel with dual color selection
- **Two Selection Modes**:
  - **Free Mode**: Select any two colors independently on the color wheel, drag either color marker to customize
  - **Recommended Mode**: Select one color, and the system automatically recommends the best complementary color optimized for visual harmony
- **Smart Color Recommendation**: Uses complementary color algorithm with automatic lightness adjustment to ensure optimal contrast and harmony
- **Custom Color Palettes**: Add up to 8 colors to create unique gradients
- **Preset Templates**: Choose from professionally designed color combinations
- **API Integration**: Generate gradients programmatically via REST API
- **SVG Export**: Download your creations as high-quality SVG files
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## How to Use the Color Wheel

1. **Select a Mode**:
   - **Free Mode**: Click and drag either color marker on the wheel to select any two colors independently
   - **Recommended Mode**: Click or drag the first color marker, and the system will automatically update the second color to the best complementary match

2. **Randomize Colors**: Click the "Randomize Colors" button to generate random color combinations

3. **Add Additional Colors**: You can add up to 8 colors total for more complex gradients

## Check Effects

To see the updated color selection system in action:

```bash
# Start the development server
pnpm run dev

# Open your browser and navigate to http://localhost:3000

# Try switching between Free Mode and Recommended Mode
# Drag the color markers on the wheel to see the difference
```

## Getting Started

Read the documentation at https://opennext.js.org/cloudflare.

## Develop

Run the Next.js development server:

```bash
npm run dev
# or similar package manager command
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Preview

Preview the application locally on the Cloudflare runtime:

```bash
npm run preview
# or similar package manager command
```

## Deploy

Deploy the application to Cloudflare:

```bash
npm run deploy
# or similar package manager command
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

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!
