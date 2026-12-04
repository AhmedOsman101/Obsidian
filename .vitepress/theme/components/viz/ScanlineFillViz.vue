<!--
  ScanlineFillViz - interactive scan-line polygon fill on a pixel grid.

  Usage in a note:
    <script setup>
    import ScanlineFillViz from '@viz/ScanlineFillViz.vue'
    </script>
    <ScanlineFillViz />

  Optional props: points (custom polygon, added as an extra preset),
  initialY (first scan line to display).

  Features: preset shapes, play/pause with speed, Reset/Back/Step, a line
  slider, intersection provenance (edge or vertex copy), vertex-rule notes,
  paired spans and pixel counts. The lecture's worked pentagon is the default.
  SSR-safe: refs/computed at setup, rAF only inside click handlers.
-->
<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from "vue";

interface Point {
  x: number;
  y: number;
}
interface Hit {
  x: number;
  source: string;
  weight: number;
}
interface Span {
  left: number;
  right: number;
  pixels: number;
  direct?: boolean;
}
interface Note {
  text: string;
  vertex?: number;
  weight?: number;
}
interface Decision {
  vertex: number;
  weight: number;
  here: string;
  before: string;
  after: string;
  beforeY: number;
  afterY: number;
  beforeWord: string;
  afterWord: string;
  x: number;
}

const props = withDefaults(
  defineProps<{
    points?: Point[];
    initialY?: number;
  }>(),
  { points: () => [], initialY: 0 },
);

const letter = (i: number) => String.fromCharCode(65 + i);
const builtins = [
  { name: "Lecture pentagon", pts: [
    { x: 2, y: 2 }, { x: 12, y: 2 }, { x: 12, y: 8 }, { x: 7, y: 12 }, { x: 2, y: 8 },
  ] },
  { name: "Square", pts: [
    { x: 5, y: 4 }, { x: 15, y: 4 }, { x: 15, y: 14 }, { x: 5, y: 14 },
  ] },
  { name: "Notch", pts: [
    { x: 4, y: 3 }, { x: 13, y: 4 }, { x: 13, y: 13 }, { x: 9, y: 8 }, { x: 5, y: 12 },
  ] },
  { name: "Pentagon", pts: [
    { x: 8, y: 15 }, { x: 12, y: 9 }, { x: 11, y: 6 }, { x: 5, y: 3 }, { x: 4, y: 11 },
  ] },
];
const shapes = computed(() =>
  props.points.length ? [...builtins, { name: "Custom", pts: props.points }] : builtins,
);
const shapeIndex = ref(props.points.length ? shapes.value.length - 1 : 0);
const pts = computed(() => shapes.value[shapeIndex.value].pts);
const minY = computed(() => Math.min(...pts.value.map((p) => p.y)));
const maxY = computed(() => Math.max(...pts.value.map((p) => p.y)));
const maxX = computed(() => Math.max(...pts.value.map((p) => p.x)));
const totalRows = computed(() => maxY.value - minY.value + 1);

/** k = 0 means "before the first scan line"; k = N means "after the last". */
const k = ref(props.initialY ? Math.min(totalRows.value, props.initialY - minY.value + 1) : 0);
const y = computed(() => minY.value + k.value - 1);

function pixelCount(left: number, right: number): number {
  return left === right ? 0 : Math.max(0, Math.floor(right) - Math.ceil(left) + 1);
}

/** Intersections, vertex rules, spans and pixel counts for one scan row. */
function scan(row: number) {
  const P = pts.value;
  const n = P.length;
  const hits: Hit[] = [];
  const spans: Span[] = [];
  const notes: Note[] = [];

  for (let i = 0; i < n; i++) {
    const a = P[i];
    const b = P[(i + 1) % n];
    if (a.y === b.y) {
      // A horizontal edge on this row is drawn directly.
      if (row === a.y) {
        const left = Math.min(a.x, b.x);
        const right = Math.max(a.x, b.x);
        spans.push({ left, right, pixels: pixelCount(left, right), direct: true });
        notes.push({
          text: `Edge ${letter(i)}${letter((i + 1) % n)} is horizontal on this line, so draw it directly from x = ${left} to x = ${right}.`,
        });
      }
      continue;
    }
    const lo = Math.min(a.y, b.y);
    const hi = Math.max(a.y, b.y);
    if (row > lo && row < hi) {
      const x = a.x + ((row - a.y) / (b.y - a.y)) * (b.x - a.x);
      hits.push({ x, source: `edge ${letter(i)}${letter((i + 1) % n)}`, weight: 1 });
    }
  }

  const decisions: Decision[] = [];
  for (let i = 0; i < n; i++) {
    if (P[i].y !== row) continue;
    const prev = P[(i + n - 1) % n];
    const next = P[(i + 1) % n];
    if (prev.y === row || next.y === row) continue; // horizontal neighbor: handled above
    const sameSide = (prev.y - row) * (next.y - row) > 0;
    const decision: Decision = {
      vertex: i,
      weight: sameSide ? 2 : 1,
      here: letter(i),
      before: letter((i + n - 1) % n),
      after: letter((i + 1) % n),
      beforeY: prev.y,
      afterY: next.y,
      beforeWord: prev.y > row ? "above" : "below",
      afterWord: next.y > row ? "above" : "below",
      x: P[i].x,
    };
    decisions.push(decision);
    if (sameSide) {
      hits.push(
        { x: decision.x, source: `vertex ${decision.here} (copy 1)`, weight: 1 },
        { x: decision.x, source: `vertex ${decision.here} (copy 2)`, weight: 1 },
      );
    } else {
      hits.push({ x: decision.x, source: `vertex ${decision.here}`, weight: 1 });
    }
  }

  hits.sort((a, b) => a.x - b.x);
  for (let i = 0; i + 1 < hits.length; i += 2) {
    const left = hits[i].x;
    const right = hits[i + 1].x;
    spans.push({ left, right, pixels: pixelCount(left, right) });
  }
  spans.sort((a, b) => a.left - b.left);

  // Describe what actually happened after sorting and pairing, not a canned rule.
  for (const d of decisions) {
    let outcome: string;
    if (d.weight === 2) {
      const emptyPair = spans.some((s) => s.left === d.x && s.right === d.x);
      const leftSpan = spans.find((s) => s.right === d.x && s.left < d.x);
      const rightSpan = spans.find((s) => s.left === d.x && s.right > d.x);
      if (emptyPair) {
        outcome = `In the sorted list these two copies sit next to each other, so they pair together into a span [${d.x.toFixed(2)}, ${d.x.toFixed(2)}] of zero width. No pixels are painted at this tip.`;
      } else if (leftSpan && rightSpan) {
        outcome = `The two copies do NOT pair with each other. After sorting, the crossing before them pairs with the first copy and the second copy pairs with the crossing after them, giving two spans [${leftSpan.left.toFixed(2)}, ${d.x.toFixed(2)}] and [${d.x.toFixed(2)}, ${rightSpan.right.toFixed(2)}] that meet at the tip. Both sides are painted.`;
      } else {
        outcome = `The two copies keep the crossing count even and become boundaries of the spans on this row.`;
      }
    } else {
      const span = spans.find((s) => s.left === d.x || s.right === d.x);
      outcome = span
        ? `That single crossing pairs with the crossing at x = ${(span.left === d.x ? span.right : span.left).toFixed(2)} to form the span [${span.left.toFixed(2)}, ${span.right.toFixed(2)}]. It behaves exactly like a crossing in the middle of an edge.`
        : `That single crossing behaves exactly like a crossing in the middle of an edge.`;
    }
    notes.push({
      vertex: d.vertex,
      weight: d.weight,
      text: d.weight === 2
        ? `Vertex ${d.here} at (${d.x}, ${row}) is where edges ${d.before}${d.here} and ${d.here}${d.after} meet. Their other ends ${d.before} (y=${d.beforeY}) and ${d.after} (y=${d.afterY}) are both ${d.beforeWord} this row, so the boundary turns around at the tip. Emit TWO crossings at x = ${d.x}. ${outcome}`
        : `Vertex ${d.here} at (${d.x}, ${row}) is where edges ${d.before}${d.here} and ${d.here}${d.after} meet. Their other ends are on opposite sides: ${d.before} (y=${d.beforeY}) is ${d.beforeWord}, ${d.after} (y=${d.afterY}) is ${d.afterWord}. The boundary passes straight through ${d.here}. Emit ONE crossing at x = ${d.x}. ${outcome}`,
    });
  }

  // Horizontal boundary rows are drawn directly, not produced by span pairing.
  return { hits, spans, notes, pixels: spans.filter((s) => !s.direct).reduce((sum, s) => sum + s.pixels, 0) };
}

const current = computed(() => (k.value > 0 ? scan(y.value) : null));
const vertexMarks = computed(() =>
  (current.value?.notes ?? [])
    .filter((n) => n.vertex !== undefined)
    .map((n) => ({ vertex: n.vertex as number, weight: n.weight ?? 1 })),
);
const scanned = computed(() =>
  Array.from({ length: k.value }, (_, i) => {
    const row = minY.value + i;
    return { row, ...scan(row) };
  }),
);
const totalPixels = computed(() => scanned.value.reduce((sum, row) => sum + row.pixels, 0));

const gridW = computed(() => Math.max(18, maxX.value + 2));
const gridH = computed(() => Math.max(16, maxY.value + 2));
const px = (x: number) => x;
const py = (row: number) => gridH.value - row;
const polygonPath = computed(() =>
  pts.value.map((p, i) => `${i ? "L" : "M"}${px(p.x)},${py(p.y)}`).join(" ") + " Z",
);

const SPEEDS = [0.5, 1, 2, 3, 5, 8, 12, 20, 30, 50, 100];
const speed = ref(3);
const playing = ref(false);
let raf = 0;
let last = 0;
let acc = 0;

function stop() {
  playing.value = false;
  if (raf) cancelAnimationFrame(raf);
  raf = 0;
}
function loop(now: number) {
  if (!playing.value) return;
  acc += ((now - last) / 1000) * SPEEDS[speed.value];
  last = now;
  while (acc >= 1 && k.value < totalRows.value) {
    acc -= 1;
    k.value++;
  }
  if (k.value >= totalRows.value) stop();
  else raf = requestAnimationFrame(loop);
}
function togglePlay() {
  if (playing.value) return stop();
  if (k.value >= totalRows.value) k.value = 0;
  playing.value = true;
  acc = 0;
  last = performance.now();
  raf = requestAnimationFrame(loop);
}
function step(delta: number) {
  stop();
  k.value = Math.min(totalRows.value, Math.max(0, k.value + delta));
}
function selectShape(i: number) {
  stop();
  shapeIndex.value = i;
  k.value = props.initialY ? Math.min(totalRows.value, props.initialY - minY.value + 1) : 0;
}
onBeforeUnmount(stop);
</script>

<template>
  <figure class="viz-scan" role="group" aria-label="Scan-line polygon fill explorer">
    <figcaption class="viz-scan__title">Scan-line fill · {{ shapes[shapeIndex].name }}</figcaption>

    <div class="viz-scan__shapes" role="group" aria-label="Polygon shape">
      <button
        v-for="(s, i) in shapes"
        :key="s.name"
        type="button"
        :aria-pressed="shapeIndex === i"
        @click="selectShape(i)"
      >{{ s.name }}</button>
    </div>

    <svg
      class="viz-scan__svg"
      :viewBox="`-1.2 -0.4 ${gridW + 1.8} ${gridH + 1.2}`"
      :style="{ '--viz-scan-cols': gridW }"
      role="img"
      aria-label="Polygon, scan line and filled spans"
    >
      <g class="viz-scan__grid">
        <line v-for="x in gridW + 1" :key="`x${x}`" :x1="x - 1" y1="0" :x2="x - 1" :y2="gridH" />
        <line v-for="row in gridH + 1" :key="`y${row}`" x1="0" :y1="row - 1" :x2="gridW" :y2="row - 1" />
      </g>
      <g class="viz-scan__ticks">
        <text
          v-for="i in Math.floor(gridW / 2) + 1"
          :key="`tx${i}`"
          class="is-x"
          :x="i * 2 - 2"
          :y="gridH + 0.2"
        >{{ i * 2 - 2 }}</text>
        <text
          v-for="i in Math.floor(gridH / 2)"
          :key="`ty${i}`"
          class="is-y"
          x="-0.2"
          :y="gridH - i * 2 + 0.2"
        >{{ i * 2 }}</text>
      </g>

      <template v-for="s in scanned" :key="`row${s.row}`">
        <line
          v-for="(span, i) in s.spans"
          :key="`fill${s.row}-${i}`"
          :x1="px(span.left)"
          :y1="py(s.row)"
          :x2="px(span.right)"
          :y2="py(s.row)"
          class="viz-scan__filled"
        />
      </template>
      <line
        v-for="(s, i) in current?.spans ?? []"
        :key="`span${i}`"
        :x1="px(s.left)"
        :y1="py(y)"
        :x2="px(s.right)"
        :y2="py(y)"
        class="viz-scan__span"
      />

      <path :d="polygonPath" class="viz-scan__poly" />
      <g class="viz-scan__vertices">
        <circle
          v-for="(p, i) in pts"
          :key="`v${i}`"
          :cx="px(p.x)"
          :cy="py(p.y)"
          r="0.22"
          :class="current?.notes.some((n) => n.vertex === i) ? 'is-active' : ''"
        />
        <text v-for="(p, i) in pts" :key="`vl${i}`" :x="px(p.x) + 0.3" :y="py(p.y) - 0.3">{{ letter(i) }}</text>
      </g>

      <line
        v-if="k > 0"
        :x1="0"
        :y1="py(y)"
        :x2="gridW"
        :y2="py(y)"
        class="viz-scan__line"
      />
      <circle
        v-for="(hit, i) in current?.hits ?? []"
        :key="`hit${i}`"
        :cx="px(hit.x)"
        :cy="py(y)"
        r="0.24"
        class="viz-scan__hit"
      />
      <circle
        v-for="n in vertexMarks"
        :key="`note${n.vertex}`"
        :cx="px(pts[n.vertex].x)"
        :cy="py(y)"
        r="0.55"
        :class="n.weight === 2 ? 'viz-scan__mark is-two' : 'viz-scan__mark is-one'"
      />
    </svg>

    <div class="viz-scan__controls">
      <button type="button" @click="k = 0">Reset</button>
      <button type="button" @click="step(-1)" :disabled="k === 0">Back</button>
      <button type="button" class="is-play" @click="togglePlay">{{ playing ? 'Pause' : 'Play' }}</button>
      <button type="button" @click="step(1)" :disabled="k === totalRows">Step</button>
      <label>Speed <input v-model.number="speed" type="range" min="0" max="10" step="1" /> {{ SPEEDS[speed] }} lines/s</label>
      <label>Line <input v-model.number="k" type="range" min="0" :max="totalRows" step="1" /> {{ k }} / {{ totalRows }}</label>
    </div>

    <div class="viz-scan__panel" aria-live="polite">
      <template v-if="!current">
        <p>Press Play or Step. The scan line starts at the lowest vertex (y = {{ minY }}) and moves up one line at a time to y = {{ maxY }}.</p>
        <p><strong>The invariant:</strong> sort the crossings on a row by x and pair them first-with-second, third-with-fourth. Each pair becomes one painted span from a left x to a right x. This only works when the number of crossings is even.</p>
        <p><strong>Why a vertex needs a decision:</strong> two edges meet there at the same x, so "how many times does the line cross the polygon?" is ambiguous. Look at the other endpoint of each of those two edges. <em>Above</em> means a larger y than this row, <em>below</em> a smaller one. One endpoint above and one below means the boundary passes through the vertex: emit <strong>1 crossing</strong>, exactly like hitting the middle of an edge. Both endpoints on the same side means the polygon reaches a tip and turns back: emit <strong>2 crossings</strong> at the same x. Those copies keep the count even; what they pair with depends on the rest of the row. At an isolated top tip they pair together and paint nothing; at the bottom of a notch they become the shared boundary of two painted spans.</p>
        <p>Getting this wrong breaks the even count: with an odd crossing you cannot form all left/right pairs, so a real span disappears or the wrong pixels get painted.</p>
        <p class="viz-scan__legend"><span class="is-one"></span> green ring = 1 crossing · <span class="is-two"></span> red ring = 2 crossings</p>
      </template>
      <template v-else>
        <p><strong>Scan line y = {{ y }}</strong> (line {{ k }} of {{ totalRows }})</p>
        <table v-if="current.hits.length">
          <thead><tr><th>#</th><th>x</th><th>Source</th></tr></thead>
          <tbody>
            <tr v-for="(hit, i) in current.hits" :key="i">
              <td>{{ i + 1 }}</td><td>{{ hit.x.toFixed(2) }}</td><td>{{ hit.source }}</td>
            </tr>
          </tbody>
        </table>
        <p v-else>No edge crossings on this line.</p>
        <p v-for="(note, i) in current.notes" :key="i" :class="note.weight === 2 ? 'is-two' : note.weight === 1 ? 'is-one' : ''">{{ note.text }}</p>
        <p>
          Fill:
          <strong v-if="current.spans.length">{{ current.spans.map((s) => `x ${s.left.toFixed(2)} to ${s.right.toFixed(2)}`).join(', ') }}</strong>
          <strong v-else>nothing to fill</strong>
        </p>
        <p>Pixels this row: <strong>{{ current.pixels }}</strong> · Total so far: <strong>{{ totalPixels }}</strong></p>
      </template>
    </div>
  </figure>
</template>

<style scoped>
.viz-scan {
  --two: var(--vp-c-danger-1, #d92d20);
  --one: var(--vp-c-success-1, #12843a);
  margin: 16px 0;
  padding: 12px 14px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
}
.viz-scan__title {
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}
.viz-scan__shapes {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 10px;
}
.viz-scan__svg {
  --viz-scan-cell: 0.5cm;
  display: block;
  width: calc(var(--viz-scan-cols, 18) * var(--viz-scan-cell));
  max-width: 100%;
  height: auto;
  margin-inline: auto;
}
.viz-scan__grid line {
  stroke: var(--vp-c-divider);
  stroke-width: 0.03;
}
.viz-scan__ticks text {
  fill: var(--vp-c-text-2);
  font-size: 0.55px;
}
.viz-scan__ticks text.is-x {
  text-anchor: middle;
}
.viz-scan__ticks text.is-y {
  text-anchor: end;
}
.viz-scan__filled {
  stroke: var(--vp-c-brand-2);
  stroke-width: 0.6;
  stroke-linecap: round;
  opacity: 0.5;
}
.viz-scan__span {
  stroke: var(--vp-c-brand-1);
  stroke-width: 0.7;
  stroke-linecap: round;
}
.viz-scan__poly {
  fill: none;
  stroke: var(--vp-c-text-1);
  stroke-width: 0.1;
}
.viz-scan__vertices circle {
  fill: var(--vp-c-text-1);
}
.viz-scan__vertices circle.is-active {
  stroke: var(--two);
  stroke-width: 0.1;
}
.viz-scan__vertices text {
  fill: var(--vp-c-text-1);
  font-size: 0.5px;
  font-weight: 600;
}
.viz-scan__line {
  stroke: color-mix(in srgb, var(--vp-c-brand-1) 45%, transparent);
  stroke-width: 0.3;
}
.viz-scan__hit {
  fill: var(--vp-c-bg);
  stroke: var(--vp-c-brand-2);
  stroke-width: 0.08;
}
.viz-scan__mark {
  fill: none;
  stroke-width: 0.14;
}
.viz-scan__mark.is-two { stroke: var(--two); }
.viz-scan__mark.is-one { stroke: var(--one); }
.viz-scan__controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
  margin-top: 10px;
  font-size: 12px;
  color: var(--vp-c-text-2);
}
.viz-scan__controls button,
.viz-scan__shapes button {
  padding: 5px 12px;
  font-size: 12px;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  cursor: pointer;
}
.viz-scan__shapes button[aria-pressed="true"],
.viz-scan__controls button.is-play {
  background: var(--vp-c-brand-1);
  color: var(--vp-c-bg);
  border-color: var(--vp-c-brand-1);
}
.viz-scan__controls button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.viz-scan__controls label {
  display: flex;
  align-items: center;
  gap: 6px;
}
.viz-scan__controls input {
  width: 110px;
  accent-color: var(--vp-c-brand-1);
}
.viz-scan__panel {
  margin-top: 10px;
  font-size: 12px;
  line-height: 1.5;
  color: var(--vp-c-text-2);
}
.viz-scan__panel p {
  margin: 4px 0;
}
.viz-scan__panel strong {
  color: var(--vp-c-text-1);
  font-family: var(--vp-font-family-mono);
}
.viz-scan__panel table {
  border-collapse: collapse;
  margin: 14px 0 16px;
  font-size: 14px;
  line-height: 1.7;
  font-variant-numeric: tabular-nums;
}
.viz-scan__panel th,
.viz-scan__panel td {
  padding: 14px 36px 14px 0;
  text-align: left;
  white-space: nowrap;
  border: 0;
  border-bottom: 1px solid var(--vp-c-divider);
}
.viz-scan__panel th:last-child,
.viz-scan__panel td:last-child {
  padding-right: 0;
}
.viz-scan__panel tbody tr {
  background: transparent;
}
.viz-scan__panel th {
  color: var(--vp-c-text-2);
}
.viz-scan__panel p.is-two {
  padding-left: 10px;
  border-left: 3px solid var(--two);
}
.viz-scan__panel p.is-one {
  padding-left: 10px;
  border-left: 3px solid var(--one);
}
.viz-scan__legend span {
  display: inline-block;
  width: 10px;
  height: 10px;
  margin-right: 3px;
  border: 2px solid var(--one);
  border-radius: 50%;
  vertical-align: -1px;
}
.viz-scan__legend span.is-two {
  margin-left: 8px;
  border-color: var(--two);
}
</style>
