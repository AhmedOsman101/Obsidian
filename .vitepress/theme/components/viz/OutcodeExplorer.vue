<!--
  OutcodeExplorer - Cohen-Sutherland region codes, no manual point entry.

  Usage:
    <script setup>
    import OutcodeExplorer from '@viz/OutcodeExplorer.vue'
    </script>
    <OutcodeExplorer />

  Preset cases from Lecture 7 (reject, accept, one outside, opposite sides,
  and the worked example). Pick a case to see its outcodes, bitwise AND,
  decision, and a small picture of the line against the window. SSR-safe.
-->
<script setup lang="ts">
import { computed, ref } from "vue";

interface Point { x: number; y: number }
interface Preset {
  name: string;
  p1: Point;
  p2: Point;
  takeaway: string;
}

const props = withDefaults(
  defineProps<{ xmin?: number; xmax?: number; ymin?: number; ymax?: number }>(),
  { xmin: 3, xmax: 7, ymin: 3, ymax: 6 },
);

const presets: Preset[] = [
  {
    name: "Case 1 · both left",
    p1: { x: 1, y: 4 }, p2: { x: 1, y: 5.5 },
    takeaway: "Both codes are 0001. AND is nonzero, so the whole line is outside the left half-plane: trivial reject, no intersections computed.",
  },
  {
    name: "Case 2 · both inside",
    p1: { x: 4, y: 4 }, p2: { x: 6, y: 5 },
    takeaway: "Both codes are 0000. The whole line is inside: trivial accept, nothing else to do.",
  },
  {
    name: "Case 3 · one outside",
    p1: { x: 5, y: 7.5 }, p2: { x: 6, y: 5 },
    takeaway: "P1 is top (1000), P2 is inside (0000). AND is 0000, so the line must be clipped at the top edge before it can be accepted.",
  },
  {
    name: "Case 4 · opposite sides",
    p1: { x: 5, y: 2 }, p2: { x: 8, y: 4.5 },
    takeaway: "P1 is bottom (0100), P2 is right (0010). AND is 0000 — sharing no bit does not mean visible. Clip each endpoint in turn until both codes are 0000.",
  },
  {
    name: "Worked example",
    p1: { x: 1.5, y: 1.5 }, p2: { x: 9.5, y: 7.5 },
    takeaway: "P1 is bottom-left (0101), P2 is top-right (1010). AND is 0000, so clipping proceeds against the four edges to (3.50, 3.00) and (7.00, 5.62).",
  },
];

const index = ref(0);
const current = computed(() => presets[index.value]);

function outcode(x: number, y: number): number {
  let code = 0;
  if (y > props.ymax) code |= 8; // top
  if (y < props.ymin) code |= 4; // bottom
  if (x > props.xmax) code |= 2; // right
  if (x < props.xmin) code |= 1; // left
  return code;
}
function bits(code: number): string {
  return code.toString(2).padStart(4, "0");
}
function region(p: Point): [number, number] {
  const row = p.y > props.ymax ? 0 : p.y < props.ymin ? 2 : 1;
  const col = p.x < props.xmin ? 0 : p.x > props.xmax ? 2 : 1;
  return [row, col];
}

const c1 = computed(() => outcode(current.value.p1.x, current.value.p1.y));
const c2 = computed(() => outcode(current.value.p2.x, current.value.p2.y));
const both = computed(() => c1.value & c2.value);
const decision = computed(() => {
  if (c1.value === 0 && c2.value === 0) return "Trivial accept";
  if (both.value !== 0) return "Trivial reject";
  return "Clip required — intersect with a window edge";
});
const grid = [
  [9, 8, 10],
  [1, 0, 2],
  [5, 4, 6],
];
function marker(row: number, col: number): string {
  const a = region(current.value.p1);
  const b = region(current.value.p2);
  const ha = a[0] === row && a[1] === col;
  const hb = b[0] === row && b[1] === col;
  return ha && hb ? "P1 P2" : ha ? "P1" : hb ? "P2" : "";
}

const pad = 1;
const px = (x: number) => x - props.xmin + pad;
const py = (y: number) => props.ymax - y + pad;
</script>

<template>
  <figure class="viz-outcode" role="group" aria-label="Cohen-Sutherland preset cases">
    <figcaption class="viz-outcode__title">Region codes · pick a case, no input needed</figcaption>

    <div class="viz-outcode__presets" role="group" aria-label="Preset cases">
      <button
        v-for="(p, i) in presets"
        :key="p.name"
        type="button"
        :aria-pressed="index === i"
        @click="index = i"
      >{{ p.name }}</button>
    </div>

    <div class="viz-outcode__body">
      <svg class="viz-outcode__grid" viewBox="0 0 3 3" role="img" aria-label="Nine region outcodes">
        <template v-for="(row, r) in grid" :key="r">
          <rect
            v-for="(code, c) in row"
            :key="c"
            :x="c + 0.03"
            :y="r + 0.03"
            width="0.94"
            height="0.94"
            :class="[
              'viz-outcode__cell',
              code === 0 ? 'is-inside' : '',
              marker(r, c) ? 'is-marked' : '',
            ]"
          >
          </rect>
          <text v-for="(code, c) in row" :key="`t${c}`" :x="c + 0.5" :y="r + 0.45" class="viz-outcode__code">{{ bits(code) }}</text>
          <text v-for="(code, c) in row" :key="`m${c}`" :x="c + 0.5" :y="r + 0.75" class="viz-outcode__mark">{{ marker(r, c) }}</text>
        </template>
      </svg>

      <svg
        class="viz-outcode__line"
        :viewBox="`-1 -1 ${props.xmax - props.xmin + 2 * pad + 2} ${props.ymax - props.ymin + 2 * pad + 2}`"
        role="img"
        aria-label="Line against the clipping window"
      >
        <rect
          :x="px(props.xmin)" :y="py(props.ymax)"
          :width="props.xmax - props.xmin" :height="props.ymax - props.ymin"
          class="viz-outcode__window"
        />
        <line
          :x1="px(current.p1.x)" :y1="py(current.p1.y)"
          :x2="px(current.p2.x)" :y2="py(current.p2.y)"
          class="viz-outcode__segment"
        />
        <circle :cx="px(current.p1.x)" :cy="py(current.p1.y)" r="0.13" class="viz-outcode__point" />
        <circle :cx="px(current.p2.x)" :cy="py(current.p2.y)" r="0.13" class="viz-outcode__point" />
      </svg>
    </div>

    <p class="viz-outcode__math">
      P1 ({{ current.p1.x }}, {{ current.p1.y }}) → <strong>{{ bits(c1) }}</strong> ·
      P2 ({{ current.p2.x }}, {{ current.p2.y }}) → <strong>{{ bits(c2) }}</strong> ·
      AND = <strong>{{ bits(both) }}</strong>
    </p>
    <p class="viz-outcode__formula">
      code = (y &gt; ymax ? 8 : 0) | (y &lt; ymin ? 4 : 0) | (x &gt; xmax ? 2 : 0) | (x &lt; xmin ? 1 : 0)
    </p>
    <p class="viz-outcode__decision">{{ decision }}</p>
    <p class="viz-outcode__why">{{ current.takeaway }}</p>
  </figure>
</template>

<style scoped>
.viz-outcode { margin: 18px 0; padding: 12px 14px; border: 1px solid var(--vp-c-divider); border-radius: 12px; background: var(--vp-c-bg-soft); }
.viz-outcode__title { margin: 0 0 8px; font-size: 14px; font-weight: 600; color: var(--vp-c-text-1); }
.viz-outcode__presets { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; }
button { padding: 5px 10px; font-size: 12px; color: var(--vp-c-text-1); background: var(--vp-c-bg); border: 1px solid var(--vp-c-divider); border-radius: 8px; cursor: pointer; }
button[aria-pressed="true"] { border-color: var(--vp-c-brand-1); color: var(--vp-c-brand-1); }
.viz-outcode__body { display: flex; flex-wrap: wrap; gap: 18px; align-items: center; }
.viz-outcode__grid { width: 190px; max-width: 100%; }
.viz-outcode__cell { fill: var(--vp-c-bg); stroke: var(--vp-c-divider); stroke-width: 0.015; }
.viz-outcode__cell.is-inside { fill: color-mix(in srgb, var(--vp-c-brand-2) 14%, transparent); }
.viz-outcode__cell.is-marked { fill: color-mix(in srgb, var(--vp-c-brand-1) 16%, transparent); }
.viz-outcode__code { fill: var(--vp-c-text-1); font-family: var(--vp-font-family-mono); font-size: 0.19px; text-anchor: middle; }
.viz-outcode__mark { fill: var(--vp-c-brand-1); font-size: 0.12px; text-anchor: middle; }
.viz-outcode__line { width: 230px; max-width: 100%; }
.viz-outcode__window { fill: color-mix(in srgb, var(--vp-c-brand-2) 12%, transparent); stroke: var(--vp-c-text-2); stroke-width: 0.04; }
.viz-outcode__segment { stroke: var(--vp-c-brand-1); stroke-width: 0.06; }
.viz-outcode__point { fill: var(--vp-c-text-1); }
.viz-outcode__math, .viz-outcode__formula, .viz-outcode__decision, .viz-outcode__why { margin: 8px 0 0; font-size: 12px; line-height: 1.5; color: var(--vp-c-text-2); }
.viz-outcode__formula { font-family: var(--vp-font-family-mono); font-size: 11px; }
.viz-outcode__math strong { color: var(--vp-c-text-1); font-family: var(--vp-font-family-mono); }
.viz-outcode__decision { font-weight: 700; color: var(--vp-c-brand-1); }
</style>
