---
title: Lecture 5
prev:
  text: "Lecture 4"
  link: "/College/yearThree/firstTerm/ComputerGraphics/Lectures/Lecture-4"
next:
  text: "Lecture 6"
  link: "/College/yearThree/firstTerm/ComputerGraphics/Lectures/Lecture-6"
---

<script setup>
import ScanlineFillViz from '@viz/ScanlineFillViz.vue'
import FillWaveViz from '@viz/FillWaveViz.vue'
import FillCompareViz from '@viz/FillCompareViz.vue'
import RecallQuiz from '@viz/RecallQuiz.vue'
</script>

# Computer Graphics - Lecture 5: Polygon Filling

## What Polygon Filling Means

**Polygon filling** colors the interior of a polygon with a solid color, a pattern, or a texture while keeping the **boundary** intact.

| Algorithm                  | How it reaches the interior                                           | Starts from       |
| -------------------------- | --------------------------------------------------------------------- | ----------------- |
| **Scan-line polygon fill** | Scans horizontal lines and fills the spans between intersection pairs | The lowest vertex |
| **Flood fill**             | Spreads from a seed to neighbors that match the target color          | A **seed point**  |
| **Boundary fill**          | Spreads from a seed until it meets the boundary color                 | A **seed point**  |

The scan-line method works on the **geometry** of the polygon. Flood fill and boundary fill work on the **pixels** already on the screen, so they need a closed boundary to exist first.

## Types of Fill

| Type             | Definition                                                                                   |
| ---------------- | -------------------------------------------------------------------------------------------- |
| **Solid fill**   | Every interior pixel is illuminated with one solid color                                     |
| **Pattern fill** | The interior is filled with an arbitrary predefined pattern, such as lines, dots, or a hatch |

## Polygon Representation

A polygon with $n$ vertices is an **ordered list** of coordinate pairs:

$$P = \{(x_1,y_1),\;(x_2,y_2),\;\dots,\;(x_n,y_n)\}$$

| Property      | Consequence                                                      |
| ------------- | ---------------------------------------------------------------- |
| $n$ pairs     | The polygon has $n$ vertices and $n$ edges                       |
| Order matters | Consecutive pairs define edges; a random order changes the shape |
| Closed cycle  | The last vertex connects back to the first                       |
| 2D form       | Each vertex is one $(x,y)$ pair, not two separate coordinates    |

**Example.** The list $(2,2), (8,2), (8,6), (4,9)$ is a quadrilateral with four edges: bottom, right side, top-right slanted side, and left slanted side back to the start.

## The Scan-Line Polygon Fill Algorithm

The algorithm scans the polygon **horizontally** from its **lowermost vertex** to its **topmost vertex**.

1. Find the intersection between the scan line and every edge of the polygon.
2. Sort the intersection points by their $x$ value.
3. Draw a line from $(x_1,y_k)$ to $(x_2,y_k)$ with the required color, then from $(x_3,y_k)$ to $(x_4,y_k)$, and so on.
4. Move up one scan line and repeat until the top vertex is reached.

For an edge from $(x_1,y_1)$ to $(x_2,y_2)$, the crossing $x$ on row $y$ is

$$x = x_1 + (y-y_1)\,\frac{x_2-x_1}{y_2-y_1}$$

which is just linear interpolation along the edge. Horizontal edges have $y_2=y_1$ and are drawn directly instead of being crossed.

The interactive fill below steps one scan line at a time. It shows the raw intersections with their source edge or vertex, the vertex count (once or twice) with the reason, the paired spans, and the pixel count for each row. Switch shape presets to see local maxima and minima; press Play to watch the scan move. In a plain text editor it is just this marker, so the notes above and below stand on their own.

<ScanlineFillViz />

### The Vertex Problem

The algorithm pairs crossings as **first with second, third with fourth**, and so on, so each row needs an **even** number of crossings. A row that passes exactly through a vertex breaks that assumption: two edges meet at the same $x$, so "how many times did the boundary get crossed here?" has two possible answers.

**What the two neighbors are.** Look at the two edges joined to that vertex — the incoming one and the outgoing one. The other endpoints of those edges are the neighboring vertices, the entries directly before and after it in the ordered list. Compare each neighbor's $y$ with the scan line's $y$: **above** means a larger $y$, **below** a smaller one. In these lecture examples $y$ grows upward; in `graphics.h` it grows downward. The algorithm only compares values, so the rule works either way.

**Why the choice changes real pixels.**

| Decision                        | Geometry at the vertex                                                               | What happens on this row                                                                                                                                                                                             |
| ------------------------------- | ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1 crossing**                  | The boundary passes through the vertex like any other edge crossing                  | That crossing pairs with another one on the far side of the polygon; the pair paints a real left-to-right span                                                                                                       |
| **2 crossings at the same $x$** | The polygon reaches a tip and turns back; the line only touches it at that one point | The count stays even. With no other crossings (an isolated top tip) the copies pair together into a **zero-width span** and paint nothing; with other crossings they become the shared boundary of two painted spans |
| Wrong count                     | —                                                                                    | Odd number of crossings, one left unpaired: a real span disappears or the wrong pixels are painted                                                                                                                   |

### Special Case 1: Tip of the Shape (Local Maximum or Minimum), Count Twice

If $y$ **increases to the vertex and then decreases** (local maximum), or **decreases to the vertex and then increases** (local minimum), both neighboring vertices are on the **same side** of the scan line. The vertex counts as **two** intersection points at the same $x$.

The scan line touches the polygon at a single point, so the pair of intersections has zero length and draws nothing, while the parity of the remaining intersections stays correct.

**Example.** A diamond with a top vertex at $(6,12)$ and a scan line at $y=12$: both edges meeting there come from below, so the vertex counts twice, $x_1=x_2=6$. The span from 6 to 6 is empty, and the polygon is not filled above its top.

> [!NOTE] Machine view: the two copies do not always pair together
> The rule only guarantees an **even** crossing count. Pairing happens later, after every $x$ on the row is collected and sorted. In the diamond example the row contains just $6, 6$, so the copies pair together and paint nothing. If a row with two tip copies also has crossings on both sides (the bottom of a notch), sorting gives, for example, $4.56, 9, 9, 13$: the left crossing pairs with the first copy and the second copy pairs with the right crossing, producing two spans $[4.56,9]$ and $[9,13]$ that meet at the tip. Both sides are painted.

### Special Case 2: Pass-Through (Monotonic), Count Once

If the neighboring vertices lie on **opposite sides** of the scan line — one above and one below — the boundary passes through the vertex on its way from one to the other. The vertex counts as **one** intersection point, exactly as if the line had crossed the middle of an edge.

**Example.** In the worked pentagon, $(12,8)$ has neighbor $(12,2)$ below it and neighbor $(7,12)$ above it. The right boundary passes straight through, so this vertex counts **once** and the row fills normally from $x=2$ to $x=12$.

> [!NOTE] Why $y=8$ is not a second horizontal-edge row
> At $y=2$ the polygon really has a horizontal **edge** $E_1$ from $(2,2)$ to $(12,2)$; the code draws that span directly and skips the vertex test at its endpoints. At $y=8$ there is no horizontal edge — $C=(12,8)$ and $E=(2,8)$ are endpoints of vertical or slanted edges that merely share the same $y$. Each vertex is tested separately, each emits **one** crossing, and the result is an ordinary span from $x=2$ to $x=12$. The annotation marks a decision the code had to make, not a different picture.

> [!NOTE] The rule in one line
> Count the vertex **twice** when both neighboring vertices are on the **same side** of the scan line — the shape turns around at a tip. Count it **once** when they are on **opposite sides** — the boundary passes through. Either way the number of crossings on the row stays even.

![A vertex where y changes direction counts twice; a monotonic pass counts once](imgs/vertex-count-cases.png)

_Extra figure from the study guide._ The left shape turns around at the dashed row (both neighbors on the same side); the right one passes straight through it.

### Worked Example: Scan-Line Fill of a Pentagon

Fill the polygon with vertices $(2,2)$, $(12,2)$, $(12,8)$, $(7,12)$, $(2,8)$.

**Edges.**

| Edge  | Endpoints            | Equation for $x$ on a scan line |
| ----- | -------------------- | ------------------------------- |
| $E_1$ | $(2,2)$ to $(12,2)$  | horizontal bottom, $y=2$        |
| $E_2$ | $(12,2)$ to $(12,8)$ | $x=12$                          |
| $E_3$ | $(12,8)$ to $(7,12)$ | $x=12-1.25(y-8)$                |
| $E_4$ | $(7,12)$ to $(2,8)$  | $x=7+1.25(y-12)$                |
| $E_5$ | $(2,8)$ to $(2,2)$   | $x=2$                           |

**Vertex checks.** At $(12,8)$ the neighbors $(12,2)$ and $(7,12)$ lie below and above the row, so the boundary passes through: **once**. At $(2,8)$ the neighbors $(7,12)$ and $(2,2)$ lie above and below: **once**. At $(7,12)$ both neighbors, $(12,8)$ and $(2,8)$, lie below the row — the polygon turns around at this top tip: **twice** at $x=7$.

**Scan by scan.**

| Scan line $y$ | Intersections $x$                       | Span filled   | Pixels ($\lceil x_{left}\rceil$ to $\lfloor x_{right}\rfloor$) |
| ------------- | --------------------------------------- | ------------- | -------------------------------------------------------------- |
| 3             | 2, 12                                   | 2 to 12       | 2 to 12, 11 pixels                                             |
| 4             | 2, 12                                   | 2 to 12       | 11 pixels                                                      |
| 5             | 2, 12                                   | 2 to 12       | 11 pixels                                                      |
| 6             | 2, 12                                   | 2 to 12       | 11 pixels                                                      |
| 7             | 2, 12                                   | 2 to 12       | 11 pixels                                                      |
| 8             | 2, 12 (two vertices, each counted once) | 2 to 12       | 11 pixels                                                      |
| 9             | 3.25, 10.75                             | 3.25 to 10.75 | 4 to 10, 7 pixels                                              |
| 10            | 4.5, 9.5                                | 4.5 to 9.5    | 5 to 9, 5 pixels                                               |
| 11            | 5.75, 8.25                              | 5.75 to 8.25  | 6 to 8, 3 pixels                                               |
| 12            | 7, 7 (local maximum, counted twice)     | empty         | 0 pixels                                                       |

Total filled pixels: $6 \times 11 + 7 + 5 + 3 = 81$.

![Worked scan-line spans on rows y=6 and y=4 for a different pentagon](imgs/scanline-worked-spans.png)

_Extra figure from the study guide._ It uses a different polygon, but it shows the same idea as the table: paired crossings become spans, and a vertex hit can produce two spans that meet at the vertex.

> [!NOTE] Why row 12 fills nothing
> The top vertex is a single point. Counting it twice produces a pair with the same $x$, so the span length is zero. That is exactly the behavior the special case is designed to give.

## Flood Fill

**Flood fill** fills a connected area with a new color, starting from a pixel called the **seed point**. It spreads to neighboring pixels that satisfy the filling condition and stops when no eligible neighbor is left.

| Variant                  | Neighbors checked                             | Behavior                          |
| ------------------------ | --------------------------------------------- | --------------------------------- |
| **4-connected (4-fill)** | Up, down, left, right                         | Diagonal pixels are not neighbors |
| **8-connected (8-fill)** | Up, down, left, right, and the four diagonals | Fill can spread diagonally        |

![Four-connected neighbors versus eight-connected neighbors, with a diagonal wall](imgs/connectivity-4-vs-8.png)

_Extra figure from the study guide._ The wall is one pixel thick: 4-connectivity cannot cross it, 8-connectivity steps between the diagonal pixels. The lecture PDF's $6\times6$ example below gives the same result in numbers.

The two grids below apply the **same seed and the same step** to the same wall. Step them together: the 4-fill stops at the diagonal wall, while the 8-fill slips through the corner gap. Switch to boundary fill to see a closed border stop both variants. On the published page these are live SVGs; in a plain text editor this is just a marker.

<FillCompareViz />

### How It Works

1. **Start:** pick a pixel inside the area to be filled.
2. **Flood:** change its color, then examine its neighbors.
3. **Continue:** every neighbor that satisfies the condition is colored and processed in turn.
4. **Stop:** when no unfilled neighbor satisfies the condition.

The visualizer below steps the wavefront outward from the seed, one pixel at a time. Switch between **4-connected** and **8-connected** to see the diagonal leak directly, and between **flood fill** and **boundary fill** to compare their stopping conditions. In a plain text editor it is just this marker; the prose and tables below give the same information.

<FillWaveViz />

**Color roles in the example.** White pixels can be filled with red. Blue pixels are not the target color and must not be filled. Red pixels are already filled and are not processed again.

> [!WARNING] Flood fill is local
> Flood fill fills only the connected area **reachable from the seed point**. It does not fill every pixel of that color in the image. Two separate regions of white need two separate seeds.

### Worked Example: 4-Connected vs. 8-Connected

A $6\times6$ grid has a boundary drawn along the anti-diagonal, so that $r+c=5$ for every boundary pixel. The seed is at the top-left corner $(0,0)$.

```text
row 0:  S  .  .  .  .  B
row 1:  .  .  .  .  B  .
row 2:  .  .  .  B  .  .
row 3:  .  .  B  .  .  .
row 4:  .  B  .  .  .  .
row 5:  B  .  .  .  .  .
```

The boundary has 6 pixels, so 30 pixels are free.

| Variant    | Cells reached                                                             | Count |
| ---------- | ------------------------------------------------------------------------- | ----- |
| **4-fill** | Only the triangle above the boundary, where $r+c<5$                       | 15    |
| **8-fill** | The whole grid, because a diagonal step slips between two boundary pixels | 30    |

The 4-connected fill cannot cross a diagonal wall, because moving only up, down, left, or right never passes between two corner-touching boundary pixels. The 8-connected fill can step diagonally through the gap and leaks into the region on the other side.

> [!NOTE] When the leak matters
> A thin diagonal line drawn with 4-connected pixels is watertight for 4-fill and leaky for 8-fill. A drawing package that offers both modes is really asking which of the two behaviors the artist wants.

### Flood Fill Task Procedure

The task slide gives the outline of a paint-style fill:

1. Draw all edges into a buffer so a closed boundary exists.
2. Choose a **seed** position inside the area to be filled.
3. While progress is possible, **flood out** from the seed or from already colored pixels using 4-fill or 8-fill.

The loop ends when no neighbor can be colored, which means the seed region is completely surrounded by boundary or by the fill color.

## Boundary Fill

**Boundary fill** fills the interior of a closed region from a seed point and stops when it reaches the **boundary color**.

| Variant                       | Neighbors checked                      |
| ----------------------------- | -------------------------------------- |
| **4-connected boundary fill** | Up, down, left, right                  |
| **8-connected boundary fill** | The four sides plus the four diagonals |

**Condition.** A pixel is filled only if its color is **different from both the boundary color and the fill color**. The algorithm therefore needs two colors supplied by the caller: the **border color** and the **fill color**.

```c
// Boundary fill outline (4-connected)
void boundaryFill(int x, int y, int border, int fill) {
  int current = getpixel(x, y);
  if (current != border && current != fill) {
    putpixel(x, y, fill);
    boundaryFill(x + 1, y, border, fill);
    boundaryFill(x - 1, y, border, fill);
    boundaryFill(x, y + 1, border, fill);
    boundaryFill(x, y - 1, border, fill);
  }
}
```

The `current != fill` test is not decoration. Without it the function calls itself forever on pixels it has already colored.

## Boundary Fill vs. Flood Fill

| Comparison      | **Boundary fill**                                     | **Flood fill**                                                      |
| --------------- | ----------------------------------------------------- | ------------------------------------------------------------------- |
| Main condition  | Checks the **boundary color**                         | Checks the **original (target) color**                              |
| Required colors | Boundary color and fill color                         | Original color and fill color                                       |
| When it stops   | At boundary-colored pixels or already filled pixels   | At pixels that do not match the target color, or are already filled |
| Main purpose    | Fill an enclosed region while preserving its boundary | Replace a connected region of a specified color                     |

> [!NOTE] Which one to use
> Boundary fill assumes a drawn outline, so it suits shape tools that stroke an outline first. Flood fill assumes a flat background, so it suits the paint bucket, where clicking a white area replaces exactly that area and leaves the outline alone.

## Extra worked questions (study guide, not the lecture PDF)

These use a different pentagon, so they are practice for the _rule_, not new lecture content. Try each before opening the answer.

**Q1.** Polygon $A(1,1), B(9,1), C(9,8), D(5,4), E(1,8)$. Find the spans on scan line $y=7$.

<details>
<summary>Answer</summary>

Edges crossing $y=7$: $EA$ at $x=1$, $DE$ at $x=2$, $CD$ at $x=8$, $BC$ at $x=9$. Sorted crossings: $1, 2, 8, 9$, so the pairs are $(1,2)$ and $(8,9)$. The row paints two short spans, one on each side of the notch.
</details>

**Q2.** A scan line passes through a vertex at $y=5$; its two neighboring vertices have $y=2$ and $y=9$. Count the vertex once or twice? Why?

<details>
<summary>Answer</summary>

**Once.** The neighbors are on opposite sides of the row ($2 < 5 < 9$), so the boundary passes straight through the vertex. It behaves like an ordinary edge crossing.
</details>

**Q3.** A one-pixel-thick diagonal line bounds a region. Which connectivity is safe for fill, and why?

<details>
<summary>Answer</summary>

**4-connected.** Its moves are only up, down, left and right, so it cannot pass between two corner-touching boundary pixels. An 8-connected fill can step diagonally through the gap and leak into the other region.
</details>

**Q4.** State the scan-line fill algorithm in four steps.

<details>
<summary>Answer</summary>

Scan from $y_{min}$ to $y_{max}$; intersect the row with every edge; sort the crossings by $x$; pair them (1st–2nd, 3rd–4th, …) and paint each span in the fill color.
</details>

**Q5.** Give two differences between flood fill and boundary fill.

<details>
<summary>Answer</summary>

Flood fill checks the **original (target) color** and needs the target and fill colors; boundary fill checks the **border color** and needs the border and fill colors. Flood replaces a connected region of one color; boundary fill preserves a drawn outline.
</details>

**Q6.** A seed is at $(5,5)$. List its 4-connected neighbors and the extra 8-connected ones.

<details>
<summary>Answer</summary>

4-connected: $(5,6)$, $(5,4)$, $(4,5)$, $(6,5)$. The four additional diagonals are $(4,6)$, $(6,6)$, $(4,4)$, $(6,4)$.
</details>

## Recall: before you leave this note

Answer each question out loud before clicking. Say _why_ after the feedback, even when you are right — that is the part that survives the exam.

Bring any answer you cannot justify back to me — nothing is off-limits.

<RecallQuiz :questions="[
  { q: 'A tip emits two identical x values. What decides whether they paint a span?', options: ['How many other crossings sort alongside them', 'Which color the caller passes to boundary fill', 'How many vertices the polygon has in total'], answer: 0, why: 'Pairing happens after sorting all x values. With no other crossings the copies pair together into an empty span; with crossings on both sides they become the shared boundary of two painted spans.' },
  { q: 'On the 6x6 diagonal wall, how many cells does 4-connected fill reach?', options: ['30', '16', '15'], answer: 2, why: 'The 4-fill reaches only the triangle where r + c < 5, which is 15 cells. The 8-fill slips through the diagonal gaps and reaches all 30.' },
  { q: 'Which condition actually stops boundary fill?', options: ['A neighbor matches the original target color', 'The pixel matches the border or fill color', 'The scan line reaches the top vertex'], answer: 1, why: 'Boundary fill needs the border color and the fill color. It stops at a boundary-colored pixel and will not revisit an already filled pixel.' }
]" />

_22 min read (source: 7 min)_
