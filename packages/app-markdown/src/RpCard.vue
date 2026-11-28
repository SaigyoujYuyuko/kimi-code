<script setup lang="ts">
import { computed } from 'vue';
import { MarkdownRender } from 'markstream-vue';
import { rpAttr, type RpComponentProps } from './rpNode';
import './rpTheme.css';

defineOptions({ inheritAttrs: false });

const props = defineProps<RpComponentProps>();

const title = computed(() => rpAttr(props.node, 'title'));
const badge = computed(() => rpAttr(props.node, 'badge'));
const className = computed(() => rpAttr(props.node, 'class'));
const inlineStyle = computed(() => rpAttr(props.node, 'style'));
const tone = computed(() => {
  const value = rpAttr(props.node, 'tone');
  return ['gold', 'blue', 'green', 'purple', 'rose'].includes(value) ? value : '';
});
</script>

<template>
  <article
    class="rp-card"
    :class="[
      className,
      tone ? `rp-card--tone-${tone}` : '',
      { 'rp-card--dark': props.isDark === true, 'rp-card--light': props.isDark === false },
    ]"
    :style="inlineStyle"
  >
    <header v-if="title || badge" class="rp-card__header">
      <span v-if="badge" class="rp-card__badge">{{ badge }}</span>
      <h3 v-if="title" class="rp-card__title">{{ title }}</h3>
    </header>
    <div class="rp-card__body">
      <MarkdownRender
        :content="props.node.content ?? ''"
        :custom-id="props.customId"
        :is-dark="props.isDark"
        :custom-html-tags="['rp-card', 'rp-message', 'rp-style']"
        :typewriter="false"
        :batch-rendering="false"
        :viewport-priority="false"
        :defer-nodes-until-visible="false"
        :max-live-nodes="0"
        :final="true"
        :show-tooltips="false"
      />
    </div>
  </article>
</template>

<style scoped>
.rp-card .rp-card__header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--rp-divider);
}

.rp-card .rp-card__badge {
  color: var(--rp-accent, var(--rp-muted));
  font-size: 12px;
  font-weight: 400;
  line-height: 16px;
}

.rp-card .rp-card__title {
  margin: 0;
  color: var(--rp-text);
  font-size: 16px;
  font-weight: 500;
  line-height: 24px;
}

.rp-card .rp-card__body :deep(.markdown-renderer) {
  color: var(--rp-text);
}

.rp-card .rp-card__body > :deep(.markdown-renderer > .node-slot) {
  padding-top: var(--markdown-block-space-before);
}

.rp-card .rp-card__body > :deep(.markdown-renderer > .node-slot:first-child) {
  padding-top: 0;
}

.rp-card .rp-card__body :deep(p) {
  margin: 0;
}

.rp-card .rp-card__body :deep(:is(h1, h2, h3, h4, h5, h6, strong)) {
  color: var(--rp-text);
}

.rp-card--tone-gold { --rp-accent: var(--rp-gold); }
.rp-card--tone-blue { --rp-accent: var(--rp-blue); }
.rp-card--tone-green { --rp-accent: var(--rp-green); }
.rp-card--tone-purple { --rp-accent: var(--rp-purple); }
.rp-card--tone-rose { --rp-accent: var(--rp-rose); }

</style>
