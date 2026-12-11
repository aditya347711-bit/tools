import { execSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const env = {
  ...process.env,
  NEXT_OUTPUT_EXPORT: '1'
};

execSync('node scripts/stage-pdfjs-assets.mjs', { cwd: rootDir, env, stdio: 'inherit' });
execSync('node scripts/stage-tex-assets.mjs --best-effort', { cwd: rootDir, env, stdio: 'inherit' });
execSync('node scripts/patch-siglum-engine.mjs', { cwd: rootDir, env, stdio: 'inherit' });
execSync('npx next build', { cwd: rootDir, env, stdio: 'inherit' });
execSync('node scripts/postbuild-export.mjs', { cwd: rootDir, env, stdio: 'inherit' });
