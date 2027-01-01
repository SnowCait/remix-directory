<script lang="ts">
	import { nip19 } from 'nostr-tools';
	import type { CreatorSummary } from '#lib/types.js';
	let { creator }: { creator: CreatorSummary } = $props();
	let npub = $derived(nip19.npubEncode(creator.pubkey));
</script>

<a class="creator-card" href={`/?creator=${creator.pubkey}`}>
	<span class="avatar" aria-hidden="true">{creator.name.slice(0, 1)}</span>
	<div class="identity">
		<h3>{creator.name}</h3>
		<p class="key">{npub.slice(0, 12)}…{npub.slice(-6)}</p>
		<span class="count">{creator.count} 件の作品</span>
	</div>
	<span class="arrow" aria-hidden="true">→</span>
</a>
