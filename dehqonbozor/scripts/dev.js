// Runs backend + frontend together with one command: npm run dev
// Backend va frontendni bitta buyruq bilan ishga tushiradi
const { spawn } = require('node:child_process');

const APPS = [
  { name: 'api', color: '\x1b[32m', args: ['--prefix', 'backend', 'run', 'dev'] },
  { name: 'web', color: '\x1b[36m', args: ['--prefix', 'frontend', 'run', 'dev'] },
];

let stopping = false;
const children = [];

function shutdown(code) {
  if (stopping) return;
  stopping = true;
  for (const c of children) {
    if (c.exitCode !== null) continue;
    // On Windows, kill the whole process tree (npm → node)
    if (process.platform === 'win32') spawn('taskkill', ['/pid', String(c.pid), '/T', '/F']);
    else c.kill('SIGTERM');
  }
  setTimeout(() => process.exit(code), 800);
}

for (const { name, color, args } of APPS) {
  const prefix = `${color}[${name}]\x1b[0m `;
  // Keep colors unless the terminal asked for none (VS Code tasks set NO_COLOR)
  const env = process.env.NO_COLOR ? process.env : { ...process.env, FORCE_COLOR: '1' };
  const child = spawn('npm', args, { shell: true, env });

  const pipe = (stream, out) => {
    let buf = '';
    stream.on('data', (chunk) => {
      buf += chunk;
      const lines = buf.split(/\r?\n/);
      buf = lines.pop();
      for (const line of lines) out.write(prefix + line + '\n');
    });
  };
  pipe(child.stdout, process.stdout);
  pipe(child.stderr, process.stderr);

  child.on('exit', (code) => {
    if (!stopping) console.log(`${prefix}to'xtadi (code ${code}). Ikkinchisi ham to'xtatilmoqda...`);
    shutdown(code ?? 0);
  });
  children.push(child);
}

console.log('\x1b[1m🌱 DehqonBozor: API → http://localhost:5050  |  Sayt → http://localhost:5173  (to\'xtatish: Ctrl+C)\x1b[0m');
process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
