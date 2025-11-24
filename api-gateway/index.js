const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const app = express();
const PORT = 8080;

// Configuration for service routing
const routes = {
    '/orders': { target: 'http://orders-service:3003' },
    '/products': { target: 'http://products-service:3001' },
    '/users': { target: 'http://users-service:3002' },
    '/auth': { target: 'http://auth-service:3004' },
};

app.use(express.json());

// Proxy setup
for (const [route, config] of Object.entries(routes)) {
    app.use(route, createProxyMiddleware({ 
        target: config.target, 
        changeOrigin: true,
        // Rewrites /orders/create to /create on the target service
        pathRewrite: { [`^${route}`]: '' }, 
        onProxyReq: (proxyReq, req) => {
            console.log(`[Proxy] Routing ${req.method} ${req.url} to: ${config.target}`);
        }
    }));
}

app.get('/', (req, res) => {
    res.send('API Gateway is up!');
});

app.listen(PORT, () => console.log(`API Gateway listening on port ${PORT}`));