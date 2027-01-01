import { env } from 'cloudflare:workers';
import { error, json } from '@sveltejs/kit';
import { signedBody } from '#lib/server/auth.js';
import { version, workInput } from '#lib/server/works.js';
import type { RequestHandler } from './$types';

export const PUT: RequestHandler = async ({ request, params }) => {
	const { owner, body } = await signedBody(request);
	const work = workInput(body);
	const result = await env.DB.prepare(`UPDATE OR IGNORE works SET url=?, title=?, category=?, description=?, updated_at=?, version=version+1
	WHERE id=? AND owner=? AND status='active' AND version=?`).bind(work.url, work.title, work.category, work.description, Date.now(), params.id, owner, version(body)).run();
	if (!result.meta.changes) error(409, '編集できません。登録者または更新状態を確認してください。');
	return json({ ok: true });
};
export const DELETE: RequestHandler = async ({ request, params }) => {
	const { owner, body } = await signedBody(request);
	const result = await env.DB.prepare(`UPDATE works SET status='withdrawn', updated_at=?, version=version+1 WHERE id=? AND owner=? AND status='active' AND version=?`).bind(Date.now(), params.id, owner, version(body)).run();
	if (!result.meta.changes) error(409, '取り下げできません。登録者または更新状態を確認してください。');
	return json({ ok: true });
};
