import { env } from 'cloudflare:workers';
import { error, json } from '@sveltejs/kit';
import type { CreatorSummary } from '#lib/types.js';
import type { RequestHandler } from './$types';

// Match public creator records locally; the follow list is never persisted.
export const POST: RequestHandler = async ({ request }) => {
	const pubkeys: unknown = await request.json().catch(() => null);
	if (!Array.isArray(pubkeys) || !pubkeys.every(key => typeof key === 'string' && /^[a-f0-9]{64}$/.test(key))) {
		error(400, '公開鍵の一覧が無効です。');
	}
	const { results } = await env.DB.prepare(`SELECT c.pubkey, c.name, COUNT(*) AS count, MAX(w.updated_at) AS updated_at
	FROM creators c JOIN works w ON w.owner=c.pubkey
	WHERE w.status='active' AND c.pubkey IN (SELECT value FROM json_each(?))
	GROUP BY c.pubkey, c.name ORDER BY updated_at DESC, c.pubkey`).bind(JSON.stringify(pubkeys)).all<CreatorSummary>();
	return json(results);
};
