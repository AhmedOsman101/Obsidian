<!--
  RecallQuiz - tight retrieval-practice check for a note.

  Usage:
    <script setup>
    import RecallQuiz from '@viz/RecallQuiz.vue'
    </script>
    <RecallQuiz :questions="[
      { q: 'Question?', options: ['a', 'b', 'c'], answer: 1, why: 'Reason.' },
    ]" />

  One click gives immediate feedback with the reason; Next advances.
  SSR-safe: refs and computed only.
-->
<script setup lang="ts">
import { computed, ref } from "vue";

interface QuizQuestion {
  q: string;
  options: string[];
  answer: number;
  why: string;
}

const props = defineProps<{ questions: QuizQuestion[] }>();
const index = ref(0);
const picked = ref<number | null>(null);
const revealed = ref(false);
const correct = ref(0);

const current = computed(() => props.questions[index.value]);
const isRight = computed(() => picked.value === current.value.answer);
const finished = computed(() => index.value === props.questions.length - 1);

function choose(i: number) {
  if (revealed.value) return;
  picked.value = i;
  revealed.value = true;
  if (i === current.value.answer) correct.value++;
}
function next() {
  if (finished.value) {
    index.value = 0;
    picked.value = null;
    revealed.value = false;
    correct.value = 0;
    return;
  }
  index.value++;
  picked.value = null;
  revealed.value = false;
}
</script>

<template>
  <figure class="viz-quiz" role="group" aria-label="Recall check">
    <figcaption class="viz-quiz__head">
      <span>Recall check</span>
      <span>{{ index + 1 }} / {{ questions.length }} · {{ correct }} correct</span>
    </figcaption>
    <p class="viz-quiz__q">{{ current.q }}</p>
    <div class="viz-quiz__choices">
      <button
        v-for="(option, i) in current.options"
        :key="i"
        type="button"
        :class="[
          'viz-quiz__choice',
          revealed && i === current.answer ? 'is-correct' : '',
          revealed && i === picked && i !== current.answer ? 'is-wrong' : '',
        ]"
        @click="choose(i)"
      >{{ option }}</button>
    </div>
    <p v-if="revealed" class="viz-quiz__why" :class="isRight ? 'is-right' : 'is-wrong'">
      <strong>{{ isRight ? 'Correct.' : 'Not quite.' }}</strong> {{ current.why }}
    </p>
    <button type="button" class="viz-quiz__next" @click="next">
      {{ finished ? (revealed ? 'Start over' : 'Last question') : 'Next' }}
    </button>
  </figure>
</template>

<style scoped>
.viz-quiz {
  margin: 18px 0;
  padding: 12px 14px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
}
.viz-quiz__head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  font-family: var(--vp-font-family-base);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--vp-c-text-2);
}
.viz-quiz__q {
  margin: 10px 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}
.viz-quiz__choices {
  display: grid;
  gap: 8px;
}
.viz-quiz__choice,
.viz-quiz__next {
  padding: 9px 12px;
  font-size: 13px;
  text-align: left;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  cursor: pointer;
}
.viz-quiz__choice.is-correct {
  border-color: var(--vp-c-brand-1);
  background: color-mix(in srgb, var(--vp-c-brand-1) 12%, transparent);
}
.viz-quiz__choice.is-wrong {
  border-color: var(--vp-c-danger-1, #d92d20);
}
.viz-quiz__why {
  margin: 10px 0;
  font-size: 12px;
  line-height: 1.5;
  color: var(--vp-c-text-2);
}
.viz-quiz__why.is-right strong { color: var(--vp-c-brand-1); }
.viz-quiz__why.is-wrong strong { color: var(--vp-c-danger-1, #d92d20); }
.viz-quiz__next {
  margin-top: 4px;
  font-weight: 600;
}
</style>
