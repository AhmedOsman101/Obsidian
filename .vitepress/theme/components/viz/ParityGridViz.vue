<!--
  ParityGridViz - two-dimensional even parity, Stallings Figure 6.3.

  Usage:
    <script setup>
    import ParityGridViz from '@viz/ParityGridViz.vue'
    </script>
    <ParityGridViz />

  Click any cell to flip it "in transit". The receiver re-checks every row,
  column and the overall bit, then reports one of: no error, a correctable
  single-bit error (the failing row and column cross at the bad bit), a
  detected-but-uncorrectable pattern, or an undetected error.
  SSR-safe: refs and computed only.
-->
<script setup lang="ts">
import { computed, ref } from "vue";

// data bits (4 rows x 5 cols) from Stallings Figure 6.3(b): no errors
const DATA: number[][] = [
  [0, 1, 1, 1, 0],
  [0, 1, 1, 1, 0],
  [0, 1, 0, 0, 0],
  [0, 1, 0, 1, 1],
];
const ROWS = 4;
const COLS = 5;
const W = COLS + 1; // data + parity column
const H = ROWS + 1; // data rows + parity row

function even(bits: number[]): number {
  return bits.reduce((a, b) => a + b, 0) % 2;
}

// the transmitted 5 x 6 matrix (last row = column parities, last col = row parities)
const sent = computed<number[][]>(() => {
  const rowPar = DATA.map((row) => even(row));
  const colPar: number[] = [];
  for (let c = 0; c < COLS; c++) colPar.push(even(DATA.map((row) => row[c])));
  const grid: number[][] = DATA.map((row, r) => [...row, rowPar[r]]);
  grid.push([...colPar, even([...rowPar, ...colPar])]);
  return grid;
});

const flips = ref<boolean[]>(Array(H * W).fill(false));

function flip(r: number, c: number) {
  const next = [...flips.value];
  next[r * W + c] = !next[r * W + c];
  flips.value = next;
}
function reset() {
  flips.value = Array(H * W).fill(false);
}

const received = computed<number[][]>(() =>
  sent.value.map((row, r) => row.map((v, c) => v ^ (flips.value[r * W + c] ? 1 : 0))),
);

const rowFails = computed<number[]>(() => {
  const out: number[] = [];
  for (let r = 0; r < ROWS; r++) if (even(received.value[r]) === 1) out.push(r);
  return out;
});
const colFails = computed<number[]>(() => {
  const out: number[] = [];
  for (let c = 0; c < COLS; c++) {
    if (even(received.value.map((row) => row[c])) === 1) out.push(c);
  }
  return out;
});
const overallFail = computed(() => even(received.value.flat()) === 1);
const flippedCount = computed(() => flips.value.filter(Boolean).length);

const verdict = computed<{ kind: string; text: string; locate: [number, number] | null }>(() => {
  const rf = rowFails.value;
  const cf = colFails.value;
  if (flippedCount.value === 0) return { kind: "ok", text: "No errors: every row, column and overall parity is even.", locate: null };
  if (rf.length === 1 && cf.length === 1 && overallFail.value) {
    return {
      kind: "fixable",
      text: `Correctable single-bit error: row ${rf[0] + 1} and column ${cf[0] + 1} both fail, so the bad bit is the cell where they cross.`,
      locate: [rf[0], cf[0]],
    };
  }
  if (rf.length === 0 && cf.length === 0 && !overallFail.value) {
    return {
      kind: "undetected",
      text: "Undetected error: the flipped bits cancel out in every row and column, so both the grid and the overall bit still look even.",
      locate: null,
    };
  }
  if (rf.length === 1 && cf.length === 0) return { kind: "bad", text: "Detected but not correctable: only one row fails while the overall bit fails too, so the damaged bit is that row's parity bit.", locate: null };
  if (rf.length === 0 && cf.length === 1) return { kind: "bad", text: "Detected but not correctable: only one column fails, so the damaged bit is that column's parity bit.", locate: null };
  if (rf.length === 0 && cf.length === 0 && overallFail.value) return { kind: "bad", text: "Detected but not correctable: only the overall parity bit fails, so that corner bit itself is the damaged one.", locate: null };
  return {
    kind: "bad",
    text: `Detected but not correctable: ${rf.length} row${rf.length === 1 ? "" : "s"} and ${cf.length} column${cf.length === 1 ? "" : "s"} fail, so there is more than one damaged bit.`,
    locate: null,
  };
});

function fixLocated() {
  const loc = verdict.value.locate;
  if (!loc) return;
  flip(loc[0], loc[1]);
}

function cellClass(r: number, c: number) {
  const locate = verdict.value.locate;
  return {
    "is-flip": flips.value[r * W + c],
    "is-fail": (r < ROWS && rowFails.value.includes(r)) || (c < COLS && colFails.value.includes(c)),
    "is-locate": !!locate && locate[0] === r && locate[1] === c,
  };
}
</script>

<template>
  <figure class="viz-pg" role="group" aria-label="Two-dimensional parity check grid">
    <figcaption class="viz-pg__title">Two-dimensional even parity: click a bit to flip it in transit</figcaption>

    <div class="viz-pg__scroll">
      <div class="viz-pg__grid" :style="{ gridTemplateColumns: `2.6em repeat(${W}, minmax(0, 1fr))` }">
        <span class="viz-pg__lab"></span>
        <span v-for="c in COLS" :key="`hc${c}`" class="viz-pg__lab">{{ c }}</span>
        <span class="viz-pg__lab">row p</span>

        <template v-for="(row, r) in received" :key="`r${r}`">
          <span class="viz-pg__lab">{{ r < ROWS ? `row ${r + 1}` : "col p" }}</span>
          <button
            v-for="(v, c) in row"
            :key="`c${c}`"
            type="button"
            class="viz-pg__cell"
            :class="cellClass(r, c)"
            :aria-label="`row ${r + 1} column ${c + 1}: ${v}`"
            @click="flip(r, c)"
          >{{ v }}</button>
        </template>
      </div>
    </div>

    <p class="viz-pg__verdict" :class="`is-${verdict.kind}`">{{ verdict.text }}</p>
    <p class="viz-pg__meta">
      rows failing: {{ rowFails.length ? rowFails.map((r) => r + 1).join(", ") : "none" }} ·
      columns failing: {{ colFails.length ? colFails.map((c) => c + 1).join(", ") : "none" }} ·
      overall bit: {{ overallFail ? "fails" : "even" }}
    </p>

    <div class="viz-pg__bar">
      <button type="button" @click="fixLocated" :disabled="verdict.kind !== 'fixable'">Fix the located bit</button>
      <button type="button" @click="reset">Reset</button>
    </div>
  </figure>
</template>

<style scoped>
.viz-pg { margin: 18px 0; padding: 12px 14px; border: 1px solid var(--vp-c-divider); border-radius: 12px; background: var(--vp-c-bg-soft); }
.viz-pg__title { margin: 0 0 10px; font-size: 14px; font-weight: 600; color: var(--vp-c-text-1); }
.viz-pg__scroll { overflow-x: auto; }
.viz-pg__grid { display: grid; gap: 4px; max-width: 380px; font-family: var(--vp-font-family-mono); font-size: 13px; }
.viz-pg__lab { display: flex; align-items: center; font-size: 10px; color: var(--vp-c-text-3); white-space: nowrap; }
.viz-pg__cell { padding: 4px 0; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); color: var(--vp-c-text-1); font: inherit; cursor: pointer; }
.viz-pg__cell.is-fail { border-color: var(--vp-c-warning-1); background: var(--vp-c-warning-soft); }
.viz-pg__cell.is-flip { color: var(--vp-c-danger-1); }
.viz-pg__cell.is-locate { border-color: var(--vp-c-brand-1); box-shadow: 0 0 0 1px var(--vp-c-brand-1) inset; }
.viz-pg__verdict { margin: 12px 0 4px; font-size: 12.5px; line-height: 1.5; color: var(--vp-c-text-1); }
.viz-pg__verdict.is-ok { color: var(--vp-c-text-2); }
.viz-pg__verdict.is-fixable { color: var(--vp-c-brand-1); }
.viz-pg__verdict.is-bad, .viz-pg__verdict.is-undetected { color: var(--vp-c-warning-1); }
.viz-pg__meta { margin: 0; font-size: 11.5px; color: var(--vp-c-text-3); }
.viz-pg__bar { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
.viz-pg__bar button { font-size: 12px; padding: 4px 10px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); color: var(--vp-c-text-2); cursor: pointer; }
.viz-pg__bar button:disabled { opacity: 0.45; cursor: default; }
@media (max-width: 560px) {
  .viz-pg__grid { gap: 3px; font-size: 12px; }
  .viz-pg__bar button { flex: 1 1 auto; }
}
</style>
