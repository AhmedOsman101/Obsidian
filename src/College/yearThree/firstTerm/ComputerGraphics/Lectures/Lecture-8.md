---
title: Lecture 8
prev:
  text: "Lecture 7"
  link: "/College/yearThree/firstTerm/ComputerGraphics/Lectures/Lecture-7"
next:
  text: "Lecture 9"
  link: "/College/yearThree/firstTerm/ComputerGraphics/Lectures/Lecture-9"
---

<script setup>
import Stepper from '@viz/Stepper.vue'
import ProjectionViz from '@viz/ProjectionViz.vue'
import ViewFrameViz from '@viz/ViewFrameViz.vue'
import RecallQuiz from '@viz/RecallQuiz.vue'
</script>

# Computer Graphics - Lecture 8: 3D Viewing

## The 3D Viewing Pipeline

The pipeline transforms objects from **modeling coordinates** to **device coordinates** so they can be displayed on an output device:

$$\text{MC} \rightarrow \text{WC} \rightarrow \text{VC} \rightarrow \text{PC} \rightarrow \text{NC} \rightarrow \text{DC}$$

<Stepper :steps="[
  { title: 'MC - Modeling Coordinates', detail: 'Objects are placed into the world with modeling transforms.', note: 'MC to WC: place objects in the world.' },
  { title: 'WC - World Coordinates', detail: 'Position and orient the virtual camera (viewing transform).', note: 'WC to VC: camera becomes the origin.' },
  { title: 'VC - Viewing Coordinates', detail: 'Project 3D onto the 2D view plane (projection transform).', note: 'VC to PC: 3D becomes 2D.' },
  { title: 'PC - Projection Coordinates', detail: 'Normalize to a standard cube and clip.', note: 'PC to NC: normalization + clipping.' },
  { title: 'NC - Normalized Coordinates', detail: 'Map to actual pixels on the device (viewport transform).', note: 'NC to DC: coordinates become pixels.' },
  { title: 'DC - Device Coordinates', detail: 'The image is ready for the output device.', note: 'Final stage.' }
]" label="3D viewing pipeline" />

## Virtual Camera Model

Three values position and point the camera in 3D:

| Symbol    | Name                 | Role                                                                                   |
| --------- | -------------------- | -------------------------------------------------------------------------------------- |
| $P_0$     | **Eye / viewpoint**  | Location of the camera in world coordinates                                            |
| $P_{ref}$ | **Look-at / center** | Reference point the camera looks toward; defines the viewing direction                 |
| $V$       | **View-up vector**   | Specifies the up direction; usually approximately $(0,1,0)$ but can be any orientation |

## Deriving the Viewing Coordinate System

From $P_0$, $P_{ref}$, and $V$ build three unit axes:

$$N = P_0 - P_{ref}, \qquad n = \frac{N}{|N|} = (n_x,n_y,n_z)$$

$$u = \frac{V \times n}{|V \times n|} = (u_x,u_y,u_z), \qquad v = n \times u = (v_x,v_y,v_z)$$

- $n$ is the viewing direction, $u$ is perpendicular to both $V$ and $n$, and $v$ is perpendicular to $n$ and $u$.
- The three unit vectors $(n,u,v)$ with origin at $P_0$ fully define the viewing coordinate system.

The cross product used twice above is

$$a \times b = (a_y b_z - a_z b_y,\; a_z b_x - a_x b_z,\; a_x b_y - a_y b_x)$$

![The camera at P0, the look-at point, and the n, u, v axes](imgs/camera-u-v-n-frame.png)

_Extra figure from the study guide._ Note the direction of $n$: it points **backwards**, from the look-at point toward the eye, which is why $N=P_0-P_{ref}$.

> [!WARNING] Normalize the cross product
> One slide writes $u = V \times n$ without a denominator; the worked example divides by $|V \times n|$. Use the normalized form — the rotation matrix needs unit axes.

## World -> Viewing Transformation

Two steps in order — **translate**, then **rotate**:

1. $T = T(-P_0)$ moves the world origin to the camera position $P_0$.
2. $R$ is the rotation matrix formed by the axes $u$, $v$, $n$.

$$R = \begin{bmatrix} u_x & u_y & u_z & 0 \\ v_x & v_y & v_z & 0 \\ n_x & n_y & n_z & 0 \\ 0 & 0 & 0 & 1 \end{bmatrix}, \qquad M_{WC,VC} = R \cdot T$$

> [!NOTE] Row order
> The camera axes occupy the rows of $R$ as $u$, $v$, $n$ — not $n$, $u$, $v$. Writing the rows in derivation order silently produces a rotated view.

**Shortcut for the last column of $M=R\cdot T$:** it is $(-u\cdot P_0,\; -v\cdot P_0,\; -n\cdot P_0,\;1)^T$. In the lecture example $-n\cdot P_0=-\sqrt{41}\approx-6.403$, which is why that number appears at the bottom of the translation column.

## Worked Example: Complete Viewing Transformation

Given $P_0=(4,3,4)$, $P_{ref}=(0,0,0)$, $V=(0,1,0)$, transform $P=(5,4,5)$.

**1. Viewing direction.** $N = P_0 - P_{ref} = (4,3,4)$, $|N| = \sqrt{4^2+3^2+4^2} = \sqrt{41} \approx 6.403$.

$$n = \frac{N}{|N|} = \left(\tfrac{4}{\sqrt{41}},\tfrac{3}{\sqrt{41}},\tfrac{4}{\sqrt{41}}\right) \approx (0.625,\;0.469,\;0.625)$$

**2. Right vector.** $V \times n = (0.625,\;0,\;-0.625)$, $|V \times n| = 0.884$.

$$u = \frac{V \times n}{|V \times n|} = (0.707,\;0,\;-0.707)$$

**3. True up vector.**

$$v = n \times u = (-0.332,\;0.882,\;-0.332)$$

**4. Translation.**

$$T = T(-P_0) = \begin{bmatrix} 1 & 0 & 0 & -4 \\ 0 & 1 & 0 & -3 \\ 0 & 0 & 1 & -4 \\ 0 & 0 & 0 & 1 \end{bmatrix}$$

**5. Rotation.**

$$R = \begin{bmatrix} 0.707 & 0 & -0.707 & 0 \\ -0.331 & 0.883 & -0.331 & 0 \\ 0.625 & 0.469 & 0.625 & 0 \\ 0 & 0 & 0 & 1 \end{bmatrix}$$

**6. Final matrix and point.**

$$M = R \cdot T = \begin{bmatrix} 0.707 & 0 & -0.707 & 0 \\ -0.331 & 0.883 & -0.331 & 0 \\ 0.625 & 0.469 & 0.625 & -6.403 \\ 0 & 0 & 0 & 1 \end{bmatrix}$$

$$P' = M \cdot (5,4,5,1)^T = (0,\;0.221,\;1.717)$$

> [!NOTE] Hidden slides
> Steps 1–6 and the final multiplication are image-only slides in the PDF; the values above are transcribed from those images.

The camera frame itself is interactive below. Move the eye and watch the three axes and the transformed test point change; the default values reproduce the worked example exactly. On the published page this is a live SVG; in a plain text editor this is just a marker, and the six steps above carry the same numbers.

<ViewFrameViz />

## Projection

**Projection** maps a 3D object onto a **view plane** — the displayed surface — producing a 2D image.

The same cube under all four projection types is shown below; rotate it to see which one preserves dimensions, which distorts angles, and which shrinks distant faces. On the published page this is a live SVG; in a plain text editor it is just this marker, and the comparison table below stands alone.

<ProjectionViz />

![Parallel versus perspective projection, and orthographic, Cavalier and Cabinet cubes](imgs/projection-types.png)

_Extra figure from the study guide._ The dashed projectors in the left half stay parallel; the ones on the right converge at a finite center of projection, so the image of the distant object is smaller.

| Property             | **Parallel projection** | **Perspective projection**                     |
| -------------------- | ----------------------- | ---------------------------------------------- |
| Projectors           | **Parallel lines**      | **Converge** to a center                       |
| Center of projection | At **infinity**         | At a **finite** distance                       |
| Relative proportions | **Preserved**           | **Distorted** — distant objects appear smaller |
| Character            | Accurate                | Realistic but distorts proportions             |

### Parallel Projection Types

| Type             | Direction of projection                            | Properties                                                                                                                                                          |
| ---------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Orthographic** | **Normal (perpendicular)** to the projection plane | Front, top, side views; no foreshortening along axes; preserves true dimensions; used for accurate measurement in engineering and CAD                               |
| **Oblique**      | **Not normal** to the projection plane             | **Cavalier** and **Cabinet** projections; shows multiple faces at once; depth shown at an angle; distorts angles but keeps scale; useful for technical illustration |

The distinguishing condition is the **direction relative to the view-plane normal**: perpendicular means orthographic, tilted means oblique.

### Perspective Projection

Object positions transform to the view plane while projectors converge to a finite **center of projection**. **Size diminution**: distant objects project smaller than same-size objects closer to the plane. The result looks natural to the human eye, but relative sizes and angles are not preserved — useful for visualization, less so for measurement.

## View Volumes and Clipping

|               | **Orthographic view volume**                                    | **Perspective view volume**                                             |
| ------------- | --------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Shape         | **Rectangular parallelepiped (box)**                            | **Frustum** (truncated pyramid)                                         |
| Bounds        | $(x_{wmin},y_{wmin},z_{near})$ to $(x_{wmax},y_{wmax},z_{far})$ | Clipping window on the **near plane** plus **near/far clipping planes** |
| Clipping      | Geometry outside the box is discarded                           | Objects outside the frustum are clipped                                 |
| Normalization | Becomes the unit cube $(-1,-1,-1)$ to $(1,1,1)$                 | The **perspective divide** produces the foreshortening effect           |

![Orthographic view volume as a box and perspective view volume as a frustum](imgs/view-volumes.png)

_Extra figure from the study guide._ Both are bounded by near and far planes; the perspective one narrows toward the eye.

> [!NOTE] Why near and far planes exist
> They bound the depth interval kept for display; together with the clipping window they make the 3D region that maps into the normalized cube.

## Extra worked questions (study guide, not the lecture PDF)

**Q1.** $P_0=(0,0,5)$, $P_{ref}=(0,0,0)$, $V=(0,1,0)$. Find $n,u,v$.

<details>
<summary>Answer</summary>

$N=P_0-P_{ref}=(0,0,5)$, so $n=(0,0,1)$. Then $V\times n=(0,1,0)\times(0,0,1)=(1,0,0)$, already unit length, so $u=(1,0,0)$ and $v=n\times u=(0,1,0)$. This is the ordinary world frame viewed straight down $z$.
</details>

**Q2.** $P_0=(3,0,4)$, $P_{ref}=(0,0,0)$, $V=(0,1,0)$. Find $n,u,v$, build $M=R\cdot T$, and transform $P=(3,2,4)$.

<details>
<summary>Answer</summary>

$N=(3,0,4)$, $|N|=5$, so $n=(0.6,0,0.8)$. $V\times n=(0.8,0,-0.6)$, already unit length, so $u=(0.8,0,-0.6)$ and $v=n\times u=(0,1,0)$. The rows of $M$ are $(0.8,0,-0.6,0)$, $(0,1,0,0)$, $(0.6,0,0.8,-5)$, $(0,0,0,1)$ — the last column is $(-u\cdot P_0,\,-v\cdot P_0,\,-n\cdot P_0)=(0,0,-5)$. Applying $M$ to $(3,2,4,1)^T$: $x'=0.8(3)-0.6(4)=0$, $y'=2$, $z'=0.6(3)+0.8(4)-5=0$. So $P'=(0,2,0)$.
</details>

**Q3.** Why must we translate before rotating?

<details>
<summary>Answer</summary>

Rotation is about the origin. The camera is at $P_0$, not the origin, so $T(-P_0)$ must act first to bring it there. In $M=R\cdot T$ the right-hand matrix $T$ is applied first, then $R$.
</details>

## Recall: before you leave this note

Three distinctions the exam likes to mix up.

Bring any answer you cannot justify back to me — nothing is off-limits.

<RecallQuiz :questions="[
  { q: 'Which stage maps 3D viewing coordinates onto the 2D view plane?', options: ['MC to WC modeling placement', 'WC to VC camera positioning', 'VC to PC projection transform'], answer: 2, why: 'The viewing pipeline transforms MC to WC to VC to PC to NC to DC. Projection (VC to PC) is the step that drops a dimension.' },
  { q: 'What separates orthographic from oblique projection?', options: ['Whether the projectors are parallel to each other', 'Whether projection direction is normal to the plane', 'Whether the center of projection is finite'], answer: 1, why: 'Both are parallel projections. Orthographic projectors are perpendicular to the view plane; oblique projectors are tilted, as in Cavalier and Cabinet.' },
  { q: 'Which volume is a frustum with near and far planes?', options: ['Orthographic view volume box', 'Perspective view volume', 'Normalized device unit cube'], answer: 1, why: 'A perspective view volume is a truncated pyramid (frustum) bounded by near and far clipping planes; the orthographic one is a box.' }
]" />

_13 min read (source: 8 min)_
