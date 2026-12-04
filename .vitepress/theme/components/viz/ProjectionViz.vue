<!--
  ProjectionViz - side-by-side comparison of orthographic, oblique and
  perspective projections of the same rotating cube.

  Usage in a note:
    <script setup>
    import ProjectionViz from '@viz/ProjectionViz.vue'
    </script>
    <ProjectionViz />

  Optional props: yaw, pitch (initial rotation in degrees). Drag the sliders
  to see which projection preserves dimensions, distorts angles, or shrinks
  distant parts. SSR-safe: refs and computed only.
-->
<script setup lang="ts">
import { computed, ref } from "vue";

const props = withDefaults(defineProps<{ yaw?: number; pitch?: number }>(), {
  yaw: 25,
  pitch: -18,
});

const yaw = ref(props.yaw);
const pitch = ref(props.pitch);

type V3 = [number, number, number];
type V2 = [number, number];
const cube: V3[] = [
  [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
  [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
];
const edges: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 0],
  [4, 5], [5, 6], [6, 7], [7, 4],
  [0, 4], [1, 5], [2, 6], [3, 7],
];

const rotated = computed<V3[]>(() => {
  const a = (yaw.value * Math.PI) / 180;
  const b = (pitch.value * Math.PI) / 180;
  return cube.map(([x, y, z]) => {
    const rx = x * Math.cos(a) + z * Math.sin(a);
    const rz = -x * Math.sin(a) + z * Math.cos(a);
    return [rx, y * Math.cos(b) - rz * Math.sin(b), y * Math.sin(b) + rz * Math.cos(b)] as V3;
  });
});

const d = 3.5;
const modes: { name: string; detail: string; project: (v: V3) => V2 }[] = [
  { name: "Orthographic", detail: "Normal projectors · true dimensions", project: ([x, y]) => [x, y] },
  { name: "Oblique — Cavalier", detail: "Tilted projectors · full depth", project: ([x, y, z]) => [x + 0.707 * z, y + 0.707 * z] },
  { name: "Oblique — Cabinet", detail: "Tilted projectors · half depth", project: ([x, y, z]) => [x + 0.354 * z, y + 0.354 * z] },
  { name: "Perspective", detail: "Finite COP · distant parts smaller", project: ([x, y, z]) => [x * d / (d - z), y * d / (d - z)] },
];

const projected = computed(() =>
  modes.map((mode) => ({ ...mode, points: rotated.value.map(mode.project) })),
);
const sx = (x: number) => x + 2.6;
const sy = (y: number) => 2.6 - y;
</script>

<template>
  <figure class="viz-proj" role="group" aria-label="Projection type comparison">
    <figcaption class="viz-proj__title">Same cube · four projections</figcaption>

    <div class="viz-proj__controls">
      <label>Yaw <input v-model.number="yaw" type="range" min="-180" max="180" step="1" /></label>
      <label>Pitch <input v-model.number="pitch" type="range" min="-90" max="90" step="1" /></label>
    </div>

    <div class="viz-proj__grid">
      <div v-for="mode in projected" :key="mode.name" class="viz-proj__panel">
        <p class="viz-proj__name">{{ mode.name }}</p>
        <svg class="viz-proj__svg" viewBox="0 0 5.2 5.2" role="img" :aria-label="`${mode.name} projection`">
          <line
            v-for="([a, b], i) in edges"
            :key="i"
            :x1="sx(mode.points[a][0])"
            :y1="sy(mode.points[a][1])"
            :x2="sx(mode.points[b][0])"
            :y2="sy(mode.points[b][1])"
            class="viz-proj__edge"
          />
          <circle
            v-for="(p, i) in mode.points"
            :key="`p${i}`"
            :cx="sx(p[0])"
            :cy="sy(p[1])"
            r="0.06"
            class="viz-proj__vertex"
          />
        </svg>
        <p class="viz-proj__detail">{{ mode.detail }}</p>
      </div>
    </div>

    <p class="viz-proj__note">
      Parallel projectors (first three) keep the center of projection at infinity; perspective converges to a finite center, so closer faces grow and distant faces shrink.
    </p>
  </figure>
</template>

<style scoped>
.viz-proj {
  margin: 16px 0;
  padding: 12px 14px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
}
.viz-proj__title {
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}
.viz-proj__controls {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  margin-bottom: 10px;
}
.viz-proj__controls label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: var(--vp-c-text-2);
}
.viz-proj__controls input {
  width: 130px;
  accent-color: var(--vp-c-brand-1);
}
.viz-proj__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 12px;
}
.viz-proj__panel {
  padding: 8px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
}
.viz-proj__name {
  margin: 0 0 4px;
  font-size: 12px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}
.viz-proj__svg {
  display: block;
  width: 100%;
}
.viz-proj__edge {
  stroke: var(--vp-c-brand-1);
  stroke-width: 0.035;
}
.viz-proj__vertex {
  fill: var(--vp-c-text-1);
}
.viz-proj__detail,
.viz-proj__note {
  margin: 6px 0 0;
  font-size: 11px;
  line-height: 1.4;
  color: var(--vp-c-text-2);
}
.viz-proj__note {
  margin-top: 10px;
  font-size: 12px;
}
</style>
