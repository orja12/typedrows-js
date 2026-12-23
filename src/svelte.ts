import { apply } from './core.js';
import { createEngine, load } from './loader.js';
import type { ImporterElement, ImporterOptions } from './types.js';

export * from './types.js';
export { configure, createEngine } from './loader.js';

/**
 * Svelte action: `<div use:importer={{ schema, onComplete }} style="height: 560px" />`.
 * Works in Svelte 4 and 5. For a component, import "typedrows-importer/Importer.svelte".
 */
export function importer(node: HTMLElement, options: ImporterOptions<any> = {}) {
  const element = document.createElement('typedrows-importer') as ImporterElement;
  element.style.display = 'block';
  element.style.height = '100%';
  apply(element, options);
  node.append(element);
  load(options.assetBase);
  return {
    update(next: ImporterOptions<any>) {
      apply(element, next);
    },
    destroy() {
      element.remove();
    },
  };
}
