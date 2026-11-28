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

it('renders generic rp-card and rp-message tags through the scoped component registry', async () => {
  const app = createSSRApp({
    render: () => h(Markdown, {
      text: '<rp-card title="任意标题"><rp-message from="任意角色">任意内容</rp-message></rp-card>',
    }),
  });
  app.use(createKimiI18n({ locale: 'zh-CN' }));
  const html = await renderToString(app);
  expect(html).toContain('rp-card');
  expect(html).toContain('rp-message');
  expect(html).toContain('任意标题');
  expect(html).toContain('任意角色:');
  expect(html).toContain('任意内容');
});


it('renders custom CSS through rp-style and card attributes', async () => {
  const app = createSSRApp({
    render: () => h(Markdown, {
      text: '<rp-style>.rp-alert { border-color: red; }</rp-style><rp-card class="rp-alert" style="margin: 4px" title="任意标题">任意正文</rp-card>',
    }),
  });
  app.use(createKimiI18n({ locale: 'zh-CN' }));
  const html = await renderToString(app);
  expect(html).toContain('<style data-rp-style');
  expect(html).toContain('.rp-alert { border-color: red; }');
  expect(html).toContain('margin:4px;');
  expect(html).toContain('任意正文');
});
