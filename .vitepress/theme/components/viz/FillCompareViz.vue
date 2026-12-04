<!--
  FillCompareViz - 4-connected vs 8-connected fill, side by side, stepped together.

  Usage:
    <script setup>
    import FillCompareViz from '@viz/FillCompareViz.vue'
    </script>
    <FillCompareViz />

  Switch between flood fill (anti-diagonal wall) and boundary fill (closed
  border). The same seed and the same step are applied to both grids so the
  diagonal leak is directly visible. SSR-safe: refs and computed only.
-->
<script setup lang="ts">
import { computed, ref } from "vue";

const props = withDefaults(defineProps<{ size?: number }>(), { size: 6 });
type Mode = "flood" | "boundary";
interface Cell { r: number; c: number }

const mode = ref<Mode>("flood");
const step = ref(99);

function isWall(r: number, c: number): boolean {
  return mode.value === "flood"
    ? r + c === props.size - 1
    : r === 0 || c === 0 || r === props.size - 1 || c === props.size - 1;
}
const seed = computed<Cell>(() => mode.value === "flood" ? { r: 0, c: 0 } : { r: 2, c: 2 });
const freeTotal = computed(() => {
  let n = 0;
  for (let r = 0; r < props.size; r++)
    for (let c = 0; c < props.size; c++) if (!isWall(r, c)) n++;
  return n;
});

function wave(connectivity: 4 | 8): Cell[] {
  const dirs = connectivity === 4
    ? [[-1, 0], [1, 0], [0, -1], [0, 1]]
    : [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1]];
  const key = (r: number, c: number) => `${r},${c}`;
  const seen = new Set([key(seed.value.r, seed.value.c)]);
  const queue: Cell[] = [seed.value];
  const out: Cell[] = [];
  while (queue.length) {
    const cur = queue.shift()!;
    out.push(cur);
    for (const [dr, dc] of dirs) {
      const r = cur.r + dr, c = cur.c + dc, k = key(r, c);
      if (r < 0 || c < 0 || r >= props.size || c >= props.size) continue;
      if (seen.has(k) || isWall(r, c)) continue;
      seen.add(k);
      queue.push({ r, c });
    }
  }
  return out;
}

const kinds = ["four", "eight"] as const;
const orders = computed(() => ({ four: wave(4), eight: wave(8) }));
const maxSteps = computed(() => Math.max(orders.value.four.length, orders.value.eight.length));
const filled = computed(() => ({
  four: new Set(orders.value.four.slice(0, Math.min(step.value, 99)).map((p) => `${p.r},${p.c}`)),
  eight: new Set(orders.value.eight.slice(0, Math.min(step.value, 99)).map((p) => `${p.r},${p.c}`)),
}));
function setMode(next: Mode) { mode.value = next; step.value = 99; }
</script>

<template>
  <figure class="viz-fillcmp" role="group" aria-label="4-connected versus 8-connected fill">
    <figcaption class="viz-fillcmp__title">{{ mode === 'flood' ? 'Flood fill' : 'Boundary fill' }} · same seed, same step</figcaption>
    <div class="viz-fillcmp__modes" role="group" aria-label="Algorithm">
      <button type="button" :class="{ 'is-active': mode === 'flood' }" @click="setMode('flood')">Flood fill</button>
      <button type="button" :class="{ 'is-active': mode === 'boundary' }" @click="setMode('boundary')">Boundary fill</button>
    </div>

    <div class="viz-fillcmp__body">
      <div v-for="kind in kinds" :key="kind" class="viz-fillcmp__gridbox">
        <p class="viz-fillcmp__label">{{ kind === 'four' ? '4-connected (sides only)' : '8-connected (sides + diagonals)' }}</p>
        <svg class="viz-fillcmp__grid" :viewBox="`-0.1 -0.1 ${size + 0.2} ${size + 0.2}`" role="img" :aria-label="`${kind} fill grid`">
          <template v-for="r in size" :key="`r${r}`">
            <rect
              v-for="c in size"
              :key="`c${r}-${c}`"
              :x="c - 1 + 0.05" :y="r - 1 + 0.05" width="0.9" height="0.9"
              :class="[
                'viz-fillcmp__cell',
                isWall(r - 1, c - 1) ? 'is-wall' : '',
                filled[kind].has(`${r - 1},${c - 1}`) ? 'is-filled' : '',
                seed.r === r - 1 && seed.c === c - 1 ? 'is-seed' : '',
              ]"
            />
          </template>
        </svg>
        <p class="viz-fillcmp__count">
          {{ orders[kind].length }} of {{ freeTotal }} cells reached
        </p>
      </div>
    </div>

    <div class="viz-fillcmp__controls">
      <button type="button" @click="step = Math.max(0, step - 1)">Previous</button>
      <label>Step <input v-model.number="step" type="range" min="0" :max="maxSteps" /> {{ Math.min(step, maxSteps) }}</label>
      <button type="button" @click="step = Math.min(maxSteps, step + 1)">Next</button>
    </div>
    <p class="viz-fillcmp__note">
      <template v-if="mode === 'flood'">The 4-fill cannot cross the diagonal wall: the 8-fill steps through the corner gap and reaches all {{ freeTotal }} cells. Same wall, different neighbor definition.</template>
      <template v-else>A closed border stops both variants: only the {{ freeTotal }} cells inside are reached. The difference is the path taken, not the final area.</template>
    </p>
  </figure>
</template>

<style scoped>
.viz-fillcmp {
  margin: 18px 0;
  padding: 12px 14px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
}
.viz-fillcmp__title, .viz-fillcmp__label {
  font-size: 13px;
  font-weight: 600;
  color: var(--vp-c-text-1);
  margin: 0 0 8px;
}
.viz-fillcmp__modes { display: flex; gap: 8px; margin-bottom: 10px; }
.viz-fillcmp__body { display: flex; flex-wrap: wrap; gap: 20px; }
.viz-fillcmp__gridbox { flex: 1 1 200px; }
.viz-fillcmp__grid { width: 200px; max-width: 100%; }
.viz-fillcmp__cell { fill: var(--vp-c-bg); stroke: var(--vp-c-divider); stroke-width: 0.02; }
.viz-fillcmp__cell.is-wall { fill: var(--vp-c-text-2); }
.viz-fillcmp__cell.is-filled { fill: var(--vp-c-brand-1); }
.viz-fillcmp__cell.is-seed { stroke: var(--vp-c-brand-2); stroke-width: 0.1; }
.viz-fillcmp__count { margin: 6px 0 0; font-size: 12px; color: var(--vp-c-text-2); }
.viz-fillcmp__controls { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-top: 12px; font-size: 12px; color: var(--vp-c-text-2); }
.viz-fillcmp__controls label { display: flex; align-items: center; gap: 8px; }
.viz-fillcmp__controls input { width: 140px; accent-color: var(--vp-c-brand-1); }
button { padding: 5px 12px; font-size: 12px; color: var(--vp-c-text-1); background: var(--vp-c-bg); border: 1px solid var(--vp-c-divider); border-radius: 8px; cursor: pointer; }
.viz-fillcmp__modes button.is-active { border-color: var(--vp-c-brand-1); color: var(--vp-c-brand-1); }
.viz-fillcmp__note { margin: 10px 0 0; font-size: 12px; line-height: 1.5; color: var(--vp-c-text-2); }
</style>
