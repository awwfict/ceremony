import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    allowedHosts: ['5173-idba56i4qcpfblln0czhz-a3035569.us5.manus.computer'],
  },
});
