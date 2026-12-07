import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // The Supabase keys in .env.local use the NEXT_PUBLIC_ prefix; expose that
  // namespace alongside VITE_ so the browser client can read them. The
  // SUPABASE_SERVICE_ROLE_KEY has no public prefix and never reaches the bundle.
  envPrefix: ['VITE_', 'NEXT_PUBLIC_'],
  server: { host: '127.0.0.1', port: 5173 },
});
