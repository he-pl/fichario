// Configuração do Vite: o proxy encaminha /api para o servidor Express (porta 3001), evitando CORS no navegador.

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Plugin que permite ao Vite entender arquivos JSX
  plugins: [react()],
  server: {
    proxy: {
      // Chamadas que começam com /api são repassadas ao servidor Express
      '/api': 'http://localhost:3001',
    },
  },
});
