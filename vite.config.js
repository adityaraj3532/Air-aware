import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';
import chatPlugin from './server/chatPlugin.js';

const root = fileURLToPath(new URL('.', import.meta.url));

// Some networks (e.g. college Wi-Fi) only allow internet access through a proxy set in HTTPS_PROXY.
// Node's fetch ignores that variable, so route the dev server's outgoing requests through it.
// Production (Render) has no proxy, so this does nothing there.
function windowsProxy() {
  if (process.platform !== 'win32') return '';
  try {
    const key = 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Internet Settings';
    const q = (name) => execSync(`reg query "${key}" /v ${name}`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    if (!/ProxyEnable\s+REG_DWORD\s+0x1/.test(q('ProxyEnable'))) return '';
    const server = (q('ProxyServer').match(/ProxyServer\s+REG_SZ\s+(\S+)/) || [])[1] || '';
    // "host:port" or "http=host:port;https=host:port"
    const https = (server.match(/https=([^;]+)/) || [])[1] || (server.includes('=') ? '' : server);
    return https ? `http://${https.replace(/^https?:\/\//, '')}` : '';
  } catch {
    return '';
  }
}

const proxy = process.env.HTTPS_PROXY || process.env.https_proxy || process.env.HTTP_PROXY || process.env.http_proxy || windowsProxy();
if (proxy) {
  try {
    const { ProxyAgent, setGlobalDispatcher } = await import('undici');
    setGlobalDispatcher(new ProxyAgent(proxy));
    console.log(`[proxy] outgoing API requests go through ${proxy}`);
  } catch (e) {
    console.warn('[proxy] HTTPS_PROXY is set but proxy support failed to load:', e.message);
  }
}

export default defineConfig(({ mode }) => {
  // '' prefix: load ANTHROPIC_API_KEY server-side only (not exposed to the browser bundle)
  const env = loadEnv(mode, root, '');
  return { plugins: [react(), chatPlugin(env)] };
});
