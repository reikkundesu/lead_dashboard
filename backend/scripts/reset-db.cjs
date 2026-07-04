const { spawnSync } = require('node:child_process');

console.log('Resetting PostgreSQL database with Prisma Migrate...');
const result = spawnSync('npx', ['prisma', 'migrate', 'reset', '--force'], {
  stdio: 'inherit',
  shell: process.platform === 'win32',
});

process.exit(result.status ?? 1);
