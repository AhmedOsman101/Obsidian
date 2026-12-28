<!--
  ArqViz - one damaged frame, two recovery strategies.

  Usage:
    <script setup>
    import ArqViz from '@viz/ArqViz.vue'
    </script>
    <ArqViz />

  Frame 4 of the burst F0..F6 is damaged (Stallings Fig. 7.6a / 7.6b). Step
  through what the receiver does and what the sender must resend under
  Go-Back-N versus Selective-Reject; the frame strip shows each frame's fate
  and the retransmission count is compared at the end.
  SSR-safe: refs and computed only.
-->
<script setup lang="ts">
import { computed, ref } from "vue";

type Fate = "flight" | "ok" | "damaged" | "discarded" | "buffered" | "resent";

interface Step {
  title: string;
  detail: string;
  frames: Fate[];
  response: string;
}

const FRAMES = 7; // F0..F6

const goBackN: Step[] = [
  {
    title: "A sends F0..F6 back to back",
    detail: "The sliding window lets several frames be in flight at once, so the sender does not wait for each ACK.",
    frames: ["flight", "flight", "flight", "flight", "flight", "flight", "flight"],
    response: "—",
  },
  {
    title: "B keeps 0-3, drops 4, 5 and 6",
    detail: "F4 is damaged, so B discards it. F5 and F6 are correct but out of order; a Go-Back-N receiver has no reordering logic, so it discards them too and answers REJ 4.",
    frames: ["ok", "ok", "ok", "ok", "damaged", "discarded", "discarded"],
    response: "REJ 4",
  },
  {
    title: "A goes back to F4 and resends everything after it",
    detail: "On REJ 4 the sender must retransmit F4 and every frame already sent after it — F5 and F6 included, even though they arrived intact the first time.",
    frames: ["ok", "ok", "ok", "ok", "resent", "resent", "resent"],
    response: "F4, F5, F6 resent",
  },
  {
    title: "B accepts 4, 5, 6 in order",
    detail: "Three frames were sent twice: the price of a receiver that keeps no buffer.",
    frames: ["ok", "ok", "ok", "ok", "ok", "ok", "ok"],
    response: "3 frames retransmitted",
  },
];

const selectiveReject: Step[] = [
  {
    title: "A sends F0..F6 back to back",
    detail: "Identical start: same window, same burst, same damaged frame.",
    frames: ["flight", "flight", "flight", "flight", "flight", "flight", "flight"],
    response: "—",
  },
  {
    title: "B buffers 5 and 6 and asks for F4 only",
    detail: "F4 is damaged and dropped. F5 arrives out of order: instead of discarding it, B buffers it and sends SREJ 4, the request for the one specific missing frame. F6 is buffered as well.",
    frames: ["ok", "ok", "ok", "ok", "damaged", "buffered", "buffered"],
    response: "SREJ 4",
  },
  {
    title: "A resends only F4",
    detail: "SREJ names the missing frame, so the sender retransmits that one frame and nothing else.",
    frames: ["ok", "ok", "ok", "ok", "resent", "buffered", "buffered"],
    response: "F4 resent",
  },
  {
    title: "B releases 4, 5, 6 in order",
    detail: "With F4 in hand, the buffered F5 and F6 can be delivered in sequence. One frame was retransmitted instead of three.",
    frames: ["ok", "ok", "ok", "ok", "ok", "ok", "ok"],
    response: "1 frame retransmitted",
  },
];

const mode = ref<"gbn" | "sr">("gbn");
const step = ref(0);

const steps = computed(() => (mode.value === "gbn" ? goBackN : selectiveReject));
const current = computed(() => steps.value[step.value]);

const LEGEND: { key: Fate; label: string }[] = [
  { key: "flight", label: "in flight" },
  { key: "ok", label: "accepted" },
  { key: "damaged", label: "damaged" },
  { key: "discarded", label: "discarded" },
  { key: "buffered", label: "buffered" },
  { key: "resent", label: "resent" },
];

function setMode(m: "gbn" | "sr") {
  mode.value = m;
  step.value = 0;
}
function next() {
  if (step.value < steps.value.length - 1) step.value++;
  else step.value = 0;
}
function prev() {
  if (step.value > 0) step.value--;
}
</script>

<template>
  <figure class="viz-arq" role="group" aria-label="Go-Back-N versus Selective-Reject recovery">
    <figcaption class="viz-arq__title">Frame 4 damaged: Go-Back-N vs. Selective-Reject</figcaption>

    <div class="viz-arq__seg">
      <button type="button" :class="{ 'is-on': mode === 'gbn' }" @click="setMode('gbn')">Go-Back-N</button>
      <button type="button" :class="{ 'is-on': mode === 'sr' }" @click="setMode('sr')">Selective-Reject</button>
    </div>

    <div class="viz-arq__strip">
      <div v-for="(f, i) in current.frames" :key="i" class="viz-arq__frame" :class="`is-${f}`">
        <span class="viz-arq__num">F{{ i }}</span>
        <span class="viz-arq__fate">
          {{ LEGEND.find((l) => l.key === f)?.label }}
        </span>
      </div>
    </div>

    <p class="viz-arq__step"><strong>{{ current.title }}</strong></p>
    <p class="viz-arq__detail">{{ current.detail }}</p>
    <p class="viz-arq__resp">B → A: <span>{{ current.response }}</span> · step {{ step + 1 }} / {{ steps.length }}</p>

    <div class="viz-arq__bar">
      <button type="button" @click="prev" :disabled="step === 0">Back</button>
      <button type="button" @click="next">{{ step === steps.length - 1 ? "Restart" : "Next step" }}</button>
    </div>
  </figure>
</template>

<style scoped>
.viz-arq { margin: 18px 0; padding: 12px 14px; border: 1px solid var(--vp-c-divider); border-radius: 12px; background: var(--vp-c-bg-soft); }
.viz-arq__title { margin: 0 0 10px; font-size: 14px; font-weight: 600; color: var(--vp-c-text-1); }
.viz-arq__seg { display: inline-flex; border: 1px solid var(--vp-c-divider); border-radius: 6px; overflow: hidden; }
.viz-arq__seg button { font-size: 12px; padding: 4px 12px; border: none; background: var(--vp-c-bg); color: var(--vp-c-text-2); cursor: pointer; }
.viz-arq__seg button.is-on { background: var(--vp-c-brand-1); color: var(--vp-c-bg); }
.viz-arq__strip { display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px; margin-top: 12px; font-family: var(--vp-font-family-mono); }
.viz-arq__frame { display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 6px 2px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); }
.viz-arq__num { font-size: 13px; color: var(--vp-c-text-1); }
.viz-arq__fate { font-size: 8.5px; text-transform: uppercase; letter-spacing: 0.03em; color: var(--vp-c-text-3); text-align: center; }
.viz-arq__frame.is-damaged { border-color: var(--vp-c-danger-1); background: var(--vp-c-danger-soft); }
.viz-arq__frame.is-discarded { border-style: dashed; opacity: 0.6; }
.viz-arq__frame.is-buffered { border-color: var(--vp-c-warning-1); }
.viz-arq__frame.is-resent { border-color: var(--vp-c-brand-1); background: var(--vp-c-brand-soft); }
.viz-arq__frame.is-ok { border-color: var(--vp-c-divider); }
.viz-arq__step { margin: 12px 0 4px; font-size: 13px; color: var(--vp-c-text-1); }
.viz-arq__detail { margin: 0; font-size: 12.5px; line-height: 1.55; color: var(--vp-c-text-2); }
.viz-arq__resp { margin: 8px 0 0; font-size: 11.5px; color: var(--vp-c-text-3); }
.viz-arq__resp span { font-family: var(--vp-font-family-mono); color: var(--vp-c-text-2); }
.viz-arq__bar { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
.viz-arq__bar button { font-size: 12px; padding: 4px 10px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); color: var(--vp-c-text-2); cursor: pointer; }
.viz-arq__bar button:disabled { opacity: 0.45; cursor: default; }
@media (max-width: 560px) {
  .viz-arq__strip { grid-template-columns: repeat(4, 1fr); }
  .viz-arq__bar button { flex: 1 1 auto; }
}
</style>
