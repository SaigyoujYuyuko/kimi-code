import { ref } from 'vue';
import { STORAGE_KEYS, safeGetJson, safeSetJson } from '../lib/storage';

const contextInspectorEnabled = ref(safeGetJson<boolean>(STORAGE_KEYS.contextInspector) === true);
const storedWarningK = safeGetJson<number>(STORAGE_KEYS.contextWarningK);
const contextWarningK = ref(
  typeof storedWarningK === 'number' && Number.isFinite(storedWarningK) && storedWarningK > 0
    ? Math.floor(storedWarningK)
    : 800,
);

function setContextInspectorEnabled(enabled: boolean): void {
  contextInspectorEnabled.value = enabled;
  safeSetJson(STORAGE_KEYS.contextInspector, enabled);
}

function setContextWarningK(value: number): void {
  if (!Number.isFinite(value) || value <= 0) return;
  contextWarningK.value = Math.floor(value);
  safeSetJson(STORAGE_KEYS.contextWarningK, contextWarningK.value);
}

export function useContextInspector() {
  return {
    contextInspectorEnabled,
    setContextInspectorEnabled,
    contextWarningK,
    setContextWarningK,
  };
}
