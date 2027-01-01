import { error } from '@sveltejs/kit';
import type { WorkInput } from '#lib/types.js';

function string(value: unknown, max: number, required = false) {
	if (typeof value !== 'string') error(400, '入力内容を確認してください。');
	const text = value.trim();
	if ((required && !text) || text.length > max) error(400, '入力文字数を確認してください。');
	return text;
}
export function workInput(body: Record<string, unknown>): WorkInput {
	let url: URL;
	try { url = new URL(string(body.url, 2048, true)); }
	catch { error(400, '有効な作品URLを入力してください。'); }
	if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) error(400, 'HTTP(S)の作品URLを入力してください。');
	if (body.category !== 'image' && body.category !== '3d') error(400, '作品種別を選択してください。');
	if (body.consent !== true) error(400, '権利と利用許可の確認が必要です。');
	return { url: url.href, title: string(body.title, 100, true), category: body.category, description: string(body.description, 500) };
}
export function reportReason(body: Record<string, unknown>) { return string(body.reason, 500, true); }
export function version(body: Record<string, unknown>) {
	if (typeof body.version !== 'number' || !Number.isInteger(body.version) || body.version < 1) error(400, 'ページを再読み込みしてください。');
	return body.version;
}

export function creatorName(body: Record<string, unknown>) { return string(body.name, 60, true); }
