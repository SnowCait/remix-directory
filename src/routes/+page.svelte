<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { goto, invalidateAll } from '$app/navigation';
	import { nip19 } from 'nostr-tools';
	import { signedRequest } from '#lib/nostr.js';
	import CreatorCard from '#lib/components/CreatorCard.svelte';
	import Following from '#lib/components/Following.svelte';
	import { categories, type Work, type WorkInput } from '#lib/types.js';
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();
	let owner = $state('');
	let notice = $state('');
	let failure = $state('');
	let busy = $state(false);
	let dialog = $state<HTMLDialogElement>();
	let mode = $state<'create'|'edit'|'withdraw'|'report'|'name'>('create');
	let selected = $state<Work | null>(null);
	let form = $state<WorkInput>({ url: '', title: '', category: 'image', description: '' });
	let name = $state('');
	let consent = $state(false);
	let reason = $state('');
	const shortKey = (key: string) => { const npub = nip19.npubEncode(key); return `${npub.slice(0, 12)}…${npub.slice(-6)}`; };
	const creatorUrl = (key: string) => `/?creator=${encodeURIComponent(key)}`;
	const pageUrl = (page: number) => `/?${new URLSearchParams({ ...(data.creator ? {creator: data.creator.pubkey} : {}), page: String(page) })}`;
	const domain = (url: string) => new URL(url).hostname;
	const date = (value: number) => new Intl.DateTimeFormat('ja-JP', { year: 'numeric', month: 'short', day:'numeric', timeZone:'Asia/Tokyo' }).format(value);
	onMount(() => { owner = localStorage.getItem('creator-key') ?? ''; if (!/^[a-f0-9]{64}$/.test(owner)) owner = ''; });
	async function connect() {
		failure = '';
		try {
			if (!window.nostr) throw new Error('Nostr対応の署名拡張機能を有効にしてください。');
			const key = await window.nostr.getPublicKey();
			if (!/^[a-f0-9]{64}$/.test(key)) throw new Error('公開鍵が無効です。');
			owner = key; localStorage.setItem('creator-key', owner);
			return true;
		} catch (err) { failure = err instanceof Error ? err.message : '接続できませんでした。'; return false; }
	}
	function disconnect() { owner = ''; localStorage.removeItem('creator-key'); notice = 'ログアウトしました。'; }
	async function openModal(next: typeof mode, work: Work | null = null) {
		if (!owner && !await connect()) return;
		mode = next; selected = work; failure = ''; notice = ''; consent = false; reason = '';
		form = work ? { url: work.url, title: work.title, category: work.category, description: work.description } : { url: '', title: '', category: 'image', description: '' };
		name = data.creator?.pubkey === owner ? data.creator.name : '';
		await tick(); dialog?.showModal();
	}
	async function submit() {
		busy = true; failure = '';
		try {
			if (mode === 'create') {
				await signedRequest('/api/works', 'POST', {...form, name, consent}, owner);
				notice = '登録しました。';
			} else if (mode === 'name') {
				await signedRequest('/api/creator', 'PUT', {name}, owner); notice = '表示名を更新しました。';
			} else if (mode === 'edit' && selected) {
				await signedRequest(`/api/works/${selected.id}`, 'PUT', {...form, consent, version:selected.version}, owner); notice = '更新しました。';
			} else if (mode === 'withdraw' && selected) {
				await signedRequest(`/api/works/${selected.id}`, 'DELETE', {version:selected.version}, owner); notice = '許可の登録を取り下げました。';
			} else if (mode === 'report' && selected) {
				await signedRequest(`/api/works/${selected.id}/report`, 'POST', {reason}, owner); notice = '通報を受け付けました。';
			}
			dialog?.close();
			if (mode === 'create') await goto(creatorUrl(owner), { invalidateAll: true });
			else await invalidateAll();
		} catch (err) { failure = err instanceof Error ? err.message : '操作に失敗しました。'; }
		finally { busy = false; }
	}
	let ownPage = $derived(data.creator?.pubkey === owner && !!owner);
</script>

<header class="header"><div class="shell nav">
	<a class="brand" href="/" aria-label="トップへ"><span class="logo" aria-hidden="true">✓</span><span>コラボの輪<span class="beta">仮称</span></span></a>
	<nav aria-label="メインメニュー">
		{#if owner}<a class="nav-link" href={creatorUrl(owner)}>マイページ</a><button class="quiet" onclick={disconnect}>ログアウト</button>{:else}<button class="quiet" onclick={connect}>Nostrログイン</button>{/if}
		<button class="primary small" onclick={() => openModal('create')}>＋ 登録</button>
	</nav>
</div></header>
<main class="shell">
	{#if failure && !dialog?.open}<p class="feedback error" role="alert">{failure}</p>{/if}
	{#if notice}<p class="feedback success" role="status">{notice}</p>{/if}
	{#if !data.creator}
		<section class="hero">
			<p class="eyebrow"><span class="dot"></span> 作者の意思表示を共有する</p>
			<h1>その作品、<br class="mobile-only"/>使っていいよ。</h1>
			<p>AIへの入力・学習、そして人による加工。<br/>使っていいと表明したクリエイターを見つけよう。</p>
			<button class="primary" onclick={() => openModal('create')}>作品URLを登録する <span aria-hidden="true">↗</span></button>
		</section>
		{#if owner}{#key owner}<Following pubkey={owner} own={true}/>{/key}{/if}
		<section class="listing" aria-labelledby="creators-heading">
			<div class="section-heading"><div><h2 id="creators-heading">クリエイター</h2><p>本人が利用を許可した作品のリンクを確認できます。</p></div><span class="pill">自己申告による登録</span></div>
			{#if data.creators.length}
				<div class="creator-grid">{#each data.creators as creator (creator.pubkey)}
					<CreatorCard {creator}/>
				{/each}</div>
			{:else}<div class="empty"><span class="empty-icon" aria-hidden="true">✧</span><h3>まだ登録がありません</h3><p>最初の作品を登録してみませんか？</p><button class="secondary" onclick={() => openModal('create')}>作品を登録する</button></div>{/if}
		</section>
	{:else}
		<a class="back" href="/">← クリエイター一覧</a>
		<section class="creator-hero"><span class="avatar large" aria-hidden="true">{data.creator.name.slice(0,1) || '？'}</span><div class="identity"><p class="eyebrow">登録者ページ</p><h1>{data.creator.name || '未登録のクリエイター'}</h1><p class="key full">{shortKey(data.creator.pubkey)}</p></div>{#if ownPage}<button class="secondary" onclick={() => openModal('name')}>表示名を編集</button>{/if}</section>
		<section class="listing" aria-labelledby="works-heading">
			<div class="section-heading"><div><h2 id="works-heading">利用OKの作品</h2><p>AI利用と人による加工を許可しています。</p></div>{#if ownPage}<button class="primary small" onclick={() => openModal('create')}>＋ 登録</button>{/if}</div>
			{#if data.works.length}<div class="works-list">{#each data.works as work (work.id)}
				<article class="work-card"><div class="work-icon" aria-hidden="true">{work.category === 'image' ? '▧' : '◇'}</div><div class="work-content"><span class="type">{categories[work.category]}</span><h3><a href={work.url} target="_blank" rel="noopener noreferrer">{work.title} ↗</a></h3><p class="domain">{domain(work.url)}</p>{#if work.description}<p class="description">{work.description}</p>{/if}<p class="timestamp">更新：{date(work.updated_at)}</p></div><div class="work-actions">{#if ownPage}<button class="quiet" onclick={() => openModal('edit',work)}>編集</button><button class="quiet danger" onclick={() => openModal('withdraw',work)}>取り下げ</button>{:else}<button class="quiet" onclick={() => openModal('report',work)}>通報</button>{/if}</div></article>
			{/each}</div>{:else}<div class="empty"><h3>現在、登録中の作品はありません</h3>{#if ownPage}<button class="secondary" onclick={() => openModal('create')}>作品を登録する</button>{/if}</div>{/if}
		</section>
		{#key data.creator.pubkey}<Following pubkey={data.creator.pubkey} own={ownPage}/>{/key}
	{/if}
	{#if data.page > 1 || data.hasMore}<nav class="pagination" aria-label="ページ移動">{#if data.page > 1}<a class="secondary" href={pageUrl(data.page - 1)}>← 前へ</a>{/if}<span>{data.page}</span>{#if data.hasMore}<a class="secondary" href={pageUrl(data.page + 1)}>次へ →</a>{/if}</nav>{/if}
	<aside class="trust"><span aria-hidden="true" class="trust-icon">ⓘ</span><div><strong>利用許可について</strong><p>登録は権利者による自己申告です。サイト運営が権利を確認したものではありません。元作品の再配布やその他の利用条件については、作者の説明や掲載元の規約をご確認ください。</p></div></aside>
</main>
<footer class="footer shell"><span>コラボの輪（仮称）</span><span>作品ファイルの配布・収集・AI学習は行いません。</span></footer>
<dialog bind:this={dialog} oncancel={(event) => {if (busy) event.preventDefault();}}>
	<form onsubmit={(event) => {event.preventDefault(); void submit();}}>
		<div class="dialog-heading"><h2>{mode === 'create' ? '作品URLを登録' : mode === 'edit' ? '作品を編集' : mode === 'withdraw' ? '登録を取り下げる' : mode === 'report' ? '登録を通報する' : '表示名を編集'}</h2><button type="button" class="quiet close" aria-label="閉じる" disabled={busy} onclick={() => dialog?.close()}>×</button></div>
		{#if mode === 'create' || mode === 'edit'}
			{#if mode === 'create' && !(ownPage && data.creator?.name)}<label>表示名<input bind:value={name} maxlength="60" placeholder="クリエイター名" required /></label>{/if}
			<label>作品名<input bind:value={form.title} maxlength="100" placeholder="例：猫のイラスト" required /></label>
			<label>作品URL<input type="url" bind:value={form.url} maxlength="2048" placeholder="https://…" required /></label>
			<label>種別<select bind:value={form.category}><option value="image">画像・イラスト</option><option value="3d">3Dモデル</option></select></label>
			<label>説明（任意）<textarea bind:value={form.description} maxlength="500" rows="3" placeholder="作品について、補足など"></textarea></label>
			<label class="consent"><input type="checkbox" bind:checked={consent} required/><span>私はこの作品を許可する権利を持ち、AIへの入力・学習および人による加工を許可します。</span></label>
		{:else if mode === 'withdraw'}<p>「{selected?.title}」の登録を取り下げ、一覧から非表示にします。</p>
		{:else if mode === 'report'}<p>「{selected?.title}」の登録に問題がある場合は、理由をお知らせください。</p><label>通報理由<textarea bind:value={reason} maxlength="500" rows="4" required></textarea></label>
		{:else}<label>表示名<input bind:value={name} maxlength="60" required/></label>{/if}
		{#if failure}<p class="feedback error" role="alert">{failure}</p>{/if}
		<div class="dialog-actions"><button type="button" class="secondary" disabled={busy} onclick={() => dialog?.close()}>キャンセル</button><button class="primary" type="submit" disabled={busy}>{busy ? '署名・処理中…' : mode === 'create' ? '許可を登録する' : mode === 'withdraw' ? '取り下げる' : mode === 'report' ? '通報する' : '保存する'}</button></div>
	</form>
</dialog>
