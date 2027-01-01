import { env } from 'cloudflare:workers';
import { error, json } from '@sveltejs/kit';
import { signedBody } from '#lib/server/auth.js';
import { creatorName, workInput } from '#lib/server/works.js';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request }) => {
	const { owner, eventId, body } = await signedBody(request);
	const work = workInput(body);
	const now = Date.now();
	const creator = await env.DB.prepare('SELECT name FROM creators WHERE pubkey=?').bind(owner).first();
	const insert = env.DB.prepare(`INSERT INTO works (id, owner, url, title, category, description, created_at, updated_at)
	VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING`).bind(eventId, owner, work.url, work.title, work.category, work.description, now, now);
	const result = creator ? await insert.run() : (await env.DB.batch([
		env.DB.prepare('INSERT INTO creators (pubkey, name) VALUES (?, ?) ON CONFLICT DO NOTHING').bind(owner, creatorName(body)),
		insert
	]))[1];
	if (!result.meta.changes) error(409, 'このURLはすでに登録されています。');
	return json({ id: eventId }, { status: 201 });
};
