import { defineComponent, h, onBeforeUnmount, onMounted, ref, watch, type PropType } from 'vue';

interface HtmlNode {
  type?: string;
  content: string;
  raw?: string;
  loading?: boolean;
}

export default defineComponent({
  name: 'HtmlRuntime',
  inheritAttrs: false,
  props: {
    node: { type: Object as PropType<HtmlNode>, required: true },
    final: { type: Boolean, default: undefined },
  },
  setup(props) {
    const root = ref<HTMLElement>();
    let revision = 0;

    function runScripts() {
      const current = ++revision;
      if (props.final === false || props.node.loading === true) return;
      const container = root.value;
      if (!container) return;
      for (const original of Array.from(container.querySelectorAll('script'))) {
        if (current !== revision) return;
        const script = document.createElement('script');
        for (const attr of Array.from(original.attributes)) {
          script.setAttribute(attr.name, attr.value);
        }
        script.text = original.text;
        if (original.src && !original.hasAttribute('async')) script.async = false;
        original.replaceWith(script);
      }
    }

    onMounted(runScripts);
    watch(
      () => [props.node.content, props.final, props.node.loading],
      runScripts,
      { flush: 'post' },
    );
    onBeforeUnmount(() => { revision++; });

    return () => h(props.node.type === 'html_inline' ? 'span' : 'div', {
      ref: root,
      class: 'native-html',
      innerHTML: props.node.content,
    });
  },
});
