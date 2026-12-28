<!--
  LinkDelayViz - bit length, normalized propagation delay, Stop-and-Wait utilization.

  Usage:
    <script setup>
    import LinkDelayViz from '@viz/LinkDelayViz.vue'
    </script>
    <LinkDelayViz />

  Set the data rate, frame length and distance; the panel derives
  B = R d / v, a = B / L = t_prop / t_frame, U = 1 / (1 + 2a), and the window
  size a sender needs for full efficiency (2a + 1). Presets are the four links
  worked in Stallings Example 7.1 and Example 7.6.
  SSR-safe: refs and computed only.
-->
<script setup lang="ts">
import { computed, ref } from "vue";

const VEL = 2e8; // m/s, optical fiber

const rateMbps = ref(1);
const frameBits = ref(8000);
const distKm = ref(0.2);

function preset(r: number, l: number, d: number) {
  rateMbps.value = r;
  frameBits.value = l;
  distKm.value = d;
}

const R = computed(() => rateMbps.value * 1e6);
const d = computed(() => distKm.value * 1000);

const tFrame = computed(() => frameBits.value / R.value);
const tProp = computed(() => d.value / VEL);
const bitLength = computed(() => R.value * (d.value / VEL));
const a = computed(() => (tFrame.value > 0 ? tProp.value / tFrame.value : 0));
const util = computed(() => 1 / (1 + 2 * a.value));
const windowNeeded = computed(() => Math.ceil(2 * a.value + 1));

function fmtTime(s: number): string {
  if (!isFinite(s)) return "—";
  if (s < 1e-6) return `${(s * 1e9).toFixed(1)} ns`;
  if (s < 1e-3) return `${(s * 1e6).toFixed(1)} µs`;
  if (s < 1) return `${(s * 1e3).toFixed(2)} ms`;
  return `${s.toFixed(2)} s`;
}

function fmtBits(n: number): string {
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)} Mbit`;
  if (n >= 1e3) return `${n.toLocaleString(undefined, { maximumFractionDigits: 1 })} bit`;
  return `${n.toFixed(1)} bit`;
}

const verdict = computed(() => {
  if (a.value < 0.5) return "a < 1: a frame is still being transmitted when its first bits arrive, so Stop-and-Wait wastes little.";
  if (a.value < 5) return "a > 1: the sender finishes long before the ACK returns; a small window (2a + 1) already keeps it busy.";
  return "a is large: the link sits idle under Stop-and-Wait; sliding window is required.";
});
</script>

<template>
  <figure class="viz-ld" role="group" aria-label="Link delay and utilization calculator">
    <figcaption class="viz-ld__title">Bit length, a, and Stop-and-Wait utilization</figcaption>

    <div class="viz-ld__fields">
      <label class="viz-ld__field">R (Mbps)
        <input v-model.number="rateMbps" type="number" min="0.001" step="any" class="viz-ld__input" />
      </label>
      <label class="viz-ld__field">frame L (bits)
        <input v-model.number="frameBits" type="number" min="1" step="1" class="viz-ld__input" />
      </label>
      <label class="viz-ld__field">distance d (km)
        <input v-model.number="distKm" type="number" min="0" step="any" class="viz-ld__input" />
      </label>
    </div>

    <div class="viz-ld__out">
      <div class="viz-ld__item"><span>B = R·d / v</span><strong>{{ fmtBits(bitLength) }}</strong></div>
      <div class="viz-ld__item"><span>t_frame = L / R</span><strong>{{ fmtTime(tFrame) }}</strong></div>
      <div class="viz-ld__item"><span>t_prop = d / v</span><strong>{{ fmtTime(tProp) }}</strong></div>
      <div class="viz-ld__item is-key"><span>a = t_prop / t_frame</span><strong>{{ a.toFixed(a < 1 ? 3 : 2) }}</strong></div>
      <div class="viz-ld__item is-key"><span>U = 1 / (1 + 2a)</span><strong>{{ (util * 100).toFixed(util < 0.01 ? 3 : 1) }}%</strong></div>
      <div class="viz-ld__item"><span>window for full efficiency</span><strong>{{ windowNeeded }} frames</strong></div>
    </div>

    <div class="viz-ld__bar" aria-hidden="true">
      <div class="viz-ld__fill" :style="{ width: `${Math.max(util * 100, 0.6)}%` }"></div>
    </div>
    <p class="viz-ld__verdict">{{ verdict }}</p>

    <div class="viz-ld__presets">
      <button type="button" @click="preset(1000, 8000, 0.2)">200 m fiber · 1 Gbps · 1000 octets (a = 0.125)</button>
      <button type="button" @click="preset(1, 8000, 36000)">Satellite · 1 Mbps · 36 000 km (a = 30)</button>
      <button type="button" @click="preset(155.52, 424, 1000)">WAN ATM cell · 155.52 Mbps · 1000 km (a ≈ 1850)</button>
      <button type="button" @click="preset(0.056, 1000, 5000)">Modem · 56 kbps · 5000 km (a = 1.4)</button>
    </div>
  </figure>
</template>

<style scoped>
.viz-ld { margin: 18px 0; padding: 12px 14px; border: 1px solid var(--vp-c-divider); border-radius: 12px; background: var(--vp-c-bg-soft); }
.viz-ld__title { margin: 0 0 10px; font-size: 14px; font-weight: 600; color: var(--vp-c-text-1); }
.viz-ld__fields { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.viz-ld__field { display: flex; flex-direction: column; gap: 3px; font-size: 11.5px; color: var(--vp-c-text-2); }
.viz-ld__input { padding: 4px 6px; font-family: var(--vp-font-family-mono); font-size: 13px; color: var(--vp-c-text-1); background: var(--vp-c-bg); border: 1px solid var(--vp-c-divider); border-radius: 6px; }
.viz-ld__out { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-top: 12px; }
.viz-ld__item { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; padding: 5px 8px; border: 1px solid var(--vp-c-divider); border-radius: 8px; background: var(--vp-c-bg); font-size: 11px; color: var(--vp-c-text-3); }
.viz-ld__item strong { font-family: var(--vp-font-family-mono); font-size: 12.5px; color: var(--vp-c-text-1); }
.viz-ld__item.is-key { border-color: var(--vp-c-brand-1); }
.viz-ld__bar { height: 8px; margin-top: 12px; border-radius: 999px; background: var(--vp-c-bg); overflow: hidden; border: 1px solid var(--vp-c-divider); }
.viz-ld__fill { height: 100%; background: var(--vp-c-brand-1); }
.viz-ld__verdict { margin: 8px 0 0; font-size: 12px; line-height: 1.5; color: var(--vp-c-text-2); }
.viz-ld__presets { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
.viz-ld__presets button { font-size: 11px; padding: 3px 8px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); color: var(--vp-c-text-2); cursor: pointer; text-align: left; }
@media (max-width: 560px) {
  .viz-ld__fields { grid-template-columns: 1fr; }
  .viz-ld__out { grid-template-columns: 1fr; }
  .viz-ld__presets button { flex: 1 1 100%; }
}
</style>
