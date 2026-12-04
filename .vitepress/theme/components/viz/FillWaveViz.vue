<!--
  FillWaveViz - interactive flood-fill / boundary-fill wavefront explorer.

  Usage in a note:
    <script setup>
    import FillWaveViz from '@viz/FillWaveViz.vue'
    </script>
    <FillWaveViz />

  Optional prop: size (default 6 = the 6x6 grid in Lecture 5).
  The flood mode uses the lecture's anti-diagonal wall (r + c = size - 1)
  with the seed at (0, 0); the boundary mode uses a closed rectangular
  border with the seed inside. 4/8 connectivity and the step slider expose
  the diagonal leak. SSR-safe: refs and computed only.
-->
<script setup lang="ts">
import { computed, ref } from "vue";

const props = withDefaults(defineProps<{ size?: number }>(), { size: 6 });

type Mode = "flood" | "boundary";
interface Cell {
  r: number;
  c: number;
}

const mode = ref<Mode>("flood");
const connectivity = ref<4 | 8>(4);
/** Large initial value means "fully filled"; the slider clamps it. */
const step = ref(999);

const seed = computed<Cell>(() =>
  mode.value === "flood" ? { r: 0, c: 0 } : { r: 2, c: 2 },
);

function isWall(r: number, c: number): boolean {
  if (mode.value === "flood") return r + c === props.size - 1;
  return r === 0 || c === 0 || r === props.size - 1 || c === props.size - 1;
}

const freeCells = computed(() => {
  const cells: Cell[] = [];
  for (let r = 0; r < props.size; r++)
    for (let c = 0; c < props.size; c++) if (!isWall(r, c)) cells.push({ r, c });
  return cells;
});

/** Breadth-first wavefront from the seed over the free cells. */
const order = computed(() => {
  const key = (r: number, c: number) => `${r},${c}`;
  const dirs =
    connectivity.value === 4
      ? [[-1, 0], [1, 0], [0, -1], [0, 1]]
      : [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1]];
  const seen = new Set<string>([key(seed.value.r, seed.value.c)]);
  const queue: Cell[] = [seed.value];
  const out: Cell[] = [];
  while (queue.length) {
    const current = queue.shift()!;
    out.push(current);
    for (const [dr, dc] of dirs) {
      const r = current.r + dr;
      const c = current.c + dc;
      const k = key(r, c);
      if (r < 0 || c < 0 || r >= props.size || c >= props.size) continue;
      if (seen.has(k) || isWall(r, c)) continue;
      seen.add(k);
      queue.push({ r, c });
    }
  }
  return out;
});

const filled = computed(() => order.value.slice(0, Math.min(step.value, order.value.length)));
const filledSet = computed(() => new Set(filled.value.map((cell) => `${cell.r},${cell.c}`)));
const reached = computed(() => order.value.length);
const totalFree = computed(() => freeCells.value.length);

function setMode(next: Mode) {
  mode.value = next;
  step.value = 999;
}
function setConnectivity(next: 4 | 8) {
  connectivity.value = next;
  step.value = 999;
}
const condition = computed(() =>
  mode.value === "flood"
    ? "Fill if the pixel matches the target color and is not already filled."
    : "Fill if the pixel differs from both the border color and the fill color.",
);
</script>

<template>
  <figure class="viz-fill" role="group" aria-label="Flood fill and boundary fill explorer">
    <figcaption class="viz-fill__title">{{ mode === 'flood' ? 'Flood fill' : 'Boundary fill' }} · {{ connectivity }}-connected</figcaption>

    <div class="viz-fill__body">
      <svg class="viz-fill__grid" :viewBox="`-0.1 -0.1 ${size + 0.2} ${size + 0.2}`" role="img" aria-label="Pixel grid">
        <template v-for="r in size" :key="`row${r}`">
          <rect
            v-for="c in size"
            :key="`cell${r}-${c}`"
            :x="c - 1 + 0.04"
            :y="r - 1 + 0.04"
            width="0.92"
            height="0.92"
            :class="[
              'viz-fill__cell',
              isWall(r - 1, c - 1) ? 'is-wall' : '',
              filledSet.has(`${r - 1},${c - 1}`) ? 'is-filled' : '',
              seed.r === r - 1 && seed.c === c - 1 ? 'is-seed' : '',
            ]"
          />
        </template>
      </svg>

      <div class="viz-fill__panel">
        <div class="viz-fill__group" role="group" aria-label="Algorithm">
          <button type="button" :class="{ 'is-active': mode === 'flood' }" @click="setMode('flood')">Flood fill</button>
          <button type="button" :class="{ 'is-active': mode === 'boundary' }" @click="setMode('boundary')">Boundary fill</button>
        </div>
        <div class="viz-fill__group" role="group" aria-label="Connectivity">
          <button type="button" :class="{ 'is-active': connectivity === 4 }" @click="setConnectivity(4)">4-connected</button>
          <button type="button" :class="{ 'is-active': connectivity === 8 }" @click="setConnectivity(8)">8-connected</button>
        </div>
        <p class="viz-fill__condition">{{ condition }}</p>
        <div class="viz-fill__step">
          <button type="button" @click="step = Math.max(0, step - 1)">Previous</button>
          <label>
            Pixels filled: <strong>{{ filled.length }}</strong> / {{ reached }}
            <input v-model.number="step" type="range" min="0" :max="order.length" step="1" aria-label="Fill step" />
          </label>
          <button type="button" @click="step = Math.min(order.length, step + 1)">Next</button>
        </div>
        <p class="viz-fill__status">
          {{ mode === 'flood'
            ? `${reached} of ${totalFree} free pixels reached from the seed.`
            : `${reached} pixels inside the closed border, never crossing the boundary color.` }}
        </p>
      </div>
    </div>
  </figure>
</template>

<style scoped>
.viz-fill {
  margin: 16px 0;
  padding: 12px 14px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
}
.viz-fill__title {
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}
.viz-fill__body {
  display: flex;
  flex-wrap: wrap;
  gap: 18px;
  align-items: center;
}
.viz-fill__grid {
  width: 260px;
  max-width: 100%;
}
.viz-fill__cell {
  fill: var(--vp-c-bg);
  stroke: var(--vp-c-divider);
  stroke-width: 0.02;
}
.viz-fill__cell.is-wall {
  fill: var(--vp-c-text-2);
}
.viz-fill__cell.is-filled {
  fill: var(--vp-c-brand-1);
}
.viz-fill__cell.is-seed {
  stroke: var(--vp-c-brand-2);
  stroke-width: 0.1;
}
.viz-fill__panel {
  flex: 1 1 260px;
}
.viz-fill__group {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
}
.viz-fill__group button,
.viz-fill__step button {
  padding: 5px 12px;
  font-size: 12px;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  cursor: pointer;
}
.viz-fill__group button.is-active {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}
.viz-fill__condition,
.viz-fill__status {
  margin: 6px 0;
  font-size: 12px;
  line-height: 1.5;
  color: var(--vp-c-text-2);
}
.viz-fill__step {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: var(--vp-c-text-2);
}
.viz-fill__step label {
  display: flex;
  align-items: center;
  gap: 8px;
}
.viz-fill__step input {
  width: 120px;
  accent-color: var(--vp-c-brand-1);
}
.viz-fill__step strong {
  color: var(--vp-c-text-1);
}
</style>
