<!--
  SlidingWindowViz - sequence-number space, sender window, sliding with ACKs.

  Usage:
    <script setup>
    import SlidingWindowViz from '@viz/SlidingWindowViz.vue'
    </script>
    <SlidingWindowViz />

  3-bit sequence numbers (0..7). "Transmit" sends the next frame if the window
  has room; "B returns RR" acknowledges everything in flight with one cumulative
  ACK, so the window slides and the numbers wrap around. Shrink the window with
  the slider to see the 2^k - 1 limit.
  SSR-safe: refs and computed only.
-->
<script setup lang="ts">
import { computed, ref } from "vue";

const K = 3;
const SPACE = 1 << K; // 8 numbers

const win = ref(SPACE - 1); // W = 2^k - 1 = 7
const sent = ref(0); // frames transmitted so far (sndNxt)
const acked = ref(0); // frames acknowledged so far (sndUna)

const outstanding = computed(() => sent.value - acked.value);
const canSend = computed(() => outstanding.value < win.value);
const canAck = computed(() => outstanding.value > 0);

function transmit() {
  if (canSend.value) sent.value++;
}
function ackAll() {
  if (canAck.value) acked.value = sent.value;
}
function reset() {
  sent.value = 0;
  acked.value = 0;
}

const cells = computed(() => {
  const out: { slot: number; state: string; label: string }[] = [];
  for (let slot = 0; slot < SPACE; slot++) {
    let state = "outside";
    for (let off = 0; off < win.value; off++) {
      if ((acked.value + off) % SPACE === slot) {
        state = off < outstanding.value ? "outstanding" : "sendable";
        break;
      }
    }
    if (state === "outside" && sent.value > 0 && (sent.value - 1) % SPACE === slot) state = "acked";
    out.push({ slot, state, label: `F${slot}` });
  }
  return out;
});

const windowList = computed(() =>
  Array.from({ length: win.value }, (_, off) => (acked.value + off) % SPACE).join(", "),
);
</script>

<template>
  <figure class="viz-sw" role="group" aria-label="Sliding window sequence-number diagram">
    <figcaption class="viz-sw__title">Sliding window over a 3-bit sequence space</figcaption>

    <div class="viz-sw__cells">
      <div v-for="c in cells" :key="c.slot" class="viz-sw__cell" :class="`is-${c.state}`">
        <span class="viz-sw__num">{{ c.slot }}</span>
        <span class="viz-sw__tag">
          {{ c.state === "outstanding" ? "in flight" : c.state === "sendable" ? "may send" : c.state === "acked" ? "acked" : "outside" }}
        </span>
      </div>
    </div>

    <p class="viz-sw__state">
      window (W = {{ win }}) covers {{ windowList }} · in flight: {{ outstanding }} ·
      next frame to send: F{{ sent % SPACE }} · next expected by B: RR{{ sent % SPACE }}
    </p>

    <div class="viz-sw__bar">
      <button type="button" @click="transmit" :disabled="!canSend">Transmit next frame</button>
      <button type="button" @click="ackAll" :disabled="!canAck">B returns RR{{ sent % SPACE }}</button>
      <button type="button" @click="reset">Reset</button>
    </div>

    <label class="viz-sw__slider">window size W = {{ win }}
      <input v-model.number="win" type="range" min="1" :max="SPACE - 1" step="1" />
    </label>

    <p class="viz-sw__hint">
      A full window of {{ SPACE }} would put sender and receiver windows in the same place, so the limit is
      2<sup>k</sup> − 1 = {{ SPACE - 1 }}. Sequence numbers are modulo 2<sup>k</sup>: after F7 comes F0 again.
    </p>
  </figure>
</template>

<style scoped>
.viz-sw { margin: 18px 0; padding: 12px 14px; border: 1px solid var(--vp-c-divider); border-radius: 12px; background: var(--vp-c-bg-soft); }
.viz-sw__title { margin: 0 0 10px; font-size: 14px; font-weight: 600; color: var(--vp-c-text-1); }
.viz-sw__cells { display: grid; grid-template-columns: repeat(8, 1fr); gap: 4px; font-family: var(--vp-font-family-mono); }
.viz-sw__cell { display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 6px 2px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); }
.viz-sw__num { font-size: 14px; color: var(--vp-c-text-1); }
.viz-sw__tag { font-size: 8.5px; text-transform: uppercase; letter-spacing: 0.03em; color: var(--vp-c-text-3); text-align: center; }
.viz-sw__cell.is-sendable { border-color: var(--vp-c-brand-1); }
.viz-sw__cell.is-outstanding { border-color: var(--vp-c-warning-1); background: var(--vp-c-warning-soft); }
.viz-sw__cell.is-acked { background: var(--vp-c-bg); opacity: 0.55; }
.viz-sw__state { margin: 10px 0 0; font-size: 12px; line-height: 1.55; color: var(--vp-c-text-2); }
.viz-sw__bar { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px; }
.viz-sw__bar button { font-size: 12px; padding: 4px 10px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); color: var(--vp-c-text-2); cursor: pointer; }
.viz-sw__bar button:disabled { opacity: 0.45; cursor: default; }
.viz-sw__slider { display: flex; flex-direction: column; gap: 4px; margin-top: 12px; font-size: 12px; color: var(--vp-c-text-2); }
.viz-sw__hint { margin: 8px 0 0; font-size: 11.5px; line-height: 1.5; color: var(--vp-c-text-3); }
@media (max-width: 560px) {
  .viz-sw__cells { grid-template-columns: repeat(4, 1fr); }
  .viz-sw__bar button { flex: 1 1 100%; }
}
</style>
