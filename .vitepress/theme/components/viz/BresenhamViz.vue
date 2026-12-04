<!--
  BresenhamViz - interactive Bresenham line stepping for 0 < slope < 1.

  Usage in a note:
    <script setup>
    import BresenhamViz from '@viz/BresenhamViz.vue'
    </script>
    <BresenhamViz />

  Optional props: x0, y0, x1, y1 (defaults = the Lecture 2 worked example).
  Steps through the decision parameter Pk, highlights E vs NE, and plots
  the pixels chosen so far. SSR-safe: refs and computed only.
-->
<script setup lang="ts">
import { computed, ref } from "vue";

interface Step {
  k: number;
  x: number;
  y: number;
  p: number;
  decision: "E" | "NE";
  nx: number;
  ny: number;
  np: number;
}

const props = withDefaults(
  defineProps<{
    x0?: number;
    y0?: number;
    x1?: number;
    y1?: number;
  }>(),
  { x0: 20, y0: 10, x1: 30, y1: 18 },
);

const dx = computed(() => props.x1 - props.x0);
const dy = computed(() => props.y1 - props.y0);
const incE = computed(() => 2 * dy.value);
const incNE = computed(() => 2 * dy.value - 2 * dx.value);

const steps = computed<Step[]>(() => {
  const out: Step[] = [];
  let x = props.x0;
  let y = props.y0;
  let p = 2 * dy.value - dx.value;
  for (let k = 0; k < dx.value; k++) {
    const decision: "E" | "NE" = p < 0 ? "E" : "NE";
    const nx = x + 1;
    const ny = decision === "NE" ? y + 1 : y;
    const np = p + (decision === "NE" ? incNE.value : incE.value);
    out.push({ k, x, y, p, decision, nx, ny, np });
    x = nx;
    y = ny;
    p = np;
  }
  return out;
});

const k = ref(0);
const current = computed(() => steps.value[Math.min(k.value, steps.value.length - 1)]);
const plotted = computed(() => [
  { x: props.x0, y: props.y0 },
  ...steps.value.slice(0, k.value + 1).map((s) => ({ x: s.nx, y: s.ny })),
]);

const minX = computed(() => props.x0 - 1);
const maxX = computed(() => props.x1 + 1);
const minY = computed(() => props.y0 - 1);
const maxY = computed(() => props.y1 + 1);
const px = (x: number) => x - minX.value + 0.5;
const py = (y: number) => maxY.value - y + 0.5;
const viewW = computed(() => maxX.value - minX.value + 1);
const viewH = computed(() => maxY.value - minY.value + 1);
const pSequence = computed(() => [steps.value[0]?.p, ...steps.value.map((s) => s.np)]);
</script>

<template>
  <figure class="viz-bres" role="group" aria-label="Bresenham line algorithm explorer">
    <figcaption class="viz-bres__title">
      Bresenham · ({{ x0 }}, {{ y0 }}) → ({{ x1 }}, {{ y1 }}) · Δx = {{ dx }}, Δy = {{ dy }}
    </figcaption>

    <div class="viz-bres__body">
      <svg class="viz-bres__grid" :viewBox="`0 0 ${viewW} ${viewH}`" role="img" aria-label="Plotted line pixels">
        <g class="viz-bres__lines">
          <line v-for="x in viewW - 1" :key="`x${x}`" :x1="x + 0.5" y1="0" :x2="x + 0.5" :y2="viewH" />
          <line v-for="y in viewH - 1" :key="`y${y}`" x1="0" :y1="y + 0.5" :x2="viewW" :y2="y + 0.5" />
        </g>
        <circle
          v-for="(pt, i) in plotted"
          :key="`p${i}`"
          :cx="px(pt.x)"
          :cy="py(pt.y)"
          r="0.28"
          class="viz-bres__pixel"
        />
        <circle
          v-if="current"
          :cx="px(current.x)"
          :cy="py(current.y)"
          r="0.46"
          class="viz-bres__current"
        />
        <circle
          v-if="current"
          :cx="px(current.nx)"
          :cy="py(current.ny)"
          r="0.4"
          :class="current.decision === 'NE' ? 'viz-bres__next is-ne' : 'viz-bres__next'"
        />
      </svg>

      <div class="viz-bres__panel" aria-live="polite">
        <p>
          k = <strong>{{ current?.k }}</strong> · point (<strong>{{ current?.x }}</strong>,
          <strong>{{ current?.y }}</strong>) · Pk = <strong>{{ current?.p }}</strong>
        </p>
        <p>
          Pk {{ current?.p < 0 ? '< 0 → East (x + 1, y unchanged)' : '≥ 0 → North-East (x + 1, y + 1)' }}
        </p>
        <p>
          Next point <strong>({{ current?.nx }}, {{ current?.ny }})</strong> · next Pk =
          <strong>{{ current?.np }}</strong> (Pk {{ current?.decision === 'NE' ? '+ 2Δy − 2Δx' : '+ 2Δy' }})
        </p>
        <p class="viz-bres__seq">Pk sequence: {{ pSequence.join(', ') }}</p>
        <div class="viz-bres__step">
          <button type="button" @click="k = Math.max(0, k - 1)" :disabled="k === 0">Previous</button>
          <label>
            Step: <strong>{{ k + 1 }}</strong> / {{ steps.length }}
            <input v-model.number="k" type="range" min="0" :max="steps.length - 1" step="1" />
          </label>
          <button type="button" @click="k = Math.min(steps.length - 1, k + 1)" :disabled="k === steps.length - 1">Next</button>
        </div>
      </div>
    </div>
  </figure>
</template>

<style scoped>
.viz-bres {
  margin: 16px 0;
  padding: 12px 14px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
}
.viz-bres__title {
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}
.viz-bres__body {
  display: flex;
  flex-wrap: wrap;
  gap: 18px;
  align-items: center;
}
.viz-bres__grid {
  width: 320px;
  max-width: 100%;
}
.viz-bres__lines line {
  stroke: var(--vp-c-divider);
  stroke-width: 0.03;
}
.viz-bres__pixel {
  fill: var(--vp-c-brand-1);
}
.viz-bres__current {
  fill: none;
  stroke: var(--vp-c-text-1);
  stroke-width: 0.08;
}
.viz-bres__next {
  fill: none;
  stroke: var(--vp-c-brand-2);
  stroke-width: 0.12;
  stroke-dasharray: 0.18 0.12;
}
.viz-bres__next.is-ne {
  stroke: var(--vp-c-brand-1);
}
.viz-bres__panel {
  flex: 1 1 260px;
  font-size: 12px;
  line-height: 1.5;
  color: var(--vp-c-text-2);
}
.viz-bres__panel p {
  margin: 4px 0;
}
.viz-bres__panel strong {
  color: var(--vp-c-text-1);
  font-family: var(--vp-font-family-mono);
}
.viz-bres__seq {
  font-family: var(--vp-font-family-mono);
}
.viz-bres__step {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 10px;
}
.viz-bres__step label {
  display: flex;
  align-items: center;
  gap: 8px;
}
.viz-bres__step input {
  width: 110px;
  accent-color: var(--vp-c-brand-1);
}
.viz-bres__step button {
  padding: 5px 12px;
  font-size: 12px;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  cursor: pointer;
}
.viz-bres__step button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
</style>
