<!--
  MultiplexViz - frequency division (FDM) vs. synchronous time division (TDM)
  multiplexing on one shared link.

  Usage:
    <script setup>
    import MultiplexViz from '@viz/MultiplexViz.vue'
    </script>
    <MultiplexViz />

  FDM view: each channel takes a 4 kHz band plus a guard band between neighbours;
  the panel adds the total bandwidth (n x 4 kHz + (n-1) x guardband).
  TDM view: one frame holds one time slot per input; toggle a source off to see
  that its slot still goes out empty, which is why the link rate must exceed the
  sum of the input rates.
  SSR-safe: refs and computed only.
-->
<script setup lang="ts">
import { computed, ref } from "vue";

type Mode = "fdm" | "tdm";

const CHANNEL_KHZ = 4;
const MIN_BAND_KHZ = 0.35;

const mode = ref<Mode>("fdm");
const channels = ref(3);
const guard = ref(MIN_BAND_KHZ);
const active = ref([true, true, true, true, true, true]);

const labels = ["A", "B", "C", "D", "E", "F"];

const totalBand = computed(
  () => channels.value * CHANNEL_KHZ + (channels.value - 1) * guard.value,
);

// cumulative frequency offsets so the bar can show where each band sits
const bands = computed(() => {
  const out: { label: string; start: number; end: number }[] = [];
  let f = 0;
  for (let i = 0; i < channels.value; i++) {
    out.push({ label: labels[i], start: f, end: f + CHANNEL_KHZ });
    f += CHANNEL_KHZ + (i < channels.value - 1 ? guard.value : 0);
  }
  return out;
});

const slots = computed(() =>
  labels.slice(0, channels.value).map((l, i) => ({ label: l, busy: active.value[i] })),
);

const busyCount = computed(() => slots.value.filter((s) => s.busy).length);
const utilisation = computed(() =>
  channels.value ? Math.round((busyCount.value / channels.value) * 100) : 0,
);

function toggle(i: number) {
  active.value = active.value.map((v, j) => (j === i ? !v : v));
}
</script>

<template>
  <figure class="viz-mx">
    <figcaption class="viz-mx__title">Multiplexing: FDM bands vs. TDM slots</figcaption>

    <div class="viz-mx__row">
      <div class="seg">
        <button type="button" :class="{ on: mode === 'fdm' }" @click="mode = 'fdm'">FDM (frequency)</button>
        <button type="button" :class="{ on: mode === 'tdm' }" @click="mode = 'tdm'">Sync TDM (time)</button>
      </div>
      <label class="viz-mx__field">
        <span>inputs</span>
        <select v-model.number="channels">
          <option v-for="n in 6" :key="n" :value="n">{{ n }}</option>
        </select>
      </label>
      <label v-if="mode === 'fdm'" class="viz-mx__field">
        <span>guard band (kHz)</span>
        <input v-model.number="guard" class="viz-mx__input" type="number" min="0" max="2" step="0.05" />
      </label>
    </div>

    <!-- FDM: one axis, each channel owns a slice of frequency -->
    <template v-if="mode === 'fdm'">
      <div class="viz-mx__axis">
        <div v-for="(b, i) in bands" :key="b.label" class="viz-mx__bandwrap">
          <div class="viz-mx__band" :style="{ flexGrow: b.end - b.start }">
            <span class="viz-mx__chan">Ch {{ b.label }}</span>
            <span class="viz-mx__freq">{{ b.start }}–{{ b.end }} kHz</span>
          </div>
          <div v-if="i < bands.length - 1" class="viz-mx__guard" :style="{ flexGrow: guard || 0.05 }">
            <span>GB</span>
          </div>
        </div>
      </div>
      <p class="viz-mx__math">
        {{ channels }} × {{ CHANNEL_KHZ }} kHz + ({{ channels }} − 1) × {{ guard }} kHz =<strong>{{ totalBand.toFixed(2) }} kHz</strong>
      </p>
      <p class="viz-mx__note">
        All channels travel at the same time; each owns its own frequency band. The guard bands are wasted spectrum that keep neighbours from interfering.
      </p>
    </template>

    <!-- TDM: one frame, one slot per input, in a fixed repeating order -->
    <template v-else>
      <div class="viz-mx__frame">
        <div
          v-for="(s, i) in slots"
          :key="s.label"
          class="viz-mx__slot"
          :class="{ busy: s.busy }"
          @click="toggle(i)"
        >
          <span class="viz-mx__chan">{{ s.label }}</span>
          <span class="viz-mx__freq">{{ s.busy ? "data" : "empty" }}</span>
        </div>
      </div>
      <p class="viz-mx__math">
        one frame = {{ channels }} slots × 1 sample; {{ busyCount }} carrying data,
        <strong>{{ channels - busyCount }}</strong> sent empty
      </p>
      <p class="viz-mx__note">
        Tap a slot to silence that source. Its turn still occurs every frame, so the link must run at the sum of all input rates: {{ utilisation }}% of the slots carry data.
      </p>
    </template>
  </figure>
</template>

<style scoped>
.viz-mx { margin: 18px 0; padding: 12px 14px; border: 1px solid var(--vp-c-divider); border-radius: 12px; background: var(--vp-c-bg-soft); }
.viz-mx__title { margin: 0 0 10px; font-size: 14px; font-weight: 600; color: var(--vp-c-text-1); }
.viz-mx__row { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 10px; }
.seg { display: inline-flex; border: 1px solid var(--vp-c-divider); border-radius: 8px; overflow: hidden; }
.seg button { padding: 4px 10px; font-size: 12px; background: var(--vp-c-bg); color: var(--vp-c-text-2); border: 0; cursor: pointer; }
.seg button.on { background: var(--vp-c-brand-1); color: #fff; }
.viz-mx__field { display: flex; flex-direction: column; gap: 3px; font-size: 11.5px; color: var(--vp-c-text-2); }
.viz-mx__field select { padding: 3px 6px; font-size: 12.5px; background: var(--vp-c-bg); color: var(--vp-c-text-1); border: 1px solid var(--vp-c-divider); border-radius: 6px; }
.viz-mx__input { width: 84px; padding: 3px 6px; font-family: var(--vp-font-family-mono); font-size: 12.5px; color: var(--vp-c-text-1); background: var(--vp-c-bg); border: 1px solid var(--vp-c-divider); border-radius: 6px; }
.viz-mx__axis { display: flex; align-items: stretch; margin-top: 14px; border: 1px solid var(--vp-c-divider); border-radius: 8px; overflow: hidden; background: var(--vp-c-bg); }
.viz-mx__bandwrap { display: flex; flex-grow: 1; min-width: 0; flex-basis: 0; }
.viz-mx__band { flex-grow: 1; flex-basis: 0; padding: 6px 4px; display: flex; flex-direction: column; gap: 2px; align-items: center; font-size: 11px; color: var(--vp-c-text-1); border-right: 0; background: var(--vp-c-bg); }
.viz-mx__guard { flex-grow: 0.4; flex-basis: 0; display: flex; align-items: center; justify-content: center; font-size: 10px; color: var(--vp-c-text-3); background: repeating-linear-gradient(45deg, var(--vp-c-bg-soft), var(--vp-c-bg-soft) 3px, var(--vp-c-divider) 3px, var(--vp-c-divider) 6px); }
.viz-mx__chan { font-family: var(--vp-font-family-mono); font-weight: 600; font-size: 12px; color: var(--vp-c-brand-1); }
.viz-mx__freq { font-size: 10.5px; color: var(--vp-c-text-3); }
.viz-mx__frame { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 14px; }
.viz-mx__slot { flex: 1 1 70px; min-width: 64px; display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 6px 4px; border: 1px solid var(--vp-c-divider); border-radius: 8px; background: var(--vp-c-bg); cursor: pointer; }
.viz-mx__slot.busy { border-color: var(--vp-c-brand-1); }
.viz-mx__slot:not(.busy) { border-style: dashed; color: var(--vp-c-text-3); }
.viz-mx__math { margin: 10px 0 0; font-size: 12px; font-family: var(--vp-font-family-mono); color: var(--vp-c-text-2); }
.viz-mx__math strong { color: var(--vp-c-text-1); }
.viz-mx__note { margin: 6px 0 0; font-size: 12px; line-height: 1.5; color: var(--vp-c-text-2); }
@media (max-width: 560px) {
  .viz-mx__row { gap: 8px; }
  .viz-mx__axis { flex-direction: column; }
  .viz-mx__bandwrap { flex-basis: auto; }
  .viz-mx__guard { min-height: 16px; }
  .viz-mx__freq { font-size: 10px; }
}
</style>
