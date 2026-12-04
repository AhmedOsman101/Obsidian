<!--
  RasterScanViz - interactive raster-scan / interlaced refresh explorer.

  Usage in a note:
    <script setup>
    import RasterScanViz from '@viz/RasterScanViz.vue'
    </script>
    <RasterScanViz />

  Optional props: rows, cols (default 8 x 12). The beam visits pixels in
  scan order; toggle interlaced to see odd lines refreshed first, then even.
  SSR-safe: refs and computed only, no timers at setup.
-->
<script setup lang="ts">
import { computed, ref } from "vue";

const props = withDefaults(
  defineProps<{ rows?: number; cols?: number }>(),
  { rows: 8, cols: 12 },
);

const interlaced = ref(false);
const step = ref(0);

const rowOrder = computed(() =>
  interlaced.value
    ? [...Array(props.rows).keys()].filter((r) => r % 2 === 0).concat(
        [...Array(props.rows).keys()].filter((r) => r % 2 === 1),
      )
    : [...Array(props.rows).keys()],
);

const scanPositions = computed(() => {
  const out: { row: number; col: number }[] = [];
  for (const row of rowOrder.value)
    for (let col = 0; col < props.cols; col++) out.push({ row, col });
  return out;
});

const current = computed(() => scanPositions.value[Math.min(step.value, scanPositions.value.length - 1)]);
const visited = computed(() =>
  new Set(scanPositions.value.slice(0, step.value + 1).map((p) => `${p.row},${p.col}`)),
);
const pass = computed(() => {
  if (!interlaced.value) return 1;
  return current.value && current.value.row % 2 === 0 ? 1 : 2;
});

/** A simple pattern in the frame buffer so the beam's progress is visible. */
function isLit(row: number, col: number): boolean {
  const dr = row - (props.rows - 1) / 2;
  const dc = col - (props.cols - 1) / 2;
  return dr * dr + dc * dc < Math.pow(props.rows / 2.6, 2);
}
</script>

<template>
  <figure class="viz-raster" role="group" aria-label="Raster scan explorer">
    <figcaption class="viz-raster__title">
      Raster scan · {{ interlaced ? 'interlaced' : 'non-interlaced' }} · pass {{ pass }}
    </figcaption>

    <div class="viz-raster__body">
      <svg
        class="viz-raster__screen"
        :viewBox="`-0.2 -0.2 ${cols + 0.4} ${rows + 0.4}`"
        role="img"
        aria-label="Screen pixels refreshed so far"
      >
        <template v-for="row in rows" :key="`r${row}`">
          <rect
            v-for="col in cols"
            :key="`c${row}-${col}`"
            :x="col - 1 + 0.06"
            :y="row - 1 + 0.06"
            width="0.88"
            height="0.88"
            :class="[
              'viz-raster__pixel',
              isLit(row - 1, col - 1) ? 'is-lit' : '',
              visited.has(`${row - 1},${col - 1}`) ? 'is-visited' : '',
              current?.row === row - 1 && current?.col === col - 1 ? 'is-beam' : '',
            ]"
          />
        </template>
      </svg>

      <div class="viz-raster__panel">
        <div class="viz-raster__group" role="group" aria-label="Scan mode">
          <button type="button" :class="{ 'is-active': !interlaced }" @click="interlaced = false; step = 0">Non-interlaced</button>
          <button type="button" :class="{ 'is-active': interlaced }" @click="interlaced = true; step = 0">Interlaced</button>
        </div>
        <p>
          Beam at line <strong>{{ current?.row + 1 }}</strong>, column
          <strong>{{ current?.col + 1 }}</strong> · step
          <strong>{{ step + 1 }}</strong> / {{ scanPositions.length }}
        </p>
        <p class="viz-raster__hint">
          {{ interlaced
            ? 'Pass 1 refreshes odd lines, then pass 2 refreshes even lines; together they build one frame.'
            : 'Every line is refreshed in order; one top-to-bottom pass builds one frame.' }}
        </p>
        <div class="viz-raster__step">
          <button type="button" @click="step = Math.max(0, step - 1)" :disabled="step === 0">Previous</button>
          <input v-model.number="step" type="range" min="0" :max="scanPositions.length - 1" step="1" aria-label="Beam position" />
          <button type="button" @click="step = Math.min(scanPositions.length - 1, step + 1)" :disabled="step === scanPositions.length - 1">Next</button>
        </div>
      </div>
    </div>
  </figure>
</template>

<style scoped>
.viz-raster {
  margin: 16px 0;
  padding: 12px 14px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
}
.viz-raster__title {
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}
.viz-raster__body {
  display: flex;
  flex-wrap: wrap;
  gap: 18px;
  align-items: center;
}
.viz-raster__screen {
  width: 340px;
  max-width: 100%;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
}
.viz-raster__pixel {
  fill: var(--vp-c-bg);
}
.viz-raster__pixel.is-visited.is-lit {
  fill: var(--vp-c-brand-1);
}
.viz-raster__pixel.is-visited:not(.is-lit) {
  fill: var(--vp-c-bg-soft);
}
.viz-raster__pixel.is-beam {
  fill: var(--vp-c-brand-2);
  stroke: var(--vp-c-text-1);
  stroke-width: 0.06;
}
.viz-raster__panel {
  flex: 1 1 260px;
}
.viz-raster__group {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
}
.viz-raster__group button,
.viz-raster__step button {
  padding: 5px 12px;
  font-size: 12px;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  cursor: pointer;
}
.viz-raster__group button.is-active {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}
.viz-raster__panel p {
  margin: 6px 0;
  font-size: 12px;
  line-height: 1.5;
  color: var(--vp-c-text-2);
}
.viz-raster__panel strong {
  color: var(--vp-c-text-1);
  font-family: var(--vp-font-family-mono);
}
.viz-raster__step {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 10px;
}
.viz-raster__step input {
  flex: 1;
  min-width: 80px;
  accent-color: var(--vp-c-brand-1);
}
.viz-raster__step button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
</style>
