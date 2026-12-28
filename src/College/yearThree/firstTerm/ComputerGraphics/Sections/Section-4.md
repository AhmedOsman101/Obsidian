---
title: Section 4
prev:
  text: "Section 3"
  link: "/College/yearThree/firstTerm/ComputerGraphics/Sections/Section-3"
next: false
---

<script setup>
import TransformMotionViz from '@viz/TransformMotionViz.vue'
import RecallQuiz from '@viz/RecallQuiz.vue'
</script>

# Computer Graphics - Section 4: Animation with C++ and graphics.h

## What Animation Is

**Animation** is the illusion of motion created by showing a sequence of still images (**frames**) quickly one after another. **Persistence of vision**: the eye keeps an image for about **1/16 s**, so the brain blends the frames into smooth movement. Every frame differs slightly from the previous one (a new position, angle or size); in computer graphics a frame is the scene drawn at one instant and the new values are calculated by math.

## The Animation Loop

Five stages repeat once per frame: **Update** (new `x`, `y`, angle) -> **Clear** (`cleardevice()`) -> **Draw** shapes at the new place -> **Wait** (`delay(ms)`) -> **Repeat**.

```cpp
int x = 50;                 // state
while (!kbhit()) {          // repeat
  cleardevice();            // clear
  circle(x, 200, 30);       // draw
  x += 5;                   // update
  if (x > getmaxx()) x = 0; // wrap around
  delay(30);                // wait
}
```

One pass through the loop is one frame; loop speed decides the FPS. `kbhit()` stops the loop when a key is pressed.

## Frames and FPS

**Frame**: one complete picture of the scene. **FPS**: frames per second shown to the viewer. **Frame time** $= 1000 \div \text{FPS}$ milliseconds. Higher FPS = smaller changes per frame = smoother motion.

| FPS | Frame time | How it feels                    |
| --- | ---------- | ------------------------------- |
| 5   | 200 ms     | Slideshow, very choppy          |
| 12  | 83 ms      | Visible steps (hand-drawn look) |
| 24  | 42 ms      | Cinema standard                 |
| 30  | 33 ms      | Smooth (TV)                     |
| 60  | 17 ms      | Very smooth (games)             |

Few frames give big jumps and choppy motion (**5 FPS: 60 px per jump**); many frames give small steps and smooth motion (**30 FPS: 10 px per step**). Too many frames mean more drawing work per second; without double buffering it can flicker.

## Setup and Drawing

```cpp
#include <graphics.h>
int main() {
  int gd = DETECT, gm;
  initgraph(&gd, &gm, "");  // open window
  circle(200, 150, 50);     // draw
  getch();                  // wait for key
  closegraph();             // close window
  return 0;
}
```

`initgraph` opens the graphics window and `DETECT` picks the best mode. `closegraph` releases graphics memory; always call it. `initwindow(w,h)` is the WinBGIm alternative with a custom size.

The origin `(0, 0)` is the **top-left corner** and **y grows downward**; the bottom-right corner is `(getmaxx(), getmaxy())`.

### Drawing Functions

| Function                 | What it draws            | Example                        |
| ------------------------ | ------------------------ | ------------------------------ |
| `putpixel(x,y,c)`        | A single pixel           | `putpixel(50,50,RED)`          |
| `line(x1,y1,x2,y2)`      | A straight line          | `line(0,0,100,80)`             |
| `rectangle(l,t,r,b)`     | Rectangle outline        | `rectangle(50,50,150,100)`     |
| `circle(x,y,r)`          | Circle outline           | `circle(200,150,40)`           |
| `ellipse(x,y,s,e,xr,yr)` | Ellipse / elliptical arc | `ellipse(200,150,0,360,60,30)` |
| `arc(x,y,s,e,r)`         | Circular arc             | `arc(200,150,0,90,50)`         |
| `drawpoly(n,pts)`        | Polygon from point array | `drawpoly(4,pts)`              |
| `bar(l,t,r,b)`           | Filled rectangle         | `bar(50,50,150,100)`           |
| `fillellipse(x,y,xr,yr)` | Filled ellipse           | `fillellipse(200,150,60,30)`   |

### Colors, Styles and Text

| Function                 | Purpose                               | Example                          |
| ------------------------ | ------------------------------------- | -------------------------------- |
| `setcolor(c)`            | Outline / text color                  | `setcolor(YELLOW)`               |
| `setbkcolor(c)`          | Background color (then `cleardevice`) | `setbkcolor(BLUE)`               |
| `setfillstyle(style,c)`  | Fill pattern and color                | `setfillstyle(SOLID_FILL,RED)`   |
| `setlinestyle(s,p,t)`    | Line type and thickness               | `setlinestyle(DASHED_LINE,0,3)`  |
| `outtextxy(x,y,str)`     | Write text at a position              | `outtextxy(10,10,"Frame 1")`     |
| `settextstyle(f,d,size)` | Font, direction and size              | `settextstyle(DEFAULT_FONT,0,2)` |

Color constants: `BLACK`, `BLUE`, `GREEN`, `CYAN`, `RED`, `MAGENTA`, `YELLOW`, `WHITE`, ...

### Functions That Make Animation Possible

| Function                                | Role in animation                                    |
| --------------------------------------- | ---------------------------------------------------- |
| `cleardevice()`                         | Erases the previous frame                            |
| `delay(ms)`                             | Pauses between frames; controls FPS                  |
| `kbhit()` / `getch()`                   | Stop the loop when a key is pressed / wait for a key |
| `getmaxx()` / `getmaxy()`               | Screen limits; wrap around or bounce at the edges    |
| `setactivepage(p)` / `setvisualpage(p)` | Double buffering; no flicker                         |
| `getimage()` / `putimage()`             | Save a picture and redraw it anywhere (sprites)      |
| `setviewport()` / `clearviewport()`     | Animate inside a limited region                      |

## Transformations = Motion

A **transformation** moves every point `(x, y)` of a shape to a new point `(x', y')`. Apply a small change in every frame and you get motion: **Frame n -> P' = Transform(P) -> draw -> Frame n+1 -> repeat**.

| Transformation  | Change        | Formula                | Used for                       |
| --------------- | ------------- | ---------------------- | ------------------------------ |
| **Translation** | Position      | `(x + tx, y + ty)`     | Cars, bullets, falling objects |
| **Rotation**    | Angle         | `(x·cosθ − y·sinθ, …)` | Wheels, fans, planets          |
| **Scaling**     | Size          | `(x·sx, y·sy)`         | Pulsing, zoom in/out           |
| **Reflection**  | Mirror / flip | `(−x, y)` or `(x, −y)` | Bouncing, mirror images        |

### Translation

$$x' = x + t_x, \qquad y' = y + t_y$$

Every vertex moves by the same `(tx, ty)`; shape, size and orientation do not change. `tx > 0` moves right and `tx < 0` moves left; **`ty > 0` moves DOWN** on the screen because y points down.

```cpp
int x = 0, y = 300, tx = 5, ty = 0;
while (x < getmaxx()) {
  cleardevice();
  rectangle(x, y-20, x+80, y+20);   // body
  circle(x+20, y+30, 10);           // wheel
  circle(x+60, y+30, 10);           // wheel
  x += tx; y += ty;                 // TRANSLATION
  delay(30);
}
```

| Frame | x   | y   |
| ----- | --- | --- |
| 0     | 0   | 300 |
| 1     | 5   | 300 |
| 2     | 10  | 300 |
| 3     | 15  | 300 |

`tx` is the speed in pixels per frame; `ty += 1` each frame simulates gravity; `x > getmaxx()` stops or wraps the object.

### Rotation

About the origin:

$$x' = x\cos\theta - y\sin\theta, \qquad y' = x\sin\theta + y\cos\theta$$

About a pivot `(cx, cy)`:

$$x' = cx + (x-cx)\cos\theta - (y-cy)\sin\theta, \qquad y' = cy + (x-cx)\sin\theta + (y-cy)\cos\theta$$

In `graphics.h` y points down, so a **positive θ turns clockwise on screen**; `cos`/`sin` need **radians**: `rad = deg × π / 180`.

```cpp
float px[3] = {300, 360, 240}, py[3] = {150, 250, 250};
float cx = 300, cy = 217, ang = 0;
int pts[8];
while (!kbhit()) {
  cleardevice();
  for (int i = 0; i < 3; i++) {
    float dx = px[i]-cx, dy = py[i]-cy;
    pts[2*i]   = cx + dx*cos(ang) - dy*sin(ang);
    pts[2*i+1] = cy + dx*sin(ang) + dy*cos(ang);
  }
  pts[6] = pts[0]; pts[7] = pts[1]; // close
  drawpoly(4, pts);
  ang += 0.05;                      // ROTATION
  delay(30);
}
```

- `ang += 0.05` is about **2.9° per frame**.
- Always rotate the **original points** by the total angle (no drift); rotating the rotated result accumulates rounding.
- Orbit / planet: `x = cx + R·cos(a)`, `y = cy + R·sin(a)`.

### Scaling

From the origin:

$$x' = x s_x, \qquad y' = y s_y$$

About a fixed point `(xf, yf)`:

$$x' = xf + (x-xf)s_x, \qquad y' = yf + (y-yf)s_y$$

- `s > 1` enlarges; `s < 1` shrinks.
- `sx = sy` is uniform scaling and keeps the shape; `sx != sy` stretches it.
- From the origin the object also moves away, so scale about the center to keep it in place.

```cpp
float s = 1.0, ds = 0.03;
while (!kbhit()) {
  cleardevice();
  int r = 40 * s;                      // SCALING
  circle(300, 200, r);
  rectangle(300-r, 200-r, 300+r, 200+r);
  s += ds;                             // change factor
  if (s > 2.0 || s < 0.5) ds = -ds;    // grow / shrink
  delay(30);
}
```

A **pulse / heartbeat** oscillates `s` between **0.5 and 2**; **zoom** scales the whole scene every frame. Draw the same shape with the radius multiplied by `s`; a bigger `s` in frame n+1 makes the shape look like it is growing.

### Reflection

| Reflect about         | `(x, y)` becomes |
| --------------------- | ---------------- |
| x-axis                | `(x, −y)`        |
| y-axis                | `(−x, y)`        |
| origin                | `(−x, −y)`       |
| line `y = x`          | `(y, x)`         |
| vertical line `x = m` | `(2m − x, y)`    |

In animation, reflecting a **velocity component** (`dx -> −dx`) makes an object bounce.

```cpp
int x = 100, y = 100, dx = 4, dy = 3, r = 20;
while (!kbhit()) {
  cleardevice();
  circle(x, y, r);
  x += dx; y += dy;                     // translate
  if (x - r < 0 || x + r > getmaxx())
    dx = -dx;                           // reflect (y-axis)
  if (y - r < 0 || y + r > getmaxy())
    dy = -dy;                           // reflect (x-axis)
  delay(20);
}
```

Left / right wall: `dx = −dx`; top / bottom wall: `dy = −dy`.

## Matrix Form: One Rule for All

With homogeneous `P = (x, y, 1)`, every transformation is `P' = M · P`:

| Transformation      | Matrix (homogeneous)                                                                   | Parameters |
| ------------------- | -------------------------------------------------------------------------------------- | ---------- |
| Translation         | $\begin{bmatrix}1&0&t_x\\0&1&t_y\\0&0&1\end{bmatrix}$                                  | `tx, ty`   |
| Rotation            | $\begin{bmatrix}\cos\theta&-\sin\theta&0\\\sin\theta&\cos\theta&0\\0&0&1\end{bmatrix}$ | angle `θ`  |
| Scaling             | $\begin{bmatrix}s_x&0&0\\0&s_y&0\\0&0&1\end{bmatrix}$                                  | `sx, sy`   |
| Reflection (x-axis) | $\begin{bmatrix}1&0&0\\0&-1&0\\0&0&1\end{bmatrix}$                                     | —          |

Combine several steps by **multiplying their matrices**. Rotate about a pivot: translate by `(−cx, −cy)` -> rotate by `θ` -> translate back by `(+cx, +cy)`. **Order matters**: scale -> rotate -> translate gives the usual result (the shape turns in place, then moves).

Step the frame slider to see each transformation as motion. The dashed triangle is the original and the solid one is the current frame; scaling is about the center, and reflection is shown as a velocity flip at the wall. On the published page this is a live SVG; in a plain text editor this is just a marker, and the formulas above carry the same content.

<TransformMotionViz />

## Full Example: All Four Together

```cpp
#include <graphics.h>
#include <math.h>
int main() {
  initwindow(800, 500);
  float bx[3] = {0, 40, -40}, by[3] = {-45, 35, 35};
  float cx = 400, cy = 250, vx = 4, vy = 3;
  float ang = 0, s = 1, ds = 0.02;
  int page = 0, p[8];
  while (!kbhit()) {
    setactivepage(page); cleardevice();
    for (int i = 0; i < 3; i++) {
      float x = bx[i] * s, y = by[i] * s;       // SCALE
      p[2*i]   = cx + x*cos(ang) - y*sin(ang);  // ROTATE
      p[2*i+1] = cy + x*sin(ang) + y*cos(ang);  // + MOVE
    }
    p[6] = p[0]; p[7] = p[1];
    drawpoly(4, p);
    setvisualpage(page); page = 1 - page;
    cx += vx; cy += vy; ang += 0.05; s += ds;
    if (s > 1.6 || s < 0.6) ds = -ds;
    if (cx < 80 || cx > 720) vx = -vx;          // REFLECT
    if (cy < 80 || cy > 420) vy = -vy;
    delay(20);
  }
  closegraph();
}
```

The triangle scales, spins, moves and bounces at the window edges with double buffering, so there is no flicker.

## How the Topics Connect

| Concept          | Changes every frame   | Visible result       | Code                  |
| ---------------- | --------------------- | -------------------- | --------------------- |
| Frame / FPS      | One loop pass + wait  | Speed and smoothness | `delay(20)`           |
| Translation      | Position              | Object moves         | `cx += vx`            |
| Rotation         | Angle                 | Object spins         | `ang += 0.05`         |
| Scaling          | Size factor           | Object pulses        | `s += ds`             |
| Reflection       | Velocity sign         | Object bounces       | `vx = −vx`            |
| Double buffering | Active / visible page | No flicker           | `setvisualpage(page)` |

## Common Mistakes and Tips

| Symptom          | Cause / fix                                                 |
| ---------------- | ----------------------------------------------------------- |
| Trails on screen | Forgot `cleardevice()` at the start of each frame           |
| Choppy motion    | `delay()` too large or step too big; use about **20–30 ms** |
| Wrong rotation   | `cos`/`sin` need radians, not degrees                       |
| Shape deforms    | Rotate original points; do not accumulate rounding          |
| Flicker          | Use `setactivepage` / `setvisualpage`                       |
| Y axis flipped   | y grows downward in `graphics.h`                            |

## Summary

- **Animation** is a loop: update -> clear -> draw -> delay -> repeat.
- **Frames and FPS** control smoothness; more frames = smaller steps.
- **`graphics.h`** gives drawing functions, `cleardevice`, `delay`, pages and screen limits.
- **Transformations**: translation moves, rotation turns, scaling resizes, reflection bounces.

<RecallQuiz :questions="[
  { q: 'In graphics.h animation, what does ty > 0 do to an object?', options: ['Moves it up the screen', 'Moves it down the screen', 'Moves it to the right'], answer: 1, why: 'The origin is the top-left corner and y grows downward, so a positive ty moves the object down; a positive tx moves it right.' },
  { q: 'What is the frame time at 30 FPS?', options: ['33 ms', '30 ms', '17 ms'], answer: 0, why: 'Frame time = 1000 / FPS = 1000 / 30 = 33 ms; 17 ms is the frame time at 60 FPS.' },
  { q: 'Which transformation about a pivot is built from three matrix steps?', options: ['Mirroring across the x-axis', 'Pulsing the object in and out', 'Turning the shape by an angle'], answer: 2, why: 'Rotation about a pivot is translate by (−cx, −cy), rotate by θ, translate back by (+cx, +cy); multiplying the matrices combines them.' },
  { q: 'Why rotate the original polygon points by the total angle each frame?', options: ['To avoid accumulating rounding drift', 'To keep the polygon growing smoothly', 'To reverse the direction of rotation'], answer: 0, why: 'Applying the total angle to the original points keeps the shape rigid; rotating the already-rotated result accumulates rounding and deforms it.' },
  { q: 'What does flipping dx to −dx at the screen edge simulate?', options: ['Scaling the shape about its center', 'Bouncing off the left or right wall', 'Rotating the shape clockwise quickly'], answer: 1, why: 'Reflection in animation is a velocity sign change: dx = −dx at a vertical wall, dy = −dy at a horizontal wall.' }
]" />

_14 min read (source: 14 min)_
