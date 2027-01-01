<script lang="ts">
	import { getFollowing } from '#lib/following.js';
	import type { CreatorSummary } from '#lib/types.js';
	import CreatorCard from './CreatorCard.svelte';
	let { pubkey, own }: { pubkey: string; own: boolean } = $props();
	let expanded = $state(false);
	let results = $state<CreatorSummary[]>();
	let failure = $state('');
	let loading = $state(false);
	async function toggle() {
		expanded = !expanded;
		if (!expanded || results || loading) return;
		loading = true;
		failure = '';
		try {
			const keys = await getFollowing(pubkey);
			const response = await fetch('/api/creators', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(keys) });
			if (!response.ok) throw new Error('登録者一覧を取得できませんでした。');
			results = await response.json();
		} catch (err) {
			failure = err instanceof Error ? err.message : 'フォローリストを取得できませんでした。';
		} finally {
			loading = false;
		}
	}
</script>

<section class="listing following">
	<div class="section-heading">
		<div><h2>{own ? 'フォロー中から探す' : 'フォロー中のクリエイター'}</h2><p>フォローしている人のうち、作品を登録している人を表示します。</p></div>
		<button class="secondary" aria-expanded={expanded} onclick={toggle}>{expanded ? '閉じる' : '見る'}</button>
	</div>
	{#if expanded}
		{#if loading}<p role="status">フォローリストを取得中…</p>
		{:else if failure}<p class="feedback error" role="alert">{failure}</p>
		{:else if results?.length}
			<div class="creator-grid">{#each results as creator (creator.pubkey)}<CreatorCard {creator}/>{/each}</div>
		{:else if results}<div class="empty"><p>フォロー中のクリエイターに登録作品はありません。</p></div>{/if}
	{/if}
</section>
