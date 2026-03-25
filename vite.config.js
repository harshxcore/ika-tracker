import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const blockberryApiKey = env.BLOCKBERRY_API_KEY || '';
  const supabaseUrl = env.SUPABASE_URL || 'https://qdofzkhkptxewewbkrio.supabase.co';
  const supabaseAnonKey = env.SUPABASE_ANON_KEY || '';

  return {
    server: {
      port: 3000,
      open: false,
      proxy: {
        '/api/blockberry': {
          target: 'https://api.blockberry.one',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api\/blockberry/, ''),
          secure: true,
          headers: blockberryApiKey
            ? {
                'x-api-key': blockberryApiKey,
              }
            : undefined,
        },
        '/api/ika-analytics': {
          target: supabaseUrl,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api\/ika-analytics/, ''),
          secure: true,
          headers: supabaseAnonKey
            ? {
                apikey: supabaseAnonKey,
                Authorization: `Bearer ${supabaseAnonKey}`,
              }
            : undefined,
        },
      },
    },
  };
});
