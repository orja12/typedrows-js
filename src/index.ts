import { apply } from './core.js';
import { load } from './loader.js';
import type { ImporterElement, ImporterHandle, ImporterOptions } from './types.js';

export { configure, createEngine, load } from './loader.js';
export * from './types.js';

/**
 * Puts an importer inside `target`. The target decides the size: give it a height.
 * Returns a handle with `update` and `destroy`.
 */
export function mount<Row = Record<string, unknown>>(target: Element | string, options: ImporterOptions<Row> = {}): ImporterHandle & { update(next: ImporterOptions<Row>): void; destroy(): void } {
  const host = typeof target === 'string' ? document.querySelector(target) : target;
  if (!host) throw new Error(`Typedrows: no element matches ${String(target)}`);
  const element = document.createElement('typedrows-importer') as ImporterElement;
  element.style.display = 'block';
  element.style.height = '100%';
  apply(element, options);
  host.append(element);
  load(options.assetBase);
  const ready = () => customElements.whenDefined('typedrows-importer');
  return {
    element,
    load: (file) => ready().then(() => element.load(file)),
    reset: () => void ready().then(() => element.reset()),
    toCsv: (o) => ready().then(() => element.toCsv(o)),
    update: (next) => apply(element, next),
    destroy: () => element.remove(),
  };
}
