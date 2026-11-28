export type RpAttrs = [string, string][] | Record<string, string> | null | undefined;

export interface RpNode {
  content?: string;
  attrs?: RpAttrs;
  loading?: boolean;
}

export interface RpComponentProps {
  node: RpNode;
  customId?: string;
  isDark?: boolean;
}

export function rpAttr(node: RpNode, name: string): string {
  const attrs = node.attrs;
  if (Array.isArray(attrs)) {
    for (let index = attrs.length - 1; index >= 0; index--) {
      const [key, value] = attrs[index]!;
      if (key === name) return value.trim();
    }
    return '';
  }
  return attrs?.[name]?.trim() ?? '';
}
