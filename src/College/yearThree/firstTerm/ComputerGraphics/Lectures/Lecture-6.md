---
title: Lecture 6
prev:
  text: "Lecture 5"
  link: "/College/yearThree/firstTerm/ComputerGraphics/Lectures/Lecture-5"
next:
  text: "Lecture 7"
  link: "/College/yearThree/firstTerm/ComputerGraphics/Lectures/Lecture-7"
---

<script setup>
import Stepper from '@viz/Stepper.vue'
</script>

# Computer Graphics - Lecture 6: Animation

## What Animation Is

**Animation** generates a sequence of images that, played one after another, make things move or change. Each image is a **frame**; sequences typically run at **24 to 60+ frames per second**. It was invented to show sequences and movement over time.

What may change from frame to frame: **position** (translation/rotation), **size**, **colour**, **transparency**, or **surface texture**.

| Application area | Use |
| ---------------- | --- |
| **Interactive computing** | Real-time feedback and user interaction |
| **Entertainment** | Movies, cartoons, digital media |
| **Flight simulators** | Training and realistic virtual environments |
| **Scientific computing** | Visualization of complex data and simulations |
| **Advertising** | Engaging product demos and campaigns |

## Creating Frames: Single vs. Double Buffer

| Method | How it works | Result |
| ------ | ------------ | ------ |
| **Single buffer** | One memory area is used for both drawing and displaying; while the next frame is drawn, the previous content may flicker or show incomplete updates | Visual artifacts and slower perceived performance |
| **Double buffer (recommended)** | One frame is displayed while the other is drawn: the **front buffer** is on screen, the **back buffer** is updated, then the two are **swapped** | Eliminates tearing and flicker; smoother, faster, professional animation |

## Making Display Faster

- **Interlacing** — updates **alternating lines** of the display in successive passes. Less data is transferred per frame, improving perceived smoothness on older display systems.
- **Double buffering** — one frame displayed while the other is drawn; the standard approach in modern real-time graphics and games for tear-free, high-performance animation.

> [!NOTE] Common thread
> Both techniques reduce what the viewer sees mid-update: interlacing transfers less data per pass, double buffering hides the partially drawn frame entirely.

## Real-Time vs. Frame-by-Frame Animation

| Type | Definition | Used in |
| ---- | ---------- | ------- |
| **Real-time animation** | Each stage of the sequence is viewed **as it is created**; the animation must run at a rate compatible with the **refresh rate** | Simulators and gaming |
| **Frame-by-frame animation** | Each frame is separately generated and stored, then frames are combined to film and recorded on a monitor | 3D movies and high-quality offline rendering |

## Graphics Animation Pipeline

The scene must be updated continuously so the viewer perceives continuous motion. Four stages repeat every frame:

<Stepper :steps="[
  { title: '1 · Update', detail: 'Object positions, transforms, and state change.', note: 'This is where the per-frame motion is computed.' },
  { title: '2 · Simulate', detail: 'Physics, particles, and constraints are resolved.', note: 'Simulation decides the state that Update will apply.' },
  { title: '3 · Render', detail: 'The current frame is drawn into a buffer.', note: 'Nothing is shown on screen yet.' },
  { title: '4 · Display', detail: 'Swap buffers and show the frame on screen.', note: 'The swap is what eliminates tearing.' }
]" label="Animation pipeline" />

## Basic Animation Techniques

| Technique | Supporting ideas |
| --------- | ---------------- |
| **Keyframe animation** | Key and in-between frames; interpolating splines; morphing |
| **Motion capture** | Record real motion; map to digital characters; high realism |
| **Procedural animation** | Motion specification; particle systems; rule-based generation |

### Keyframe Animation

1. **Key and in-between frames** — the animator defines important poses (**keys**); intermediate frames are generated automatically or drawn to create smooth motion.
2. **Interpolating splines** — curves interpolate position, rotation, and other parameters between keyframes, producing natural motion paths.
3. **Morphing** — a smooth transition from one shape or image into another by interpolating corresponding points or features over time.

## The 12 Principles of Animation

Developed at Disney; still fundamental for both 2D and 3D animation.

| # | Principle | What it means |
| - | --------- | ------------- |
| 1 | **Squash and stretch** | Give a sense of weight and flexibility to drawn objects |
| 2 | **Anticipation** | Prepare the audience for an action and make it appear more realistic |
| 3 | **Staging** | Direct attention and make clear what is most important in a scene |
| 4 | **Straight ahead & pose to pose** | Straight ahead: animate frame by frame from start to end. Pose to pose: draw a few key frames, then fill the intervals later |
| 5 | **Follow through & overlapping action** | Body parts continue moving after the main body stops; different parts move at different times with overlapping movements — the character appears to obey physics |
| 6 | **Slow in and slow out** | Use time to accelerate and slow down: speed increases at the start, decreases at the end |
| 7 | **Arcs** | Natural action follows an arched trajectory, for greater realism |
| 8 | **Secondary action** | Adding secondary actions to the main action gives a scene more life and supports the main action |
| 9 | **Timing** | Number of drawings or frames for an action: **few frames = fast motion**, **more frames = slow motion** |
| 10 | **Exaggeration** | Make movements and expressions more extreme so they read more clearly |
| 11 | **Solid drawing** | Account for forms in three-dimensional space; give them volume and weight |
| 12 | **Appeal** | In a cartoon character, the equivalent of charisma in an actor |

## Motion Capture and Procedural Animation

| Technique | Definition |
| --------- | ---------- |
| **Motion capture** | Recording the movement of real actors or objects and transferring that data to digital characters; produces highly realistic, natural motion for games, films, and simulations |
| **Procedural animation** | Motion generated algorithmically, including **motion specification** and **particle systems**; useful for fire, water, crowds, and cloth that are hard to keyframe by hand |

> [!NOTE] Where these sit
> Motion capture and procedural animation are the advanced end of the technique list: keyframes give direct control, motion capture gives realism from reality, and procedural methods generate motion that would be impractical to draw by hand.

_6 min read (source: 12 min)_
