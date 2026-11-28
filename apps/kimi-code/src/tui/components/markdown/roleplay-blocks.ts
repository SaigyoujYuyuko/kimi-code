import { Marked } from '@moonshot-ai/pi-tui';

const attribute = /\s+([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
const tag = /^ {0,3}<(rp-card|rp-message|rp-style)\b((?:\s+[\w-]+\s*=\s*(?:"[^"\n]*"|'[^'\n]*'))*)\s*>/;

function literal(value: string): string {
  return value.replace(/[\\`*_{}[\]()<>#!|~]/g, '\\$&');
}

const parser = new Marked({
  extensions: [
    {
      name: 'roleplayBlock',
      level: 'block',
      start(source) {
        return /(?:^|\n) {0,3}<\/?rp-(?:card|message|style)\b/.exec(source)?.index;
      },
      tokenizer(source) {
        const closing = /^ {0,3}<\/rp-(?:card|message|style)>[ \t]*(?:\n|$|(?=<\/?rp-))/.exec(source);
        if (closing) return { type: 'roleplayBlock', raw: closing[0], display: '\n' };
        const open = tag.exec(source);
        if (!open) return;
        const attrs = new Map<string, string>();
        for (const match of open[2]!.matchAll(attribute)) {
          attrs.set(match[1]!, (match[2] ?? match[3]!).trim());
        }
        const rest = source.slice(open[0].length);
        if (open[1] === 'rp-style') {
          const style = /^([\s\S]*?)<\/rp-style>[ \t]*(?:\n|$|(?=<\/?rp-))/.exec(rest);
          if (!style) return { type: 'roleplayBlock', raw: source, display: '\n' };
          return { type: 'roleplayBlock', raw: open[0] + style[0], display: '\n' };
        }
        if (open[1] === 'rp-card') {
          const end = /^[ \t]*(?:\n|$|(?=<rp-(?:message|style)\b))/.exec(rest);
          if (!end) return;
          const heading = [attrs.get('badge'), attrs.get('title')].filter(Boolean).join(' · ');
          return {
            type: 'roleplayBlock',
            raw: open[0] + end[0],
            display: heading ? '\n> **' + literal(heading) + '**\n\n' : '\n',
          };
        }
        const message = /^([\s\S]*?)<\/rp-message>[ \t]*(?:\n|$|(?=<\/?rp-))/.exec(rest);
        if (!message && /<\/?rp-(?:card|message|style)\b/.test(rest)) return;
        const sender = [attrs.get('label'), attrs.get('from')].filter(Boolean).join(' · ');
        const prefix = sender ? '**' + literal(sender) + '：** ' : '';
        const body = (prefix + (message?.[1] ?? rest).trim())
          .split('\n')
          .map((line) => '> ' + line)
          .join('\n');
        return {
          type: 'roleplayBlock',
          raw: open[0] + (message?.[0] ?? rest),
          display: '\n' + body + '\n\n',
        };
      },
    },
  ],
});

export function renderRoleplayBlocks(source: string): string {
  if (!source.includes('<rp-')) return source;
  const tokens = parser.lexer(source);
  if (!tokens.some((token) => token.type === 'roleplayBlock')) return source;
  return tokens.map((token) => token.type === 'roleplayBlock' ? String(token['display']) : token.raw).join('');
}
