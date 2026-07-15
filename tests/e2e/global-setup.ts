import fs from 'node:fs';
import path from 'node:path';

export default async function globalSetup() {
  const dirs = [
    'docs/visual-review/navigation',
    'docs/visual-review',
    'test-results/playwright',
  ];
  for (const dir of dirs) {
    fs.mkdirSync(path.join(process.cwd(), dir), { recursive: true });
  }
}
