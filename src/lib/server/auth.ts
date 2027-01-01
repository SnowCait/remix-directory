import { error } from '@sveltejs/kit';
import { unpackEventFromToken, validateEvent } from 'nostr-tools/nip98';

// Mutations are individually signed; the server never receives a private key or uses a relay.
export async function signedBody(request: Request) {
	const token = request.headers.get('Authorization');
	if (!token?.startsWith('Nostr ')) error(401, 'Nostrの署名が必要です。');
	try {
		const body: unknown = await request.json();
		if (!body || typeof body !== 'object' || Array.isArray(body) || Object.keys(body).length === 0) throw new Error();
		const event = await unpackEventFromToken(token);
		if (!await validateEvent(event, request.url, request.method, body)) throw new Error();
		return { owner: event.pubkey, eventId: event.id, body: body as Record<string, unknown> };
	} catch {
		error(401, '署名またはリクエストが無効です。');
	}
}
