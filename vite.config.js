import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import url from 'url'

// Vite plugin to run the Vercel-style api/reddit.js handler in dev mode
function localApiPlugin() {
  return {
    name: 'local-api-plugin',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        // Intercept requests to /api/reddit
        const reqUrl = url.parse(req.url, true);
        if (reqUrl.pathname === '/api/reddit') {
          try {
            // Mock req and res objects for the serverless function
            const mockReq = {
              query: reqUrl.query,
              headers: req.headers,
              method: req.method,
            };

            const mockRes = {
              statusCode: 200,
              headers: {},
              status(code) {
                this.statusCode = code;
                return this;
              },
              setHeader(name, value) {
                this.headers[name] = value;
                return this;
              },
              json(data) {
                res.writeHead(this.statusCode, {
                  ...this.headers,
                  'Content-Type': 'application/json',
                });
                res.end(JSON.stringify(data));
                return this;
              },
              send(data) {
                res.writeHead(this.statusCode, this.headers);
                res.end(data);
                return this;
              },
            };

            // Dynamically import the api handler
            const { default: handler } = await import('./api/reddit.js');
            await handler(mockReq, mockRes);
          } catch (error) {
            console.error('Error in local API handler:', error);
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Internal Server Error' }));
          }
          return;
        }
        next();
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), localApiPlugin()],
})
