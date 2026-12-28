<!--
  HammingViz - Hamming distance between two codewords, and what d_min buys you.

  Usage:
    <script setup>
    import HammingViz from '@viz/HammingViz.vue'
    </script>
    <HammingViz />

  Type two binary words; the panel aligns them, marks every differing position,
  and reports the Hamming distance. A d_min slider then shows the guaranteed
  detection capability (d_min - 1) and correction capability (floor((d_min-1)/2)).
  SSR-safe: refs and computed only.
-->
<script setup lang="ts">
import { computed, ref } from "vue";

const aRaw = ref("1011001");
const bRaw = ref("1110000");
const dmin = ref(3);

function clean(s: string): string {
  return s.replace(/[^01]/g, "").slice(0, 16);
}

const a = computed(() => clean(aRaw.value));
const b = computed(() => clean(bRaw.value));
const mismatch = computed(() => a.value.length !== b.value.length);
const len = computed(() => Math.min(a.value.length, b.value.length));

const cols = computed(() =>
  Array.from({ length: len.value }, (_, i) => ({
    i,
    a: a.value[i],
    b: b.value[i],
    diff: a.value[i] !== b.value[i],
  })),
);

const distance = computed(() => cols.value.filter((c) => c.diff).length);
const detect = computed(() => Math.max(0, dmin.value - 1));
const correct = computed(() => Math.floor((dmin.value - 1) / 2));
</script>

<template>
  <figure class="viz-hd" role="group" aria-label="Hamming distance calculator">
    <figcaption class="viz-hd__title">Hamming distance between two codewords</figcaption>

    <label class="viz-hd__field">codeword A
      <input v-model="aRaw" class="viz-hd__input" spellcheck="false" />
    </label>
    <label class="viz-hd__field">codeword B
      <input v-model="bRaw" class="viz-hd__input" spellcheck="false" />
    </label>
    <p v-if="mismatch" class="viz-hd__warn">The words differ in length: only the first {{ len }} positions are compared.</p>

    <div class="viz-hd__rows">
      <div class="viz-hd__row">
        <span class="viz-hd__tag">A</span>
        <span v-for="c in cols" :key="`a${c.i}`" class="viz-hd__bit" :class="{ 'is-diff': c.diff }">{{ c.a }}</span>
      </div>
      <div class="viz-hd__row">
        <span class="viz-hd__tag">B</span>
        <span v-for="c in cols" :key="`b${c.i}`" class="viz-hd__bit" :class="{ 'is-diff': c.diff }">{{ c.b }}</span>
      </div>
      <div class="viz-hd__row viz-hd__row--mark">
        <span class="viz-hd__tag">≠</span>
        <span v-for="c in cols" :key="`m${c.i}`" class="viz-hd__bit">{{ c.diff ? "•" : "" }}</span>
      </div>
    </div>

    <p class="viz-hd__res">d(A, B) = <strong>{{ distance }}</strong> — {{ distance }} differing position{{ distance === 1 ? "" : "s" }}</p>

    <label class="viz-hd__slider">code minimum distance d_min = {{ dmin }}
      <input v-model.number="dmin" type="range" min="1" max="9" step="1" />
    </label>

    <div class="viz-hd__caps">
      <div class="viz-hd__cap">
        <span class="viz-hd__capname">detects up to</span>
        <span class="viz-hd__capval">{{ detect }}</span>
        <span class="viz-hd__capwhy">d_min − 1 = {{ dmin }} − 1</span>
      </div>
      <div class="viz-hd__cap">
        <span class="viz-hd__capname">corrects up to</span>
        <span class="viz-hd__capval">{{ correct }}</span>
        <span class="viz-hd__capwhy">floor((d_min − 1) / 2)</span>
      </div>
    </div>
  </figure>
</template>

<style scoped>
.viz-hd { margin: 18px 0; padding: 12px 14px; border: 1px solid var(--vp-c-divider); border-radius: 12px; background: var(--vp-c-bg-soft); }
.viz-hd__title { margin: 0 0 10px; font-size: 14px; font-weight: 600; color: var(--vp-c-text-1); }
.viz-hd__field { display: inline-flex; align-items: center; gap: 8px; margin: 0 12px 6px 0; font-size: 12px; color: var(--vp-c-text-2); }
.viz-hd__input { width: 120px; padding: 3px 6px; font-family: var(--vp-font-family-mono); font-size: 13px; color: var(--vp-c-text-1); background: var(--vp-c-bg); border: 1px solid var(--vp-c-divider); border-radius: 6px; }
.viz-hd__warn { margin: 2px 0 0; font-size: 12px; color: var(--vp-c-warning-1); }
.viz-hd__rows { margin-top: 10px; overflow-x: auto; font-family: var(--vp-font-family-mono); }
.viz-hd__row { display: flex; align-items: center; gap: 2px; }
.viz-hd__row--mark { color: var(--vp-c-brand-1); }
.viz-hd__tag { width: 1.4em; font-size: 12px; color: var(--vp-c-text-3); }
.viz-hd__bit { display: inline-flex; justify-content: center; width: 1.5em; font-size: 14px; color: var(--vp-c-text-2); }
.viz-hd__bit.is-diff { color: var(--vp-c-brand-1); font-weight: 600; }
.viz-hd__res { margin: 10px 0 0; font-size: 12.5px; color: var(--vp-c-text-2); }
.viz-hd__res strong { font-family: var(--vp-font-family-mono); color: var(--vp-c-text-1); }
.viz-hd__slider { display: flex; flex-direction: column; gap: 4px; margin-top: 12px; font-size: 12px; color: var(--vp-c-text-2); }
.viz-hd__slider input { width: 100%; }
.viz-hd__caps { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 10px; }
.viz-hd__cap { display: grid; gap: 2px; padding: 8px 10px; border: 1px solid var(--vp-c-divider); border-radius: 8px; background: var(--vp-c-bg); }
.viz-hd__capname { font-size: 11px; color: var(--vp-c-text-3); }
.viz-hd__capval { font-family: var(--vp-font-family-mono); font-size: 18px; color: var(--vp-c-text-1); }
.viz-hd__capwhy { font-family: var(--vp-font-family-mono); font-size: 10.5px; color: var(--vp-c-text-3); }
@media (max-width: 560px) {
  .viz-hd__field { display: flex; }
  .viz-hd__bit { width: 1.3em; font-size: 12.5px; }
  .viz-hd__caps { grid-template-columns: 1fr; }
}
</style>
