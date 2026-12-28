<!--
  RouteCostViz - minimum-hop vs. least-cost routing on the Stallings Figure 12.1
  network (N1..N6).

  Usage:
    <script setup>
    import RouteCostViz from '@viz/RouteCostViz.vue'
    </script>
    <RouteCostViz />

  The two candidate routes from N1 to N6 are 1-3-6 (2 hops) and 1-4-5-6
  (3 hops). Edit any link cost: fewer hops does not always mean lower cost.
  SSR-safe: refs and computed only.
-->
<script setup lang="ts">
import { computed, ref } from "vue";

type Key = "13" | "36" | "14" | "45" | "56";

const cost = ref<Record<Key, number>>({ "13": 5, "36": 5, "14": 1, "45": 1, "56": 2 });

const nodes: Record<string, { x: number; y: number }> = {
  "1": { x: 30, y: 100 },
  "3": { x: 150, y: 28 },
  "6": { x: 270, y: 100 },
  "4": { x: 120, y: 168 },
  "5": { x: 205, y: 168 },
};

const edges: { key: Key; a: string; b: string }[] = [
  { key: "13", a: "1", b: "3" },
  { key: "36", a: "3", b: "6" },
  { key: "14", a: "1", b: "4" },
  { key: "45", a: "4", b: "5" },
  { key: "56", a: "5", b: "6" },
];

const paths: { nodes: string[]; edges: Key[] }[] = [
  { nodes: ["1", "3", "6"], edges: ["13", "36"] },
  { nodes: ["1", "4", "5", "6"], edges: ["14", "45", "56"] },
];

const costOf = (p: { edges: Key[] }) =>
  p.edges.reduce((sum, k) => sum + (Number(cost.value[k]) || 0), 0);

const minHops = computed(() => Math.min(...paths.map((p) => p.nodes.length - 1)));
const minCost = computed(() => Math.min(...paths.map(costOf)));

const rows = computed(() =>
  paths.map((p) => ({
    label: p.nodes.join(" → "),
    hops: p.nodes.length - 1,
    cost: costOf(p),
    hopWinner: p.nodes.length - 1 === minHops.value,
    costWinner: costOf(p) === minCost.value,
  })),
);

const samePick = computed(() => {
  const byHops = paths.filter((p) => p.nodes.length - 1 === minHops.value);
  const byCost = paths.filter((p) => costOf(p) === minCost.value);
  return byHops.length === 1 && byCost.length === 1 && byHops[0] === byCost[0];
});

function edgeMid(e: { a: string; b: string }) {
  const A = nodes[e.a];
  const B = nodes[e.b];
  return { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 };
}

function setCost(k: Key, v: string) {
  const n = Number(v);
  cost.value = { ...cost.value, [k]: isFinite(n) && n >= 0 ? n : 0 };
}
</script>

<template>
  <figure class="viz-rt">
    <figcaption class="viz-rt__title">Minimum-hop vs. least-cost: the N1 → N6 network</figcaption>

    <svg class="viz-rt__svg" viewBox="0 0 300 200" role="img" aria-label="Network with nodes N1 to N6">
      <line
        v-for="e in edges"
        :key="e.key"
        :x1="nodes[e.a].x"
        :y1="nodes[e.a].y"
        :x2="nodes[e.b].x"
        :y2="nodes[e.b].y"
        class="viz-rt__edge"
      />
      <text
        v-for="e in edges"
        :key="`l-${e.key}`"
        :x="edgeMid(e).x"
        :y="edgeMid(e).y - 4"
        class="viz-rt__cost"
        text-anchor="middle"
      >{{ cost[e.key] }}</text>
      <g v-for="(n, name) in nodes" :key="name">
        <circle :cx="n.x" :cy="n.y" r="13" class="viz-rt__node" />
        <text :x="n.x" :y="n.y + 4" class="viz-rt__name" text-anchor="middle">N{{ name }}</text>
      </g>
    </svg>

    <table class="viz-rt__table">
      <thead>
        <tr><th>route</th><th>hops</th><th>total cost</th></tr>
      </thead>
      <tbody>
        <tr v-for="r in rows" :key="r.label">
          <td class="mono">{{ r.label }}</td>
          <td :class="{ pick: r.hopWinner }">{{ r.hops }}{{ r.hopWinner ? " ← min-hop" : "" }}</td>
          <td :class="{ pick: r.costWinner }">{{ r.cost }}{{ r.costWinner ? " ← least-cost" : "" }}</td>
        </tr>
      </tbody>
    </table>

    <div class="viz-rt__costs">
      <label v-for="e in edges" :key="e.key">
        <span>N{{ e.a }}–N{{ e.b }}</span>
        <input
          class="viz-rt__input"
          type="number"
          min="0"
          :value="cost[e.key]"
          @input="setCost(e.key, ($event.target as HTMLInputElement).value)"
        />
      </label>
    </div>

    <p class="viz-rt__note">
      <template v-if="samePick">Here both criteria choose the same route.</template>
      <template v-else>
        Fewest hops and lowest total cost disagree: the 2-hop route wins on hops, the 3-hop route wins on cost.
      </template>
    </p>
  </figure>
</template>

<style scoped>
.viz-rt { margin: 18px 0; padding: 12px 14px; border: 1px solid var(--vp-c-divider); border-radius: 12px; background: var(--vp-c-bg-soft); }
.viz-rt__title { margin: 0 0 8px; font-size: 14px; font-weight: 600; color: var(--vp-c-text-1); }
.viz-rt__svg { display: block; width: 100%; max-width: 340px; height: auto; margin: 0 auto; }
.viz-rt__edge { stroke: var(--vp-c-divider); stroke-width: 2; }
.viz-rt__node { fill: var(--vp-c-bg); stroke: var(--vp-c-brand-1); stroke-width: 1.5; }
.viz-rt__name { font-family: var(--vp-font-family-mono); font-size: 10px; fill: var(--vp-c-text-1); }
.viz-rt__cost { font-family: var(--vp-font-family-mono); font-size: 10px; fill: var(--vp-c-brand-1); font-weight: 600; }
.viz-rt__table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 12px; }
.viz-rt__table th { text-align: left; font-weight: 600; color: var(--vp-c-text-3); padding: 4px 6px; border-bottom: 1px solid var(--vp-c-divider); }
.viz-rt__table td { padding: 5px 6px; color: var(--vp-c-text-2); border-bottom: 1px solid var(--vp-c-divider); }
.viz-rt__table td.mono { font-family: var(--vp-font-family-mono); color: var(--vp-c-text-1); }
.viz-rt__table td.pick { color: var(--vp-c-brand-1); font-weight: 600; }
.viz-rt__costs { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; margin-top: 10px; }
.viz-rt__costs label { display: flex; flex-direction: column; gap: 2px; font-size: 10.5px; color: var(--vp-c-text-3); }
.viz-rt__input { width: 100%; padding: 3px 5px; font-family: var(--vp-font-family-mono); font-size: 12px; color: var(--vp-c-text-1); background: var(--vp-c-bg); border: 1px solid var(--vp-c-divider); border-radius: 6px; }
.viz-rt__note { margin: 8px 0 0; font-size: 12px; line-height: 1.5; color: var(--vp-c-text-2); }
@media (max-width: 560px) {
  .viz-rt__costs { grid-template-columns: repeat(3, 1fr); }
  .viz-rt__table { font-size: 11px; }
}
</style>
