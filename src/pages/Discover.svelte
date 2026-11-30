<script lang="ts">
  import { onDestroy } from 'svelte';
  import { listener } from '../lib/listener.svelte';
  import { isBlack, midiLetter, midiName } from '../lib/pitch';
  import { progress } from '../lib/progress.svelte';
  import { playKey } from '../lib/synth';
  import Piano from '../components/Piano.svelte';
  import Meter from '../components/Meter.svelte';

  let tab = $state<'free' | 'find'>('free');
  let pool = $state<'five' | 'white' | 'all'>('five');
  let target = $state<number | null>(null);
  let celebrating = false;
  let tapped = $state<number | null>(null);
  let tapTimer: ReturnType<typeof setTimeout> | undefined;

  /** Find the key has levels. Level 1 lights the key. Level 2 only says the name. At 50 stars the child is asked. */
  const LEVEL2_AT = 50;
  const level = $derived(progress.findLevel());
  let offer = $state(false); // the "ready for level 2?" popup
  let askAt = LEVEL2_AT;     // after "not yet", ask again 10 stars later
  let misses = $state(0);
  let hinted = $state(false);
  const glow = $derived(level === 1 || hinted || misses >= 2);
  let msg = $state<{ big: string; small: string; cls: string }>({ big: 'Play a key!', small: "I'm listening.", cls: '' });

  // Free play: show the letter of whatever is sounding.
  $effect(() => {
    if (tab !== 'free') return;
    const m = listener.stableMidi;
    if (m == null) msg = { big: 'Play a key!', small: "I'm listening.", cls: '' };
    else if (m >= 48 && m <= 72) msg = { big: midiLetter(m), small: 'I heard ' + midiLetter(m) + '!', cls: '' };
    else msg = { big: midiLetter(m), small: `That key is off this little keyboard (${midiName(m)}).`, cls: '' };
  });

  function keys(): number[] {
    if (pool === 'five') return [60, 62, 64, 65, 67];
    const all: number[] = [];
    for (let m = 48; m <= 72; m++) all.push(m);
    return pool === 'white' ? all.filter((m) => !isBlack(m)) : all;
  }
  function setTarget(m: number): void {
    target = m; celebrating = false; misses = 0; hinted = false;
    msg = { big: 'Find ' + midiLetter(m) + '!', small: level === 1 ? 'Play the glowing key when you are ready.' : 'Can you find it on the piano?', cls: '' };
  }
  function pickTarget(): void {
    const p = keys().filter((m) => m !== target);
    setTarget(p[Math.floor(Math.random() * p.length)]);
  }
  function setTab(t: 'free' | 'find'): void {
    tab = t;
    if (t === 'find') pickTarget(); else target = null;
  }

  const WRONG = [
    (h: string, t: string, g: boolean) => ['Ooh, that was ' + h + '!', g ? 'Nice sound. Now try the glowing ' + t + '.' : 'Nice sound. Now try ' + t + '.'],
    (h: string, t: string, g: boolean) => ['Close by!', 'That was ' + h + '. ' + (g ? 'Look for the glowing ' + t + '.' : 'Look for ' + t + '.')],
    (h: string, t: string) => ['Good try!', 'I heard ' + h + '. Can you find ' + t + '?'],
  ];
  let wrongIdx = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const off = listener.onNote((m) => {
    if (tab !== 'find' || target == null || celebrating || offer) return;
    const t = midiLetter(target);
    if (m === target || (m - target) % 12 === 0) {
      celebrating = true; progress.addFindStar();
      msg = m === target
        ? { big: 'Yes! 🎉', small: 'That was ' + t + '!', cls: 'yes' }
        : { big: 'Yes, that is ' + t + '! 🎉', small: 'It was a different ' + t + ' on the piano. Great ears!', cls: 'yes' };
      if (level === 1 && progress.findStars() >= askAt) offer = true;
      timer = setTimeout(() => { if (tab === 'find') pickTarget(); }, 1900);
    } else {
      misses++;
      const [big, small] = WRONG[wrongIdx++ % WRONG.length](midiLetter(m), t, glow);
      msg = { big, small, cls: 'soft' };
    }
  });
  onDestroy(() => { off(); clearTimeout(timer); clearTimeout(tapTimer); });
</script>

<div class="stage fill">
  <div class="sub-tabs">
    <button class="pill" class:on={tab === 'free'} onclick={() => setTab('free')}>🎹 Just play</button>
    <button class="pill" class:on={tab === 'find'} onclick={() => setTab('find')}>🔍 Find the key</button>
  </div>
  <div class="bubble">
    <div class="big {msg.cls}">{msg.big}</div>
    <div class="say">{msg.small}</div>
  </div>
  {#if tab === 'find'}
    <div class="stars" aria-live="polite">Level {level} · {'⭐'.repeat(Math.min(progress.findStars(), 10))}{progress.findStars() > 10 ? ' ×' + progress.findStars() : ''}{level === 1 && progress.findStars() < LEVEL2_AT ? ' · ' + (LEVEL2_AT - progress.findStars()) + ' stars to go' : ''}</div>
  {/if}
  <Meter />
  {#if tab === 'find'}
    <div class="row center" style="margin-top:6px">
      <label for="pool" class="muted">Practice keys:</label>
      <select id="pool" class="pill" bind:value={pool} onchange={pickTarget}>
        <option value="five">C D E F G (middle C hand)</option>
        <option value="white">All white keys</option>
        <option value="all">All keys</option>
      </select>
      <button class="pill" onclick={pickTarget}>New key</button>
      {#if !glow}<button class="pill" onclick={() => { hinted = true; }}>👀 Show me</button>{/if}
      <span class="muted small">Tip: tap a key on screen to pick it.</span>
    </div>
  {/if}
  <Piano target={tab === 'find' && glow ? target : null} heard={tab === 'free' && tapped != null ? tapped : listener.stableMidi}
    ontap={(m) => {
      if (tab === 'find') { setTarget(m); return; }
      // Just play: a tap on the screen sounds the key and shows its letter.
      playKey(m);
      tapped = m;
      msg = { big: midiLetter(m), small: 'You tapped ' + midiLetter(m) + '!', cls: '' };
      clearTimeout(tapTimer);
      tapTimer = setTimeout(() => { tapped = null; }, 700);
    }} />
</div>

{#if offer}
  <div class="overlay" role="dialog" aria-modal="true" aria-labelledby="level-title">
    <div class="sheet small">
      <h2 id="level-title" style="margin-top:0">Wow, {progress.findStars()} stars! 🌟</h2>
      <p>You found so many keys. Your ears are getting super good, and your fingers know the piano!</p>
      <p>Do you want a bigger challenge? The key will not light up anymore. You find it just by its name.
        Don't worry, you can tap “Show me” if you need help.</p>
      <div class="row">
        <button class="pill go" onclick={() => { progress.setFindLevel(2); offer = false; pickTarget(); }}>Yes, let's try it! 🚀</button>
        <button class="pill" onclick={() => { askAt = progress.findStars() + 10; offer = false; }}>Not yet, more practice</button>
      </div>
    </div>
  </div>
{/if}
