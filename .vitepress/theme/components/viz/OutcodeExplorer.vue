<!--
  OutcodeExplorer - interactive Cohen-Sutherland outcode and decision explorer.

  Usage in a note:
    <script setup>
    import OutcodeExplorer from '@viz/OutcodeExplorer.vue'
    </script>
    <OutcodeExplorer />

  Optional props: xmin, xmax, ymin, ymax, p1x, p1y, p2x, p2y.
  Defaults reproduce the lecture example: window (3,3)-(7,6),
  P1 = (1.5, 1.5), P2 = (9.5, 7.5).

  SSR-safe: all state is refs/computed, no window/document at setup.
-->
<script setup lang="ts">
import { computed, ref } from "vue";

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
  {
    xmin: 3,
    xmax: 7,
    ymin: 3,
    ymax: 6,
    p1x: 1.5,
    p1y: 1.5,
    p2x: 9.5,
    p2y: 7.5,
  },
);

const x1 = ref(props.p1x);
const y1 = ref(props.p1y);
const x2 = ref(props.p2x);
const y2 = ref(props.p2y);

/** Bit order: top (8), bottom (4), right (2), left (1). */
function outcode(x: number, y: number): number {
  let code = 0;
  if (y > props.ymax) code |= 8;
  if (y < props.ymin) code |= 4;
  if (x > props.xmax) code |= 2;
  if (x < props.xmin) code |= 1;
  return code;
}
function bits(code: number): string {
  return code.toString(2).padStart(4, "0");
}
function region(x: number, y: number): [number, number] {
  const row = y > props.ymax ? 0 : y < props.ymin ? 2 : 1;
  const col = x < props.xmin ? 0 : x > props.xmax ? 2 : 1;
  return [row, col];
}

const c1 = computed(() => outcode(x1.value, y1.value));
const c2 = computed(() => outcode(x2.value, y2.value));
const both = computed(() => c1.value & c2.value);
const decision = computed(() => {
  if (c1.value === 0 && c2.value === 0) return "Trivial accept";
  if (both.value !== 0) return "Trivial reject";
  return "Clip required - intersect with a window edge";
});
const r1 = computed(() => region(x1.value, y1.value));
const r2 = computed(() => region(x2.value, y2.value));

/** Outcodes of the nine regions, row by row (top, middle, bottom). */
const grid = [
  [9, 8, 10],
  [1, 0, 2],
  [5, 4, 6],
];
function marker(row: number, col: number): string {
  const a = r1.value[0] === row && r1.value[1] === col;
  const b = r2.value[0] === row && r2.value[1] === col;
  return a && b ? "P1 P2" : a ? "P1" : b ? "P2" : "";
}
</script>

<template>
  <figure class="viz-outcode" role="group" aria-label="Cohen-Sutherland outcode explorer">
    <figcaption class="viz-outcode__title">
      Outcodes for window ({{ xmin }}, {{ ymin }}) to ({{ xmax }}, {{ ymax }})
    </figcaption>

    <div class="viz-outcode__body">
      <table class="viz-outcode__grid">
        <tbody>
          <tr v-for="(row, r) in grid" :key="r">
            <td
              v-for="(code, c) in row"
              :key="c"
              :class="[
                'viz-outcode__cell',
                code === 0 ? 'is-inside' : '',
                marker(r, c) ? 'is-marked' : '',
              ]"
            >
              <span class="viz-outcode__code">{{ bits(code) }}</span>
              <span v-if="marker(r, c)" class="viz-outcode__marker">{{ marker(r, c) }}</span>
            </td>
          </tr>
        </tbody>
      </table>

      <div class="viz-outcode__panel">
        <div class="viz-outcode__inputs">
          <label>P1: x <input v-model.number="x1" type="number" step="0.5" /></label>
          <label>y <input v-model.number="y1" type="number" step="0.5" /></label>
          <label>P2: x <input v-model.number="x2" type="number" step="0.5" /></label>
          <label>y <input v-model.number="y2" type="number" step="0.5" /></label>
        </div>
        <p class="viz-outcode__math">
          code1 = <strong>{{ bits(c1) }}</strong>, code2 = <strong>{{ bits(c2) }}</strong>,
          AND = <strong>{{ bits(both) }}</strong>
        </p>
        <p class="viz-outcode__decision">{{ decision }}</p>
      </div>
    </div>
  </figure>
</template>

<style scoped>
.viz-outcode {
  margin: 16px 0;
  padding: 12px 14px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
}
.viz-outcode__title {
  margin-bottom: 10px;
  font-size: 14px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}
.viz-outcode__body {
  display: flex;
  flex-wrap: wrap;
  gap: 18px;
  align-items: center;
}
.viz-outcode__grid {
  border-collapse: collapse;
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
}
.viz-outcode__cell {
  width: 74px;
  height: 42px;
  border: 1px solid var(--vp-c-divider);
  text-align: center;
  color: var(--vp-c-text-2);
}
.viz-outcode__cell.is-inside {
  background: color-mix(in srgb, var(--vp-c-brand-2) 14%, transparent);
}
.viz-outcode__cell.is-marked {
  outline: 2px solid var(--vp-c-brand-1);
  color: var(--vp-c-text-1);
}
.viz-outcode__code,
.viz-outcode__marker {
  display: block;
}
.viz-outcode__marker {
  font-family: var(--vp-font-family-base);
  font-size: 10px;
  color: var(--vp-c-brand-1);
}
.viz-outcode__panel {
  flex: 1 1 240px;
}
.viz-outcode__inputs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px 10px;
  font-size: 12px;
  color: var(--vp-c-text-2);
}
.viz-outcode__inputs input {
  width: 100%;
  padding: 4px 6px;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
}
.viz-outcode__math {
  margin: 10px 0 4px;
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  color: var(--vp-c-text-1);
}
.viz-outcode__decision {
  margin: 0;
  font-size: 13px;
  font-weight: 600;
  color: var(--vp-c-brand-1);
}
</style>
