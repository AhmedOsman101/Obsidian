<!--
LedResistorViz — series resistor needed to drive an LED from a 5 V Arduino pin.

Usage:
  <script setup> import LedResistorViz from '@viz/LedResistorViz.vue' </script>
  <LedResistorViz :v-supply="5" :v-led="2" :i-led="20" />

All props optional. Pure computed state, SSR safe.
-->
<script setup lang="ts">
import { computed, ref } from 'vue'

const props = withDefaults(
  defineProps<{
    vSupply?: number
    vLed?: number
    iLed?: number
  }>(),
  { vSupply: 5, vLed: 2, iLed: 20 },
)

const supply = ref(props.vSupply)
const vf = ref(props.vLed)
const iLed = ref(props.iLed)

const e12 = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82]

const drop = computed(() => supply.value - vf.value)
const ohms = computed(() => (iLed.value > 0 ? drop.value / (iLed.value / 1000) : 0))
const power = computed(() => (iLed.value / 1000) ** 2 * ohms.value)

const nearest = computed(() => {
  const r = ohms.value
  if (!isFinite(r) || r <= 0) return 0
  let best = 0
  let bestDiff = Infinity
  for (let d = 1; d <= 1e6; d *= 10) {
    for (const v of e12) {
      const cand = v * d
      const diff = Math.abs(cand - r)
      if (diff < bestDiff) {
        bestDiff = diff
        best = cand
      }
    }
  }
  return best
})

const fmt = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(2)} kΩ` : `${Math.round(n)} Ω`)
</script>

<template>
  <figure class="viz-ledr">
    <figcaption>Series resistor for an LED</figcaption>
    <div class="viz-ledr-controls">
      <label>
        <span>Supply</span>
        <select v-model.number="supply">
          <option :value="5">5 V (Uno pin)</option>
          <option :value="3.3">3.3 V</option>
        </select>
      </label>
      <label>
        <span>LED V<sub>f</sub></span>
        <input v-model.number="vf" type="number" min="0.5" max="4.5" step="0.1" />
      </label>
      <label>
        <span>LED current (mA)</span>
        <input v-model.number="iLed" type="number" min="1" max="40" step="1" />
      </label>
    </div>
    <div class="viz-ledr-steps">
      <div><code>V_R = {{ supply }} − {{ vf }} = {{ drop.toFixed(1) }} V</code></div>
      <div><code>R = V_R / I = {{ drop.toFixed(1) }} / {{ (iLed / 1000).toFixed(3) }} = {{ Math.round(ohms) }} Ω</code></div>
      <div><code>P_R = I²R = {{ power.toFixed(2) }} W</code></div>
    </div>
    <p class="viz-ledr-out">
      Exact: <strong>{{ fmt(ohms) }}</strong> · nearest E12 value:
      <strong>{{ fmt(nearest) }}</strong>
    </p>
    <p class="viz-ledr-note">
      A larger resistor gives less current and a dimmer LED. Keep P_R above 0.25 W in mind
      for standard ¼ W parts.
    </p>
  </figure>
</template>

<style scoped>
.viz-ledr {
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
  padding: 16px;
  margin: 16px 0;
  font-size: 14px;
}
.viz-ledr figcaption {
  font-weight: 600;
  margin-bottom: 12px;
}
.viz-ledr-controls {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  margin-bottom: 12px;
}
.viz-ledr-controls label {
  display: flex;
  flex-direction: column;
  gap: 4px;
  color: var(--vp-c-text-2);
  font-size: 12px;
}
.viz-ledr-controls input,
.viz-ledr-controls select {
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
  padding: 6px 8px;
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  color: var(--vp-c-text-1);
}
.viz-ledr-steps {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 10px;
}
.viz-ledr-out {
  margin: 0 0 6px;
  color: var(--vp-c-text-1);
}
.viz-ledr-note {
  margin: 0;
  color: var(--vp-c-text-3);
  font-size: 12px;
}
@media (max-width: 560px) {
  .viz-ledr {
    padding: 12px;
    font-size: 13px;
  }
  .viz-ledr-controls {
    grid-template-columns: 1fr;
  }
}
</style>
