// Loads the importer itself. This package is the thin part: types, wrappers
// and this loader. The importer and its engine are fetched from the URL below
// (or from your own origin) the first time one is needed.

import type { ImporterEngine } from './types.js';

const TAG = 'typedrows-importer';
let base = 'https://typedrows.com/w/1/';
let pending: Promise<CustomElementConstructor> | undefined;

/** Call before first use to serve the importer's files from somewhere else. */
export function configure(options: { assetBase: string }): void {
  base = options.assetBase.endsWith('/') ? options.assetBase : options.assetBase + '/';
  pending = undefined;
}

/** Resolves once `<typedrows-importer>` is registered. Safe to call many times, and a no-op on the server. */
export function load(assetBase?: string): Promise<CustomElementConstructor> {
  if (typeof window === 'undefined') return new Promise(() => undefined);
  if (assetBase) configure({ assetBase });
  const have = customElements.get(TAG);
  if (have) return Promise.resolve(have);
  if (!pending) {
    pending = new Promise((resolve, reject) => {
      const src = new URL('typedrows.js', new URL(base, document.baseURI)).href;
      let script = document.querySelector<HTMLScriptElement>(`script[data-typedrows]`);
      if (!script) {
        script = document.createElement('script');
        script.type = 'module';
        script.src = src;
        script.dataset.typedrows = '';
        script.crossOrigin = 'anonymous';
        document.head.append(script);
      }
      script.addEventListener('error', () => {
        pending = undefined;
        script!.remove();
        reject(new Error(`Typedrows could not be loaded from ${src}`));
      });
      customElements.whenDefined(TAG).then(resolve);
    });
  }
  return pending;
}

/** The engine without the interface: parse, map, validate and edit from your own UI. */
export async function createEngine(options: { assetBase?: string } = {}): Promise<ImporterEngine> {
  const ctor = (await load(options.assetBase)) as unknown as { Engine: new (o: { assetBase: string }) => ImporterEngine };
  return new ctor.Engine({ assetBase: new URL(base, document.baseURI).href });
}
