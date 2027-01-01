import { SimplePool } from 'nostr-tools/pool';

const cache = new Map<string, Promise<string[]>>();

export function getFollowing(pubkey: string): Promise<string[]> {
	const existing = cache.get(pubkey);
	if (existing) return existing;
	const request = fetchFollowing(pubkey);
	cache.set(pubkey, request);
	void request.catch(() => cache.delete(pubkey));
	return request;
}

async function fetchFollowing(pubkey: string): Promise<string[]> {
	const relay = import.meta.env.VITE_FOLLOW_RELAY;
	if (!relay) throw new Error('フォロー取得先のリレーが未設定です。');
	const pool = new SimplePool({ enablePing: false, enableReconnect: false });
	try {
		const event = await pool.get([relay], { kinds: [3], authors: [pubkey], limit: 1 }, { maxWait: 5000 });
		if (!event) throw new Error('フォローリストを取得できませんでした。');
		return [...new Set(event.tags.filter(tag => tag[0] === 'p' && /^[a-f0-9]{64}$/.test(tag[1])).map(tag => tag[1]))];
	} finally {
		pool.destroy();
	}
}
