<div align="center">

# Micro Bots

<p align="center">
  <img src="https://img.shields.io/badge/%F0%9F%9A%A7-UNDER%20DEVELOPMENT-B8860B?style=flat-square" />
</p>


> The API and features are not finalized yet. Some things may change before the first stable release.
> 

<img src="./docs/imgRm.png" alt="Micro Bots Preview" width="100%" />

<img src="https://readme-typing-svg.demolab.com?font=Courier+New&size=18&duration=3000&pause=1000&color=888888&center=true&vCenter=true&width=600&lines=Small+particles%2C+interesting+things.;Turn+images+and+text+into+particles.;Let+the+little+bots+do+their+thing." alt="Typing animation" />

<br />

<p align="center">
  <img src="https://img.shields.io/badge/A_LIGHTWEIGHT_PARTICLE_ENGINE_FOR-252525?style=for-the-badge&labelColor=252525" /><br/>
  <img src="https://img.shields.io/badge/INTERACTIVE_CANVAS_VISUALS-252525?style=for-the-badge&labelColor=252525" />
</p>

<p align="center">
  <a href="#installation"><img src="https://img.shields.io/badge/📦_Installation-252525?style=for-the-badge&labelColor=252525" /></a>
  <a href="#quick-start"><img src="https://img.shields.io/badge/🚀_Quick_Start-252525?style=for-the-badge&labelColor=252525" /></a>
  <a href="#text-particles"><img src="https://img.shields.io/badge/✍️_Text-252525?style=for-the-badge&labelColor=252525" /></a>
  <a href="#image-particles"><img src="https://img.shields.io/badge/🖼️_Images-252525?style=for-the-badge&labelColor=252525" /></a>
  <a href="#options"><img src="https://img.shields.io/badge/⚙️_Options-252525?style=for-the-badge&labelColor=252525" /></a>
  <a href="#demo"><img src="https://img.shields.io/badge/🎮_Demo-252525?style=for-the-badge&labelColor=252525" /></a>
</p>

</div>

---

## What is Micro Bots?

Micro Bots is a small particle engine that turns text and images into moving particles.

You can create particle text, build image portraits, change their appearance, and experiment with different particle behaviors.

No complicated setup. Just give the little bots something to work with.

## Features

- **Text particles** — turn regular text into particle formations.
- **Image particles** — recreate images using tiny particles.
- **Detail mode** — use image brightness to create more detailed shadows and highlights.
- **Custom colors** — change particle colors.
- **Particle sizing** — control the size of particles.
- **Density control** — adjust the distance between sampled points.
- **Animation engine** — update and render particles on Canvas.
- **Swarm behavior** — let particles move around together.
- **Responsive rendering** — resize the engine when the canvas changes.
- **Lightweight core** — the core package does not depend on React.

## Installation

```bash
npm install @micro-bots/core
```

## Quick Start

Create a canvas in your HTML:

```html
<canvas id="particles"></canvas>
```

Then create your first particle engine:

```ts
import {
  ParticleEngine,
  ParticleRenderer,
  ParticleFactory,
} from '@micro-bots/core'

const canvas = document.querySelector<HTMLCanvasElement>(
  '#particles',
)!

const renderer = new ParticleRenderer(canvas, {
  color: '#ffffff',
  size: 1,
})

const engine = new ParticleEngine(() => {
  renderer.clear(canvas.width, canvas.height)
  renderer.render(engine.getParticles())
})

const particles = ParticleFactory.createRandomParticles({
  width: canvas.width,
  height: canvas.height,
  count: 300,
})

particles.forEach((particle) => engine.addParticle(particle))

engine.start()
```

That's it. You have particles moving around.

Not much yet, but everybody starts somewhere.

## Text Particles

Micro Bots can sample text and turn its shape into particle positions.

```ts
import {
  TextSampler,
  ParticleFactory,
} from '@micro-bots/core'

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
  1,
)
```

The returned particles can be added to your `ParticleEngine`.

### Text options

| Option | Description |
| --- | --- |
| `width` | Sampling area width |
| `height` | Sampling area height |
| `fontSize` | Text size |
| `fontFamily` | Font family |
| `fontWeight` | Font weight |
| `sampleGap` | Distance between sampled points |

A smaller `sampleGap` creates more particles. More particles also mean more work for your browser. Choose wisely.

## Image Particles

You can also turn an image into particle positions.

```ts
import {
  PortraitSampler,
  ParticleFactory,
} from '@micro-bots/core'

const image = document.querySelector<HTMLImageElement>(
  '#portrait',
)!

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
)
```

The sampler reads image brightness and creates points from the pixels.

Brighter areas and darker areas can produce different particle appearances.

### Detail Mode

Want more visible image details?

Pass `true` as the fourth argument:

```ts
const detailedParticles = ParticleFactory.createFromPortrait(
  points,
  400,
  500,
  true,
)
```

Turn it off with `false`:

```ts
const normalParticles = ParticleFactory.createFromPortrait(
  points,
  400,
  500,
  false,
)
```

`detailMode` changes particle radius and opacity according to pixel brightness.

It does not increase the number of sampled points.

| Value | Behavior |
| --- | --- |
| `false` | Normal particle appearance |
| `true` | More brightness-based detail |

## Particle Appearance

### Renderer options

```ts
const renderer = new ParticleRenderer(canvas, {
  color: '#ffffff',
  size: 1,
})
```

You can also update them later:

```ts
renderer.setColor('#00ffcc')
renderer.setSize(1.5)
```

### Particle size

Particle size affects how large particles are rendered.

```ts
renderer.setSize(1)
renderer.setSize(1.5)
renderer.setSize(2)
```

### Particle colors

Use any valid Canvas color:

```ts
renderer.setColor('#ffffff')
renderer.setColor('#00ffcc')
renderer.setColor('rgb(255, 120, 80)')
```

## Particle Engine

The engine handles particle updates and animation.

Some useful methods:

```ts
engine.start()
engine.stop()
engine.clear()

engine.getParticles()
engine.addParticle(particle)
engine.setTargets(targets)
engine.transitionTo(particles)
```

You can also experiment with swarm behavior:

```ts
engine.startSwarm({
  x: 0,
  y: 0,
  width: 400,
  height: 500,
})

// Stop swarm behavior
engine.stopSwarm()
```

The engine does the moving. You decide where the little bots should go.

## Demo Website

The repository also includes a demo website where you can see the engine in action.

The demo currently includes:

- Particle-based hero section.
- Image portrait made from particles.
- Text formed by particles.
- Image reveal animation.
- Blurred image background while particles are scattered.
- Detail mode toggle.
- Light and dark themes.
- Loading animation with different particle sizes.
- Particle swarm behavior.

### Loading Animation

The demo includes a loading animation where particles move around before forming the word `LOADING`.

It also has different size settings:

- Small
- Medium
- Large

These are demo features, not separate components exported by the core package.

## Project Structure

```text
micro-bots/
├── apps/
│   └── website/       # Demo website
├── packages/
│   └── core/          # Particle engine package
├── docs/
└── package.json
```

## Development

Clone the repository:

```bash
git clone https://github.com/mehrshd/micro-bots.git
cd micro-bots
```

Install dependencies:

```bash
npm install
```

Start the demo:

```bash
npm run dev
```

Build everything:

```bash
npm run build
```

## Browser Support

Micro Bots uses the HTML Canvas 2D API.

A browser with Canvas 2D support is required.

## License

MIT

---

<div align="center">

Made with curiosity and a bunch of tiny bots.

</div>
