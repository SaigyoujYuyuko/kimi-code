import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { expect, it, vi } from 'vitest';
import { createKimiI18n } from '@moonshot-ai/app-i18n';
import { ResolveImageKey } from '@moonshot-ai/app-core/contracts';
import { setCustomComponents } from 'markstream-vue';
import Markdown from './Markdown.vue';

vi.mock('markstream-vue', async (importOriginal) => {
  const actual = await importOriginal<typeof import('markstream-vue')>();
  return { ...actual, setCustomComponents: vi.fn(actual.setCustomComponents) };
});
vi.mock('./lib/markdownWorkers', () => ({ ensureMarkdownWorkers: vi.fn() }));

it('registers the kimi-markdown custom components once, not once per mounted instance', async () => {
  const app = createSSRApp({
    render: () => ['first block', 'second block', 'third block'].map(text => h(Markdown, { text })),
  });
  app.use(createKimiI18n({ locale: 'en' }));
  app.provide(ResolveImageKey, async (src: string) => src);
  const html = await renderToString(app);
  expect(html).toContain('third block');
  expect(vi.mocked(setCustomComponents)).toHaveBeenCalledTimes(1);
  expect(vi.mocked(setCustomComponents)).toHaveBeenCalledWith('kimi-markdown', expect.objectContaining({ image: expect.anything() }));
});

it('renders raw HTML image tags as native elements', async () => {
  for (const text of [
    '<image src="https://example.com/image.png" title="Caption"></image>',
    '<svg><image href="https://example.com/image.png" /></svg>',
  ]) {
    const app = createSSRApp({ render: () => h(Markdown, { text }) });
    app.use(createKimiI18n({ locale: 'en' }));
    app.provide(ResolveImageKey, async (src: string) => src);
    const html = await renderToString(app);
    expect(html).toContain('<image');
    expect(html).toContain('https://example.com/image.png');
  }
});

it('preserves native HTML, CSS, scripts, and event attributes', async () => {
  const app = createSSRApp({
    render: () => h(Markdown, {
      text: '<section class="demo" onclick="window.demoClicked = true"><style>.demo { color: red; }</style><button>进入</button><script>window.demoReady = true</script></section>',
    }),
  });
  app.use(createKimiI18n({ locale: 'zh-CN' }));
  const html = await renderToString(app);
  expect(html).toContain('<section class="demo"');
  expect(html).toContain('onclick="window.demoClicked = true"');
  expect(html).toContain('<style>.demo { color: red; }</style>');
  expect(html).toContain('<button>进入</button>');
  expect(html).toContain('<script>window.demoReady = true</script>');
});


it('preserves inline HTML and event attributes', async () => {
  const app = createSSRApp({
    render: () => h(Markdown, {
      text: '这是 <span style="color: red" onclick="window.inlineClicked = true">原生</span> 文本',
    }),
  });
  app.use(createKimiI18n({ locale: 'zh-CN' }));
  const html = await renderToString(app);
  expect(html).toContain('style="color: red"');
  expect(html).toContain('onclick="window.inlineClicked = true"');
  expect(html).toContain('原生');
});
