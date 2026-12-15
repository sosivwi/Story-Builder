'use strict';

const fs = require('fs');
const path = require('path');

const PUBLIC_DIR = path.join(__dirname, 'public');
const DIST_DIR = path.join(__dirname, 'dist');

const FORBIDDEN_PATTERNS = [
  { label: '127.0.0.1 literal', regex: /127\.0\.0\.1/ },
  { label: 'localhost literal', regex: /localhost/i },
  { label: 'Windows user path', regex: /C:\\Users\\/i },
  { label: 'Local workspace saved/ path', regex: /questionnaire\/saved\//i }
];

function buildStaticBundle() {
  fs.rmSync(DIST_DIR, { recursive: true, force: true });
  fs.mkdirSync(DIST_DIR, { recursive: true });

  const entries = fs.readdirSync(PUBLIC_DIR, { withFileTypes: true });
  const copied = [];

  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const srcPath = path.join(PUBLIC_DIR, entry.name);
    const destPath = path.join(DIST_DIR, entry.name);
    const content = fs.readFileSync(srcPath);

    const ext = path.extname(entry.name).toLowerCase();
    if (['.html', '.css', '.js', '.json'].includes(ext)) {
      const text = content.toString('utf8');
      for (const rule of FORBIDDEN_PATTERNS) {
        if (rule.regex.test(text)) {
          throw new Error(`Forbidden reference (${rule.label}) found in ${entry.name}`);
        }
      }
    }

    fs.writeFileSync(destPath, content);
    copied.push({ file: entry.name, bytes: content.length });
  }

  return { distDir: DIST_DIR, files: copied };
}

if (require.main === module) {
  const result = buildStaticBundle();
  console.log(`Built standalone static bundle in ${result.distDir}:`);
  for (const item of result.files) {
    console.log(`  - ${item.file} (${item.bytes} bytes)`);
  }
}

module.exports = { buildStaticBundle };
