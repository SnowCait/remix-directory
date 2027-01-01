import { env } from 'cloudflare:workers';
import { error, json } from '@sveltejs/kit';
import { signedBody } from '#lib/server/auth.js';
import { reportReason } from '#lib/server/works.js';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request, params }) => {
	const { owner, eventId, body } = await signedBody(request);
	const reason = reportReason(body);
	const result = await env.DB.prepare(`INSERT INTO reports (id, work_id, reporter, reason, created_at)
	SELECT ?, id, ?, ?, ? FROM works WHERE id=? AND status='active' ON CONFLICT DO NOTHING`).bind(eventId, owner, reason, Date.now(), params.id).run();
	if (!result.meta.changes) error(409, '対象がないか、すでに通報済みです。');
	return json({ ok: true }, { status: 201 });
};
