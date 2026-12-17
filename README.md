<div align="center">

# Micro Bots

<p align="center">
  <img src="https://img.shields.io/badge/%F0%9F%9A%A7-UNDER%20DEVELOPMENT-B8860B?style=flat-square" />
</p>


> The API and features are not finalized yet. Some things may change before the first stable release.
 >

<img src="./docs/microbot.gif" alt="Micro Bots Preview" width="100%" />

<img src="https://readme-typing-svg.demolab.com?font=Courier+New&size=18&duration=3000&pause=1000&color=888888&center=true&vCenter=true&width=600&lines=Small+particles%2C+interesting+things.;Turn+images+and+text+into+particles.;Let+the+little+bots+do+their+thing." alt="Typing animation" />

<br />

A lightweight particle engine for turning text and images into animated particle formations using Canvas.

<p align="center">
  <a href="#installation"><img src="https://img.shields.io/badge/📦_Installation-252525?style=for-the-badge" /></a>
  <a href="#quick-start"><img src="https://img.shields.io/badge/🚀_Quick_Start-252525?style=for-the-badge" /></a>
  <a href="#text"><img src="https://img.shields.io/badge/✍️_Text-252525?style=for-the-badge" /></a>
  <a href="#image-with-detail-mode"><img src="https://img.shields.io/badge/🖼️_Images-252525?style=for-the-badge" /></a>
  <a href="#attributes"><img src="https://img.shields.io/badge/⚙️_Attributes-252525?style=for-the-badge" /></a>
  <a href="#examples"><img src="https://img.shields.io/badge/✨_Examples-252525?style=for-the-badge" /></a>
  <a href="#advanced-api"><img src="https://img.shields.io/badge/🔧_Advanced_API-252525?style=for-the-badge" /></a>
  <a href="#demo-website"><img src="https://img.shields.io/badge/🎮_Demo-252525?style=for-the-badge" /></a>
</p>

</div>

---

## What is Micro Bots?

Micro Bots transforms text and images into animated particle formations.

Its Custom Element API lets you create particle-based visuals directly in HTML without manually creating a canvas, sampling text or images, or managing an animation engine.

The core engine is framework-independent and can also be used directly through its lower-level API.

## Features

- **Simple Custom Element** — use Micro Bots directly in HTML.
- **Text particles** — transform HTML text into particle formations.
- **Image particles** — recreate images using sampled pixels.
- **Text and image composition** — display multiple particle sources in one scene.
- **Image fallback animation** — show scattered particles while images load.
- **Loading mode** — animated particle swarm that forms a loading label.
- **Simulation effect** — temporarily transform a particle formation into a loading animation.
- **Detail mode** — adjust particle radius and opacity based on image brightness.
- **Responsive rendering** — rebuild particle formations when the element changes size.
- **Visibility awareness** — pause animation while the element is outside the viewport.
- **Lightweight core** — no React or framework dependency.

## Installation

```bash
npm install @micro-bots/core
```

## Quick Start

### 1. Register the Custom Element

Import the element entry point once in your application's entry file:

```ts
import '@micro-bots/core/element'
```

This registers the `<micro-bot>` custom HTML element.

### 2. Create particle text

Add the `data-particle-text` attribute to any HTML element whose text should become particles:

```html
<micro-bot color="#ffffff">
  <h1 data-particle-text>
    HELLO WORLD
  </h1>
</micro-bot>
```

Micro Bots reads the element's text, dimensions, and computed font styles to generate the particle formation.

### 3. Create an image formation

Add `data-particle-image` to an image:

```html
<micro-bot color="#ffffff">
  <img
    src="/images/portrait.webp"
    data-particle-image
    alt="Portrait"
  />
</micro-bot>
```

The image is sampled and converted into particles. While the image is loading, scattered fallback particles can be displayed before the image formation appears.

### 4. Combine text and images

You can use multiple text and image sources inside the same element:

```html
<micro-bot color="#ffffff" density="1.2">
  <h1 data-particle-text>
    MICRO BOTS
  </h1>

  <img
    src="/images/robot.webp"
    data-particle-image
    alt="Robot"
  />
</micro-bot>
```

Text formation does not need to wait for image loading.

## Examples

### Text

```html
<micro-bot color="#00ffcc">
  <h1 data-particle-text>
    ALOKI
  </h1>
</micro-bot>
```

### Image with detail mode

```html
<micro-bot
  color="#ffffff"
  detail
  sample-gap="3"
  brightness-threshold="45"
 >
  <img
    src="/images/portrait.webp"
    data-particle-image
    alt="Portrait"
  />
</micro-bot>
```

The `detail` attribute adjusts particle radius and opacity according to sampled pixel brightness.

### Loading animation

```html
<micro-bot
  mode="loading"
  color="#ffffff"
  size="1"
  width="400"
  height="200"
></micro-bot>
```

Loading mode creates a particle swarm, forms the word `LOADING`, pauses, and repeats the animation.

The element's inner HTML content is not used in this mode.

### Simulation effect

You can trigger a temporary swarm and loading animation on an existing particle formation:

```html
<micro-bot id="portrait-bot">
  <img
    src="/images/portrait.webp"
    data-particle-image
    alt="Portrait"
  />
</micro-bot>
```

```ts
const bot = document.querySelector('#portrait-bot')

bot?.setAttribute('simulation-trigger', '1')
```

Change the attribute value to trigger the effect again:

```ts
bot?.setAttribute('simulation-trigger', '2')
```

The simulation temporarily scatters the particles, forms `LOADING`, and then restores the original formation.

The effect runs when the element is visible and its original particle formation is ready.

## Attributes

| Attribute | Description | Default |
| --- | --- | --- |
| `color` | Particle color | `#ffffff` |
| `size` | Particle size multiplier | `1` |
| `density` | Particle density multiplier | `1` |
| `sample-gap` | Distance between sampled image points | `3` |
| `brightness-threshold` | Minimum image brightness to sample | `45` |
| `detail` | Enables brightness-based particle detail | Disabled |
| `width` | Element width | `100%` |
| `height` | Element height | `100%` |
| `mode` | Element mode. Use `loading` for the loading animation | Default mode |
| `simulation-trigger` | Changing this value triggers the simulation effect | Not set |

### Density and sampling

- **`density`** controls the number of generated particles. Higher values generally create denser formations.
- **`sample-gap`** controls the distance between sampled image points. Higher values produce fewer image particles.
- **`brightness-threshold`** filters out image pixels below the configured brightness.
- **`detail`** changes particle radius and opacity based on image brightness. It does not increase the number of sampled points.

## Sizing and Layout

By default, `<micro-bot>` fills the width and height of its parent.

Make sure its parent has a defined height:

```html
<div class="hero">
  <micro-bot color="#ffffff">
    <h1 data-particle-text>HELLO WORLD</h1>
  </micro-bot>
</div>
```

```css
.hero {
  width: 100%;
  height: 500px;
}
```

You can also set dimensions directly:

```html
<micro-bot
  width="400"
  height="300"
  color="#ffffff"
 >
  <h1 data-particle-text>HELLO</h1>
</micro-bot>
```

Numeric dimensions are interpreted as pixels. CSS dimensions such as `400px`, `50vw`, and `100%` are also supported.

The element observes its dimensions and rebuilds its particle formation when its size changes.

## Framework Integration

Micro Bots is a standard Custom Element, so it can be used in applications built with different frontend frameworks.

Register it once in your application's entry point:

```ts
import '@micro-bots/core/element'
```

Then use the custom HTML tag in your framework's templates or components.

For React, for example:

```tsx
import '@micro-bots/core/element'

export function Hero() {
  return (
    <micro-bot color="#ffffff" density="1.2">
      <h1 data-particle-text>
        HELLO WORLD
      </h1>
    </micro-bot>
  )
}
```

Depending on your React and TypeScript versions, you may need to add a JSX type declaration for the `micro-bot` element.

## Automatic Behavior

The Custom Element manages its own lifecycle and rendering:

- **Responsive updates:** observes size changes and rebuilds particle formations.
- **Visibility handling:** pauses animation when outside the viewport and resumes when visible.
- **Image loading:** waits for image loading and uses fallback particles while images are unavailable.
- **Content observation:** detects changes to text, child elements, and particle-related attributes.
- **Resource cleanup:** disconnects observers, clears timers, and stops animation when removed from the document.

## Advanced API

For applications that need direct control over particle generation, rendering, and animation, the lower-level classes are also exported.

```ts
import {
  Particle,
  AnimationLoop,
  ParticleEngine,
  ParticleRenderer,
  PortraitSampler,
  TextSampler,
  ParticleFactory,
} from '@micro-bots/core'
```

### Text sampling

```ts
const points = TextSampler.sample('HELLO WORLD', {
  width: 400,
  height: 120,
  fontSize: 64,
  fontFamily: 'Arial',
  fontWeight: 'bold',
  sampleGap: 3,
})

const particles = ParticleFactory.createFromText(
  points,
  400,
  120,
)
```

### Image sampling

```ts
const image = new Image()
image.src = '/images/portrait.webp'

await image.decode()

const points = PortraitSampler.sample(image, {
  width: 400,
  height: 500,
  sampleGap: 3,
  brightnessThreshold: 45,
})

const particles = ParticleFactory.createFromPortrait(
  points,
  400,
  500,
  true,
)
```

The fourth argument enables brightness-based detail mode, which adjusts particle radius and opacity.

### Engine and renderer

```ts
const canvas = document.querySelector('canvas')!

const renderer = new ParticleRenderer(canvas, {
  color: '#ffffff',
  size: 1,
})

let engine: ParticleEngine

engine = new ParticleEngine(() => {
  renderer.clear(canvas.width, canvas.height)
  renderer.render(engine.getParticles())
})

particles.forEach((particle) => {
  engine.addParticle(particle)
})

engine.start()
```

The engine also provides methods for controlling particles and swarm behavior:

```ts
engine.stop()
engine.clear()
engine.getParticles()
engine.addParticle(particle)
engine.setTargets(targets)
engine.transitionTo(particles)

engine.startSwarm({
  x: 0,
  y: 0,
  width: 400,
  height: 500,
})

engine.stopSwarm()
```

These lower-level APIs are intended for developers who want to build custom particle experiences rather than use the ready-made Custom Element.

## Demo Website

The repository includes a demo website showcasing:

- Particle-based hero section.
- Text and image particle formations.
- Image reveal animation.
- Brightness-based detail mode.
- Light and dark themes.
- Loading animation with adjustable particle sizes.
- Particle swarm and simulation behavior.

These demos are examples built on top of the core package, not separate components exported by it.

## Project Structure

```text
micro-bots/
├── apps/
│   └── website/
├── packages/
│   └── core/
├── docs/
└── package.json
```

## Development

Clone the repository and install dependencies:

```bash
git clone https://github.com/mehrshd/micro-bots.git
cd micro-bots
npm install
```

Start the demo website:

```bash
npm run dev
```

Build the packages:

```bash
npm run build
```

## Browser Support

Micro Bots requires a browser with support for:

- Custom Elements
- Canvas 2D
- ResizeObserver
- IntersectionObserver
- MutationObserver

## License

MIT

---

<div align="center">

Made with curiosity and a bunch of tiny bots.

</div>
