<!--
  ChecksumViz - the Internet checksum over 16-bit words (Stallings Example 6.2).

  Usage:
    <script setup>
    import ChecksumViz from '@viz/ChecksumViz.vue'
    </script>
    <ChecksumViz />

  Edit the hex octets; the panel adds them two octets at a time in ones-
  complement arithmetic, folding every carry back into the low 16 bits, and
  prints the checksum the sender would append. A second pass (data + checksum)
  must land on FFFF, which is how the receiver verifies the frame.
  SSR-safe: refs and computed only.
-->
<script setup lang="ts">
import { computed, ref } from "vue";

const raw = ref("00 01 F2 03 F4 F5 F6 F7 00 00");

const octets = computed<string[]>(() => {
  const cleaned = raw.value.toUpperCase().replace(/[^0-9A-F]/g, "");
  const even = cleaned.length - (cleaned.length % 2);
  const out: string[] = [];
  for (let i = 0; i < even; i += 2) out.push(cleaned.slice(i, i + 2));
  return out;
});

const words = computed<string[]>(() => {
  const out: string[] = [];
  for (let i = 0; i + 1 < octets.value.length; i += 2) out.push(octets.value[i] + octets.value[i + 1]);
  return out;
});

const oddOctets = computed(() => octets.value.length % 2 === 1);

function hex4(n: number): string {
  return (n & 0xffff).toString(16).toUpperCase().padStart(4, "0");
}

interface Step {
  word: string;
  sum: string;
  carry: boolean;
  wraps: boolean;
}

function addWords(list: string[]): { steps: Step[]; total: number } {
  const steps: Step[] = [];
  let partial = 0;
  for (const w of list) {
    const value = parseInt(w, 16);
    const rawSum = partial + value;
    const carry = rawSum > 0xffff;
    let folded = rawSum & 0xffff;
    if (carry) folded += 1;
    const wraps = folded > 0xffff;
    if (wraps) folded -= 0xffff;
    partial = folded;
    steps.push({ word: w, sum: hex4(partial), carry, wraps });
  }
  return { steps, total: partial };
}

const sender = computed(() => addWords(words.value));
const checksum = computed(() => hex4(~sender.value.total));

const verify = computed(() => addWords([...words.value, checksum.value]));
</script>

<template>
  <figure class="viz-ck" role="group" aria-label="Internet checksum calculator">
    <figcaption class="viz-ck__title">Internet checksum in ones-complement arithmetic</figcaption>

    <label class="viz-ck__field">
      octets (hex, space separated)
      <input v-model="raw" class="viz-ck__input" spellcheck="false" />
    </label>

    <p v-if="oddOctets" class="viz-ck__warn">Odd number of octets: the last one is ignored (a checksum works on 16-bit words).</p>

    <div class="viz-ck__cols">
      <div class="viz-ck__col">
        <h4>Sender</h4>
        <div v-for="(s, i) in sender.steps" :key="i" class="viz-ck__step">
          <span class="viz-ck__op">{{ i === 0 ? "" : "+" }}</span>
          <span class="viz-ck__word">{{ s.word }}</span>
          <span class="viz-ck__eq">=</span>
          <span class="viz-ck__sum">{{ s.sum }}</span>
          <span class="viz-ck__carry">{{ s.carry ? "carry 1 folded" : "" }}</span>
        </div>
        <p class="viz-ck__res">
          ones complement of {{ hex4(sender.total) }} → checksum
          <strong>{{ checksum }}</strong>
        </p>
      </div>

      <div class="viz-ck__col">
        <h4>Receiver</h4>
        <div v-for="(s, i) in verify.steps" :key="i" class="viz-ck__step">
          <span class="viz-ck__op">{{ i === 0 ? "" : "+" }}</span>
          <span class="viz-ck__word">{{ s.word }}</span>
          <span class="viz-ck__eq">=</span>
          <span class="viz-ck__sum">{{ s.sum }}</span>
          <span class="viz-ck__carry">{{ s.carry ? "carry 1 folded" : "" }}</span>
        </div>
        <p class="viz-ck__res" :class="{ 'is-bad': verify.total !== 0xffff }">
          sum including checksum = {{ hex4(verify.total) }}
          <strong>{{ verify.total === 0xffff ? "→ no error detected" : "→ error detected" }}</strong>
        </p>
      </div>
    </div>
  </figure>
</template>

<style scoped>
.viz-ck { margin: 18px 0; padding: 12px 14px; border: 1px solid var(--vp-c-divider); border-radius: 12px; background: var(--vp-c-bg-soft); }
.viz-ck__title { margin: 0 0 10px; font-size: 14px; font-weight: 600; color: var(--vp-c-text-1); }
.viz-ck__field { display: flex; flex-direction: column; gap: 4px; font-size: 12px; color: var(--vp-c-text-2); }
.viz-ck__input { width: 100%; padding: 6px 8px; font-family: var(--vp-font-family-mono); font-size: 13px; color: var(--vp-c-text-1); background: var(--vp-c-bg); border: 1px solid var(--vp-c-divider); border-radius: 6px; }
.viz-ck__warn { margin: 8px 0 0; font-size: 12px; color: var(--vp-c-warning-1); }
.viz-ck__cols { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 12px; }
.viz-ck__col h4 { margin: 0 0 6px; font-size: 12px; font-weight: 600; color: var(--vp-c-text-2); }
.viz-ck__step { display: grid; grid-template-columns: 0.8em 4.2em 0.9em 4.2em 1fr; align-items: baseline; gap: 4px; font-family: var(--vp-font-family-mono); font-size: 12.5px; color: var(--vp-c-text-2); line-height: 1.75; }
.viz-ck__eq, .viz-ck__op { color: var(--vp-c-text-3); }
.viz-ck__sum { color: var(--vp-c-text-1); }
.viz-ck__carry { font-size: 10px; color: var(--vp-c-brand-1); }
.viz-ck__res { margin: 8px 0 0; font-size: 12px; line-height: 1.5; color: var(--vp-c-text-2); }
.viz-ck__res strong { font-family: var(--vp-font-family-mono); color: var(--vp-c-text-1); }
.viz-ck__res.is-bad strong { color: var(--vp-c-warning-1); }
@media (max-width: 560px) {
  .viz-ck__cols { grid-template-columns: 1fr; gap: 12px; }
  .viz-ck__step { font-size: 11.5px; grid-template-columns: 0.8em 3.8em 0.8em 3.8em 1fr; }
}
</style>
