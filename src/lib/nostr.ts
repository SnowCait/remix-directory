import { getToken } from 'nostr-tools/nip98';

export async function signedRequest(path: string, method: string, body: Record<string, unknown>, owner: string) {
	const signer = window.nostr;
	if (!signer) throw new Error('Nostr対応の署名拡張機能が必要です。');
	const url = new URL(path, window.location.origin).href;
	const token = await getToken(url, method, async event => {
		const signed = await signer.signEvent(event);
		if (signed.pubkey !== owner) throw new Error('ログイン中の公開鍵が変わりました。再接続してください。');
		return signed;
	}, true, body);
	const response = await fetch(url, { method, headers: { 'Authorization': token, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
	if (!response.ok) {
		const data = await response.json().catch(() => null) as {message?: string} | null;
		throw new Error(data?.message ?? '操作できませんでした。もう一度お試しください。');
	}
	return response.json();
}
