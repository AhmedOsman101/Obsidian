---
title: Lecture 9
prev:
  text: "Lecture 8"
  link: "/College/yearThree/firstTerm/ComputerGraphics/Lectures/Lecture-8"
next: false
---

<script setup>
import TransformMotionViz from '@viz/TransformMotionViz.vue'
import RecallQuiz from '@viz/RecallQuiz.vue'
</script>

# Computer Graphics - Lecture 9: Animation with C++ and graphics.h

## Animation Basics

**Animation** is the illusion of motion created by showing a sequence of still images (**frames**) quickly one after another. **Persistence of vision**: the eye keeps an image for about **1/16 s**, so the brain blends the frames into smooth movement. Every frame differs slightly — a new position, angle, or size — and in computer graphics the new values are calculated by math.

**Frame** = the scene drawn at one instant. **FPS** = frames per second shown to the viewer. **Frame time** $= 1000 \div \text{FPS}$ milliseconds. Higher FPS means smaller changes per frame and smoother motion.

| FPS | Frame time | How it feels                    |
| --- | ---------- | ------------------------------- |
| 5   | 200 ms     | Slideshow, very choppy          |
| 12  | 83 ms      | Visible steps (hand-drawn look) |
| 24  | 42 ms      | Cinema standard                 |
| 30  | 33 ms      | Smooth (TV)                     |
| 60  | 17 ms      | Very smooth (games)             |

Few frames -> big jumps and choppy motion (60 px per jump at 5 FPS); many frames -> small steps and smooth motion (10 px per step at 30 FPS). **Too many** frames means more drawing work per second; without double buffering the image can flicker.

## The Animation Loop

The five stages repeat once per frame: **Update** (new $x$, $y$, angle) -> **Clear** (`cleardevice()`) -> **Draw** shapes at the new place -> **Wait** (`delay(ms)`) -> **Repeat**.

```mermaid
flowchart LR
  U[Update state] --> C[Clear frame] --> D[Draw shapes] --> W[Wait delay] --> U
```

```cpp
int x = 50;                 // state
while (!kbhit()) {          // repeat until a key is pressed
  cleardevice();            // clear the previous frame
  circle(x, 200, 30);       // draw
  x += 5;                   // update
  if (x > getmaxx()) x = 0; // wrap around at the edge
  delay(30);                // wait: controls FPS
}
```

One pass through the loop is one frame; loop speed decides the FPS. `kbhit()` stops the loop when a key is pressed.

![The five-stage animation loop and its graphics.h code, from the lecture PDF](imgs/animation-loop.png)

## graphics.h Setup

```cpp
#include <graphics.h>
int main() {
  int gd = DETECT, gm;
  initgraph(&gd, &gm, ""); // open window; DETECT picks the best mode
  circle(200, 150, 50);    // draw
  getch();                 // wait for a key
  closegraph();            // release graphics memory
  return 0;
}
```

The origin is the **top-left corner** and **$y$ grows downward**. `initwindow(w,h)` is the WinBGIm alternative with a custom size. Always call `closegraph()`.

### Drawing Functions

| Function                 | What it draws              | Example                        |
| ------------------------ | -------------------------- | ------------------------------ |
| `putpixel(x,y,c)`        | A single pixel             | `putpixel(50,50,RED)`          |
| `line(x1,y1,x2,y2)`      | Straight line              | `line(0,0,100,80)`             |
| `rectangle(l,t,r,b)`     | Rectangle outline          | `rectangle(50,50,150,100)`     |
| `circle(x,y,r)`          | Circle outline             | `circle(200,150,40)`           |
| `ellipse(x,y,s,e,xr,yr)` | Ellipse / elliptical arc   | `ellipse(200,150,0,360,60,30)` |
| `arc(x,y,s,e,r)`         | Circular arc               | `arc(200,150,0,90,50)`         |
| `drawpoly(n,pts)`        | Polygon from a point array | `drawpoly(4,pts)`              |
| `bar(l,t,r,b)`           | Filled rectangle           | `bar(50,50,150,100)`           |
| `fillellipse(x,y,xr,yr)` | Filled ellipse             | `fillellipse(200,150,60,30)`   |

### Colors, Styles and Text

| Function                 | Purpose                               | Example                          |
| ------------------------ | ------------------------------------- | -------------------------------- |
| `setcolor(c)`            | Outline / text color                  | `setcolor(YELLOW)`               |
| `setbkcolor(c)`          | Background color (then `cleardevice`) | `setbkcolor(BLUE)`               |
| `setfillstyle(style,c)`  | Fill pattern and color                | `setfillstyle(SOLID_FILL,RED)`   |
| `setlinestyle(s,p,t)`    | Line type and thickness               | `setlinestyle(DASHED_LINE,0,3)`  |
| `outtextxy(x,y,str)`     | Write text at a position              | `outtextxy(10,10,"Frame 1")`     |
| `settextstyle(f,d,size)` | Font, direction and size              | `settextstyle(DEFAULT_FONT,0,2)` |

Color constants include `BLACK`, `BLUE`, `GREEN`, `CYAN`, `RED`, `MAGENTA`, `YELLOW`, `WHITE`.

### Functions That Make Animation Possible

| Function                                | Role                                                 |
| --------------------------------------- | ---------------------------------------------------- |
| `cleardevice()`                         | Erases the previous frame                            |
| `delay(ms)`                             | Pauses between frames -> controls FPS                |
| `kbhit()` / `getch()`                   | Stop the loop when a key is pressed / wait for a key |
| `getmaxx()` / `getmaxy()`               | Screen limits -> wrap around or bounce at edges      |
| `setactivepage(p)` / `setvisualpage(p)` | Double buffering -> no flicker                       |
| `getimage()` / `putimage()`             | Save a picture and redraw it anywhere (sprites)      |
| `setviewport()` / `clearviewport()`     | Animate inside a limited region                      |

## Transformations = Motion

A transformation maps every point $(x,y)$ to a new $(x',y')$. Apply a small change every frame and the result is motion: **Frame $n$ -> $P' = \text{Transform}(P)$ -> draw -> Frame $n+1$ -> repeat**.

| Transformation  | Change per frame | Formula                             | Used for                       |
| --------------- | ---------------- | ----------------------------------- | ------------------------------ |
| **Translation** | Position         | $(x+t_x,\;y+t_y)$                   | Cars, bullets, falling objects |
| **Rotation**    | Angle            | $(x\cos\theta-y\sin\theta,\;\dots)$ | Wheels, fans, planets          |
| **Scaling**     | Size             | $(x s_x,\;y s_y)$                   | Pulsing, zoom in/out           |
| **Reflection**  | Mirror / flip    | $(-x,y)$ or $(x,-y)$                | Bouncing, mirror images        |

#![The four transformations mapped to motion: change position, angle, size or velocity sign](imgs/transform-motion-map.png)

## Translation

$$x' = x + t_x, \qquad y' = y + t_y$$

Every vertex moves by the same $(t_x,t_y)$; shape, size and orientation do not change. $t_x>0$ moves right, $t_x<0$ left; **$t_y>0$ moves DOWN** because the screen $y$ axis points down. In animation $t_x$ is the **speed in pixels per frame**; adding $1$ to $t_y$ each frame simulates gravity; when $x > \texttt{getmaxx()}$ the object stops or wraps.

### Rotation

About the origin:

$$x' = x\cos\theta - y\sin\theta, \qquad y' = x\sin\theta + y\cos\theta$$

About a pivot $(c_x,c_y)$:

$$x' = c_x + (x-c_x)\cos\theta - (y-c_y)\sin\theta, \qquad y' = c_y + (x-c_x)\sin\theta + (y-c_y)\cos\theta$$

Because $y$ points down, a **positive $\theta$ turns clockwise on screen**, and `cos`/`sin` need **radians**: `rad = deg × π / 180`.

> [!WARNING] Never accumulate rotation
> `ang += 0.05` (≈ 2.9° per frame) must be applied to the **original points** at the **total angle** each frame. Rotating the already-rotated result accumulates rounding and deforms the shape.

Orbit example: $x = c_x + R\cos(a)$, $y = c_y + R\sin(a)$.

### Scaling

From the origin $x'=x s_x$, $y'=y s_y$; about a fixed point $(x_f,y_f)$:

$$x' = x_f + (x-x_f)s_x, \qquad y' = y_f + (y-y_f)s_y$$

$s>1$ enlarges, $s<1$ shrinks; $s_x=s_y$ is uniform and keeps the shape, $s_x\ne s_y$ stretches it. Scaling from the origin also moves the object away, so scale about its **center** to keep it in place. Pulse/heartbeat: oscillate $s$ between **0.5 and 2**; flip `ds = -ds` at the limits. Zoom: scale the whole scene each frame.

### Reflection

| Reflect about       | $(x,y)$ becomes |
| ------------------- | --------------- |
| $x$-axis            | $(x,-y)$        |
| $y$-axis            | $(-x,y)$        |
| Origin              | $(-x,-y)$       |
| Line $y=x$          | $(y,x)$         |
| Vertical line $x=m$ | $(2m-x,y)$      |

In animation, reflecting a **velocity component** makes an object bounce:

```cpp
x += dx; y += dy;                       // translate
if (x - r < 0 || x + r > getmaxx()) dx = -dx; // left/right wall
if (y - r < 0 || y + r > getmaxy()) dy = -dy; // top/bottom wall
```

The radius $r$ is included in the wall test so the ball turns at contact, not after leaving the screen.

## Matrix Form: One Rule for All

With homogeneous $P=(x,y,1)$, every transformation is $P' = M \cdot P$:

| Transformation        | Matrix                                                                                 | Parameters |
| --------------------- | -------------------------------------------------------------------------------------- | ---------- |
| Translation           | $\begin{bmatrix}1&0&t_x\\0&1&t_y\\0&0&1\end{bmatrix}$                                  | $t_x,t_y$  |
| Rotation              | $\begin{bmatrix}\cos\theta&-\sin\theta&0\\\sin\theta&\cos\theta&0\\0&0&1\end{bmatrix}$ | $\theta$   |
| Scaling               | $\begin{bmatrix}s_x&0&0\\0&s_y&0\\0&0&1\end{bmatrix}$                                  | $s_x,s_y$  |
| Reflection ($x$-axis) | $\begin{bmatrix}1&0&0\\0&-1&0\\0&0&1\end{bmatrix}$                                     | —          |

Combine several steps by **multiplying their matrices**. Rotate about a pivot: translate by $(-c_x,-c_y)$ -> rotate by $\theta$ -> translate back by $(+c_x,+c_y)$. **Order matters**: scale -> rotate -> translate gives the usual result (the shape turns in place, then moves).

Step the frame slider to see each transformation as motion rather than as a formula. The dashed triangle is frame 0; the solid one is the current frame. Scaling is about the center so the shape stays put, and reflection is shown as a velocity flip at the wall. On the published page this is a live SVG; in a plain text editor this is just a marker, and the formulas above carry the same content.

<TransformMotionViz />

## Putting It All Together

A single full example scales local vertices, rotates and translates them to the moving center, then reflects velocity at the walls:

```cpp
float bx[3] = {0, 40, -40}, by[3] = {-45, 35, 35};
float cx = 400, cy = 250, vx = 4, vy = 3, ang = 0, s = 1, ds = 0.02;
int page = 0, p[8];
while (!kbhit()) {
  setactivepage(page); cleardevice();
  for (int i = 0; i < 3; i++) {              // SCALE
    float x = bx[i] * s, y = by[i] * s;
    p[2*i]   = cx + x*cos(ang) - y*sin(ang); // ROTATE + TRANSLATE
    p[2*i+1] = cy + x*sin(ang) + y*cos(ang);
  }
  p[6] = p[0]; p[7] = p[1];                  // close the polygon
  drawpoly(4, p);
  setvisualpage(page); page = 1 - page;      // double buffering
  cx += vx; cy += vy; ang += 0.05; s += ds;
  if (s > 1.6 || s < 0.6) ds = -ds;
  if (cx < 80 || cx > 720) vx = -vx;         // REFLECT
  if (cy < 80 || cy > 420) vy = -vy;
  delay(20);
}
```

| Concept          | Changes every frame   | Visible result       | Code                  |
| ---------------- | --------------------- | -------------------- | --------------------- |
| Frame / FPS      | One loop pass + wait  | Speed and smoothness | `delay(20)`           |
| Translation      | Position              | Object moves         | `cx += vx`            |
| Rotation         | Angle                 | Object spins         | `ang += 0.05`         |
| Scaling          | Size factor           | Object pulses        | `s += ds`             |
| Reflection       | Velocity sign         | Object bounces       | `vx = -vx`            |
| Double buffering | Active / visible page | No flicker           | `setvisualpage(page)` |

## Common Mistakes

| Symptom          | Cause / fix                                                 |
| ---------------- | ----------------------------------------------------------- |
| Trails on screen | Forgot `cleardevice()` at the start of each frame           |
| Choppy motion    | `delay()` too large or step too big; use about **20–30 ms** |
| Wrong rotation   | `cos`/`sin` need **radians**, not degrees                   |
| Shape deforms    | Rotate the **original** points; do not accumulate rounding  |
| Flicker          | Use `setactivepage` / `setvisualpage`                       |
| Y axis flipped   | $y$ grows downward in `graphics.h`                          |

## Extra worked questions (from the lecture PDF)

**Q1.** A clip runs at 30 FPS for 4 seconds. How many frames is that, and what is the frame time?

<details>
<summary>Answer</summary>

$\text{frames}=4\times30=120$. Frame time $=1000/30\approx33$ ms. The FPS table in this note lists 30 FPS as "smooth (TV)".
</details>

**Q2.** Rotate a point by $45^\circ$ in `graphics.h`. What value do you pass to `cos` and `sin`, and which way does the point turn on screen?

<details>
<summary>Answer</summary>

Pass radians: $45\times\pi/180=\pi/4\approx0.785$. Because the screen $y$ axis points down, a positive angle turns **clockwise** on screen.
</details>

**Q3.** Reflect a point about the vertical line $x=m=10$. Give the formula and the image of $(3,7)$.

<details>
<summary>Answer</summary>

$(x,y)\to(2m-x,\;y)$, so $(3,7)\to(20-3,\,7)=(17,7)$. This is the same idea as bouncing: the $x$ position is mirrored across the wall while $y$ is unchanged.
</details>

**Q4.** Why scale about the center $(x_f,y_f)$ rather than the origin?

<details>
<summary>Answer</summary>

Scaling from the origin uses $x'=x s$, which also moves the object away from the origin when $s\neq1$. About a fixed point, $x'=x_f+(x-x_f)s$, the chosen point stays fixed, so a growing or pulsing shape stays in place.
</details>

## Recall: before you leave this note

Bring any answer you cannot justify back to me — nothing is off-limits.

<RecallQuiz :questions="[
  { q: 'Why rotate the original points each frame?', options: ['To avoid accumulating rounding drift', 'To make the shape grow uniformly', 'To change the order of the vertices'], answer: 0, why: 'Applying the total angle to the original points each frame keeps the shape rigid. Rotating the already-rotated result accumulates rounding and deforms it.' },
  { q: 'What does flipping the sign of dx do?', options: ['It scales the ball about its center', 'It makes the ball bounce off a wall', 'It rotates the ball by 90 degrees'], answer: 1, why: 'Reflection in animation is a velocity sign change: dx = −dx at a vertical wall, dy = −dy at a horizontal wall.' },
  { q: 'In graphics.h, which way does positive y go?', options: ['Up, as in the lecture math examples', 'Down, from the top-left origin', 'Toward the viewer in three dimensions'], answer: 1, why: 'The graphics.h origin is the top-left corner and y grows downward, so a positive ty moves the object down and a positive angle turns clockwise.' }
]" />

_14 min read (source: 14 min)_
