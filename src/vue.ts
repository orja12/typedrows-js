import { defineComponent, h, onBeforeUnmount, onMounted, ref, shallowRef, watchEffect } from 'vue';
import type { PropType } from 'vue';
import { apply } from './core.js';
import { createEngine, load } from './loader.js';
import type { ImporterElement, ImporterEngine, ImportResult, Messages, RowHook, Schema } from './types.js';

export * from './types.js';
export { configure } from './loader.js';

/** The importer as a Vue component. Emits `complete` with the import result. */
export const Importer = defineComponent({
  name: 'TypedrowsImporter',
  props: {
    schema: Object as PropType<Schema>,
    messages: Object as PropType<Messages>,
    sample: Object as PropType<{ name: string; text: string }>,
    rowHook: Function as PropType<RowHook>,
    onChunk: Function as PropType<(rows: Record<string, unknown>[], done: boolean) => void | Promise<void>>,
    licenseKey: String,
    licenseToken: String,
    locale: String,
    dir: String as PropType<'ltr' | 'rtl'>,
    theme: String as PropType<'light' | 'dark'>,
    allowInvalid: Boolean,
    assetBase: String,
  },
  emits: { complete: (_result: ImportResult) => true },
  setup(props, { emit, expose }) {
    const el = ref<ImporterElement | null>(null);
    onMounted(() => load(props.assetBase));
    watchEffect(() => {
      if (el.value) apply(el.value as ImporterElement, { ...props, onComplete: (r) => emit('complete', r) });
    });
    const ready = () => customElements.whenDefined('typedrows-importer');
    expose({
      load: (file: File | { name: string; bytes: ArrayBuffer }) => ready().then(() => el.value!.load(file)),
      reset: () => ready().then(() => el.value?.reset()),
      toCsv: (o?: { delimiter?: string; sanitize?: boolean }) => ready().then(() => el.value!.toCsv(o)),
    });
    return () => h('typedrows-importer', { ref: el, style: 'display:block;height:100%' });
  },
});

/** The engine without the interface, as a ref that fills in once its files have loaded. */
export function useImporterEngine(options: { assetBase?: string } = {}) {
  const engine = shallowRef<ImporterEngine | null>(null);
  let live = true;
  onMounted(() =>
    createEngine(options).then((e) => {
      if (live) engine.value = e;
      else e.dispose();
    }),
  );
  onBeforeUnmount(() => {
    live = false;
    engine.value?.dispose();
    engine.value = null;
  });
  return engine;
}
