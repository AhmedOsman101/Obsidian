<!--
  LineClipViz - interactive Cohen-Sutherland clipping walkthrough.

  Usage in a note:
    <script setup>
    import LineClipViz from '@viz/LineClipViz.vue'
    </script>
    <LineClipViz />

  Optional props: window bounds xmin, xmax, ymin, ymax and endpoints
  p1x, p1y, p2x, p2y. Defaults = Lecture 7 worked example.
  Steps through each clip against a window edge. SSR-safe: refs/computed only.
-->
<script setup lang="ts">
import { computed, ref } from "vue";

interface Point {
  x: number;
  y: number;
}
interface ClipStep {
  a: Point;
  b: Point;
  ca: number;
  cb: number;
  note: string;
  edge?: string;
}

const props = withDefaults(
  defineProps<{
    xmin?: number;
    xmax?: number;
    ymin?: number;
    ymax?: number;
    p1x?: number;
    p1y?: number;
    p2x?: number;
    p2y?: number;
  }>(),
  { xmin: 3, xmax: 7, ymin: 3, ymax: 6, p1x: 1.5, p1y: 1.5, p2x: 9.5, p2y: 7.5 },
);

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

const steps = computed<ClipStep[]>(() => {
  let a: Point = { x: props.p1x, y: props.p1y };
  let b: Point = { x: props.p2x, y: props.p2y };
  let ca = outcode(a.x, a.y);
  let cb = outcode(b.x, b.y);
  const out: ClipStep[] = [{ a, b, ca, cb, note: "Compute outcodes, then apply the AND test." }];

  for (let i = 0; i < 8 && (ca !== 0 || cb !== 0); i++) {
    const and = ca & cb;
    if (and !== 0) {
      out.push({ a, b, ca, cb, note: `AND = ${bits(and)} ≠ 0000 → trivial reject.` });
      break;
    }
    const which: "a" | "b" = ca !== 0 ? "a" : "b";
    const code = which === "a" ? ca : cb;
    // Priority: left, top, right, bottom - reproduces the lecture walkthrough.
    const bit = [1, 8, 2, 4].find((mask) => (code & mask) !== 0)!;
    let edge = "";
    let cut: Point;
    if (bit === 1) {
      cut = { x: props.xmin, y: a.y + ((props.xmin - a.x) / (b.x - a.x)) * (b.y - a.y) };
      edge = `left x = ${props.xmin}`;
    } else if (bit === 2) {
      cut = { x: props.xmax, y: a.y + ((props.xmax - a.x) / (b.x - a.x)) * (b.y - a.y) };
      edge = `right x = ${props.xmax}`;
    } else if (bit === 4) {
      cut = { x: a.x + ((props.ymin - a.y) / (b.y - a.y)) * (b.x - a.x), y: props.ymin };
      edge = `bottom y = ${props.ymin}`;
    } else {
      cut = { x: a.x + ((props.ymax - a.y) / (b.y - a.y)) * (b.x - a.x), y: props.ymax };
      edge = `top y = ${props.ymax}`;
    }
    if (which === "a") {
      a = cut;
      ca = outcode(a.x, a.y);
    } else {
      b = cut;
      cb = outcode(b.x, b.y);
    }
    out.push({
      a,
      b,
      ca,
      cb,
      edge,
      note: `Clip ${which === "a" ? "P1" : "P2"} against ${edge} → (${cut.x.toFixed(2)}, ${cut.y.toFixed(2)}), code ${bits(which === "a" ? ca : cb)}.`,
    });
  }
  if (ca === 0 && cb === 0)
    out.push({ a, b, ca, cb, note: "Both outcodes 0000 → trivial accept." });
  return out;
});

const i = ref(0);
const current = computed(() => steps.value[Math.min(i.value, steps.value.length - 1)]);

const margin = 2;
const x0 = computed(() => props.xmin - margin);
const y0 = computed(() => props.ymax + margin);
const w = computed(() => props.xmax - props.xmin + 2 * margin);
const h = computed(() => props.ymax - props.ymin + 2 * margin);
const px = (x: number) => x - x0.value;
const py = (y: number) => y0.value - y;
function label(p: Point, code: number): string {
  return `(${p.x.toFixed(2)}, ${p.y.toFixed(2)}) ${bits(code)}`;
}
</script>

<template>
  <figure class="viz-clip" role="group" aria-label="Cohen-Sutherland clipping walkthrough">
    <figcaption class="viz-clip__title">Cohen-Sutherland · step {{ i + 1 }} / {{ steps.length }}</figcaption>

    <div class="viz-clip__body">
      <svg class="viz-clip__svg" :viewBox="`0 0 ${w} ${h}`" role="img" aria-label="Line and clipping window">
        <rect
          :x="px(xmin)"
          :y="py(ymax)"
          :width="xmax - xmin"
          :height="ymax - ymin"
          class="viz-clip__window"
        />
        <line
          :x1="px(p1x)"
          :y1="py(p1y)"
          :x2="px(p2x)"
          :y2="py(p2y)"
          class="viz-clip__original"
        />
        <line
          :x1="px(current.a.x)"
          :y1="py(current.a.y)"
          :x2="px(current.b.x)"
          :y2="py(current.b.y)"
          class="viz-clip__segment"
        />
        <circle :cx="px(current.a.x)" :cy="py(current.a.y)" r="0.13" class="viz-clip__point" />
        <circle :cx="px(current.b.x)" :cy="py(current.b.y)" r="0.13" class="viz-clip__point" />
      </svg>

      <div class="viz-clip__panel" aria-live="polite">
        <p class="viz-clip__note">{{ current.note }}</p>
        <p>P1: <strong>{{ label(current.a, current.ca) }}</strong></p>
        <p>P2: <strong>{{ label(current.b, current.cb) }}</strong></p>
        <p>AND: <strong>{{ bits(current.ca & current.cb) }}</strong></p>
        <div class="viz-clip__step">
          <button type="button" @click="i = Math.max(0, i - 1)" :disabled="i === 0">Previous</button>
          <input v-model.number="i" type="range" min="0" :max="steps.length - 1" step="1" aria-label="Clip step" />
          <button type="button" @click="i = Math.min(steps.length - 1, i + 1)" :disabled="i === steps.length - 1">Next</button>
        </div>
      </div>
    </div>
  </figure>
</template>

<style scoped>
.viz-clip {
  margin: 16px 0;
  padding: 12px 14px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
}
.viz-clip__title {
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}
.viz-clip__body {
  display: flex;
  flex-wrap: wrap;
  gap: 18px;
  align-items: center;
}
.viz-clip__svg {
  width: 320px;
  max-width: 100%;
}
.viz-clip__window {
  fill: color-mix(in srgb, var(--vp-c-brand-2) 10%, transparent);
  stroke: var(--vp-c-text-2);
  stroke-width: 0.06;
}
.viz-clip__original {
  stroke: var(--vp-c-divider);
  stroke-width: 0.07;
  stroke-dasharray: 0.2 0.15;
}
.viz-clip__segment {
  stroke: var(--vp-c-brand-1);
  stroke-width: 0.11;
}
.viz-clip__point {
  fill: var(--vp-c-text-1);
}
.viz-clip__panel {
  flex: 1 1 260px;
  font-size: 12px;
  line-height: 1.5;
  color: var(--vp-c-text-2);
}
.viz-clip__panel p {
  margin: 4px 0;
}
.viz-clip__panel strong {
  color: var(--vp-c-text-1);
  font-family: var(--vp-font-family-mono);
}
.viz-clip__note {
  color: var(--vp-c-brand-1);
}
.viz-clip__step {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 10px;
}
.viz-clip__step input {
  flex: 1;
  min-width: 80px;
  accent-color: var(--vp-c-brand-1);
}
.viz-clip__step button {
  padding: 5px 12px;
  font-size: 12px;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  cursor: pointer;
}
.viz-clip__step button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
</style>
