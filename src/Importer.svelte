<script>
  import { createEventDispatcher } from 'svelte';
  import { importer } from './svelte.js';

  export let schema = undefined;
  export let messages = undefined;
  export let sample = undefined;
  export let rowHook = undefined;
  export let onChunk = undefined;
  export let licenseKey = undefined;
  export let licenseToken = undefined;
  export let locale = undefined;
  export let dir = undefined;
  export let theme = undefined;
  export let allowInvalid = false;
  export let assetBase = undefined;
  /** Called with the import result. A `complete` event is dispatched as well. */
  export let onComplete = undefined;

  const dispatch = createEventDispatcher();
  $: options = {
    schema, messages, sample, rowHook, onChunk, licenseKey, licenseToken, locale, dir, theme, allowInvalid, assetBase,
    onComplete: (result) => {
      onComplete?.(result);
      dispatch('complete', result);
    },
  };
</script>

<div use:importer={options} {...$$restProps}></div>
