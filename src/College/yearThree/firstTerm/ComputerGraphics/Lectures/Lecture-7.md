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

| Coordinate space      | Definition                 | Range                                          |
| --------------------- | -------------------------- | ---------------------------------------------- |
| **World / window**    | Defined by the application | $(x_{wmin},y_{wmin})$ to $(x_{wmax},y_{wmax})$ |
| **Viewport / device** | Mapped to screen pixels    | $(x_{vmin},y_{vmin})$ to $(x_{vmax},y_{vmax})$ |

After clipping, the remaining content is mapped to the viewport by the **window-to-viewport transformation**.

Move the point below to see both halves of 2D viewing at once: first the **clip test** against the world window, then the **map** into device pixels. The point turns red when it falls outside and is discarded before the mapping happens. On the published page this is a live SVG; in a plain text editor this is just a marker, and the formula above gives the same result.

<WindowViewportViz />

## Four Clipping Problems

| Target                 | Task                                                      |
| ---------------------- | --------------------------------------------------------- |
| **Point clipping**     | Trivial test: is the point inside the window bounds?      |
| **Line clipping**      | Determine which portion of a segment lies inside          |
| **Fill-area clipping** | Clip polygons so only the interior region remains visible |
| **Text clipping**      | Clip character strings that intersect the window boundary |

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

| Endpoint relationship                                | Action                                               |
| ---------------------------------------------------- | ---------------------------------------------------- |
| Both endpoints **outside** sharing an outside region | **Discard** the line and stop                        |
| Both endpoints **inside**                            | Continue to the next edge (or finish)                |
| One inside, one outside                              | **Chop** the line at the crossing point and continue |

**Strategy:** find lines completely inside or certainly outside before computing intersections. Cheap **bit operations** run first; expensive intersection calculations are applied only to undecided lines.

### How to Compute an Outcode

A **4-bit outcode** is built from four comparisons of the point $(x,y)$ against the window bounds $x_{wmin}, x_{wmax}, y_{wmin}, y_{wmax}$. Bit order is **top, bottom, right, left**; a bit is **1** when the point is **outside** that border, **0** when it is in the visible half-plane.

| Bit    | Weight | Set to 1 when                | Test           |
| ------ | ------ | ---------------------------- | -------------- |
| Top    | $8$    | Point is above the window    | $y > y_{wmax}$ |
| Bottom | $4$    | Point is below the window    | $y < y_{wmin}$ |
| Right  | $2$    | Point is right of the window | $x > x_{wmax}$ |
| Left   | $1$    | Point is left of the window  | $x < x_{wmin}$ |

$$\text{code} = (y > y_{wmax}?\,8:0)\;|\;(y < y_{wmin}?\,4:0)\;|\;(x > x_{wmax}?\,2:0)\;|\;(x < x_{wmin}?\,1:0)$$

```cpp
// Four comparisons and three ORs - no division, no trig.
int outcode(float x, float y, float xmin, float xmax, float ymin, float ymax) {
  int code = 0;
  if (y > ymax) code |= 8; // top
  if (y < ymin) code |= 4; // bottom
  if (x > xmax) code |= 2; // right
  if (x < xmin) code |= 1; // left
  return code;
}
```

**Worked examples.** Window $x \in [2,8]$, $y \in [2,6]$:

| Point                                          | Tests that fire          | Code                  |
| ---------------------------------------------- | ------------------------ | --------------------- |
| $(1,7)$                                        | $y>6$ and $x<2$ -> $8+1$ | `1001` (top-left)     |
| $(9,1)$                                        | $x>8$ and $y<2$ -> $2+4$ | `0110` (bottom-right) |
| $(4,4)$                                        | none                     | `0000` (inside)       |
| $(1.5,1.5)$ with window $x\in[3,7], y\in[3,6]$ | $y<3$ and $x<3$ -> $4+1$ | `0101` (bottom-left)  |
| $(9.5,7.5)$ with the same window               | $y>6$ and $x>7$ -> $8+2$ | `1010` (top-right)    |

> [!NOTE] Why the code is cheap
> Assignment needs only comparisons and OR operations. The expensive intersection calculation comes later, and only for lines that the accept/reject tests cannot decide.

### Region Codes (Outcodes)

The borderlines divide the plane into **nine regions**. Each endpoint receives a **4-bit outcode**; a bit is **0** when the point is in the **positive (visible) half-plane**, **1** otherwise. Assigning the code needs only comparisons or subtractions.

| Top-left `1001`    | Top `1000`        | Top-right `1010`    |
| ------------------ | ----------------- | ------------------- |
| Left `0001`        | **Inside `0000`** | Right `0010`        |
| Bottom-left `0101` | Bottom `0100`     | Bottom-right `0110` |

Bit order is **top, bottom, right, left**: top = above $y_{wmax}$, bottom = below $y_{wmin}$, right = beyond $x_{wmax}$, left = before $x_{wmin}$.

<OutcodeExplorer />

Pick one of the preset cases in the explorer below — no typing required. Each case shows the nine-region layout, a small picture of the line against the window, the two outcodes, their bitwise AND, and the resulting decision. The presets are the four cases from the lecture plus the worked example. On the published page these are live SVGs; in a plain text editor this is just a marker, and the table and formula above carry the same information.

![The nine regions and their outcodes, taken from the lecture PDF](imgs/region-codes-nine-regions.png)

### Trivial Accept and Trivial Reject

| Test               | Condition                                          | Meaning                                                                       |
| ------------------ | -------------------------------------------------- | ----------------------------------------------------------------------------- |
| **Trivial accept** | Both outcodes are `0000`                           | The whole line lies inside; no further processing                             |
| **Trivial reject** | Bitwise **AND** of the two outcodes is **nonzero** | Both endpoints share an outside bit, so the whole line is outside; discard it |
| **Undecided**      | AND is `0000` but at least one code is nonzero     | Compute intersections                                                         |

### Processing Undecided Lines

1. Intersect the line with the window **border lines** (left, right, bottom, top — any order).
2. Each successful intersection **clips** the line; retest the remaining segment for full inclusion or certain exclusion.
3. **Repeat** until the segment is empty or fully inside.
4. Then replace the outside endpoint with the intersection point, recompute its outcode, and loop again.

> [!NOTE] The four cases in the slides
> Case 1: `0001` & `0001` -> AND `0001` != 0 -> **reject**. Case 2: `0000` & `0000` -> **accept**. Case 3: `1000` & `0000` -> AND `0000` -> **clip**, then accept the clipped line. Case 4: `0100` (bottom) & `0010` (right) -> AND `0000` -> **iterative clipping**, clipping each endpoint until both codes are `0000`.

The geometry of those clips is interactive below: each step replaces one outside endpoint with the intersection on the named window edge and recomputes its outcode. In a plain text editor it is just this marker; the case descriptions and the worked table below carry the same steps.

<LineClipViz />

### Worked Example

Clipping window $(x_{min},x_{max},y_{min},y_{max})=(3,7,3,6)$, $P_1=(1.5,1.5)$, $P_2=(9.5,7.5)$.

The line has $\Delta x = 8$, $\Delta y = 6$, so a boundary at $x=b$ gives $y=1.5+(b-1.5)\cdot 0.75$, and a boundary at $y=b$ gives $x=1.5+(b-1.5)/0.75$.

| Step    | Endpoint                                         | Outcode              | Action              |
| ------- | ------------------------------------------------ | -------------------- | ------------------- |
| Initial | $P_1$ left+bottom `0101`, $P_2$ top+right `1010` | AND `0000`           | Clip required       |
| $x=3$   | $P_1'=(3,\,2.625)$                               | `0100` (still below) | Clip again at $y=3$ |
| $y=3$   | $P_1''=(3.5,\,3.00)$                             | `0000`               | Inside              |
| $y=6$   | $P_2'=(7.5,\,6)$                                 | `0010` (still right) | Clip again at $x=7$ |
| $x=7$   | $P_2''=(7.00,\,5.62)$                            | `0000`               | Inside              |

Final visible segment: $(3.50,\,3.00)$ to $(7.00,\,5.62)$, both outcodes `0000` -> **accept**.

![Cohen-Sutherland worked example: the clipped segment inside the window, from the lecture PDF](imgs/cohen-sutherland-worked-example.png)

> [!NOTE] Source of the numbers
> The solution slide is a figure, not text; the coordinates above are read from it and match the parametric calculation (the exact $y$ at $x=7$ is $5.625$).

## Why It Is Efficient

- **Cheap tests first** — outcode comparisons and bitwise operations are extremely fast.
- **Few intersections** — only lines that actually cross the boundary need intersection calculations.
- **Iterative refinement** — each clip moves the segment toward a trivial accept or reject.
- **Practical** — in typical scenes most lines are completely visible or completely invisible, so the algorithm rarely pays for an intersection.

## Cohen-Sutherland: worked questions

Extra practice from the study guide. Try each before opening the answer; the lecture PDF remains the source of truth.

**Q1.** Window $x\in[2,8], y\in[2,6]$. Give the outcodes of $A(1,7)$, $B(9,1)$, $C(4,4)$.

<details>
<summary>Answer</summary>

$A$: $y>6$ and $x<2$ -> `1001` (top-left). $B$: $x>8$ and $y<2$ -> `0110` (bottom-right). $C$: no test fires -> `0000` (inside).
</details>

**Q2.** Codes are `1010` and `0010`. Accept, reject, or clip?

<details>
<summary>Answer</summary>

**Reject.** The AND is `0010` != `0000`: both endpoints share the top bit (above the window), so the whole line is on the outside of that border. No intersection math is needed.
</details>

**Q3.** For $P(2,2)$, $Q(8,6)$, find the point at $u=0.25$ in $X(u)=P+u(Q-P)$.

<details>
<summary>Answer</summary>

$X(0.25)=(2,2)+0.25(6,4)=(3.5,3)$. The parameter runs from $u=0$ at $P$ to $u=1$ at $Q$, so $0.25$ is a quarter of the way along the segment.
</details>

**Q4.** Window $x\in[2,8], y\in[2,6]$. Clip $A(0,3)\to B(3,7)$.

<details>
<summary>Answer</summary>

$A$ has code `0001` (left), $B$ has code `1000` (top), AND is `0000`, so clipping is required. Slope $m=\Delta y/\Delta x=4/3$. Clip $A$ at $x=2$: $y=3+(2-0)\cdot 4/3=5.67$, giving $(2,5.67)$ with code `0000`. Clip $B$ at $y=6$: $x=0+(6-3)/(4/3)=2.25$, giving $(2.25,6)$ with code `0000`. Both inside -> the visible segment is $(2,5.67)$ to $(2.25,6)$.
</details>

**Q5.** Window $x\in[3,7], y\in[3,6]$, line $(1.5,1.5)\to(9.5,7.5)$. Using the parameter $u$, find the visible interval.

<details>
<summary>Answer</summary>

$X(u)=(1.5+8u,\;1.5+6u)$. The four bounds give $x\ge3\Rightarrow u\ge0.1875$, $x\le7\Rightarrow u\le0.6875$, $y\ge3\Rightarrow u\ge0.25$, $y\le6\Rightarrow u\le0.75$. Their intersection is $u\in[0.25,\,0.6875]$, whose endpoints are exactly $(3.5,3)$ and $(7,5.625)$ — the same result as the edge-by-edge clipping table.
</details>

## Recall: before you leave this note

Retrieve the boundary conditions, not the prose.

Bring any answer you cannot justify back to me — nothing is off-limits.

<RecallQuiz :questions="[
  { q: 'What does a nonzero AND of two outcodes mean?', options: ['Both endpoints share an outside region', 'Both endpoints sit exactly on the window edge', 'The line passes through the window center'], answer: 0, why: 'A shared set bit means both endpoints are outside the same half-plane, so the whole segment is outside: trivial reject with no intersection math.' },
  { q: 'What happens to geometry outside the clipping window?', options: ['It is mapped to the nearest viewport pixel', 'It is discarded before the viewport mapping', 'It is clipped only when it touches a vertex'], answer: 1, why: 'The clipping window defines the region mapped to the viewport. Everything outside is discarded; only intersecting geometry is clipped to the boundary.' },
  { q: 'In the worked example, what are the final clipped endpoints?', options: ['(1.5, 1.5) and (9.5, 7.5)', '(3, 3) and (7, 6) corners', '(3.50, 3.00) and (7.00, 5.62)'], answer: 2, why: 'Clipping against left, bottom, top and right edges in turn replaces each outside endpoint. The surviving segment has both outcodes 0000, so it is accepted.' }
]" />

_14 min read (source: 11 min)_
