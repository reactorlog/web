<script lang="ts">
  import type { Reactor } from './types'
  import ListChrome from '../base/ListChrome.svelte'
  import ReactorIcon from '../base/icons/ReactorIcon.svelte'
  import { capacityLabel } from './capacity'

  type Props = {
    reactors: Reactor[]
  }

  let { reactors }: Props = $props()

  function designLabel(design: string | null): string | null {
    if (design === null) return null
    const trimmed = design.trim()
    return trimmed === '' ? null : trimmed
  }
</script>

<ListChrome heading="Reactors">
  {#if reactors.length === 0}
    <p class="flex items-center gap-2 px-4 py-3 text-sm text-slate-500">
      <ReactorIcon class="size-4 text-slate-600" />
      No reactors for this site.
    </p>
  {:else}
    <ul class="m-0 list-none p-0">
      {#each reactors as reactor (reactor.id)}
        {@const mw = capacityLabel(reactor.capacity_mw)}
        {@const design = designLabel(reactor.design)}
        <li class="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
          <div class="flex min-w-0 items-start gap-3">
            <ReactorIcon class="mt-0.5 size-4 shrink-0 text-cherenkov" />
            <div>
              <p class="text-sm text-slate-100">
                Unit {reactor.unit_number}
                <span class="text-slate-500">·</span>
                {reactor.reactor_type}
                {#if mw}
                  <span class="text-slate-500">·</span>
                  {mw}
                {/if}
              </p>
              <p class="font-mono text-xs text-slate-500">docket {reactor.docket_number}</p>
            </div>
          </div>
          {#if design}
            <p class="text-xs text-slate-400">{design}</p>
          {/if}
        </li>
      {/each}
    </ul>
  {/if}
</ListChrome>
