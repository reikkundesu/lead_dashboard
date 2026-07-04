const fs = require('fs');
const path = require('path');

const pairs = [
  ['backend/.env.example', 'backend/.env'],
  ['frontend/.env.example', 'frontend/.env'],
];

for (const [example, target] of pairs) {
  const sourcePath = path.resolve(__dirname, '..', example);
  const targetPath = path.resolve(__dirname, '..', target);

  if (!fs.existsSync(sourcePath)) {
    console.warn(`Missing ${example}`);
    continue;
  }

  if (fs.existsSync(targetPath)) {
    console.log(`${target} already exists. Skipping.`);
    continue;
  }

  fs.copyFileSync(sourcePath, targetPath);
  console.log(`Created ${target}`);
}
