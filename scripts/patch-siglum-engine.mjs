import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const compilerPath = path.join(rootDir, 'node_modules', '@siglum', 'engine', 'src', 'compiler.js');
const bundlesPath = path.join(rootDir, 'node_modules', '@siglum', 'engine', 'src', 'bundles.js');

const fallbackPattern =
  /if\s*\(\s*!workerUrl\s*\)\s*\{[\s\S]*?new URL\(\s*['"]\.\/worker\.js['"]\s*,\s*import\.meta\.url\s*\)[\s\S]*?URL\.createObjectURL\([^)]*\)\s*;?\s*\}/;

const bundleEncodingPattern =
  /const contentEncoding = response\.headers\.get\('Content-Encoding'\);\s*const format = contentEncoding === 'br' \? 'none' : 'gzip';/;

let patchedCount = 0;

if (fs.existsSync(compilerPath)) {
  const code = fs.readFileSync(compilerPath, 'utf8');
  if (fallbackPattern.test(code)) {
    const nextCode = code.replace(
      fallbackPattern,
      "if (!workerUrl) { throw new Error('workerUrl is required for offline execution'); }"
    );
    fs.writeFileSync(compilerPath, nextCode, 'utf8');
    patchedCount++;
  }
}

if (fs.existsSync(bundlesPath)) {
  const code = fs.readFileSync(bundlesPath, 'utf8');
  if (bundleEncodingPattern.test(code)) {
    const nextCode = code.replace(
      bundleEncodingPattern,
      "const contentEncoding = (response.headers.get('Content-Encoding') || '').trim().toLowerCase();\n        const format = (contentEncoding === 'br' || contentEncoding === 'gzip') ? 'none' : 'gzip';"
    );
    fs.writeFileSync(bundlesPath, nextCode, 'utf8');
    patchedCount++;
  }
}

console.log(`[patch-siglum] Verified @siglum/engine patches (${patchedCount} updated).`);
