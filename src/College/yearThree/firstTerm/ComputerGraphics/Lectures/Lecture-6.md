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
import AnimationTechniquesViz from '@viz/AnimationTechniquesViz.vue'
import RecallQuiz from '@viz/RecallQuiz.vue'
</script>

# Computer Graphics - Lecture 6: Animation

## What Animation Is

**Animation** generates a sequence of images that, played one after another, make things move or change. Each image is a **frame**; sequences typically run at **24 to 60+ frames per second**. It was invented to show sequences and movement over time.

What may change from frame to frame: **position** (translation/rotation), **size**, **color**, **transparency**, or **surface texture**.

| Application area          | Use                                           |
| ------------------------- | --------------------------------------------- |
| **Interactive computing** | Real-time feedback and user interaction       |
| **Entertainment**         | Movies, cartoons, digital media               |
| **Flight simulators**     | Training and realistic virtual environments   |
| **Scientific computing**  | Visualization of complex data and simulations |
| **Advertising**           | Engaging product demos and campaigns          |

## Creating Frames: Single vs. Double Buffer

| Method                          | How it works                                                                                                                                        | Result                                                                   |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| **Single buffer**               | One memory area is used for both drawing and displaying; while the next frame is drawn, the previous content may flicker or show incomplete updates | Visual artifacts and slower perceived performance                        |
| **Double buffer (recommended)** | One frame is displayed while the other is drawn: the **front buffer** is on screen, the **back buffer** is updated, then the two are **swapped**    | Eliminates tearing and flicker; smoother, faster, professional animation |

## Making Display Faster

- **Interlacing** — updates **alternating lines** of the display in successive passes. Less data is transferred per frame, improving perceived smoothness on older display systems.
- **Double buffering** — one frame displayed while the other is drawn; the standard approach in modern real-time graphics and games for tear-free, high-performance animation.

> [!NOTE] Common thread
> Both techniques reduce what the viewer sees mid-update: interlacing transfers less data per pass, double buffering hides the partially drawn frame entirely.

![Single buffer versus double buffer, and the four-stage animation pipeline](imgs/buffers-and-pipeline.png)

_Extra figure from the study guide._ Notice the direction of the swap: drawing happens in the back buffer while the front buffer stays on screen.

## Real-Time vs. Frame-by-Frame Animation

| Type                         | Definition                                                                                                                       | Used in                                      |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| **Real-time animation**      | Each stage of the sequence is viewed **as it is created**; the animation must run at a rate compatible with the **refresh rate** | Simulators and gaming                        |
| **Frame-by-frame animation** | Each frame is separately generated and stored, then frames are combined to film and recorded on a monitor                        | 3D movies and high-quality offline rendering |

The four tabs below turn the technique list into something you can move. **Keyframes** shows the animator's two poses and every generated in-between; **Motion capture** replays recorded poses; **Procedural** generates positions from velocity and gravity; **Timing** puts linear motion beside slow in / slow out. On the published page these are live SVGs; in a plain text editor this is just a marker, and the tables above and below stand alone.

<AnimationTechniquesViz />

![Keyframes with generated in-betweens, plus squash and stretch, arcs, and slow in / slow out](imgs/keyframes-and-principles.png)

_Extra figure from the study guide._ The circles between the two keys are generated frames; the spacing of the dots in the timing strip shows why slow in / slow out reads as weight.

## Graphics Animation Pipeline

The scene must be updated continuously so the viewer perceives continuous motion. Four stages repeat every frame:

<Stepper :steps="[
  { title: '1 · Update', detail: 'Object positions, transforms, and state change.', note: 'This is where the per-frame motion is computed.' },
  { title: '2 · Simulate', detail: 'Physics, particles, and constraints are resolved.', note: 'Simulation decides the state that Update will apply.' },
  { title: '3 · Render', detail: 'The current frame is drawn into a buffer.', note: 'Nothing is shown on screen yet.' },
  { title: '4 · Display', detail: 'Swap buffers and show the frame on screen.', note: 'The swap is what eliminates tearing.' }
]" label="Animation pipeline" />

## Basic Animation Techniques

| Technique                | Supporting ideas                                              |
| ------------------------ | ------------------------------------------------------------- |
| **Keyframe animation**   | Key and in-between frames; interpolating splines; morphing    |
| **Motion capture**       | Record real motion; map to digital characters; high realism   |
| **Procedural animation** | Motion specification; particle systems; rule-based generation |

### Keyframe Animation

1. **Key and in-between frames** — the animator defines important poses (**keys**); intermediate frames are generated automatically or drawn to create smooth motion.
2. **Interpolating splines** — curves interpolate position, rotation, and other parameters between keyframes, producing natural motion paths. For linear interpolation between frame $f_1$ at $x_1$ and frame $f_2$ at $x_2$:

$$x(f) = x_1 + \frac{f-f_1}{f_2-f_1}\,(x_2-x_1)$$

Splines replace that straight line with a curve so the path looks natural. 3. **Morphing** — a smooth transition from one shape or image into another by interpolating corresponding points or features over time.

## The 12 Principles of Animation

Developed at Disney; still fundamental for both 2D and 3D animation.

| #   | Principle                               | What it means                                                                                                                                                    |
| --- | --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Squash and stretch**                  | Give a sense of weight and flexibility to drawn objects                                                                                                          |
| 2   | **Anticipation**                        | Prepare the audience for an action and make it appear more realistic                                                                                             |
| 3   | **Staging**                             | Direct attention and make clear what is most important in a scene                                                                                                |
| 4   | **Straight ahead & pose to pose**       | Straight ahead: animate frame by frame from start to end. Pose to pose: draw a few key frames, then fill the intervals later                                     |
| 5   | **Follow through & overlapping action** | Body parts continue moving after the main body stops; different parts move at different times with overlapping movements — the character appears to obey physics |
| 6   | **Slow in and slow out**                | Use time to accelerate and slow down: speed increases at the start, decreases at the end                                                                         |
| 7   | **Arcs**                                | Natural action follows an arched trajectory, for greater realism                                                                                                 |
| 8   | **Secondary action**                    | Adding secondary actions to the main action gives a scene more life and supports the main action                                                                 |
| 9   | **Timing**                              | Number of drawings or frames for an action: **few frames = fast motion**, **more frames = slow motion**                                                          |
| 10  | **Exaggeration**                        | Make movements and expressions more extreme so they read more clearly                                                                                            |
| 11  | **Solid drawing**                       | Account for forms in three-dimensional space; give them volume and weight                                                                                        |
| 12  | **Appeal**                              | In a cartoon character, the equivalent of charisma in an actor                                                                                                   |

## Motion Capture and Procedural Animation

| Technique                | Definition                                                                                                                                                                     |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Motion capture**       | Recording the movement of real actors or objects and transferring that data to digital characters; produces highly realistic, natural motion for games, films, and simulations |
| **Procedural animation** | Motion generated algorithmically, including **motion specification** and **particle systems**; useful for fire, water, crowds, and cloth that are hard to keyframe by hand     |

> [!NOTE] Where these sit
> Motion capture and procedural animation are the advanced end of the technique list: keyframes give direct control, motion capture gives realism from reality, and procedural methods generate motion that would be impractical to draw by hand.

## Extra worked questions (study guide, not the lecture PDF)

**Q1.** A 5-second clip at 24 FPS. How many frames, and what is the frame time at 60 FPS?

<details>
<summary>Answer</summary>

$\text{frames}=5\times24=120$. At 60 FPS, $\text{frame time}=1000/60\approx16.7$ ms. The general relations are $\text{frames}=\text{seconds}\times\text{FPS}$ and $\text{frame time}=1000/\text{FPS}$ ms.
</details>

**Q2.** Keyframes: frame 0 has $x=10$, frame 24 has $x=130$. With linear interpolation, find $x$ at frames 6 and 18.

<details>
<summary>Answer</summary>

$x(f)=10+(f-0)/(24-0)\cdot(130-10)$. At $f=6$: $10+0.25\cdot120=40$. At $f=18$: $10+0.75\cdot120=100$. In-betweens are generated from the two keys, not drawn by hand.
</details>

**Q3.** A game spends 25 ms per frame on update, simulation and render. Can it hold 60 FPS? What rate can it reach?

<details>
<summary>Answer</summary>

No. 60 FPS allows only $1000/60\approx16.7$ ms per frame. At 25 ms the ceiling is $1000/25=40$ FPS. Double buffering prevents flicker but cannot make the work fit into a shorter frame budget.
</details>

**Q4.** Pick a technique for each: (a) fire, (b) realistic facial expressions, (c) a cartoon ball with chosen key poses.

<details>
<summary>Answer</summary>

(a) **Procedural / particle system** — fire is too complex to keyframe by hand. (b) **Motion capture** — records real movement from a performer. (c) **Keyframe** — the animator controls the important poses and in-betweens are generated.
</details>

**Q5.** Name three principles that make a bouncing ball look real.

<details>
<summary>Answer</summary>

**Squash and stretch** gives weight at impact; **arcs** bend the path; **slow in / slow out** makes the ball slow near the top and fast near the ground; **timing** sets the number of frames and therefore the apparent speed. Any three of these satisfy the question.
</details>

## Recall: before you leave this note

Answer first, then check. The exam question is usually the _distinction_, not the definition.

Bring any answer you cannot justify back to me — nothing is off-limits.

<RecallQuiz :questions="[
  { q: 'Which technique generates motion from rules instead of stored poses?', options: ['Keyframe animation with interpolated splines', 'Motion capture mapped to a digital character', 'Procedural animation with particle systems'], answer: 2, why: 'Procedural animation generates positions algorithmically each frame. Fire, water, crowds and cloth are hard to keyframe by hand, so rules produce the motion.' },
  { q: 'What does double buffering actually swap?', options: ['Two buffers, one shown and one being drawn', 'Two polygons, one filled and one outlined', 'Two scan lines, one odd and one even'], answer: 0, why: 'The front buffer is on screen while the back buffer is updated; swapping them when the frame is ready hides partial updates and prevents tearing.' },
  { q: 'Few frames for an action means what to the viewer?', options: ['Slow motion with many in-between poses', 'Fast motion because fewer frames are shown', 'No motion because the frames must be equal'], answer: 1, why: 'Timing is the number of frames for an action. Fewer frames cover the same movement in less time, so the action reads as faster.' }
]" />

_11 min read (source: 12 min)_
