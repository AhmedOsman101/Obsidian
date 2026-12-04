---
title: Lecture 7
prev:
  text: "Lecture 6"
  link: "/College/yearThree/firstTerm/ComputerGraphics/Lectures/Lecture-6"
next:
  text: "Lecture 8"
  link: "/College/yearThree/firstTerm/ComputerGraphics/Lectures/Lecture-8"
---

<script setup>
import OutcodeExplorer from '@viz/OutcodeExplorer.vue'
import LineClipViz from '@viz/LineClipViz.vue'
import WindowViewportViz from '@viz/WindowViewportViz.vue'
import RecallQuiz from '@viz/RecallQuiz.vue'
</script>

# Computer Graphics - Lecture 7: 2D Viewing

## The Clipping Window

A **clipping window** defines the region of the scene that will be mapped to the **viewport** for display. Everything outside this rectangular region is **discarded**; geometry that intersects the boundary is **clipped** so only the part inside remains.

The window is a rectangle in **world coordinates**:

$$x_{wmin} \le x \le x_{wmax}, \qquad y_{wmin} \le y \le y_{wmax}$$

| Coordinate space | Definition | Range |
| ---------------- | ---------- | ----- |
| **World / window** | Defined by the application | $(x_{wmin},y_{wmin})$ to $(x_{wmax},y_{wmax})$ |
| **Viewport / device** | Mapped to screen pixels | $(x_{vmin},y_{vmin})$ to $(x_{vmax},y_{vmax})$ |

After clipping, the remaining content is mapped to the viewport by the **window-to-viewport transformation**.

Move the point below to see both halves of 2D viewing at once: first the **clip test** against the world window, then the **map** into device pixels. The point turns red when it falls outside and is discarded before the mapping happens. On the published page this is a live SVG; in a plain text editor this is just a marker, and the formula above gives the same result.

<WindowViewportViz />

## Four Clipping Problems

| Target | Task |
| ------ | ---- |
| **Point clipping** | Trivial test: is the point inside the window bounds? |
| **Line clipping** | Determine which portion of a segment lies inside |
| **Fill-area clipping** | Clip polygons so only the interior region remains visible |
| **Text clipping** | Clip character strings that intersect the window boundary |

## Point Clipping

A point $P=(x,y)$ is inside if and only if both inequalities hold:

$$x_{wmin} \le x \le x_{wmax} \quad\text{and}\quad y_{wmin} \le y \le y_{wmax}$$

Only **four comparisons** are needed; if any inequality fails, the point is discarded.

## Line Clipping in Parametric Form

A segment from $P$ to $Q$ is written as

$$X(u) = P + u\,(Q-P), \qquad 0 \le u \le 1$$

where $u=0$ is $P$, $u=1$ is $Q$, and any $u$ between them is a point on the segment.

**Example.** $P=(2,2)$, $Q=(8,6)$: $X(0.5)=(2,2)+0.5(6,4)=(5,4)$, the midpoint.

To clip, find the values of $u$ where the line crosses each of the **four edges** (left, right, bottom, top). The visible portion is the **intersection of the parameter intervals** that lie inside the window.

> [!WARNING] Why not compute all crossings
> Computing the exact intersection of a line with every window edge for every segment is expensive. Cohen-Sutherland avoids most of that work with cheap tests first.

## Cohen-Sutherland Algorithm

Clip a line against the window edges in turn:

| Endpoint relationship | Action |
| --------------------- | ------ |
| Both endpoints **outside** sharing an outside region | **Discard** the line and stop |
| Both endpoints **inside** | Continue to the next edge (or finish) |
| One inside, one outside | **Chop** the line at the crossing point and continue |

**Strategy:** find lines completely inside or certainly outside before computing intersections. Cheap **bit operations** run first; expensive intersection calculations are applied only to undecided lines.

### Region Codes (Outcodes)

The borderlines divide the plane into **nine regions**. Each endpoint receives a **4-bit outcode**; a bit is **0** when the point is in the **positive (visible) half-plane**, **1** otherwise. Assigning the code needs only comparisons or subtractions.

| Top-left `1001` | Top `1000` | Top-right `1010` |
| --------------- | ---------- | ---------------- |
| Left `0001` | **Inside `0000`** | Right `0010` |
| Bottom-left `0101` | Bottom `0100` | Bottom-right `0110` |

Bit order is **top, bottom, right, left**: top = above $y_{wmax}$, bottom = below $y_{wmin}$, right = beyond $x_{wmax}$, left = before $x_{wmin}$.

<OutcodeExplorer />

The grid above gives the code of each region; the panel assigns codes to two endpoints and applies the bitwise tests. In the default example, P1 lies bottom-left (`0101`) and P2 lies top-right (`1010`), so their AND is `0000` and clipping is required.

### Trivial Accept and Trivial Reject

| Test | Condition | Meaning |
| ---- | --------- | ------- |
| **Trivial accept** | Both outcodes are `0000` | The whole line lies inside; no further processing |
| **Trivial reject** | Bitwise **AND** of the two outcodes is **nonzero** | Both endpoints share an outside bit, so the whole line is outside; discard it |
| **Undecided** | AND is `0000` but at least one code is nonzero | Compute intersections |

### Processing Undecided Lines

1. Intersect the line with the window **border lines** (left, right, bottom, top — any order).
2. Each successful intersection **clips** the line; retest the remaining segment for full inclusion or certain exclusion.
3. **Repeat** until the segment is empty or fully inside.
4. Then replace the outside endpoint with the intersection point, recompute its outcode, and loop again.

> [!NOTE] The four cases in the slides
> Case 1: `0001` & `0001` → AND `0001` ≠ 0 → **reject**. Case 2: `0000` & `0000` → **accept**. Case 3: `1000` & `0000` → AND `0000` → **clip**, then accept the clipped line. Case 4: `0100` (bottom) & `0010` (right) → AND `0000` → **iterative clipping**, clipping each endpoint until both codes are `0000`.

The geometry of those clips is interactive below: each step replaces one outside endpoint with the intersection on the named window edge and recomputes its outcode. In a plain text editor it is just this marker; the case descriptions and the worked table below carry the same steps.

<LineClipViz />

### Worked Example

Clipping window $(x_{min},x_{max},y_{min},y_{max})=(3,7,3,6)$, $P_1=(1.5,1.5)$, $P_2=(9.5,7.5)$.

The line has $\Delta x = 8$, $\Delta y = 6$, so a boundary at $x=b$ gives $y=1.5+(b-1.5)\cdot 0.75$, and a boundary at $y=b$ gives $x=1.5+(b-1.5)/0.75$.

| Step | Endpoint | Outcode | Action |
| ---- | -------- | ------- | ------ |
| Initial | $P_1$ left+bottom `0101`, $P_2$ top+right `1010` | AND `0000` | Clip required |
| $x=3$ | $P_1'=(3,\,2.625)$ | `0100` (still below) | Clip again at $y=3$ |
| $y=3$ | $P_1''=(3.5,\,3.00)$ | `0000` | Inside |
| $y=6$ | $P_2'=(7.5,\,6)$ | `0010` (still right) | Clip again at $x=7$ |
| $x=7$ | $P_2''=(7.00,\,5.62)$ | `0000` | Inside |

Final visible segment: $(3.50,\,3.00)$ to $(7.00,\,5.62)$, both outcodes `0000` → **accept**.

> [!NOTE] Source of the numbers
> The solution slide is a figure, not text; the coordinates above are read from it and match the parametric calculation (the exact $y$ at $x=7$ is $5.625$).

## Why It Is Efficient

- **Cheap tests first** — outcode comparisons and bitwise operations are extremely fast.
- **Few intersections** — only lines that actually cross the boundary need intersection calculations.
- **Iterative refinement** — each clip moves the segment toward a trivial accept or reject.
- **Practical** — in typical scenes most lines are completely visible or completely invisible, so the algorithm rarely pays for an intersection.

## Recall: before you leave this note

Retrieve the boundary conditions, not the prose.

Bring any answer you cannot justify back to me — nothing is off-limits.

<RecallQuiz :questions="[
  { q: 'What does a nonzero AND of two outcodes mean?', options: ['Both endpoints share an outside region', 'Both endpoints sit exactly on the window edge', 'The line passes through the window center'], answer: 0, why: 'A shared set bit means both endpoints are outside the same half-plane, so the whole segment is outside: trivial reject with no intersection math.' },
  { q: 'What happens to geometry outside the clipping window?', options: ['It is mapped to the nearest viewport pixel', 'It is discarded before the viewport mapping', 'It is clipped only when it touches a vertex'], answer: 1, why: 'The clipping window defines the region mapped to the viewport. Everything outside is discarded; only intersecting geometry is clipped to the boundary.' },
  { q: 'In the worked example, what are the final clipped endpoints?', options: ['(1.5, 1.5) and (9.5, 7.5)', '(3, 3) and (7, 6) corners', '(3.50, 3.00) and (7.00, 5.62)'], answer: 2, why: 'Clipping against left, bottom, top and right edges in turn replaces each outside endpoint. The surviving segment has both outcodes 0000, so it is accepted.' }
]" />

_9 min read (source: 11 min)_
