#!/usr/bin/env node
/**
 * Moves files with `git mv` and rewrites every import that points to them.
 *
 * Usage: node scripts/move-files.js <map.json> [--dry]
 *   map.json: { "old/path.ts": "src/new/path.ts", "old/dir": "src/new/dir", ... }
 *
 * - Imports pointing at a moved file are rewritten to the '@/...' alias (src/).
 * - Relative imports inside moved files are recomputed for their new location.
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const DRY = process.argv.includes('--dry');
const mapFile = process.argv[2];
if (!mapFile) {
  console.error('usage: node scripts/move-files.js <map.json> [--dry]');
  process.exit(1);
}

const norm = p => path.resolve(ROOT, p).replace(/\\/g, '/');
const rel = p => path.relative(ROOT, p).replace(/\\/g, '/');

// keep in sync with babel.config.js / tsconfig.json
const ALIASES = {
  '@': 'src',
};
const EXTS = ['', '.ts', '.tsx', '.js', '.jsx', '.json', '.d.ts'];
const SKIP_DIRS = new Set(['node_modules', '.git', 'android', 'ios', 'vendor', 'build']);

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(tsx?|jsx?)$/.test(e.name)) out.push(p.replace(/\\/g, '/'));
  }
  return out;
}

function resolveFile(base) {
  for (const ext of EXTS) {
    const f = base + ext;
    if (fs.existsSync(f) && fs.statSync(f).isFile()) return f;
  }
  for (const ext of EXTS.slice(1)) {
    const f = base + '/index' + ext;
    if (fs.existsSync(f)) return f;
  }
  return null;
}

function specToBase(spec, fromFile) {
  if (spec.startsWith('.')) return norm(path.join(path.dirname(fromFile), spec));
  for (const [a, target] of Object.entries(ALIASES)) {
    if (spec === a || spec.startsWith(a + '/')) return norm(target + spec.slice(a.length));
  }
  // bare path from the project root (babel module-resolver `root: ['./']`), e.g. 'store/reducers'
  const first = spec.split('/')[0];
  if (fs.existsSync(path.join(ROOT, first)) && !fs.existsSync(path.join(ROOT, 'node_modules', first))) return norm(spec);
  return null; // package import
}

// ---- build move list (expand directories) ----
const map = JSON.parse(fs.readFileSync(mapFile, 'utf8'));
const moves = new Map(); // abs old file -> abs new file
for (const [from, to] of Object.entries(map)) {
  const absFrom = norm(from);
  if (!fs.existsSync(absFrom)) throw new Error('missing: ' + from);
  if (fs.statSync(absFrom).isDirectory()) {
    for (const f of walkAll(absFrom)) moves.set(f, norm(path.join(to, path.relative(absFrom, f))));
  } else moves.set(absFrom, norm(to));
}
function walkAll(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name).replace(/\\/g, '/');
    e.isDirectory() ? walkAll(p, out) : out.push(p);
  }
  return out;
}
// old dir -> new dir (for imports of a folder's index)
const dirMoves = new Map();
for (const [from, to] of Object.entries(map)) {
  if (fs.statSync(norm(from)).isDirectory()) dirMoves.set(norm(from), norm(to));
}

const toAlias = absNew => {
  const r = rel(absNew);
  return r.startsWith('src/') ? '@/' + r.slice(4) : null;
};
const stripExt = (p, keepExt) => (keepExt ? p : p.replace(/(\/index)?\.(d\.ts|tsx?|jsx?)$/, ''));

// ---- rewrite imports ----
const IMPORT_RE =
  /((?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+|\brequire\s*\(\s*|jest\.(?:mock|requireActual)\s*\(\s*)['"])([^'"\n]+)(['"])/g;

let changedFiles = 0;
for (const file of walk(ROOT)) {
  const newLoc = moves.get(file) || file;
  const src = fs.readFileSync(file, 'utf8');
  const out = src.replace(IMPORT_RE, (m, pre, spec, post) => {
    const base = specToBase(spec, file);
    if (!base) return m;
    const target = resolveFile(base);
    if (!target) return m;
    // keep extensions only for non-code assets (".Service" / ".Style" are name parts, not extensions)
    const hadExt = /\.(png|jpe?g|gif|webp|svg|json|ttf|otf|mp4|mp3|lottie)$/i.test(spec);
    const pointsToIndex = /\/index\.\w+$/.test(target) && !/\/index$/.test(spec);
    let newTarget = moves.get(target);
    if (!newTarget && pointsToIndex && dirMoves.has(path.dirname(target))) newTarget = moves.get(target);
    if (newTarget) {
      let p = toAlias(newTarget);
      if (!p) {
        p = path.relative(path.dirname(newLoc), newTarget).replace(/\\/g, '/');
        if (!p.startsWith('.')) p = './' + p;
      }
      p = stripExt(p, hadExt);
      if (pointsToIndex) p = p.replace(/\/index$/, '');
      return pre + p + post;
    }
    // unmoved target, but this file moved and import was relative -> recompute
    if (moves.has(file) && spec.startsWith('.')) {
      let p = path.relative(path.dirname(newLoc), target).replace(/\\/g, '/');
      if (!p.startsWith('.')) p = './' + p;
      p = stripExt(p, hadExt);
      if (pointsToIndex) p = p.replace(/\/index$/, '');
      return pre + p + post;
    }
    return m;
  });
  if (out !== src) {
    changedFiles++;
    if (!DRY) fs.writeFileSync(file, out);
  }
}

// ---- git mv ----
for (const [from, to] of moves) {
  console.log(`${rel(from)} -> ${rel(to)}`);
  if (DRY) continue;
  fs.mkdirSync(path.dirname(to), { recursive: true });
  try {
    execSync(`git mv "${rel(from)}" "${rel(to)}"`, { cwd: ROOT, stdio: 'pipe' });
  } catch {
    // e.g. git index has the file under a different letter case (Windows) -> plain rename, `git add -A` later
    fs.renameSync(from, to);
  }
}
console.log(`\n${moves.size} files moved, ${changedFiles} files had imports rewritten${DRY ? ' (dry run)' : ''}.`);
