<!--
  ViewFrameViz - build the virtual camera frame and see the view transform.

  Usage:
    <script setup>
    import ViewFrameViz from '@viz/ViewFrameViz.vue'
    </script>
    <ViewFrameViz />

  Defaults to the Lecture 8 worked example: eye (4,3,4), look-at (0,0,0),
  view-up (0,1,0). Move the eye to see n, u, v and the transformed point
  change. SSR-safe: refs and computed only.
-->
<script setup lang="ts">
import { computed, ref } from "vue";

interface V3 { x: number; y: number; z: number }
const eye = ref<V3>({ x: 4, y: 3, z: 4 });
const look = ref<V3>({ x: 0, y: 0, z: 0 });
const up = ref<V3>({ x: 0, y: 1, z: 0 });
const sample = ref<V3>({ x: 5, y: 4, z: 5 });

const sub = (a: V3, b: V3): V3 => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
const cross = (a: V3, b: V3): V3 => ({
  x: a.y * b.z - a.z * b.y,
  y: a.z * b.x - a.x * b.z,
  z: a.x * b.y - a.y * b.x,
});
const dot = (a: V3, b: V3) => a.x * b.x + a.y * b.y + a.z * b.z;
const len = (a: V3) => Math.sqrt(dot(a, a));
const unit = (a: V3): V3 => {
  const m = len(a) || 1;
  return { x: a.x / m, y: a.y / m, z: a.z / m };
};
const fmt = (a: V3) => `(${a.x.toFixed(3)}, ${a.y.toFixed(3)}, ${a.z.toFixed(3)})`;

const n = computed(() => unit(sub(eye.value, look.value)));
const u = computed(() => unit(cross(up.value, n.value)));
const v = computed(() => cross(n.value, u.value));
const transformed = computed<V3>(() => {
  const d = sub(sample.value, eye.value);
  return { x: dot(d, u.value), y: dot(d, v.value), z: dot(d, n.value) };
});

const cx = 7, cy = 5.5, scale = 0.42;
const project = (p: V3) => ({
  x: cx + (p.x - p.z) * scale,
  y: cy - p.y * scale + (p.x + p.z) * 0.16 * scale,
});
const e = computed(() => project(eye.value));
const l = computed(() => project(look.value));
const s = computed(() => project(sample.value));
const axis = (dir: V3, k = 1.6) => {
  const a = project({ x: 0, y: 0, z: 0 });
  const b = project({ x: dir.x * k, y: dir.y * k, z: dir.z * k });
  return { x1: a.x, y1: a.y, x2: a.x + (b.x - a.x), y2: a.y + (b.y - a.y) };
};
</script>

<template>
  <figure class="viz-view" role="group" aria-label="Virtual camera frame">
    <figcaption class="viz-view__title">3D viewing · the camera frame (n, u, v)</figcaption>
    <svg class="viz-view__svg" viewBox="0 0 14 8" role="img" aria-label="Camera axes in world space">
      <line v-for="(ax, i) in [axis({x:1,y:0,z:0}), axis({x:0,y:1,z:0}), axis({x:0,y:0,z:1})]" :key="i" v-bind="ax" class="viz-view__world" />
      <line :x1="e.x" :y1="e.y" :x2="l.x" :y2="l.y" class="viz-view__look" />
      <line :x1="e.x" :y1="e.y" :x2="e.x + n.x * 1.4" :y2="e.y - n.y * 0.6 + n.z * 0.1" class="viz-view__n" />
      <line :x1="e.x" :y1="e.y" :x2="e.x + u.x * 1.4" :y2="e.y - u.y * 0.6 + u.z * 0.1" class="viz-view__u" />
      <line :x1="e.x" :y1="e.y" :x2="e.x + v.x * 1.4" :y2="e.y - v.y * 0.6 + v.z * 0.1" class="viz-view__v" />
      <circle :cx="e.x" :cy="e.y" r="0.18" class="viz-view__eye" />
      <circle :cx="l.x" :cy="l.y" r="0.15" class="viz-view__lookpt" />
      <circle :cx="s.x" :cy="s.y" r="0.15" class="viz-view__sample" />
      <text :x="e.x + 0.2" :y="e.y - 0.2">eye P0</text>
      <text :x="l.x + 0.2" :y="l.y + 0.4">look-at</text>
      <text :x="s.x + 0.2" :y="s.y - 0.2">P</text>
    </svg>

    <div class="viz-view__controls">
      <label>eye x <input v-model.number="eye.x" type="range" min="-4" max="8" step="0.5" />{{ eye.x }}</label>
      <label>eye y <input v-model.number="eye.y" type="range" min="-4" max="8" step="0.5" />{{ eye.y }}</label>
      <label>eye z <input v-model.number="eye.z" type="range" min="-4" max="8" step="0.5" />{{ eye.z }}</label>
    </div>

    <div class="viz-view__readout">
      <p>n = {{ fmt(n) }} · u = {{ fmt(u) }} · v = {{ fmt(v) }}</p>
      <p>P = {{ fmt(sample) }} → viewing coords <strong>{{ fmt(transformed) }}</strong></p>
      <p class="viz-view__note">
        n = (P0 − Pref)/|P0 − Pref|, u = (V × n)/|V × n|, v = n × u. The world-to-view matrix is R·T(−P0), so a point becomes (d·u, d·v, d·n) with d = P − P0. The example defaults reproduce the lecture result (0, 0.221, 1.717).
      </p>
    </div>
  </figure>
</template>

<style scoped>
.viz-view { margin: 18px 0; padding: 12px 14px; border: 1px solid var(--vp-c-divider); border-radius: 12px; background: var(--vp-c-bg-soft); }
.viz-view__title { margin: 0 0 8px; font-size: 14px; font-weight: 600; color: var(--vp-c-text-1); }
.viz-view__svg { display: block; width: 100%; max-height: 320px; }
.viz-view__world { stroke: var(--vp-c-divider); stroke-width: 0.05; }
.viz-view__look { stroke: var(--vp-c-text-2); stroke-width: 0.06; stroke-dasharray: 0.15 0.1; }
.viz-view__n { stroke: var(--vp-c-danger-1, #d92d20); stroke-width: 0.1; }
.viz-view__u { stroke: var(--vp-c-brand-1); stroke-width: 0.1; }
.viz-view__v { stroke: var(--vp-c-brand-2); stroke-width: 0.1; }
.viz-view__eye { fill: var(--vp-c-text-1); }
.viz-view__lookpt { fill: var(--vp-c-text-2); }
.viz-view__sample { fill: var(--vp-c-brand-1); }
.viz-view__svg text { fill: var(--vp-c-text-2); font-size: 0.45px; }
.viz-view__controls { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 10px; font-size: 12px; color: var(--vp-c-text-2); }
.viz-view__controls label { display: flex; align-items: center; gap: 6px; }
.viz-view__controls input { width: 100px; accent-color: var(--vp-c-brand-1); }
.viz-view__readout { margin-top: 10px; font-size: 12px; line-height: 1.5; color: var(--vp-c-text-2); }
.viz-view__readout p { margin: 4px 0; font-family: var(--vp-font-family-mono); }
.viz-view__readout strong { color: var(--vp-c-text-1); }
.viz-view__note { font-family: var(--vp-font-family-base) !important; }
</style>
