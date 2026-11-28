import { defineComponent, h, type PropType } from 'vue';
import type { RpNode } from './rpNode';

export default defineComponent({
  name: 'RpStyle',
  inheritAttrs: false,
  props: {
    node: { type: Object as PropType<RpNode>, required: true },
    customId: String,
    isDark: Boolean,
  },
  setup(props) {
    return () => h('style', { 'data-rp-style': '' }, props.node.content ?? '');
  },
});
