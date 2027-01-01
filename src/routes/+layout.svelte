<script lang="ts">
	import type { LayoutProps } from './$types';
	import '../app.css';
	let { children }: LayoutProps = $props();
</script>
<svelte:head><link rel="icon" href="/favicon.svg" /><title>コラボの輪（仮称）— 利用許可の登録</title><meta name="description" content="AI利用と人による加工を許可したクリエイターの作品URLを確認できます。" /></svelte:head>
{@render children()}
