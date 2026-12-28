<!--
  AlignLayoutViz - how ALIGN changes the addresses MASM assigns.

  Usage:
    <script setup>
    import AlignLayoutViz from '@viz/AlignLayoutViz.vue'
    </script>
    <AlignLayoutViz />

  The declarations are the lecture's example (b1 BYTE, ALIGN 2, w1 WORD,
  w2 WORD, ALIGN 4, d1 DWORD, d2 DWORD) starting at 00404000h. Toggle the
  ALIGN directives off to see every variable slide down by the padding the
  assembler inserts. SSR-safe: refs and computed only.
-->
<script setup lang="ts">
import { computed, ref } from "vue";

const BASE = 0x404000;
const align = ref(true);

interface Decl {
  name: string;
  type: string;
  size: number;
  bound?: number; // ALIGN value that precedes this declaration
}

const decls: Decl[] = [
  { name: "b1", type: "BYTE", size: 1 },
  { name: "w1", type: "WORD", size: 2, bound: 2 },
  { name: "w2", type: "WORD", size: 2 },
  { name: "d1", type: "DWORD", size: 4, bound: 4 },
  { name: "d2", type: "DWORD", size: 4 },
];

// Memory cells: { label, kind } for each byte from BASE upward.
const layout = computed(() => {
  const cells: { label: string; kind: "var" | "pad" | "free" }[] = [];
  for (const d of decls) {
    if (align.value && d.bound) {
      while (cells.length % d.bound !== 0) cells.push({ label: "pad", kind: "pad" });
    }
    for (let i = 0; i < d.size; i++) cells.push({ label: i === 0 ? d.name : "", kind: "var" });
  }
  while (cells.length < 16) cells.push({ label: "", kind: "free" });
  return cells;
});

const addresses = computed(() => {
  const out: { name: string; addr: string }[] = [];
  let i = 0;
  for (const d of decls) {
    if (align.value && d.bound) while (i % d.bound !== 0) i++;
    out.push({ name: d.name, addr: (BASE + i).toString(16).toUpperCase().padStart(8, "0") + "h" });
    i += d.size;
  }
  return out;
});

const endAddr = computed(() => {
  let n = 0;
  for (const c of layout.value) if (c.kind !== "free") n++;
  return (BASE + n).toString(16).toUpperCase().padStart(8, "0") + "h";
});
</script>

<template>
  <figure class="viz-al" role="group" aria-label="ALIGN effect on variable addresses">
    <figcaption class="viz-al__title">ALIGN inserts padding so an address becomes a multiple of the bound</figcaption>

    <label class="viz-al__toggle">
      <input v-model="align" type="checkbox" />
      apply <code>ALIGN 2</code> and <code>ALIGN 4</code>
    </label>

    <div class="viz-al__grid">
      <div v-for="(c, i) in layout" :key="i" class="viz-al__cell" :class="'is-' + c.kind">
        <span class="viz-al__addr">{{ (BASE + i).toString(16).toUpperCase() }}</span>
        <span class="viz-al__name">{{ c.kind === "pad" ? "pad" : c.label }}</span>
      </div>
    </div>

    <table class="viz-al__table">
      <thead>
        <tr><th>variable</th><th>address</th></tr>
      </thead>
      <tbody>
        <tr v-for="a in addresses" :key="a.name">
          <td>{{ a.name }}</td>
          <td><code>{{ a.addr }}</code></td>
        </tr>
      </tbody>
    </table>

    <p class="viz-al__readout">
      First free address after the last variable: <code>{{ endAddr }}</code>.
      {{ align ? "Each variable starts on a multiple of its bound; the skipped bytes are real memory, just unused." : "No padding: every variable follows the previous one byte-by-byte, so a WORD or DWORD can start on an odd address." }}
    </p>
  </figure>
</template>

<style scoped>
.viz-al { margin: 18px 0; padding: 12px 14px; border: 1px solid var(--vp-c-divider); border-radius: 12px; background: var(--vp-c-bg-soft); }
.viz-al__title { margin: 0 0 10px; font-size: 14px; font-weight: 600; color: var(--vp-c-text-1); }
.viz-al__toggle { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; color: var(--vp-c-text-2); }
.viz-al__grid { display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); gap: 4px; margin: 10px 0; }
.viz-al__cell { display: flex; flex-direction: column; align-items: center; padding: 4px 2px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); min-height: 44px; }
.viz-al__cell.is-var { border-color: var(--vp-c-brand-1); }
.viz-al__cell.is-pad { border-style: dashed; }
.viz-al__cell.is-pad .viz-al__name { color: var(--vp-c-warning-1, #b7791f); }
.viz-al__cell.is-free { opacity: 0.45; }
.viz-al__addr { font-family: var(--vp-font-family-mono); font-size: 10px; color: var(--vp-c-text-3); }
.viz-al__name { font-family: var(--vp-font-family-mono); font-size: 12px; color: var(--vp-c-text-1); }
.viz-al__table { border-collapse: collapse; font-size: 12px; margin: 4px 0 0; }
.viz-al__table th, .viz-al__table td { padding: 2px 14px 2px 0; text-align: left; color: var(--vp-c-text-2); border: none; background: none; }
.viz-al__table th { color: var(--vp-c-text-3); font-weight: 600; }
.viz-al__readout { margin: 10px 0 0; font-size: 12px; line-height: 1.5; color: var(--vp-c-text-2); }
@media (max-width: 560px) {
  .viz-al__grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .viz-al__cell { min-height: 40px; }
  .viz-al__table { width: 100%; }
}
</style>
