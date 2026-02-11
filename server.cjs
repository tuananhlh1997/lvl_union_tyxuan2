const express = require('express');
const cors = require('cors');
const { createProxyMiddleware } = require('http-proxy-middleware');
const path = require('path');
const compression = require('compression');
const fs = require('fs');
const http = require('http');
const https = require('https');
const net = require('net');


// Load environment variables for local dev
if (process.env.NODE_ENV !== 'production') {
    require('dotenv').config();
}

// Prometheus metrics setup
const client = require('prom-client');
const collectDefaultMetrics = client.collectDefaultMetrics;

// Create a Registry which registers the metrics
const register = new client.Registry();
collectDefaultMetrics({ register });

// Define custom metrics
const apiRequests = new client.Counter({
    name: 'api_requests_total',
    help: 'Total number of API requests',
    labelNames: ['method', 'path', 'status']
});

const activeUsers = new client.Gauge({
    name: 'active_users',
    help: 'Number of active sessions'
});

const errorCount = new client.Counter({
    name: 'error_count_total',
    help: 'Total number of errors',
    labelNames: ['type']
});

register.registerMetric(apiRequests);
register.registerMetric(activeUsers);
register.registerMetric(errorCount);

const app = express();
const PORT = process.env.PORT || 8080;
const HOST = process.env.HOST || '0.0.0.0';

// Backend URL từ biến môi trường (bắt buộc)
const BACKEND_URL = process.env.BACKEND_URL;
if (!BACKEND_URL) {
    console.error('[Error] BACKEND_URL environment variable is required!');
    console.error('Please set BACKEND_URL in ecosystem.config.cjs or environment');
    process.exit(1);
}
console.log(`[Config] Proxying API to: ${BACKEND_URL}`);

// Enable CORS
app.use(cors());
// app.use(express.json()); // MOVED: Body parser must be after proxy to avoid consuming streams


// Metrics endpoint
app.get('/metrics', async (req, res) => {
    res.setHeader('Content-Type', register.contentType);
    res.end(await register.metrics());
});

// ============ END METRICS ============

// Enable gzip compression
app.use(compression());

// ============ CLIENT IP ENDPOINT ============
// Endpoint để lấy IP client trực tiếp từ Express (không qua backend)
app.get('/api/client-ip', (req, res) => {
    const clientIp = req.headers['x-forwarded-for']
        || req.socket?.remoteAddress
        || req.ip
        || 'unknown';

    // Clean up IPv6 prefix if present (::ffff:192.168.1.1 -> 192.168.1.1)
    const cleanIp = clientIp.toString().replace(/^::ffff:/, '').split(',')[0].trim();

    console.log(`[Client IP] Request from: ${cleanIp}`);
    res.json({ data: cleanIp, success: true });
});

// ============ SERVER INFO ENDPOINT (Admin Only) ============
// Endpoint để hiển thị thông tin server cho admin
app.get('/api/server-info', (req, res) => {
    res.json({
        success: true,
        data: {
            backendUrl: BACKEND_URL,
            environment: process.env.NODE_ENV || 'development',
            serverPort: PORT,
            serverTime: new Date().toISOString()
        }
    });
});

// Proxy requests for Auth Server (Login/Refresh) - sử dụng BACKEND_URL
app.use('/api/auth-server', createProxyMiddleware({
    target: BACKEND_URL, // Dùng cùng backend URL (prod: 60.13:7777, dev: 61.94:3333)
    changeOrigin: true,
    secure: false, // Cho phép self-signed certificate
    pathRewrite: (path, req) => {
        return '/api/auth-server' + path;
    },

    onProxyReq: (proxyReq, req, res) => {
        console.log(`[AuthProxy] ${req.method} ${req.originalUrl} -> ${BACKEND_URL}${proxyReq.path}`);
    },
    onError: (err, req, res) => {
        console.error('[AuthProxy Error]', err);
        res.status(500).send('Auth Proxy Error');
    }
}));

// Proxy requests starting with /api to backend
app.use('/api', createProxyMiddleware({

    target: BACKEND_URL,
    changeOrigin: true,
    secure: false, // Allow self-signed certs on backend
    pathRewrite: (path, req) => {
        // Express đã strip prefix '/api' khỏi req.url
        // Chúng ta cần thêm lại '/api' khi gửi tới backend
        return '/api' + path;
    },
    onProxyReq: (proxyReq, req, res) => {
        // Forward client IP to backend
        const clientIp = req.headers['x-forwarded-for']
            || req.socket?.remoteAddress
            || req.ip
            || 'unknown';

        // Clean up IPv6 prefix if present (::ffff:192.168.1.1 -> 192.168.1.1)
        const cleanIp = clientIp.replace(/^::ffff:/, '');

        proxyReq.setHeader('X-Forwarded-For', cleanIp);
        proxyReq.setHeader('X-Real-IP', cleanIp);

        const targetPath = proxyReq.path;
        console.log(`[Proxy] ${req.method} ${req.originalUrl} -> ${BACKEND_URL}${targetPath} (Client: ${cleanIp})`);
    },
    onError: (err, req, res) => {
        errorCount.inc();
        console.error('[Proxy Error]', err);
        res.status(500).send('Proxy Error');
    }
}));


// Enable JSON body support for internal APIs (Must be AFTER proxy)
app.use(express.json());

// ============ INTERNAL RELOAD ENDPOINT ============
// Endpoint này được gọi bởi deploy script để trigger PM2 restart
app.post('/internal/reload', (req, res) => {
    console.log('[Internal] Reload requested via API');
    res.json({ success: true, message: 'Server reloading...' });
    // Delay để response được gửi trước khi exit
    setTimeout(() => {
        console.log('[Internal] Exiting process for PM2 restart...');
        process.exit(0); // PM2 sẽ tự động restart process
    }, 500);
});

// ============ VERSION MANAGEMENT APIs ============
const VERSIONS_DIR = path.join(__dirname, 'versions');
const DIST_DIR = path.join(__dirname, 'dist');

// API: Lấy danh sách tất cả versions đã backup
app.get('/version-api/list', (req, res) => {
    try {
        console.log(`[Version API] Checking versions in: ${VERSIONS_DIR}`);

        if (!fs.existsSync(VERSIONS_DIR)) {
            console.log('[Version API] Versions directory does not exist or is not readable');
            // Check parent dir
            console.log(`[Version API] Parent dir content:`, fs.readdirSync(__dirname));
            return res.json({ success: true, versions: [], currentVersion: null });
        }

        const files = fs.readdirSync(VERSIONS_DIR);
        console.log(`[Version API] Found files in versions dir: ${JSON.stringify(files)}`);

        const versions = files
            .filter(dir => dir.startsWith('v'))
            .map(dir => {
                const versionPath = path.join(VERSIONS_DIR, dir, 'version.json');
                let versionInfo = { version: dir.replace('v', '') };

                if (fs.existsSync(versionPath)) {
                    try {
                        const data = JSON.parse(fs.readFileSync(versionPath, 'utf8'));
                        versionInfo = { ...versionInfo, ...data };
                    } catch (e) {
                        console.error(`[Version API] Error reading version.json for ${dir}:`, e);
                    }
                } else {
                    console.log(`[Version API] version.json not found for ${dir} at ${versionPath}`);
                }

                // Lấy thời gian tạo thư mục
                try {
                    const stats = fs.statSync(path.join(VERSIONS_DIR, dir));
                    versionInfo.backupDate = stats.mtime.toISOString();
                    versionInfo.folder = dir;
                } catch (e) {
                    console.error(`[Version API] Error getting stats for ${dir}:`, e);
                }

                return versionInfo;
            })
            .sort((a, b) => b.version.localeCompare(a.version, undefined, { numeric: true }));

        console.log(`[Version API] Returning ${versions.length} versions`);

        // Lấy version hiện tại
        let currentVersion = null;
        const currentVersionPath = path.join(DIST_DIR, 'version.json');
        if (fs.existsSync(currentVersionPath)) {
            try {
                currentVersion = JSON.parse(fs.readFileSync(currentVersionPath, 'utf8'));
                console.log(`[Version API] Current version loaded: ${currentVersion.version}`);
            } catch (e) {
                console.error('[Version API] Error reading current version.json:', e);
            }
        } else {
            console.log(`[Version API] Current version.json not found at ${currentVersionPath}`);
        }

        res.json({ success: true, versions, currentVersion });
    } catch (error) {
        console.error('[Version API Error]', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// API: Rollback về version cũ
app.post('/version-api/rollback', (req, res) => {
    try {
        const { version } = req.body;
        if (!version) {
            return res.status(400).json({ success: false, error: 'Version is required' });
        }

        const versionFolder = version.startsWith('v') ? version : `v${version}`;
        const sourcePath = path.join(VERSIONS_DIR, versionFolder);

        if (!fs.existsSync(sourcePath)) {
            return res.status(404).json({ success: false, error: 'Version not found' });
        }

        // Backup current dist trước khi rollback
        const currentVersionPath = path.join(DIST_DIR, 'version.json');
        if (fs.existsSync(currentVersionPath)) {
            try {
                const current = JSON.parse(fs.readFileSync(currentVersionPath, 'utf8'));
                const backupDir = path.join(VERSIONS_DIR, `v${current.version}`);
                if (!fs.existsSync(backupDir)) {
                    // Using cpSync (Node 16.7+) or fallback
                    if (fs.cpSync) {
                        fs.cpSync(DIST_DIR, backupDir, { recursive: true });
                    } else {
                        // Simple fallback for older nodes if needed, but we assume modern node
                        console.warn('[Rollback] fs.cpSync not available, skipping backup');
                    }
                    console.log(`[Rollback] Backed up current v${current.version} before rollback`);
                }
            } catch (e) {
                console.error('[Rollback] Failed to backup current:', e);
            }
        }

        // Xóa dist hiện tại
        fs.rmSync(DIST_DIR, { recursive: true, force: true });

        // Copy version cũ vào dist
        fs.cpSync(sourcePath, DIST_DIR, { recursive: true });

        console.log(`[Rollback] Rolled back to ${versionFolder}`);
        res.json({ success: true, message: `Rolled back to ${versionFolder}` });
    } catch (error) {
        console.error('[Rollback Error]', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// API: Xóa version backup
app.delete('/version-api/delete/:version', (req, res) => {
    try {
        const { version } = req.params;
        const versionFolder = version.startsWith('v') ? version : `v${version}`;
        const versionPath = path.join(VERSIONS_DIR, versionFolder);

        if (!fs.existsSync(versionPath)) {
            return res.status(404).json({ success: false, error: 'Version not found' });
        }

        fs.rmSync(versionPath, { recursive: true, force: true });
        console.log(`[Version] Deleted ${versionFolder}`);
        res.json({ success: true, message: `Deleted ${versionFolder}` });
    } catch (error) {
        console.error('[Delete Version Error]', error);
        res.status(500).json({ success: false, error: error.message });
    }
});
// ============ END VERSION MANAGEMENT ============

// Security headers
app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    // res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains'); // DISABLED: Only for HTTPS

    // Vary header cho proper caching
    res.setHeader('Vary', 'Accept-Encoding');
    next();
});

// Serve static files from 'dist' folder
app.use(express.static('dist', {
    etag: true,
    lastModified: true,
    setHeaders: (res, path) => {
        // Cache control cho static assets
        if (path.endsWith('.html')) {
            // HTML không cache hoặc cache ngắn
            res.setHeader('Cache-Control', 'no-cache');
        } else if (path.match(/\.(js|css|png|jpg|jpeg|gif|ico|svg)$/)) {
            // Assets có hash tên file nên cache lâu dài
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        }
    }
}));

// Handle SPA routing: serve index.html for all non-API requests
app.get(/.*/, (req, res) => {
    // Nếu request không phải API và không phải static file (đã handle ở trên), trả về index.html
    if (req.accepts('html')) {
        res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    } else {
        res.status(404).send('Not Found');
    }
});

// ============ SERVER STARTUP ============
const PROD_PORT = process.env.PORT || 8386;

// Check for certificates
const keyPath = path.join(__dirname, 'certs', 'server.key');
const certPath = path.join(__dirname, 'certs', 'server.crt');

if (fs.existsSync(keyPath) && fs.existsSync(certPath)) {
    // Start HTTPS Server on PROD_PORT (8386)
    try {
        const privateKey = fs.readFileSync(keyPath, 'utf8');
        const certificate = fs.readFileSync(certPath, 'utf8');
        const credentials = { key: privateKey, cert: certificate };

        // Create HTTPS server (but don't listen yet if we use protocol sniffing)
        const httpsServer = https.createServer(credentials, app);

        if (process.env.NODE_ENV === 'production') {
            // Production: Force HTTP -> HTTPS redirect on the same port
            // We use a TCP server to inspect the first byte of the connection
            const proxyServer = net.createServer((socket) => {
                socket.once('data', (buffer) => {
                    socket.pause();

                    // Check for TLS Handshake (Byte 0x16 = 22)
                    if (buffer && buffer[0] === 22) {
                        // It is HTTPS traffic: Forward to HTTPS server
                        socket.unshift(buffer);
                        httpsServer.emit('connection', socket);
                        // Resume socket on next tick to ensure data flow
                        process.nextTick(() => socket.resume());
                    } else {
                        // It is likely HTTP traffic: Redirect
                        try {
                            const str = buffer.toString('utf8');
                            // Extract Host header
                            const matchHost = str.match(/Host:\s*([^\r\n]+)/i);
                            const hostHeader = matchHost ? matchHost[1] : `${HOST}:${PROD_PORT}`;

                            // Extract URL Path
                            const matchPath = str.match(/^[A-Z]+\s+([^\s]+)\s+HTTP/);
                            const reqPath = matchPath ? matchPath[1] : '/';

                            const redirectUrl = `https://${hostHeader}${reqPath}`;

                            // Send 301 Redirect
                            const response = `HTTP/1.1 301 Moved Permanently\r\n` +
                                `Location: ${redirectUrl}\r\n` +
                                `Content-Type: text/html\r\n` +
                                `Connection: close\r\n` +
                                `\r\n` +
                                `<html><body><h1>Moved Permanently</h1><p>Redirecting to <a href="${redirectUrl}">${redirectUrl}</a></p></body></html>`;

                            socket.end(response);
                        } catch (err) {
                            socket.end();
                        }
                    }
                });

                socket.on('error', (err) => {
                    // Ignore common connection errors
                    if (err.code !== 'ECONNRESET') {
                        console.error('[TCP Proxy Error]', err);
                    }
                });
            });

            proxyServer.listen(PROD_PORT, HOST, () => {
                console.log(`[Dual-Stack] Server running on https://${HOST}:${PROD_PORT} (Auto-redirect from HTTP)`);
            });

        } else {
            // Development/Other: Standard HTTPS Listener
            httpsServer.listen(PROD_PORT, HOST, () => {
                console.log(`[HTTPS] Server running on https://${HOST}:${PROD_PORT}`);
            });
        }

    } catch (e) {
        console.error('[HTTPS] Failed to start HTTPS server, falling back to HTTP:', e.message);
        // Fallback to HTTP
        const httpServer = http.createServer(app);
        httpServer.listen(PROD_PORT, HOST, () => {
            console.log(`[HTTP] Server running on http://${HOST}:${PROD_PORT} (Fallback)`);
        });
    }
} else {
    // Start HTTP Server on PROD_PORT (8386) - No certs found
    console.log('[HTTPS] No certificates found in ./certs/. Starting HTTP server.');
    const httpServer = http.createServer(app);
    httpServer.listen(PROD_PORT, HOST, () => {
        console.log(`[HTTP] Server running on http://${HOST}:${PROD_PORT}`);
    });
}

console.log(`Environment: ${process.env.NODE_ENV}`);

