// npm run dev: chay song song server API (:3001) va website Long Son (Vite :5174).
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const processes = [
  spawn(process.execPath, [path.join(ROOT_DIR, 'server', 'index.js')], {
    cwd: ROOT_DIR,
    stdio: 'inherit',
  }),
  // Windows can shell de chay npm.cmd; truyen ca lenh thanh 1 chuoi (khong kem mang tham so).
  spawn('npm run dev', {
    cwd: path.join(ROOT_DIR, 'long-son-demo'),
    stdio: 'inherit',
    shell: true,
  }),
];

console.log('Website: http://localhost:5174  ·  Bản đồ số: http://localhost:5174/ban-do/');

function shutdown() {
  for (const child of processes) {
    if (!child.killed) child.kill('SIGTERM');
  }
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
