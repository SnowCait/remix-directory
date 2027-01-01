import { bindings, defineConfig } from 'cf/config';

// Set the actual database ID before deploying; the placeholder is used only locally.
export default defineConfig({
	worker: {
		name: 'remix-directory',
		compatibilityDate: '2026-12-17',
		env: {
			DB: bindings.d1({ name: 'remix-directory', id: '00000000-0000-0000-0000-000000000000' })
		}
	}
});
