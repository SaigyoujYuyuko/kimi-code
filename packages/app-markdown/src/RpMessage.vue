<script setup lang="ts">
import { computed } from 'vue';
import { MarkdownRender } from 'markstream-vue';
import { rpAttr, type RpComponentProps } from './rpNode';
import './rpTheme.css';

defineOptions({ inheritAttrs: false });

const props = defineProps<RpComponentProps>();

const from = computed(() => rpAttr(props.node, 'from'));
const label = computed(() => rpAttr(props.node, 'label'));
const className = computed(() => rpAttr(props.node, 'class'));
const inlineStyle = computed(() => rpAttr(props.node, 'style'));
const tone = computed(() => {
  const value = rpAttr(props.node, 'tone');
  if (['gold', 'blue', 'green', 'purple', 'rose'].includes(value)) return value;
  return from.value ? toneFor(from.value) : '';
});

const toneNames = ['gold', 'blue', 'green', 'purple', 'rose'] as const;

function toneFor(speaker: string): string {
  let hash = 0;
  for (const char of speaker) hash = (hash * 31 + char.codePointAt(0)!) >>> 0;
  return toneNames[hash % toneNames.length]!;
}
</script>

<template>
  <section
    class="rp-message"
    :class="[
      className,
      tone ? `rp-message--tone-${tone}` : '',
      { 'rp-message--dark': props.isDark === true, 'rp-message--light': props.isDark === false },
    ]"
    :style="inlineStyle"
  >
    <div v-if="from || label" class="rp-message__meta">
      <span v-if="from" class="rp-message__speaker">{{ from }}:</span>
      <span v-if="label" class="rp-message__label">{{ label }}</span>
    </div>
    <div class="rp-message__body">
      <MarkdownRender
        :content="props.node.content ?? ''"
        :custom-id="props.customId"
        :is-dark="props.isDark"
        html-policy="escape"
        :typewriter="false"
        :batch-rendering="false"
        :viewport-priority="false"
        :defer-nodes-until-visible="false"
        :max-live-nodes="0"
        :final="true"
        :show-tooltips="false"
      />
    </div>
  </section>
</template>

<style scoped>
.rp-message .rp-message__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 4px;
}

.rp-message .rp-message__speaker {
  color: var(--rp-accent, var(--rp-text));
  font-size: 13px;
  font-weight: 500;
  line-height: 20px;
}

.rp-message .rp-message__label {
  color: var(--rp-muted);
  font-size: 12px;
  line-height: 16px;
}

.rp-message .rp-message__body {
  display: block;
  color: var(--rp-text);
  line-height: 1.6;
  white-space: normal;
}

.rp-message .rp-message__body :deep(.markdown-renderer) {
  color: var(--rp-text);
}

.rp-message .rp-message__body > :deep(.markdown-renderer > .node-slot) {
  padding-top: var(--markdown-block-space-before);
}

.rp-message .rp-message__body > :deep(.markdown-renderer > .node-slot:first-child) {
  padding-top: 0;
}

.rp-message .rp-message__body :deep(p) {
  margin: 0;
}

.rp-message .rp-message__body :deep(strong) {
  color: var(--rp-text);
}

.rp-message--tone-gold { --rp-accent: var(--rp-gold); }
.rp-message--tone-blue { --rp-accent: var(--rp-blue); }
.rp-message--tone-green { --rp-accent: var(--rp-green); }
.rp-message--tone-purple { --rp-accent: var(--rp-purple); }
.rp-message--tone-rose { --rp-accent: var(--rp-rose); }
</style>
