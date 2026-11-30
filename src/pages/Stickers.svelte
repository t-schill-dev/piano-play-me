<script lang="ts">
  import { STICKERS, type Sticker } from '../lib/stickers';
  import { progress } from '../lib/progress.svelte';
  import Pip from '../components/Pip.svelte';

  let confirming = $state<Sticker | null>(null);
  let gotId = $state<string | null>(null);

  const owned = $derived(STICKERS.filter((s) => progress.owns(s.id)));
  const shop = $derived(STICKERS.filter((s) => !progress.owns(s.id)));

  function buy(s: Sticker): void {
    if (progress.buySticker(s.id)) gotId = s.id;
    confirming = null;
  }
  const rot = (i: number): string => ((i * 7) % 9) - 4 + 'deg';
</script>

<h2>⭐ Stickers</h2>
<div class="balance" aria-live="polite">You have <b>{progress.balance()}</b> ⭐ to spend</div>
<Pip>
  {#if gotId}
    You got a new sticker! It is on your sticker page. 🎉
  {:else}
    You earn stars when you find keys and learn songs. Spend them on stickers!
  {/if}
</Pip>
{#if !progress.saving}
  <p class="muted small" style="margin:0 0 8px">Playing as Guest, so stickers are not saved. To keep them, pick or add a player.</p>
{/if}

<h3>My sticker page ({owned.length})</h3>
{#if owned.length === 0}
  <p class="muted">Your sticker page is empty. Buy your first sticker below!</p>
{:else}
  <div class="stickers">
    {#each owned as s, i (s.id)}
      <div class="sticker" class:fresh={s.id === gotId} style="--rot: {rot(i)}">
        <span class="em" aria-hidden="true">{s.emoji}</span>
        <b>{s.name}</b>
      </div>
    {/each}
  </div>
{/if}

<h3>Sticker shop</h3>
{#if shop.length === 0}
  <p>Wow! You have every sticker. 🏆</p>
{:else}
  <div class="stickers">
    {#each shop as s, i (s.id)}
      {@const can = progress.balance() >= s.price}
      <button class="sticker shop" class:cant={!can} style="--rot: {rot(i + 3)}" onclick={() => (confirming = s)} disabled={!can}>
        <span class="em" aria-hidden="true">{s.emoji}</span>
        <b>{s.name}</b>
        <span class="price">{can ? '⭐ ' + s.price : s.price - progress.balance() + ' more ⭐'}</span>
      </button>
    {/each}
  </div>
{/if}

{#if confirming}
  <div class="overlay" role="dialog" aria-modal="true" aria-labelledby="buy-title">
    <div class="sheet small">
      <h2 id="buy-title" style="margin-top:0">{confirming.emoji} {confirming.name}</h2>
      <p>Do you want to buy this sticker for <b>{confirming.price} stars</b>?</p>
      <div class="row">
        <button class="pill go" onclick={() => confirming && buy(confirming)}>Yes, buy it! ✨</button>
        <button class="pill" onclick={() => (confirming = null)}>Not now</button>
      </div>
    </div>
  </div>
{/if}
