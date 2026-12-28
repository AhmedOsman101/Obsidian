<!--
  EndianViz - place the four bytes of a 32-bit value into memory two ways.

  Usage:
    <script setup>
    import EndianViz from '@viz/EndianViz.vue'
    </script>
    <EndianViz initial="12345678" />

  Type a hex value (up to 8 digits). The register row shows Byte 3 (MSB)
  down to Byte 0 (LSB); the two memory rows show where each byte lands at
  addresses a, a+1, a+2, a+3 under little endian (Intel 80x86: address of
  the LEAST significant byte) and big endian (MIPS, Motorola 68k, SPARC:
  address of the MOST significant byte). SSR-safe: refs and computed only.
-->
<script setup lang="ts">
import { computed, ref } from "vue";

const props = defineProps<{ initial?: string }>();
const raw = ref(props.initial ?? "12345678");

// Accept anything, keep at most 8 hex digits, right-align-pad with zeros.
const hex = computed(() => raw.value.replace(/[^0-9a-fA-F]/g, "").slice(0, 8).toUpperCase().padStart(8, "0"));

// MSB first: bytes[0] = Byte 3, bytes[3] = Byte 0.
const bytes = computed(() => [hex.value.slice(0, 2), hex.value.slice(2, 4), hex.value.slice(4, 6), hex.value.slice(6, 8)]);

// Memory order, low address first.
const little = computed(() => [...bytes.value].reverse());
const big = computed(() => [...bytes.value]);

const addrs = ["a", "a+1", "a+2", "a+3"];
</script>

<template>
  <figure class="viz-en" role="group" aria-label="Byte ordering in memory">
    <figcaption class="viz-en__title">Byte ordering · memory addresses grow to the right</figcaption>

    <div class="viz-en__reg">
      <span class="viz-en__label">32-bit register</span>
      <div class="viz-en__cells">
        <div v-for="(b, i) in bytes" :key="i" class="viz-en__cell">
          <span class="viz-en__byte">{{ b }}</span>
          <span class="viz-en__sub">Byte {{ 3 - i }}{{ i === 0 ? " (MSB)" : i === 3 ? " (LSB)" : "" }}</span>
        </div>
      </div>
    </div>

    <div class="viz-en__row">
      <label class="viz-en__ctl">value
        <input v-model="raw" class="viz-en__input" spellcheck="false" aria-label="32-bit hex value" />
      </label>
    </div>

    <div class="viz-en__mem">
      <div class="viz-en__half">
        <p class="viz-en__head">Little endian · Intel 80x86</p>
        <div class="viz-en__cells">
          <div v-for="(b, i) in little" :key="i" class="viz-en__cell" :class="{ 'is-key': i === 0 }">
            <span class="viz-en__byte">{{ b }}</span>
            <span class="viz-en__sub">{{ addrs[i] }}</span>
          </div>
        </div>
        <p class="viz-en__note">Address <code>a</code> holds <strong>Byte 0</strong> — the least significant byte.</p>
      </div>

      <div class="viz-en__half">
        <p class="viz-en__head">Big endian · MIPS, 68k, SPARC</p>
        <div class="viz-en__cells">
          <div v-for="(b, i) in big" :key="i" class="viz-en__cell" :class="{ 'is-key': i === 0 }">
            <span class="viz-en__byte">{{ b }}</span>
            <span class="viz-en__sub">{{ addrs[i] }}</span>
          </div>
        </div>
        <p class="viz-en__note">Address <code>a</code> holds <strong>Byte 3</strong> — the most significant byte.</p>
      </div>
    </div>

    <p class="viz-en__readout">
      Same 32-bit value <code>{{ hex }}</code>, same four bytes. Only which byte goes in the low address changes — that is the whole difference.
    </p>
  </figure>
</template>

<style scoped>
.viz-en { margin: 18px 0; padding: 12px 14px; border: 1px solid var(--vp-c-divider); border-radius: 12px; background: var(--vp-c-bg-soft); }
.viz-en__title { margin: 0 0 10px; font-size: 14px; font-weight: 600; color: var(--vp-c-text-1); }
.viz-en__label, .viz-en__head { display: block; margin: 0 0 4px; font-size: 12px; font-weight: 600; color: var(--vp-c-text-2); }
.viz-en__cells { display: flex; gap: 6px; flex-wrap: wrap; }
.viz-en__cell { display: flex; flex-direction: column; align-items: center; justify-content: center; min-width: 62px; padding: 6px 8px; border: 1px solid var(--vp-c-divider); border-radius: 8px; background: var(--vp-c-bg); }
.viz-en__cell.is-key { border-color: var(--vp-c-brand-1); box-shadow: 0 0 0 1px var(--vp-c-brand-1) inset; }
.viz-en__byte { font-family: var(--vp-font-family-mono); font-size: 16px; color: var(--vp-c-text-1); }
.viz-en__sub { font-size: 11px; color: var(--vp-c-text-3); }
.viz-en__mem { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px; margin-top: 12px; }
.viz-en__row { margin-top: 10px; }
.viz-en__ctl { display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--vp-c-text-2); }
.viz-en__input { width: 130px; padding: 3px 6px; font-family: var(--vp-font-family-mono); font-size: 13px; color: var(--vp-c-text-1); background: var(--vp-c-bg); border: 1px solid var(--vp-c-divider); border-radius: 6px; }
.viz-en__note, .viz-en__readout { margin: 8px 0 0; font-size: 12px; line-height: 1.5; color: var(--vp-c-text-2); }
.viz-en__readout strong, .viz-en__note strong { color: var(--vp-c-text-1); }
@media (max-width: 560px) {
  .viz-en__mem { grid-template-columns: 1fr; }
  .viz-en__cells { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .viz-en__cell { min-width: 0; padding: 5px 4px; }
  .viz-en__byte { font-size: 13px; }
  .viz-en__input { width: 104px; }
}
</style>
