const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');

const app = express();
const METRO_PORT = 8082;
const PROXY_PORT = 5000;
const API_TARGET = 'https://cioeste.gamedata.com.br';

app.use('/api', createProxyMiddleware({
  target: API_TARGET,
  changeOrigin: true,
  secure: true,
  on: {
    error: (err, req, res) => {
      console.error('[proxy] API error:', err.message);
      res.status(502).json({ detail: 'Proxy error: ' + err.message });
    }
  }
}));

app.use('/media', createProxyMiddleware({
  target: API_TARGET,
  changeOrigin: true,
  secure: true
}));

app.use('/', createProxyMiddleware({
  target: `http://localhost:${METRO_PORT}`,
  changeOrigin: true,
  ws: true,
  on: {
    error: (err, req, res) => {
      console.error('[proxy] Metro error:', err.message);
      if (res && typeof res.status === 'function') {
        res.status(502).send('Metro bundler not ready yet, retrying...');
      }
    }
  }
}));

app.listen(PROXY_PORT, '0.0.0.0', () => {
  console.log(`[proxy] Listening on port ${PROXY_PORT}`);
  console.log(`[proxy] API  -> ${API_TARGET}`);
  console.log(`[proxy] App  -> http://localhost:${METRO_PORT}`);
});
