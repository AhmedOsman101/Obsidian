<!--
  BitOpsViz - run one 8086 logic, shift, or rotate instruction on a byte.

  Usage:
    <script setup>
    import BitOpsViz from '@viz/BitOpsViz.vue'
    </script>
    <BitOpsViz />

  Enter the destination byte and, for the logic ops, the source byte (mask).
  For SHL / SHR / ROL / ROR the second field becomes the shift count (CL).
  The bit rows show destination, source, and result; CF and the flags shown
  are the ones the lecture says each instruction affects. SSR-safe: refs and
  computed only.
-->
<script setup lang="ts">
import { computed, ref } from "vue";

type Op = "AND" | "OR" | "XOR" | "NOT" | "TEST" | "SHL" | "SHR" | "ROL" | "ROR";
const ops: Op[] = ["AND", "OR", "XOR", "NOT", "TEST", "SHL", "SHR", "ROL", "ROR"];

const op = ref<Op>("AND");
const destRaw = ref("8A");
const srcRaw = ref("F0");
const count = ref(3);

const isShift = computed(() => op.value === "SHL" || op.value === "SHR" || op.value === "ROL" || op.value === "ROR");
const hasSource = computed(() => op.value === "AND" || op.value === "OR" || op.value === "XOR" || op.value === "TEST");

const clean = (s: string) => s.replace(/[^0-9a-fA-F]/g, "").slice(-2).toUpperCase().padStart(2, "0");
const vHex = computed(() => clean(destRaw.value));
const sHex = computed(() => clean(srcRaw.value));
const v = computed(() => parseInt(vHex.value, 16));
const s = computed(() => parseInt(sHex.value, 16));

const res = computed(() => {
  switch (op.value) {
    case "AND":
    case "TEST":
      return v.value & s.value;
    case "OR":
      return v.value | s.value;
    case "XOR":
      return v.value ^ s.value;
    case "NOT":
      return ~v.value & 0xff;
    case "SHL":
      return (v.value << count.value) & 0xff;
    case "SHR":
      return v.value >> count.value;
    case "ROL": {
      const n = count.value % 8;
      return ((v.value << n) | (v.value >> (8 - n))) & 0xff;
    }
    case "ROR": {
      const n = count.value % 8;
      return ((v.value >> n) | (v.value << (8 - n))) & 0xff;
    }
  }
});

const cf = computed(() => {
  switch (op.value) {
    case "SHL":
      return (v.value >> (8 - count.value)) & 1;
    case "SHR":
      return (v.value >> (count.value - 1)) & 1;
    case "ROL":
      return res.value & 1;
    case "ROR":
      return (res.value >> 7) & 1;
    default:
      return 0;
  }
});

const flagsComputed = computed(() => op.value !== "NOT");
const zf = computed(() => res.value === 0);
const sf = computed(() => (res.value & 0x80) !== 0);
const pfOnes = computed(() => {
  let n = 0;
  let x = res.value;
  while (x) {
    n += x & 1;
    x >>= 1;
  }
  return n;
});
const pf = computed(() => pfOnes.value % 2 === 0);
const of = computed(() => {
  if (!isShift.value || count.value !== 1) return 0;
  return op.value === "SHL" || op.value === "ROL" || op.value === "ROR"
    ? ((v.value & 0x80) !== 0) !== ((res.value & 0x80) !== 0)
      ? 1
      : 0
    : 0;
});

function bits(x: number): number[] {
  return Array.from({ length: 8 }, (_, i) => (x >> (7 - i)) & 1);
}
const destBits = computed(() => bits(v.value));
const srcBits = computed(() => bits(s.value));
const resBits = computed(() => bits(res.value));

const hex2 = (x: number) => x.toString(16).toUpperCase().padStart(2, "0") + "h";

const rule = computed(() => {
  switch (op.value) {
    case "AND":
      return "mask bit 1 preserves, mask bit 0 clears";
    case "OR":
      return "mask bit 0 preserves, mask bit 1 sets";
    case "XOR":
      return "mask bit 0 preserves, mask bit 1 complements";
    case "TEST":
      return "AND for flags only: the destination is not changed";
    case "NOT":
      return "one's complement of the destination; no flags affected";
    case "SHL":
      return "0 shifts into bit 0, msb shifts into CF (multiply by 2 per shift)";
    case "SHR":
      return "0 shifts into bit 7, lsb shifts into CF (divide by 2 per shift)";
    case "ROL":
      return "msb goes into bit 0 AND into CF";
    case "ROR":
      return "lsb goes into bit 7 AND into CF";
  }
});

const summary = computed(() => {
  if (op.value === "TEST") {
    return `TEST sets flags from ${vHex.value} AND ${sHex.value} = ${hex2(res.value)}; AL stays ${vHex.value}.`;
  }
  return `${op.value} gives ${hex2(res.value)}${isShift.value ? ` with CF = ${cf.value}` : ""}.`;
});
</script>

<template>
  <figure class="viz-bo" role="group" aria-label="8086 bit operation visualizer">
    <figcaption class="viz-bo__title">Bit-level view · logic, shift and rotate on a byte</figcaption>

    <div class="viz-bo__ops">
      <button v-for="o in ops" :key="o" type="button" :class="{ 'is-on': op === o }" @click="op = o">{{ o }}</button>
    </div>

    <div class="viz-bo__fields">
      <label>destination (hex)
        <input v-model="destRaw" class="viz-bo__input" spellcheck="false" />
      </label>
      <label v-if="hasSource">source / mask (hex)
        <input v-model="srcRaw" class="viz-bo__input" spellcheck="false" />
      </label>
      <label v-if="isShift">count (CL)
        <input v-model.number="count" class="viz-bo__input" type="range" min="1" max="7" /> {{ count }}
      </label>
    </div>

    <div class="viz-bo__rows">
      <div class="viz-bo__row">
        <span class="viz-bo__lab">dest</span>
        <span v-for="(b, i) in destBits" :key="i" class="viz-bo__bit" :class="{ 'is-one': b === 1 }">{{ b }}</span>
      </div>
      <div v-if="hasSource" class="viz-bo__row">
        <span class="viz-bo__lab">src</span>
        <span v-for="(b, i) in srcBits" :key="i" class="viz-bo__bit" :class="{ 'is-one': b === 1 }">{{ b }}</span>
      </div>
      <div class="viz-bo__row is-res">
        <span class="viz-bo__lab">result</span>
        <span v-for="(b, i) in resBits" :key="i" class="viz-bo__bit" :class="{ 'is-one': b === 1 }">{{ b }}</span>
      </div>
    </div>

    <p class="viz-bo__rule">{{ rule }}</p>

    <div class="viz-bo__flags">
      <span v-if="isShift" class="viz-bo__flag" :class="{ 'is-one': cf === 1 }">CF {{ cf }}</span>
      <span v-if="flagsComputed" class="viz-bo__flag" :class="{ 'is-one': zf }">ZF {{ zf ? 1 : 0 }}</span>
      <span v-if="flagsComputed" class="viz-bo__flag" :class="{ 'is-one': sf }">SF {{ sf ? 1 : 0 }}</span>
      <span v-if="flagsComputed" class="viz-bo__flag" :class="{ 'is-one': pf }">PF {{ pf ? 1 : 0 }}</span>
      <span v-if="flagsComputed" class="viz-bo__flag">OF = 0 (CF = OF = 0 for logic)</span>
    </div>

    <p class="viz-bo__readout">{{ summary }}</p>
  </figure>
</template>

<style scoped>
.viz-bo { margin: 18px 0; padding: 12px 14px; border: 1px solid var(--vp-c-divider); border-radius: 12px; background: var(--vp-c-bg-soft); }
.viz-bo__title { margin: 0 0 10px; font-size: 14px; font-weight: 600; color: var(--vp-c-text-1); }
.viz-bo__ops { display: flex; flex-wrap: wrap; gap: 4px; }
.viz-bo__ops button { font-family: var(--vp-font-family-mono); font-size: 12px; padding: 3px 8px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); color: var(--vp-c-text-2); cursor: pointer; }
.viz-bo__ops button.is-on { background: var(--vp-c-brand-1); border-color: var(--vp-c-brand-1); color: var(--vp-c-bg); }
.viz-bo__fields { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 10px; font-size: 12px; color: var(--vp-c-text-2); }
.viz-bo__fields label { display: flex; align-items: center; gap: 6px; }
.viz-bo__input { width: 64px; padding: 3px 6px; font-family: var(--vp-font-family-mono); font-size: 13px; color: var(--vp-c-text-1); background: var(--vp-c-bg); border: 1px solid var(--vp-c-divider); border-radius: 6px; }
.viz-bo__rows { margin-top: 12px; }
.viz-bo__row { display: grid; grid-template-columns: 48px repeat(8, minmax(0, 1fr)); gap: 4px; align-items: center; margin-bottom: 4px; }
.viz-bo__row.is-res { margin-top: 8px; border-top: 1px solid var(--vp-c-divider); padding-top: 6px; }
.viz-bo__lab { font-size: 11px; color: var(--vp-c-text-3); }
.viz-bo__bit { font-family: var(--vp-font-family-mono); font-size: 13px; text-align: center; padding: 3px 0; border: 1px solid var(--vp-c-divider); border-radius: 4px; background: var(--vp-c-bg); color: var(--vp-c-text-3); }
.viz-bo__bit.is-one { color: var(--vp-c-text-1); border-color: var(--vp-c-brand-1); }
.viz-bo__rule { margin: 10px 0 0; font-size: 12px; line-height: 1.5; color: var(--vp-c-text-2); }
.viz-bo__flags { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
.viz-bo__flag { font-family: var(--vp-font-family-mono); font-size: 11px; padding: 2px 7px; border: 1px solid var(--vp-c-divider); border-radius: 5px; background: var(--vp-c-bg); color: var(--vp-c-text-2); }
.viz-bo__flag.is-one { border-color: var(--vp-c-brand-1); color: var(--vp-c-text-1); }
.viz-bo__readout { margin: 10px 0 0; font-size: 12px; color: var(--vp-c-text-2); }
@media (max-width: 560px) {
  .viz-bo__row { grid-template-columns: 40px repeat(8, minmax(0, 1fr)); gap: 2px; }
  .viz-bo__bit { font-size: 11px; padding: 2px 0; }
  .viz-bo__fields { gap: 8px; }
}
</style>
