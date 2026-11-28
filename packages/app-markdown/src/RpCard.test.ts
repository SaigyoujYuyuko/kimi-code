import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { expect, it } from 'vitest';
import RpCard from './RpCard.vue';
import RpMessage from './RpMessage.vue';
import RpStyle from './RpStyle';

it('renders a generic container with only the title and badge supplied by content', async () => {
  const app = createSSRApp({
    render: () => h(RpCard, { node: { content: '任意正文', attrs: { title: '任意标题', badge: '任意标记' } } }),
  });
  const html = await renderToString(app);
  expect(html).toContain('任意标题');
  expect(html).toContain('任意标记');
  expect(html).toContain('任意正文');
  expect(html).not.toContain('直播间');
  expect(html).not.toContain('官方认证');
});

it('keeps speaker tones stable and supports an explicit tone without a scene type', async () => {
  const source = { content: '内容', attrs: { from: '任意角色' } };
  const first = createSSRApp({ render: () => h(RpMessage, { node: source }) });
  const second = createSSRApp({ render: () => h(RpMessage, { node: source }) });
  const firstHtml = await renderToString(first);
  const secondHtml = await renderToString(second);
  expect(firstHtml.match(/rp-message--tone-(\w+)/)?.[1]).toBe(secondHtml.match(/rp-message--tone-(\w+)/)?.[1]);
  expect(firstHtml).toContain('任意角色:');
  const custom = createSSRApp({ render: () => h(RpMessage, { node: { content: '内容', attrs: { from: '任意角色', tone: 'blue' } } }) });
  expect(await renderToString(custom)).toContain('rp-message--tone-blue');
});

it('escapes content and ignores unsupported tones', async () => {
  const app = createSSRApp({
    render: () => h(RpMessage, { node: { content: '<img src=x onerror=alert(1)>', attrs: { from: '<b>角色</b>', tone: 'script' } } }),
  });
  const html = await renderToString(app);
  expect(html).not.toContain('rp-message--tone-script');
  expect(html).not.toContain('<img src=x');
  expect(html).toContain('&lt;img src=x');
  expect(html).toContain('&lt;b&gt;角色&lt;/b&gt;');
});


it('applies custom CSS without forwarding event attributes', async () => {
  const app = createSSRApp({
    render: () => h(RpCard, {
      node: {
        content: '内容',
        attrs: { class: 'rp-alert', style: 'border-color: red;', onclick: 'alert(1)' },
      },
    }),
  });
  const html = await renderToString(app);
  expect(html).toContain('rp-alert');
  expect(html).toContain('border-color:red;');
  expect(html).not.toContain('onclick');
});

it('renders native CSS blocks with keyframes', async () => {
  const app = createSSRApp({
    render: () => h(RpStyle, {
      node: { content: '@keyframes rp-alert { 50% { border-color: red; } }' },
    }),
  });
  const html = await renderToString(app);
  expect(html).toContain('<style data-rp-style>');
  expect(html).toContain('@keyframes rp-alert');
  expect(html).toContain('border-color: red;');
});
