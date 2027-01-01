import { env } from 'cloudflare:workers';
import { error } from '@sveltejs/kit';
import type { Work, Creator, CreatorSummary } from '#lib/types.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
	const owner = url.searchParams.get('creator');
	const page = Math.max(1, Math.min(10000, Math.trunc(Number(url.searchParams.get('page')) || 1)));
	const offset = (page - 1) * 24;
	if (owner) {
		if (!/^[a-f0-9]{64}$/.test(owner)) error(404, '登録者が見つかりません。');
		const creator = await env.DB.prepare('SELECT * FROM creators WHERE pubkey=?').bind(owner).first<Creator>();
		const { results } = await env.DB.prepare("SELECT * FROM works WHERE status='active' AND owner=? ORDER BY updated_at DESC, id DESC LIMIT 25 OFFSET ?").bind(owner, offset).all<Work>();
		return { creator: creator ?? { pubkey: owner, name: '' }, works: results.slice(0, 24), creators: [], hasMore: results.length > 24, page };
	}
	const { results } = await env.DB.prepare(`SELECT c.pubkey, c.name, COUNT(*) AS count, MAX(w.updated_at) AS updated_at
	FROM creators c JOIN works w ON w.owner=c.pubkey WHERE w.status='active'
	GROUP BY c.pubkey, c.name ORDER BY updated_at DESC, c.pubkey LIMIT 25 OFFSET ?`).bind(offset).all<CreatorSummary>();
	return { creator: null, works: [], creators: results.slice(0, 24), hasMore: results.length > 24, page };
};
