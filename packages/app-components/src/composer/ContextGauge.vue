<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { formatTokens } from '@moonshot-ai/app-core/lib';

const props = withDefaults(defineProps<{
  used: number;
  max: number;
  warningK?: number;
}>(), {
  warningK: 800,
});

const { t } = useI18n();
const motionPaused = ref(false);
const hasWindow = computed(() => props.max > 0);
const usagePercent = computed(() => hasWindow.value
  ? Math.min(100, Math.max(0, (props.used / props.max) * 100))
  : 0);
const remainingPercent = computed(() => 100 - usagePercent.value);
const thresholdPercent = computed(() => hasWindow.value
  ? Math.min(100, Math.max(0, ((props.warningK * 1000) / props.max) * 100))
  : 100);
const warning = computed(() => hasWindow.value && props.used >= props.warningK * 1000);
const usedLabel = computed(() => formatTokens(props.used));
const maxLabel = computed(() => hasWindow.value ? formatTokens(props.max) : '—');
const progressLabel = computed(() => {
  if (!hasWindow.value) return `${t('inspector.usedLabel')} ${usedLabel.value}`;
  return t('inspector.ringTooltipWithMax', {
    used: usedLabel.value,
    remaining: formatTokens(Math.max(0, props.max - props.used)),
    max: maxLabel.value,
    pct: Math.ceil(usagePercent.value),
  });
});
const markerLabel = computed(() => {
  const action = motionPaused.value ? t('inspector.gaugeResume') : t('inspector.gaugePause');
  return `${t('inspector.gaugeThreshold', { n: props.warningK })} · ${action}`;
});
</script>

<template>
  <aside class="context-gauge">
    <progress
      class="context-gauge__progress"
      :value="hasWindow ? used : 0"
      :max="hasWindow ? max : 1"
      :aria-label="progressLabel"
      :aria-valuetext="progressLabel"
    />
    <span class="context-gauge__label" aria-hidden="true">{{ maxLabel }}</span>
    <div class="context-gauge__track">
      <div
        class="context-gauge__remaining"
        :style="{ height: `${remainingPercent}%` }"
        aria-hidden="true"
      />
      <div
        v-if="hasWindow"
        class="context-gauge__danger"
        :style="{ height: `${100 - thresholdPercent}%` }"
        aria-hidden="true"
      >
        <span>DO NOT EXCEED</span>
      </div>
      <div
        v-if="hasWindow"
        class="context-gauge__threshold"
        :style="{ bottom: `${thresholdPercent}%` }"
        aria-hidden="true"
      >
        <span>{{ warningK }}K</span>
      </div>
      <button
        v-if="hasWindow"
        type="button"
        class="context-gauge__marker"
        :class="{ 'is-warning': warning && !motionPaused }"
        :style="{ bottom: `calc(${usagePercent}% - 5px)` }"
        :aria-label="markerLabel"
        @click="motionPaused = !motionPaused"
      />
    </div>
    <span class="context-gauge__label" aria-hidden="true">{{ usedLabel }}</span>
  </aside>
</template>

<style scoped>
.context-gauge {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 4px;
  width: 40px;
  height: 100%;
  min-height: 160px;
  padding: 4px 0;
  font-family: var(--font-ui);
}

.context-gauge__progress {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.context-gauge__label {
  flex: none;
  color: var(--color-text-muted);
  font-size: 9px;
  line-height: 12px;
  text-align: center;
  font-variant-numeric: tabular-nums;
}

.context-gauge__track {
  position: relative;
  flex: 1;
  width: 20px;
  min-height: 0;
  margin: 0 auto;
  border-radius: 999px;
  background: linear-gradient(to top, #2563eb 0%, #2563eb 35%, #eab308 55%, #ef4444 78%, #a855f7 100%);
}

.context-gauge__remaining {
  position: absolute;
  z-index: 0;
  inset: 0 0 auto;
  border-radius: 999px 999px 0 0;
  background: var(--color-fill-2);
}

.context-gauge__danger {
  position: absolute;
  z-index: 1;
  inset: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: clip;
  border-radius: inherit;
  background: repeating-linear-gradient(135deg, transparent 0 4px, rgb(234 179 8 / 8%) 4px 8px);
  pointer-events: none;
}

.context-gauge__danger span {
  color: #eab308;
  font-size: 8px;
  line-height: 1;
  letter-spacing: 0.08em;
  text-align: center;
  text-box: trim-both cap alphabetic;
  white-space: nowrap;
  writing-mode: vertical-rl;
}

.context-gauge__threshold {
  position: absolute;
  z-index: 2;
  right: -3px;
  left: -3px;
  border-top: 1px dashed #eab308;
  pointer-events: none;
}

.context-gauge__threshold span {
  position: absolute;
  top: -9px;
  left: 12px;
  color: #eab308;
  font-size: 8px;
  line-height: 1;
  white-space: nowrap;
}

.context-gauge__marker {
  position: absolute;
  z-index: 3;
  left: -6px;
  width: 0;
  height: 0;
  padding: 0;
  border: 0;
  border-top: 5px solid transparent;
  border-bottom: 5px solid transparent;
  border-left: 8px solid var(--color-text);
  background: transparent;
  color: var(--color-text);
  cursor: pointer;
  filter: drop-shadow(0 0 2px rgb(0 0 0 / 35%));
}

.context-gauge__marker:focus-visible {
  outline: none;
  filter: drop-shadow(0 0 3px var(--color-accent));
}

.context-gauge__marker.is-warning {
  border-left-color: #eab308;
  color: #eab308;
}

@media (prefers-reduced-motion: no-preference) {
  .context-gauge__marker.is-warning {
    animation: context-gauge-flash 1s steps(1, end) infinite;
  }
}

@keyframes context-gauge-flash {
  0%, 49% { opacity: 1; }
  50%, 100% { opacity: 0.2; }
}

@media (forced-colors: active) {
  .context-gauge__track {
    forced-color-adjust: none;
    background: CanvasText;
  }

  .context-gauge__remaining { background: Canvas; }
}
</style>
