<!--
  TransformMotionViz - the four 2D transformations as motion, frame by frame.

  Usage:
    <script setup>
    import TransformMotionViz from '@viz/TransformMotionViz.vue'
    </script>
    <TransformMotionViz />

  One slider drives a frame counter; each tab applies its formula to a
  triangle and shows the original for comparison. SSR-safe: refs/computed only.
-->
<script setup lang="ts">
import { computed, ref } from "vue";

type Mode = "translate" | "rotate" | "scale" | "reflect";
const modes: { id: Mode; label: string }[] = [
  { id: "translate", label: "Translation" },
  { id: "rotate", label: "Rotation" },
  { id: "scale", label: "Scaling" },
  { id: "reflect", label: "Reflection" },
];
const mode = ref<Mode>("translate");
const frame = ref(0);
const base = [{ x: 5, y: 4 }, { x: 7, y: 2 }, { x: 3, y: 2 }];

const points = computed(() => {
  const f = frame.value;
  if (mode.value === "translate") return base.map((p) => ({ x: p.x + 0.45 * f, y: p.y }));
  if (mode.value === "rotate") {
    const a = f * 0.12;
    const cx = 6, cy = 3;
    return base.map((p) => ({
      x: cx + (p.x - cx) * Math.cos(a) - (p.y - cy) * Math.sin(a),
      y: cy + (p.x - cx) * Math.sin(a) + (p.y - cy) * Math.cos(a),
    }));
  }
  if (mode.value === "scale") {
    const s = 1 + 0.08 * f;
    return base.map((p) => ({ x: 6 + (p.x - 6) * s, y: 3 + (p.y - 3) * s }));
  }
  const wall = 10;
  const phase = f % 8;
  const dx = phase < 4 ? phase * 0.6 : (8 - phase) * 0.6;
  return base.map((p) => ({ x: p.x + dx - (p.x + dx > wall ? 2 * (p.x + dx - wall) : 0), y: p.y }));
});

const path = (pts: { x: number; y: number }[]) =>
  pts.map((p, i) => `${i ? "L" : "M"}${p.x},${8 - p.y}`).join(" ") + " Z";
const originalPath = computed(() => path(base));
const livePath = computed(() => path(points.value));
const formula = computed(() => {
  if (mode.value === "translate") return "x' = x + tx, y' = y + ty — shape, size and angle unchanged";
  if (mode.value === "rotate") return "x' = cx + (x−cx)cosθ − (y−cy)sinθ, y' = cy + (x−cx)sinθ + (y−cy)cosθ";
  if (mode.value === "scale") return "x' = xf + (x−xf)s, y' = yf + (y−yf)s — about the center, so it stays put";
  return "dx = −dx at the wall — flipping a velocity component makes the object bounce";
});
</script>

<template>
  <figure class="viz-xform" role="group" aria-label="Transformations as motion">
    <figcaption class="viz-xform__title">Transformations = motion · frame {{ frame }}</figcaption>
    <div class="viz-xform__tabs" role="group" aria-label="Transformation">
      <button
        v-for="m in modes"
        :key="m.id"
        type="button"
        :class="{ 'is-active': mode === m.id }"
        @click="mode = m.id"
      >{{ m.label }}</button>
    </div>
    <svg class="viz-xform__svg" viewBox="0 0 12 8" role="img" aria-label="Transformed triangle">
      <path :d="originalPath" class="viz-xform__original" />
      <path :d="livePath" class="viz-xform__live" />
      <line x1="10" y1="0" x2="10" y2="8" class="viz-xform__wall" />
    </svg>
    <div class="viz-xform__controls">
      <label>Frame <input v-model.number="frame" type="range" min="0" max="10" step="1" /> {{ frame }}</label>
    </div>
    <p class="viz-xform__formula">{{ formula }}</p>
  </figure>
</template>

<style scoped>
.viz-xform { margin: 18px 0; padding: 12px 14px; border: 1px solid var(--vp-c-divider); border-radius: 12px; background: var(--vp-c-bg-soft); }
.viz-xform__title { margin: 0 0 8px; font-size: 14px; font-weight: 600; color: var(--vp-c-text-1); }
.viz-xform__tabs { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 8px; }
button { padding: 5px 12px; font-size: 12px; color: var(--vp-c-text-1); background: var(--vp-c-bg); border: 1px solid var(--vp-c-divider); border-radius: 8px; cursor: pointer; }
button.is-active { border-color: var(--vp-c-brand-1); color: var(--vp-c-brand-1); }
.viz-xform__svg { display: block; width: 100%; max-height: 300px; }
.viz-xform__original { fill: none; stroke: var(--vp-c-text-2); stroke-width: 0.07; stroke-dasharray: 0.15 0.12; }
.viz-xform__live { fill: color-mix(in srgb, var(--vp-c-brand-1) 18%, transparent); stroke: var(--vp-c-brand-1); stroke-width: 0.1; }
.viz-xform__wall { stroke: var(--vp-c-danger-1, #d92d20); stroke-width: 0.06; stroke-dasharray: 0.2 0.15; }
.viz-xform__controls { display: flex; gap: 12px; margin-top: 8px; font-size: 12px; color: var(--vp-c-text-2); }
.viz-xform__controls label { display: flex; align-items: center; gap: 8px; }
.viz-xform__controls input { width: 160px; accent-color: var(--vp-c-brand-1); }
.viz-xform__formula { margin: 10px 0 0; font-size: 12px; line-height: 1.5; color: var(--vp-c-text-2); }
</style>
