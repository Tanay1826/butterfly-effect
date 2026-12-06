import path from 'node:path';
import { createButterflyApp } from './app';

const port = Number(process.env.PORT ?? 3001);
const host = process.env.HOST ?? '127.0.0.1';
const distDir = path.resolve(process.cwd(), 'dist');

const { app } = createButterflyApp({
  serveStaticDir: distDir,
});

app.listen(port, host, () => {
  console.log(`Butterfly Effect API server listening on http://${host}:${port}`);
});
