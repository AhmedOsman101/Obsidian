<!--
  WindowViewportViz - see a world point map into a device viewport.

  Usage:
    <script setup>
    import WindowViewportViz from '@viz/WindowViewportViz.vue'
    </script>
    <WindowViewportViz />

  Move a point in world coordinates; the same point is clipped against the
  window and mapped into the viewport by the window-to-viewport transform.
  SSR-safe: refs and computed only.
-->
<script setup lang="ts">
import { computed, ref } from "vue";

const xwmin = 2, xwmax = 8, ywmin = 1, ywmax = 6;
const xvmin = 0, xvmax = 400, yvmin = 0, yvmax = 300;

const x = ref(5);
const y = ref(3.5);
const inside = computed(() => x.value >= xwmin && x.value <= xwmax && y.value >= ywmin && y.value <= ywmax);
const vx = computed(() => xvmin + ((x.value - xwmin) / (xwmax - xwmin)) * (xvmax - xvmin));
const vy = computed(() => yvmin + ((y.value - ywmin) / (ywmax - ywmin)) * (yvmax - yvmin));
const wx = (v: number) => 0.6 + v;
const wy = (v: number) => 7 - v;
const px = (v: number) => 20 + (v / xvmax) * 9;
const py = (v: number) => 7 - (v / yvmax) * 5;
</script>

<template>
  <figure class="viz-wv" role="group" aria-label="Window to viewport mapping">
    <figcaption class="viz-wv__title">2D viewing · world window → screen viewport</figcaption>
    <svg class="viz-wv__svg" viewBox="0 0 22 8" role="img" aria-label="World window and viewport">
      <rect :x="wx(xwmin)" :y="wy(ywmax)" :width="xwmax - xwmin" :height="ywmax - ywmin" class="viz-wv__window" />
      <text :x="wx(xwmin)" y="7.7">world ({{ xwmin }}, {{ ywmin }}) → ({{ xwmax }}, {{ ywmax }})</text>
      <circle :cx="wx(x)" :cy="wy(y)" r="0.16" :class="inside ? 'viz-wv__point is-in' : 'viz-wv__point is-out'" />

      <rect :x="px(xvmin)" :y="py(yvmax)" :width="px(xvmax) - px(xvmin)" :height="py(yvmin) - py(yvmax)" class="viz-wv__viewport" />
      <text :x="px(xvmin)" y="7.7">viewport ({{ xvmin }}, {{ yvmin }}) → ({{ xvmax }}, {{ yvmax }}) pixels</text>
      <circle v-if="inside" :cx="px(vx)" :cy="py(vy)" r="0.16" class="viz-wv__point is-in" />
    </svg>

    <div class="viz-wv__controls">
      <label>world x <input v-model.number="x" type="range" min="0" max="10" step="0.1" /> {{ x.toFixed(1) }}</label>
      <label>world y <input v-model.number="y" type="range" min="0" max="7" step="0.1" /> {{ y.toFixed(1) }}</label>
    </div>
    <p class="viz-wv__readout">
      Point ({{ x.toFixed(1) }}, {{ y.toFixed(1) }}) is
      <strong>{{ inside ? 'inside the window' : 'outside — clipped away' }}</strong>.
      <template v-if="inside">Mapped to <strong>({{ vx.toFixed(0) }}, {{ vy.toFixed(0) }})</strong> pixels.</template>
    </p>
    <p class="viz-wv__note">
      xv = xvmin + (x − xwmin) / (xwmax − xwmin) × (xvmax − xvmin), and the same formula for y. Clipping happens first; only surviving geometry is mapped.
    </p>
  </figure>
</template>

<style scoped>
.viz-wv { margin: 18px 0; padding: 12px 14px; border: 1px solid var(--vp-c-divider); border-radius: 12px; background: var(--vp-c-bg-soft); }
.viz-wv__title { margin: 0 0 8px; font-size: 14px; font-weight: 600; color: var(--vp-c-text-1); }
.viz-wv__svg { display: block; width: 100%; }
.viz-wv__window { fill: color-mix(in srgb, var(--vp-c-brand-2) 12%, transparent); stroke: var(--vp-c-text-2); stroke-width: 0.05; }
.viz-wv__viewport { fill: color-mix(in srgb, var(--vp-c-brand-1) 10%, transparent); stroke: var(--vp-c-brand-1); stroke-width: 0.05; }
.viz-wv__point.is-in { fill: var(--vp-c-brand-1); }
.viz-wv__point.is-out { fill: var(--vp-c-danger-1, #d92d20); }
.viz-wv__svg text { fill: var(--vp-c-text-2); font-size: 0.48px; }
.viz-wv__controls { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 10px; font-size: 12px; color: var(--vp-c-text-2); }
.viz-wv__controls label { display: flex; align-items: center; gap: 8px; }
.viz-wv__controls input { width: 130px; accent-color: var(--vp-c-brand-1); }
.viz-wv__readout, .viz-wv__note { margin: 8px 0 0; font-size: 12px; line-height: 1.5; color: var(--vp-c-text-2); }
.viz-wv__readout strong { color: var(--vp-c-text-1); }
</style>
