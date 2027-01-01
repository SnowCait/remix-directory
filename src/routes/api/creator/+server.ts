import { env } from 'cloudflare:workers';
import { json } from '@sveltejs/kit';
import { signedBody } from '#lib/server/auth.js';
import { creatorName } from '#lib/server/works.js';
import type { RequestHandler } from './$types';

export const PUT: RequestHandler = async ({ request }) => {
	const { owner, body } = await signedBody(request);
	await env.DB.prepare('INSERT INTO creators (pubkey, name) VALUES (?, ?) ON CONFLICT(pubkey) DO UPDATE SET name=excluded.name').bind(owner, creatorName(body)).run();
	return json({ ok: true });
};
