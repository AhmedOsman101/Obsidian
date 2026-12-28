<!--
  LineCodeViz - draw a bit string under seven digital-to-digital line codes.

  Usage:
    <script setup>
    import LineCodeViz from '@viz/LineCodeViz.vue'
    </script>
    <LineCodeViz initial="10110011" />

  Codes: NRZ-L (1 -> -V, 0 -> +V), NRZ-I (1 = change, 0 = hold, starts LOW),
  Manchester (1 = low-to-high, 0 = high-to-low), Differential Manchester
  (mid-bit always transitions; start-of-bit transition = 0, none = 1),
  AMI (0 = 0 V, 1s alternate), Pseudoternary (1 = 0 V, 0s alternate) and MLT-3
  (0 = hold, 1 = next in 0 -> + -> 0 -> - cycle).
  Reports the number of level changes across the drawn cells and the
  modulation rate that implies per bit.
  SSR-safe: refs and computed only.
-->
<script setup lang="ts">
import { computed, ref } from "vue";

type Code = "nrzl" | "nrzi" | "manchester" | "diffmanchester" | "ami" | "pseudo" | "mlt3";

const props = withDefaults(defineProps<{ initial?: string }>(), { initial: "10110011" });

const CODE_NAMES: Record<Code, string> = {
  nrzl: "NRZ-L",
  nrzi: "NRZ-I",
  manchester: "Manchester",
  diffmanchester: "Diff. Manchester",
  ami: "AMI",
  pseudo: "Pseudoternary",
  mlt3: "MLT-3",
};

const bits = ref(props.initial);
const code = ref<Code>("manchester");

const clean = computed(() => bits.value.replace(/[^01]/g, "").slice(0, 16));

/** one level (-1, 0, +1) per half-bit cell */
function encode(b: string, c: Code): number[] {
  const out: number[] = [];
  let state = c === "nrzi" ? -1 : 0; // NRZ-I starts LOW; MLT-3 starts at 0
  let amiSign = 1;
  let dmLevel = 1; // Differential Manchester: previous level starts at +V
  for (const ch of b) {
    switch (c) {
      case "nrzl": {
        const lv = ch === "1" ? -1 : 1;
        out.push(lv, lv);
        break;
      }
      case "nrzi": {
        if (ch === "1") state = -state;
        out.push(state, state);
        break;
      }
      case "manchester": {
        out.push(ch === "1" ? -1 : 1, ch === "1" ? 1 : -1);
        break;
      }
      case "diffmanchester": {
        // boundary: transition (0) or none (1), then mandatory mid-bit transition
        if (ch === "0") dmLevel = -dmLevel;
        out.push(dmLevel);
        dmLevel = -dmLevel;
        out.push(dmLevel);
        break;
      }
      case "ami": {
        if (ch === "1") {
          out.push(amiSign, amiSign);
          amiSign = -amiSign;
        } else out.push(0, 0);
        break;
      }
      case "pseudo": {
        if (ch === "0") {
          out.push(amiSign, amiSign);
          amiSign = -amiSign;
        } else out.push(0, 0);
        break;
      }
      case "mlt3": {
        // handled by mlt3Encode below
        break;
      }
    }
  }
  return out;
}

// MLT-3 needs to remember the last non-zero sign; keep it simple with a helper
function mlt3Encode(b: string): number[] {
  const out: number[] = [];
  const cycle = [0, 1, 0, -1];
  let idx = 0;
  for (const ch of b) {
    if (ch === "1") idx = (idx + 1) % cycle.length;
    out.push(cycle[idx], cycle[idx]);
  }
  return out;
}

const levels = computed(() => (code.value === "mlt3" ? mlt3Encode(clean.value) : encode(clean.value, code.value)));

const changes = computed(() => {
  const l = levels.value;
  let n = 0;
  for (let i = 1; i < l.length; i++) if (l[i] !== l[i - 1]) n++;
  return n;
});

const perBit = computed(() =>
  clean.value.length ? (changes.value / clean.value.length).toFixed(2) : "0.00",
);

const W = 320;
const H = 110;
const PADX = 8;
const cellW = computed(() => (clean.value.length ? (W - 2 * PADX) / (clean.value.length * 2) : 1));
const yOf = (lv: number) => H - 30 - lv * 26;

const path = computed(() => {
  const l = levels.value;
  if (!l.length) return "";
  let d = `M ${PADX} ${yOf(l[0])}`;
  for (let i = 0; i < l.length; i++) {
    const x0 = PADX + i * cellW.value;
    const x1 = x0 + cellW.value;
    d += ` L ${x0} ${yOf(l[i])} L ${x1} ${yOf(l[i])}`;
  }
  return d;
});

const bitLabels = computed(() =>
  clean.value.split("").map((b, i) => ({ b, x: PADX + (i * 2 + 1) * cellW.value })),
);

function setCode(c: Code) {
  code.value = c;
}
</script>

<template>
  <figure class="viz-lc">
    <figcaption class="viz-lc__title">Line-code waveform explorer</figcaption>

    <div class="viz-lc__row">
      <label class="viz-lc__field">
        <span>bits</span>
        <input v-model="bits" class="viz-lc__input" type="text" inputmode="numeric" placeholder="10110011" />
      </label>
      <label class="viz-lc__field">
        <span>code</span>
        <select :value="code" class="viz-lc__select" @change="setCode(($event.target as HTMLSelectElement).value as Code)">
          <option v-for="(name, key) in CODE_NAMES" :key="key" :value="key">{{ name }}</option>
        </select>
      </label>
    </div>

    <svg class="viz-lc__svg" :viewBox="`0 0 ${W} ${H}`" role="img" aria-label="Line-code waveform">
      <!-- zero level reference -->
      <line :x1="PADX" :y1="yOf(0)" :x2="W - PADX" :y2="yOf(0)" class="viz-lc__zero" />
      <line :x1="PADX" :y1="yOf(1)" :x2="W - PADX" :y2="yOf(1)" class="viz-lc__grid" />
      <line :x1="PADX" :y1="yOf(-1)" :x2="W - PADX" :y2="yOf(-1)" class="viz-lc__grid" />
      <!-- bit cell dividers -->
      <line
        v-for="i in clean.length"
        :key="`c${i}`"
        :x1="PADX + (i - 1) * 2 * cellW"
        :y1="yOf(1) - 8"
        :x2="PADX + (i - 1) * 2 * cellW"
        :y2="yOf(-1) + 8"
        class="viz-lc__cell"
      />
      <path :d="path" class="viz-lc__wave" />
      <text v-for="(l, i) in bitLabels" :key="`b${i}`" :x="l.x" :y="H - 8" class="viz-lc__bit" text-anchor="middle">{{ l.b }}</text>
      <text :x="PADX" :y="yOf(1) - 10" class="viz-lc__label">+V</text>
      <text :x="PADX" :y="yOf(0) - 4" class="viz-lc__label">0</text>
      <text :x="PADX" :y="yOf(-1) + 12" class="viz-lc__label">−V</text>
    </svg>

    <p class="viz-lc__stat">
      <strong>{{ changes }}</strong> level changes over {{ clean.length }} bits
      (<strong>{{ perBit }}</strong> per bit)
    </p>
  </figure>
</template>

<style scoped>
.viz-lc { margin: 18px 0; padding: 12px 14px; border: 1px solid var(--vp-c-divider); border-radius: 12px; background: var(--vp-c-bg-soft); }
.viz-lc__title { margin: 0 0 10px; font-size: 14px; font-weight: 600; color: var(--vp-c-text-1); }
.viz-lc__row { display: flex; flex-wrap: wrap; gap: 10px; }
.viz-lc__field { display: flex; flex-direction: column; gap: 3px; font-size: 11.5px; color: var(--vp-c-text-2); }
.viz-lc__input { width: 150px; padding: 4px 6px; font-family: var(--vp-font-family-mono); font-size: 13px; color: var(--vp-c-text-1); background: var(--vp-c-bg); border: 1px solid var(--vp-c-divider); border-radius: 6px; }
.viz-lc__select { padding: 4px 6px; font-size: 12.5px; color: var(--vp-c-text-1); background: var(--vp-c-bg); border: 1px solid var(--vp-c-divider); border-radius: 6px; }
.viz-lc__svg { display: block; width: 100%; height: auto; margin-top: 10px; }
.viz-lc__zero { stroke: var(--vp-c-divider); stroke-dasharray: 3 3; }
.viz-lc__grid { stroke: var(--vp-c-divider); stroke-width: 0.5; opacity: 0.5; }
.viz-lc__cell { stroke: var(--vp-c-divider); stroke-width: 0.5; opacity: 0.6; }
.viz-lc__wave { fill: none; stroke: var(--vp-c-brand-1); stroke-width: 2; stroke-linejoin: round; }
.viz-lc__bit { font-family: var(--vp-font-family-mono); font-size: 11px; fill: var(--vp-c-text-2); }
.viz-lc__label { font-family: var(--vp-font-family-mono); font-size: 8px; fill: var(--vp-c-text-3); }
.viz-lc__stat { margin: 6px 0 0; font-size: 12px; color: var(--vp-c-text-2); }
.viz-lc__stat strong { font-family: var(--vp-font-family-mono); color: var(--vp-c-text-1); }
@media (max-width: 560px) {
  .viz-lc__row { flex-direction: column; gap: 8px; }
  .viz-lc__input { width: 100%; }
  .viz-lc__select { width: 100%; }
  .viz-lc__bit { font-size: 9px; }
}
</style>
