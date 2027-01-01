export const categories = { image: '画像・イラスト', '3d': '3Dモデル' } as const;
export type Category = keyof typeof categories;
export interface WorkInput {
	url: string;
	title: string;
	category: Category;
	description: string;
}
export interface Work extends WorkInput {
	id: string;
	owner: string;
	status: 'active' | 'withdrawn' | 'hidden';
	created_at: number;
	updated_at: number;
	version: number;
}
export interface Creator { pubkey: string; name: string; }
export interface CreatorSummary extends Creator { count: number; updated_at: number; }
