<!--
  FlagsViz - predict the six status flags for an 8086 ADD or SUB.

  Usage:
    <script setup>
    import FlagsViz from '@viz/FlagsViz.vue'
    </script>
    <FlagsViz />

  Pick 8-bit or 16-bit, ADD or SUB, type two hex values, and the panel shows
  the binary columns, the stored result, and CF / PF / AF / ZF / SF / OF with
  the reason each flag takes its value. The preset buttons reproduce the
  lecture's worked examples. SSR-safe: refs and computed only.
-->
<script setup lang="ts">
import { computed, ref } from "vue";

const width = ref<8 | 16>(16);
const op = ref<"add" | "sub">("add");
const aRaw = ref("FFFF");
const bRaw = ref("FFFF");

const digits = computed(() => width.value / 4);
const mask = computed(() => (width.value === 8 ? 0xff : 0xffff));
const msb = computed(() => 1 << (width.value - 1));

function clean(s: string): string {
  const h = s.replace(/[^0-9a-fA-F]/g, "").slice(-digits.value).toUpperCase();
  return h.padStart(digits.value, "0");
}

const aHex = computed(() => clean(aRaw.value));
const bHex = computed(() => clean(bRaw.value));
const a = computed(() => parseInt(aHex.value, 16));
const b = computed(() => parseInt(bHex.value, 16));

const raw = computed(() => (op.value === "add" ? a.value + b.value : a.value - b.value));
const res = computed(() => raw.value & mask.value);

const cf = computed(() => (op.value === "add" ? raw.value > mask.value : a.value < b.value));
const zf = computed(() => res.value === 0);
const sf = computed(() => (res.value & msb.value) !== 0);
const pf = computed(() => {
  let n = 0;
  let x = res.value & 0xff;
  while (x) {
    n += x & 1;
    x >>= 1;
  }
  return n % 2 === 0 ? { bit: 1, ones: n } : { bit: 0, ones: n };
});
const af = computed(() =>
  op.value === "add" ? (a.value & 0xf) + (b.value & 0xf) > 0xf : (a.value & 0xf) < (b.value & 0xf),
);

const aSign = computed(() => (a.value & msb.value) !== 0);
const bSign = computed(() => (b.value & msb.value) !== 0);
const rSign = computed(() => (res.value & msb.value) !== 0);
const of = computed(() =>
  op.value === "add" ? aSign.value === bSign.value && rSign.value !== aSign.value : aSign.value !== bSign.value && rSign.value !== aSign.value,
);

function bin(v: number): string {
  const s = (v & mask.value).toString(2).padStart(width.value, "0");
  return s.replace(/(.{4})(?=.)/g, "$1 ");
}

const rows = computed(() => [
  { label: aHex.value + "h", bits: bin(a.value), opsym: "" },
  { label: bHex.value + "h", bits: bin(b.value), opsym: op.value === "add" ? "+" : "−" },
  { label: res.value.toString(16).toUpperCase().padStart(digits.value, "0") + "h", bits: bin(res.value), opsym: "=" },
]);

const flags = computed(() => [
  { name: "CF", bit: cf.value ? 1 : 0, why: op.value === "add" ? (cf.value ? "a carry left the msb on addition" : "no carry left the msb") : cf.value ? "borrow into the msb on subtraction" : "no borrow into the msb" },
  { name: "PF", bit: pf.value.bit, why: `the low byte has ${pf.value.ones} one bit${pf.value.ones === 1 ? "" : "s"} (${pf.value.ones % 2 === 0 ? "even" : "odd"})` },
  { name: "AF", bit: af.value ? 1 : 0, why: op.value === "add" ? (af.value ? "carry out of bit 3 (low nibble overflowed)" : "no carry out of bit 3") : af.value ? "borrow into bit 3" : "no borrow into bit 3" },
  { name: "ZF", bit: zf.value ? 1 : 0, why: zf.value ? "the stored result is zero" : "the stored result is nonzero" },
  { name: "SF", bit: sf.value ? 1 : 0, why: sf.value ? "the msb of the result is 1" : "the msb of the result is 0" },
  { name: "OF", bit: of.value ? 1 : 0, why: of.value ? "signed overflow: a same-sign sum took the other sign, or a subtraction of opposite signs did" : "no signed overflow" },
]);

function preset(w: 8 | 16, o: "add" | "sub", av: string, bv: string) {
  width.value = w;
  op.value = o;
  aRaw.value = av;
  bRaw.value = bv;
}
</script>

<template>
  <figure class="viz-fl" role="group" aria-label="8086 status flag calculator">
    <figcaption class="viz-fl__title">Status flags after one ADD or SUB</figcaption>

    <div class="viz-fl__ctl">
      <div class="viz-fl__seg">
        <button type="button" :class="{ 'is-on': width === 8 }" @click="width = 8">8-bit</button>
        <button type="button" :class="{ 'is-on': width === 16 }" @click="width = 16">16-bit</button>
      </div>
      <div class="viz-fl__seg">
        <button type="button" :class="{ 'is-on': op === 'add' }" @click="op = 'add'">ADD</button>
        <button type="button" :class="{ 'is-on': op === 'sub' }" @click="op = 'sub'">SUB</button>
      </div>
    </div>

    <label class="viz-fl__field">operand 1
      <input v-model="aRaw" class="viz-fl__input" spellcheck="false" />
      <span class="viz-fl__hint">{{ aHex }}h</span>
    </label>
    <label class="viz-fl__field">operand 2
      <input v-model="bRaw" class="viz-fl__input" spellcheck="false" />
      <span class="viz-fl__hint">{{ bHex }}h</span>
    </label>

    <div class="viz-fl__bin">
      <div v-for="(r, i) in rows" :key="i" class="viz-fl__binrow" :class="{ 'is-res': i === 2 }">
        <span class="viz-fl__op">{{ r.opsym }}</span>
        <span class="viz-fl__bits">{{ r.bits }}</span>
        <span class="viz-fl__hex">{{ r.label }}</span>
      </div>
    </div>

    <div class="viz-fl__flags">
      <div v-for="f in flags" :key="f.name" class="viz-fl__flag" :class="{ 'is-one': f.bit === 1 }">
        <span class="viz-fl__fname">{{ f.name }}</span>
        <span class="viz-fl__fbit">{{ f.bit }}</span>
        <span class="viz-fl__fwhy">{{ f.why }}</span>
      </div>
    </div>

    <div class="viz-fl__presets">
      <button type="button" @click="preset(16, 'add', 'FFFF', 'FFFF')">ADD AX,BX · FFFFh + FFFFh</button>
      <button type="button" @click="preset(8, 'add', '80', '80')">ADD AL,BL · 80h + 80h</button>
      <button type="button" @click="preset(16, 'sub', '8000', '0001')">SUB AX,BX · 8000h − 0001h</button>
    </div>
  </figure>
</template>

<style scoped>
.viz-fl { margin: 18px 0; padding: 12px 14px; border: 1px solid var(--vp-c-divider); border-radius: 12px; background: var(--vp-c-bg-soft); }
.viz-fl__title { margin: 0 0 10px; font-size: 14px; font-weight: 600; color: var(--vp-c-text-1); }
.viz-fl__ctl { display: flex; flex-wrap: wrap; gap: 10px; }
.viz-fl__seg { display: inline-flex; border: 1px solid var(--vp-c-divider); border-radius: 6px; overflow: hidden; }
.viz-fl__seg button { font-size: 12px; padding: 3px 10px; border: none; background: var(--vp-c-bg); color: var(--vp-c-text-2); cursor: pointer; }
.viz-fl__seg button.is-on { background: var(--vp-c-brand-1); color: var(--vp-c-bg); }
.viz-fl__field { display: flex; align-items: center; gap: 8px; margin-top: 8px; font-size: 12px; color: var(--vp-c-text-2); }
.viz-fl__input { width: 96px; padding: 3px 6px; font-family: var(--vp-font-family-mono); font-size: 13px; color: var(--vp-c-text-1); background: var(--vp-c-bg); border: 1px solid var(--vp-c-divider); border-radius: 6px; }
.viz-fl__hint { font-family: var(--vp-font-family-mono); font-size: 12px; color: var(--vp-c-text-3); }
.viz-fl__bin { margin-top: 12px; font-family: var(--vp-font-family-mono); }
.viz-fl__binrow { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--vp-c-text-2); line-height: 1.7; }
.viz-fl__binrow.is-res { color: var(--vp-c-text-1); border-top: 1px solid var(--vp-c-divider); }
.viz-fl__op { width: 1.2em; font-size: 14px; }
.viz-fl__bits { letter-spacing: 0.06em; }
.viz-fl__hex { margin-left: auto; color: var(--vp-c-text-3); }
.viz-fl__flags { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 6px; margin-top: 12px; }
.viz-fl__flag { display: grid; grid-template-columns: auto auto 1fr; align-items: baseline; gap: 6px; padding: 6px 8px; border: 1px solid var(--vp-c-divider); border-radius: 8px; background: var(--vp-c-bg); }
.viz-fl__flag.is-one { border-color: var(--vp-c-brand-1); box-shadow: 0 0 0 1px var(--vp-c-brand-1) inset; }
.viz-fl__fname { font-family: var(--vp-font-family-mono); font-size: 12px; color: var(--vp-c-text-3); }
.viz-fl__fbit { font-family: var(--vp-font-family-mono); font-size: 15px; color: var(--vp-c-text-1); }
.viz-fl__fwhy { font-size: 11px; line-height: 1.4; color: var(--vp-c-text-2); }
.viz-fl__presets { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
.viz-fl__presets button { font-size: 11px; padding: 3px 8px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); color: var(--vp-c-text-2); cursor: pointer; }
@media (max-width: 560px) {
  .viz-fl__binrow { font-size: 11px; gap: 4px; }
  .viz-fl__bits { letter-spacing: 0; }
  .viz-fl__flags { grid-template-columns: 1fr; }
  .viz-fl__presets button { flex: 1 1 100%; text-align: left; }
}
</style>
