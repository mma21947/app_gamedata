const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');

const app = express();
const METRO_PORT = 8082;
const PROXY_PORT = 5000;
const API_TARGET = 'https://cioeste.gamedata.com.br';

const STRIP_HEADERS = ['x-forwarded-for', 'x-forwarded-host', 'x-forwarded-proto', 'x-real-ip', 'origin', 'referer'];

app.use(createProxyMiddleware({
  pathFilter: ['/api', '/media'],
  target: API_TARGET,
  changeOrigin: true,
  secure: true,
  xfwd: false,
  on: {
    proxyReq: (proxyReq) => {
      STRIP_HEADERS.forEach(h => proxyReq.removeHeader(h));
      proxyReq.setHeader('Host', 'cioeste.gamedata.com.br');
    },
    error: (err, req, res) => {
      console.error('[proxy] API error:', err.message);
      res.status(502).json({ detail: 'Proxy error: ' + err.message });
    }
  }
}));

app.use('/', createProxyMiddleware({
  target: `http://localhost:${METRO_PORT}`,
  changeOrigin: true,
  ws: true,
  on: {
    error: (err, req, res) => {
      if (res && typeof res.status === 'function') {
        res.status(502).send('Metro bundler not ready yet...');
      }
    }
  }
}));

app.listen(PROXY_PORT, '0.0.0.0', () => {
  console.log(`[proxy] Listening on :${PROXY_PORT}`);
  console.log(`[proxy] /api  -> ${API_TARGET}`);
  console.log(`[proxy] /*    -> http://localhost:${METRO_PORT}`);
});
