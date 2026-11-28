// @vitest-environment jsdom
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createKimiI18n } from '@moonshot-ai/app-i18n';
import ContextGauge from '../src/composer/ContextGauge.vue';

let app: App | undefined;
let host: HTMLDivElement | undefined;

function mountGauge(props: { used: number; max: number; warningK?: number }): void {
  host = document.createElement('div');
  document.body.append(host);
  app = createApp({ render: () => h(ContextGauge, props) });
  app.use(createKimiI18n({ locale: 'zh' }));
  app.mount(host);
}

afterEach(() => {
  app?.unmount();
  app = undefined;
  host?.remove();
  host = undefined;
  vi.unstubAllGlobals();
  vi.resetModules();
});

describe('ContextGauge', () => {
  it('renders the water level, threshold zone, and accessible progress', () => {
    mountGauge({ used: 500_000, max: 1_000_000 });

    const progress = host!.querySelector('progress')!;
    expect(progress.value).toBe(500_000);
    expect(progress.max).toBe(1_000_000);
    expect(progress.getAttribute('aria-label')).toContain('50%');
    expect(host!.querySelector<HTMLElement>('.context-gauge__remaining')!.style.height).toBe('50%');
    expect(host!.querySelector<HTMLElement>('.context-gauge__danger')!.style.height).toBe('20%');
    expect(host!.querySelector<HTMLElement>('.context-gauge__threshold')!.textContent).toBe('800K');
    expect(host!.querySelector<HTMLElement>('.context-gauge__marker')!.style.bottom).toBe('calc(50% - 5px)');
    expect(host!.textContent).toContain('DO NOT EXCEED');
  });

  it('flashes yellow above the threshold and can pause or resume', async () => {
    mountGauge({ used: 800_000, max: 1_000_000 });
    const marker = host!.querySelector<HTMLButtonElement>('.context-gauge__marker')!;
    expect(marker.classList.contains('is-warning')).toBe(true);

    marker.click();
    await nextTick();
    expect(marker.classList.contains('is-warning')).toBe(false);
    expect(marker.getAttribute('aria-label')).toContain('继续闪烁');

    marker.click();
    await nextTick();
    expect(marker.classList.contains('is-warning')).toBe(true);
    expect(marker.getAttribute('aria-label')).toContain('暂停闪烁');
  });

  it('uses a custom K threshold', () => {
    mountGauge({ used: 300_000, max: 1_000_000, warningK: 250 });
    expect(host!.querySelector<HTMLElement>('.context-gauge__danger')!.style.height).toBe('75%');
    expect(host!.querySelector<HTMLElement>('.context-gauge__threshold')!.textContent).toBe('250K');
    expect(host!.querySelector<HTMLElement>('.context-gauge__marker')!.classList.contains('is-warning')).toBe(true);
  });

  it('keeps the used count visible when the context limit is unknown', () => {
    mountGauge({ used: 12_345, max: 0 });
    expect(host!.querySelector('progress')!.max).toBe(1);
    expect(host!.querySelector('progress')!.value).toBe(0);
    expect(host!.querySelector('.context-gauge__marker')).toBeNull();
    expect(host!.querySelector('.context-gauge__danger')).toBeNull();
    expect(host!.textContent).toContain('12.1k');
  });
});

describe('context warning preference', () => {
  it('persists a positive integer threshold and ignores invalid changes', async () => {
    const values = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => { values.set(key, value); },
      removeItem: (key: string) => { values.delete(key); },
    });
    const { useContextInspector } = await import('@moonshot-ai/app-core/composables');
    const preferences = useContextInspector();
    preferences.setContextWarningK(512);
    expect(preferences.contextWarningK.value).toBe(512);
    expect(values.get('kimi-web.context-warning-k')).toBe('512');

    preferences.setContextWarningK(0);
    preferences.setContextWarningK(Number.NaN);
    expect(preferences.contextWarningK.value).toBe(512);
  });
});
