import type { ImporterElement, ImporterOptions } from './types.js';

const ATTRS: [keyof ImporterOptions, string][] = [
  ['licenseKey', 'license-key'],
  ['licenseToken', 'license-token'],
  ['locale', 'locale'],
  ['dir', 'dir'],
  ['theme', 'theme'],
  ['assetBase', 'asset-base'],
];

/** Copies options onto the element. Works before the element class has loaded. */
export function apply(el: ImporterElement, o: ImporterOptions<any>): void {
  el.schema = o.schema;
  el.messages = o.messages;
  el.sample = o.sample;
  el.rowHook = o.rowHook;
  el.onComplete = o.onComplete as ImporterElement['onComplete'];
  el.onChunk = o.onChunk as ImporterElement['onChunk'];
  for (const [prop, attr] of ATTRS) {
    const v = o[prop] as string | undefined;
    if (v) el.setAttribute(attr, v);
    else el.removeAttribute(attr);
  }
  el.toggleAttribute('allow-invalid', !!o.allowInvalid);
}
