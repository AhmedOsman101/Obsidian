<!--
  AnimationTechniquesViz - four animation techniques made visible.

  Usage:
    <script setup>
    import AnimationTechniquesViz from '@viz/AnimationTechniquesViz.vue'
    </script>
    <AnimationTechniquesViz />

  Tabs: keyframe interpolation, motion capture replay, procedural particles,
  and timing/easing. Every tab is driven by a slider (no timers), so it is
  SSR-safe and works in a plain browser.
-->
<script setup lang="ts">
import { computed, ref } from "vue";

type Mode = "keys" | "mocap" | "procedural" | "timing";
const mode = ref<Mode>("keys");
const keys = [
  { label: "Keyframes", id: "keys" as Mode },
  { label: "Motion capture", id: "mocap" as Mode },
  { label: "Procedural", id: "procedural" as Mode },
  { label: "Timing", id: "timing" as Mode },
];

const t = ref(0);
const frame = ref(0);

const keyPos = computed(() => ({
  x: 2 + 6 * t.value,
  y: 5 - 2 * t.value,
  r: 0.5 + 0.5 * t.value,
}));
const mocapAngles = computed(() => {
  const f = frame.value;
  return { arm: -35 + f * 14, leg: 20 - f * 8 };
});
const particles = computed(() =>
  Array.from({ length: 14 }, (_, i) => {
    const t0 = frame.value / 3 + i * 0.35;
    const x0 = 1 + (i * 1.7) % 12;
    const vx = 0.5 + (i % 3) * 0.25;
    const y = (14 - (2 * t0 + 0.35 * t0 * t0)) % 12;
    return { x: x0 + vx * t0, y: Math.max(0, y), r: 0.12 + (i % 3) * 0.05 };
  }),
);
function timingPos(ease: "linear" | "slow"): number {
  const p = Math.min(1, frame.value / 10);
  return ease === "linear" ? p : p * p * (3 - 2 * p);
}
</script>

<template>
  <figure class="viz-anim" role="group" aria-label="Animation techniques explorer">
    <figcaption class="viz-anim__title">Animation techniques · see the difference</figcaption>
    <div class="viz-anim__tabs" role="group" aria-label="Technique">
      <button
        v-for="tab in keys"
        :key="tab.id"
        type="button"
        :class="{ 'is-active': mode === tab.id }"
        @click="mode = tab.id"
      >{{ tab.label }}</button>
    </div>

    <svg class="viz-anim__stage" viewBox="0 0 16 8" role="img" :aria-label="`${mode} demonstration`">
      <g v-if="mode === 'keys'" class="viz-anim__keys">
        <line x1="2" y1="5" x2="8" y2="3" class="viz-anim__path" />
        <circle cx="2" cy="5" r="0.5" class="viz-anim__key" />
        <circle cx="8" cy="3" r="1" class="viz-anim__key" />
        <circle :cx="keyPos.x" :cy="keyPos.y" :r="keyPos.r" class="viz-anim__live" />
        <text x="2" y="6.2">key 1</text><text x="8" y="4.7">key 2</text>
      </g>

      <g v-else-if="mode === 'mocap'" class="viz-anim__mocap">
        <circle cx="8" cy="2" r="0.6" class="viz-anim__live" />
        <line x1="8" y1="2.6" x2="8" y2="5" class="viz-anim__bone" />
        <line
          x1="8" y1="3.2"
          :x2="8 + 2 * Math.sin(mocapAngles.arm * Math.PI / 180)"
          :y2="3.2 + 2 * Math.cos(mocapAngles.arm * Math.PI / 180)"
          class="viz-anim__bone"
        />
        <line
          x1="8" y1="5"
          :x2="8 + 1.8 * Math.sin(mocapAngles.leg * Math.PI / 180)"
          :y2="5 + 1.8 * Math.cos(mocapAngles.leg * Math.PI / 180)"
          class="viz-anim__bone"
        />
        <text x="0.5" y="7.4">recorded pose {{ frame + 1 }} of 6 · mapped onto a digital character</text>
      </g>

      <g v-else-if="mode === 'procedural'" class="viz-anim__particles">
        <circle
          v-for="(p, i) in particles"
          :key="i"
          :cx="p.x" :cy="p.y" :r="p.r"
          class="viz-anim__particle"
        />
        <text x="0.5" y="7.4">position = start + velocity × t + ½ gravity × t²</text>
      </g>

      <g v-else class="viz-anim__timing">
        <line x1="1" y1="6.5" x2="15" y2="6.5" class="viz-anim__path" />
        <circle :cx="1 + 14 * timingPos('linear')" cy="6.5" r="0.4" class="viz-anim__live" />
        <circle :cx="1 + 14 * timingPos('slow')" cy="5.2" r="0.4" class="viz-anim__particle" />
        <text x="1" y="4.8">linear</text><text x="1" y="3.6">slow in / slow out</text>
      </g>
    </svg>

    <div class="viz-anim__controls">
      <template v-if="mode === 'keys'">
        <label>Interpolation t <input v-model.number="t" type="range" min="0" max="1" step="0.01" /> {{ t.toFixed(2) }}</label>
      </template>
      <template v-else>
        <label>Frame <input v-model.number="frame" type="range" min="0" :max="mode === 'mocap' ? 5 : 10" step="1" /> {{ frame }}</label>
      </template>
    </div>

    <p class="viz-anim__why">
      <template v-if="mode === 'keys'">The animator draws only the two key poses. Every in-between frame is computed by interpolating position and size between them; splines smooth the path, and morphing interpolates corresponding points of a shape.</template>
      <template v-else-if="mode === 'mocap'">The poses come from a real performer and are mapped onto a digital character. Nothing is interpolated by hand — realism comes from recorded motion.</template>
      <template v-else-if="mode === 'procedural'">No poses are stored. A rule (velocity plus gravity, reapplied each frame) generates every position. This is how fire, water, crowds and cloth are usually animated.</template>
      <template v-else>Timing is the number of frames an action takes. Slow in / slow out changes speed within those frames: acceleration at the start, deceleration at the end, which reads as weight rather than mechanical motion.</template>
    </p>
  </figure>
</template>

<style scoped>
.viz-anim {
  margin: 18px 0;
  padding: 12px 14px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
}
.viz-anim__title { margin: 0 0 8px; font-size: 14px; font-weight: 600; color: var(--vp-c-text-1); }
.viz-anim__tabs { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 10px; }
button { padding: 5px 12px; font-size: 12px; color: var(--vp-c-text-1); background: var(--vp-c-bg); border: 1px solid var(--vp-c-divider); border-radius: 8px; cursor: pointer; }
button.is-active { border-color: var(--vp-c-brand-1); color: var(--vp-c-brand-1); }
.viz-anim__stage { display: block; width: 100%; max-height: 300px; }
.viz-anim__path { stroke: var(--vp-c-divider); stroke-width: 0.08; }
.viz-anim__key { fill: none; stroke: var(--vp-c-text-2); stroke-width: 0.08; }
.viz-anim__live { fill: var(--vp-c-brand-1); }
.viz-anim__bone { stroke: var(--vp-c-text-1); stroke-width: 0.12; }
.viz-anim__particle { fill: var(--vp-c-brand-2); }
.viz-anim__keys text, .viz-anim__mocap text, .viz-anim__particles text, .viz-anim__timing text {
  fill: var(--vp-c-text-2); font-size: 0.5px;
}
.viz-anim__controls { display: flex; gap: 12px; margin-top: 10px; font-size: 12px; color: var(--vp-c-text-2); }
.viz-anim__controls label { display: flex; align-items: center; gap: 8px; }
.viz-anim__controls input { width: 160px; accent-color: var(--vp-c-brand-1); }
.viz-anim__why { margin: 10px 0 0; font-size: 12px; line-height: 1.5; color: var(--vp-c-text-2); }
</style>
