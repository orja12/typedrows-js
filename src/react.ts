import { createElement, forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { apply } from './core.js';
import { createEngine, load } from './loader.js';
import type { ImporterElement, ImporterEngine, ImporterHandle, ImporterOptions } from './types.js';

export * from './types.js';
export { configure } from './loader.js';

export interface ImporterProps<Row = Record<string, unknown>> extends ImporterOptions<Row> {
  className?: string;
  /** The wrapper needs a height, here or from your CSS. */
  style?: CSSProperties;
}

/** The importer as a React component. Callbacks may change between renders without remounting. */
export const Importer = forwardRef<ImporterHandle, ImporterProps<any>>(function Importer(props, ref) {
  const { className, style, ...options } = props;
  const el = useRef<ImporterElement | null>(null);
  const latest = useRef(options);
  latest.current = options;

  useEffect(() => {
    load(options.assetBase);
  }, [options.assetBase]);

  // Runs after every render: the element reads plain properties, and stable
  // callbacks forward to whatever the latest render passed.
  useEffect(() => {
    if (!el.current) return;
    apply(el.current, {
      ...options,
      onComplete: (r) => latest.current.onComplete?.(r),
      onChunk: options.onChunk ? (rows, done) => latest.current.onChunk!(rows, done) : undefined,
      rowHook: options.rowHook ? (rows, ids) => latest.current.rowHook!(rows, ids) : undefined,
    });
  });

  useImperativeHandle(
    ref,
    () => {
      const ready = () => customElements.whenDefined('typedrows-importer');
      return {
        get element() {
          return el.current as ImporterElement;
        },
        load: (file) => ready().then(() => el.current!.load(file)),
        reset: () => void ready().then(() => el.current?.reset()),
        toCsv: (o) => ready().then(() => el.current!.toCsv(o)),
      };
    },
    [],
  );

  return createElement('div', { className, style }, createElement('typedrows-importer', { ref: el, style: { display: 'block', height: '100%' } }));
});

/**
 * The engine without the interface. Null until its files have loaded; disposed on unmount.
 */
export function useImporterEngine(options: { assetBase?: string } = {}): ImporterEngine | null {
  const [engine, setEngine] = useState<ImporterEngine | null>(null);
  useEffect(() => {
    let live = true;
    let made: ImporterEngine | undefined;
    createEngine(options).then((e) => {
      if (live) setEngine((made = e));
      else e.dispose();
    });
    return () => {
      live = false;
      made?.dispose();
      setEngine(null);
    };
  }, [options.assetBase]);
  return engine;
}
