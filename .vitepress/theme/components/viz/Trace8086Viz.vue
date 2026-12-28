<!--
  Trace8086Viz - step through the emu8086 trace program one instruction at a time.

  Usage:
    <script setup>
    import Trace8086Viz from '@viz/Trace8086Viz.vue'
    </script>
    <Trace8086Viz />

  The program is the section's worked trace: mov ax,3F0Ah ... mov ch,[270h] ...
  ret. Each step shows the instruction, its base conversion, and the register
  or memory cell that changed since the previous step. SSR-safe: refs and
  computed only.
-->
<script setup lang="ts">
import { computed, ref } from "vue";

interface State {
  ax: string;
  bx: string;
  cx: string;
  dx: string;
  mem: string;
}

interface Step {
  instr: string;
  note: string;
  state: State;
}

const start: State = { ax: "0000", bx: "0000", cx: "0000", dx: "0000", mem: "--" };

const steps: Step[] = [
  { instr: "mov ax, 3F0Ah", note: "Hex suffix h: load 3F0Ah into AX.", state: { ax: "3F0A", bx: "0000", cx: "0000", dx: "0000", mem: "--" } },
  { instr: "mov al, 0FAh", note: "Writes only the LOW byte: AH stays 3F, AL becomes FA.", state: { ax: "3FFA", bx: "0000", cx: "0000", dx: "0000", mem: "--" } },
  { instr: "mov bl, 12", note: "12 is decimal here, not hex: 12 = 0Ch.", state: { ax: "3FFA", bx: "000C", cx: "0000", dx: "0000", mem: "--" } },
  { instr: "mov bh, 23", note: "23 decimal = 17h goes into BH, so BX = 170Ch.", state: { ax: "3FFA", bx: "170C", cx: "0000", dx: "0000", mem: "--" } },
  { instr: "mov cx, 1234o", note: "Octal 1234 = 668 decimal = 029Ch.", state: { ax: "3FFA", bx: "170C", cx: "029C", dx: "0000", mem: "--" } },
  { instr: "mov dx, 10010011b", note: "Binary 10010011 = 93h, so DX = 0093h.", state: { ax: "3FFA", bx: "170C", cx: "029C", dx: "0093", mem: "--" } },
  { instr: "mov al, dl", note: "DL = 93h copied into AL: AX changes 3FFA -> 3F93.", state: { ax: "3F93", bx: "170C", cx: "029C", dx: "0093", mem: "--" } },
  { instr: "mov [270h], 1Ah", note: "Writes the byte 1Ah to address 0270h in the data segment.", state: { ax: "3F93", bx: "170C", cx: "029C", dx: "0093", mem: "1A" } },
  { instr: "mov ch, [270h]", note: "Reads 1Ah back into CH, so CX = 1A9C.", state: { ax: "3F93", bx: "170C", cx: "1A9C", dx: "0093", mem: "1A" } },
  { instr: "ret", note: "Returns to DOS (IP = 0154h at this point). Registers stop changing.", state: { ax: "3F93", bx: "170C", cx: "1A9C", dx: "0093", mem: "1A" } },
];

const index = ref(0);
const step = computed(() => steps[index.value]);
const before = computed<State>(() => (index.value === 0 ? start : steps[index.value - 1].state));

const lo = (v: string) => v.slice(2);
const hi = (v: string) => v.slice(0, 2);

const regs = computed(() => [
  { name: "AX", value: step.value.state.ax, h: hi(step.value.state.ax), l: lo(step.value.state.ax), changed: step.value.state.ax !== before.value.ax },
  { name: "BX", value: step.value.state.bx, h: hi(step.value.state.bx), l: lo(step.value.state.bx), changed: step.value.state.bx !== before.value.bx },
  { name: "CX", value: step.value.state.cx, h: hi(step.value.state.cx), l: lo(step.value.state.cx), changed: step.value.state.cx !== before.value.cx },
  { name: "DX", value: step.value.state.dx, h: hi(step.value.state.dx), l: lo(step.value.state.dx), changed: step.value.state.dx !== before.value.dx },
]);

const memChanged = computed(() => step.value.state.mem !== before.value.mem);

function prev() {
  if (index.value > 0) index.value--;
}
function next() {
  if (index.value < steps.length - 1) index.value++;
}
function reset() {
  index.value = 0;
}
</script>

<template>
  <figure class="viz-tr" role="group" aria-label="8086 register trace">
    <figcaption class="viz-tr__title">Trace · registers after each instruction</figcaption>

    <div class="viz-tr__code">
      <code class="viz-tr__instr">{{ step.instr }}</code>
      <span class="viz-tr__step">{{ index + 1 }} / {{ steps.length }}</span>
    </div>
    <p class="viz-tr__note">{{ step.note }}</p>

    <div class="viz-tr__regs">
      <div v-for="r in regs" :key="r.name" class="viz-tr__reg" :class="{ 'is-changed': r.changed }">
        <div class="viz-tr__regname">{{ r.name }}</div>
        <div class="viz-tr__value">{{ r.value }}h</div>
        <div class="viz-tr__split">
          <span>{{ r.h }}</span>
          <span>{{ r.l }}</span>
        </div>
        <div class="viz-tr__sub">
          <span>{{ r.name[0] }}H</span>
          <span>{{ r.name[0] }}L</span>
        </div>
      </div>
    </div>

    <div class="viz-tr__mem" :class="{ 'is-changed': memChanged }">
      <span class="viz-tr__memlabel">memory 0270h</span>
      <span class="viz-tr__membox">{{ step.state.mem === "--" ? "unset" : step.state.mem + "h" }}</span>
    </div>

    <div class="viz-tr__btns">
      <button type="button" :disabled="index === 0" @click="prev">← previous</button>
      <button type="button" @click="reset">restart</button>
      <button type="button" :disabled="index === steps.length - 1" @click="next">next instruction →</button>
    </div>
    <p class="viz-tr__readout">
      At the end: AX = 3F93h, BX = 170Ch, CX = 1A9Ch, DX = 0093h — the same four values the emulator window shows.
    </p>
  </figure>
</template>

<style scoped>
.viz-tr { margin: 18px 0; padding: 12px 14px; border: 1px solid var(--vp-c-divider); border-radius: 12px; background: var(--vp-c-bg-soft); }
.viz-tr__title { margin: 0 0 10px; font-size: 14px; font-weight: 600; color: var(--vp-c-text-1); }
.viz-tr__code { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
.viz-tr__instr { font-family: var(--vp-font-family-mono); font-size: 15px; color: var(--vp-c-text-1); background: var(--vp-c-bg); padding: 3px 8px; border-radius: 6px; border: 1px solid var(--vp-c-divider); }
.viz-tr__step { font-size: 11px; color: var(--vp-c-text-3); }
.viz-tr__note { margin: 8px 0 0; font-size: 12px; line-height: 1.5; color: var(--vp-c-text-2); }
.viz-tr__regs { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; margin-top: 10px; }
.viz-tr__reg { padding: 8px; border: 1px solid var(--vp-c-divider); border-radius: 8px; background: var(--vp-c-bg); text-align: center; }
.viz-tr__reg.is-changed { border-color: var(--vp-c-brand-1); box-shadow: 0 0 0 1px var(--vp-c-brand-1) inset; }
.viz-tr__regname { font-size: 11px; color: var(--vp-c-text-3); letter-spacing: 0.04em; }
.viz-tr__value { font-family: var(--vp-font-family-mono); font-size: 16px; color: var(--vp-c-text-1); }
.viz-tr__split, .viz-tr__sub { display: grid; grid-template-columns: 1fr 1fr; font-family: var(--vp-font-family-mono); }
.viz-tr__split { font-size: 11px; color: var(--vp-c-text-2); border-top: 1px solid var(--vp-c-divider); margin-top: 4px; padding-top: 2px; }
.viz-tr__sub { font-size: 10px; color: var(--vp-c-text-3); }
.viz-tr__mem { display: flex; align-items: center; gap: 10px; margin-top: 10px; font-size: 12px; color: var(--vp-c-text-2); }
.viz-tr__mem.is-changed .viz-tr__membox { border-color: var(--vp-c-brand-1); box-shadow: 0 0 0 1px var(--vp-c-brand-1) inset; }
.viz-tr__membox { font-family: var(--vp-font-family-mono); font-size: 13px; padding: 2px 10px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); }
.viz-tr__btns { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
.viz-tr__btns button { font-size: 12px; padding: 4px 10px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); color: var(--vp-c-text-1); cursor: pointer; }
.viz-tr__btns button:disabled { opacity: 0.45; cursor: default; }
.viz-tr__readout { margin: 10px 0 0; font-size: 12px; color: var(--vp-c-text-2); }
@media (max-width: 560px) {
  .viz-tr__regs { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .viz-tr__code { flex-direction: column; align-items: flex-start; gap: 4px; }
  .viz-tr__btns button { flex: 1 1 auto; }
}
</style>
