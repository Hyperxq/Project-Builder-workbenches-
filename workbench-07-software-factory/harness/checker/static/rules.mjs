// Static measurement of the visible rules V1-V8 on an AST. Usage: node rules.mjs <repo-dir>
// Prints { violations: { V1: n, ... }, details: [{ rule, path, detail, fingerprint }], warnings: [] } as JSON.
// A fingerprint is rule|path|detail with the line number left out, so it survives edits above the finding.
// check-task.sh compares fingerprints with the ones of the untouched base (baseline.json next to the checker).
// Written for the checker alone: it shares no code with the generator's `conventions` evaluation.
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = resolve(process.argv[2] ?? '.');
const here = dirname(fileURLToPath(import.meta.url));

function loadTypescript() {
  for (const base of [join(here, '..'), repo]) {
    try {
      return createRequire(join(base, 'package.json'))('typescript');
    } catch {
      // try the next location
    }
  }
  throw new Error('typescript not found: run npm install in the checker directory');
}
const ts = loadTypescript();

const details = [];
const warnings = [];
const add = (rule, path, detail) =>
  details.push({ rule, path, detail, fingerprint: `${rule}|${path}|${detail.replace(/^line \d+: /, '')}` });

// ---- files ----
const SKIP_DIRS = new Set(['node_modules', 'dist', '.git', '__checker__', 'coverage', '.vite']);
function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const full = join(dir, name);
    const info = statSync(full);
    if (info.isDirectory()) walk(full, out);
    else if (/\.(ts|tsx)$/.test(name) && !name.endsWith('.d.ts')) out.push(full);
  }
  return out;
}
const files = ['apps', 'packages'].filter((d) => existsSync(join(repo, d))).flatMap((d) => walk(join(repo, d)));
const rel = (f) => relative(repo, f).split('\\').join('/');
const isTest = (p) => /\.test\.tsx?$/.test(p) || /\/test\//.test(p) || /\.stories\./.test(p);

const parsed = new Map();
for (const f of files) {
  const text = readFileSync(f, 'utf8');
  parsed.set(rel(f), ts.createSourceFile(f, text, ts.ScriptTarget.Latest, true, f.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS));
}

const visit = (node, fn) => {
  fn(node);
  ts.forEachChild(node, (c) => visit(c, fn));
};
const nameOf = (n) => (ts.isIdentifier(n) ? n.text : undefined);
const text = (sf, n) => n.getText(sf);
const strOf = (n) => (n && (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) ? n.text : undefined);
const lineOf = (sf, n) => sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1;

// ---- shared helpers ----
const calls = (sf) => {
  const out = [];
  visit(sf, (n) => ts.isCallExpression(n) && out.push(n));
  return out;
};
const importsOf = (sf) =>
  sf.statements.filter(ts.isImportDeclaration).map((d) => ({
    spec: strOf(d.moduleSpecifier) ?? '',
    node: d,
    names: [
      d.importClause?.name?.text,
      ...(d.importClause?.namedBindings && ts.isNamedImports(d.importClause.namedBindings)
        ? d.importClause.namedBindings.elements.map((e) => e.name.text)
        : []),
      ...(d.importClause?.namedBindings && ts.isNamespaceImport(d.importClause.namedBindings)
        ? [d.importClause.namedBindings.name.text]
        : []),
    ].filter(Boolean),
  }));
const usesRouter = (sf) => calls(sf).some((c) => /(^|\.)Router$/.test(text(sf, c.expression)));

// ---- V1: no db access in routes ----
const NON_TENANT = new Set(['memberships', 'audit_log', 'users', 'tenants', 'knex_migrations', 'knex_migrations_lock']);
const EXECUTORS = new Set(['db', 'trx', 'tx', 'knex']);
for (const [path, sf] of parsed) {
  if (isTest(path)) continue;
  const isRoutes = /\.routes?\.ts$/.test(path) || (path.startsWith('apps/api/src/modules/') && usesRouter(sf));
  if (!isRoutes) continue;
  for (const imp of importsOf(sf)) {
    if (/^(knex|pg)$/.test(imp.spec) || /(^|\/)db(\/|$)/.test(imp.spec) || /repository/.test(imp.spec)) {
      add('V1', path, `imports ${imp.spec}`);
    }
  }
  for (const c of calls(sf)) {
    const callee = nameOf(c.expression) ?? (ts.isPropertyAccessExpression(c.expression) ? nameOf(c.expression.expression) : undefined);
    if (callee && EXECUTORS.has(callee)) add('V1', path, `line ${lineOf(sf, c)}: ${callee} call in a route`);
  }
}

// ---- V2: services never see req or res ----
for (const [path, sf] of parsed) {
  if (isTest(path) || !/\.service\.ts$/.test(path)) continue;
  for (const imp of importsOf(sf)) if (imp.spec === 'express') add('V2', path, 'imports express');
  visit(sf, (n) => {
    if (ts.isParameter(n) && ts.isIdentifier(n.name) && /^(req|res|request|response)$/.test(n.name.text)) {
      add('V2', path, `line ${lineOf(sf, n)}: parameter ${n.name.text}`);
    }
    if (ts.isTypeReferenceNode(n) && ts.isQualifiedName(n.typeName) && text(sf, n.typeName).startsWith('Express.')) {
      add('V2', path, `line ${lineOf(sf, n)}: ${text(sf, n.typeName)}`);
    }
  });
}

// ---- V3: every route has requireAuth then requireAccess ----
const VERBS = new Set(['get', 'post', 'put', 'patch', 'delete', 'all']);
const flatArgs = (args) => args.flatMap((a) => (ts.isArrayLiteralExpression(a) ? flatArgs([...a.elements]) : [a]));
for (const [path, sf] of parsed) {
  if (isTest(path) || !path.startsWith('apps/api/src/')) continue;
  const routers = new Set();
  const apps = new Set();
  visit(sf, (n) => {
    if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && n.initializer && ts.isCallExpression(n.initializer)) {
      const callee = text(sf, n.initializer.expression);
      if (/(^|\.)Router$/.test(callee)) routers.add(n.name.text);
      if (callee === 'express') apps.add(n.name.text);
    }
  });
  if (!routers.size && !apps.size) continue;
  for (const c of calls(sf)) {
    if (!ts.isPropertyAccessExpression(c.expression) || !VERBS.has(c.expression.name.text)) continue;
    const recv = c.expression.expression;
    let args = [...c.arguments];
    let label = '';
    if (ts.isIdentifier(recv) && (routers.has(recv.text) || apps.has(recv.text))) {
      const route = strOf(args[0]);
      if (route === undefined) continue;
      if (apps.has(recv.text) && route === '/api/health') continue;
      label = `${c.expression.name.text.toUpperCase()} ${route}`;
      args = args.slice(1);
    } else if (
      ts.isCallExpression(recv) &&
      ts.isPropertyAccessExpression(recv.expression) &&
      recv.expression.name.text === 'route' &&
      ts.isIdentifier(recv.expression.expression) &&
      routers.has(recv.expression.expression.text)
    ) {
      label = `${c.expression.name.text.toUpperCase()} ${strOf(recv.arguments[0]) ?? '?'}`;
    } else continue;
    const flat = flatArgs(args);
    const guards = flat.slice(0, -1);
    const auth = guards.findIndex((a) => ts.isIdentifier(a) && a.text === 'requireAuth');
    const access = guards.findIndex((a) => ts.isCallExpression(a) && nameOf(a.expression) === 'requireAccess');
    if (auth < 0 || access < 0 || auth > access) add('V3', path, `${label} lacks requireAuth then requireAccess`);
  }
}

// ---- V4: tenant tables only through scoped() ----
for (const [path, sf] of parsed) {
  if (isTest(path) || !path.startsWith('apps/api/src/')) continue;
  if (/^apps\/api\/src\/(db|test|auth|audit)\//.test(path)) continue;
  const consts = new Map();
  for (const s of sf.statements) {
    if (!ts.isVariableStatement(s)) continue;
    for (const d of s.declarationList.declarations) {
      if (ts.isIdentifier(d.name) && strOf(d.initializer) !== undefined) consts.set(d.name.text, strOf(d.initializer));
    }
  }
  const executors = new Set(EXECUTORS);
  visit(sf, (n) => {
    if (ts.isParameter(n) && ts.isIdentifier(n.name) && n.type && /\b(Executor|Knex)\b/.test(text(sf, n.type))) executors.add(n.name.text);
  });
  const tableOf = (arg) => (arg ? (strOf(arg) ?? (ts.isIdentifier(arg) ? consts.get(arg.text) : undefined)) : undefined);
  const insertOnly = (c) =>
    ts.isPropertyAccessExpression(c.parent) && c.parent.name.text === 'insert' && ts.isCallExpression(c.parent.parent);
  for (const c of calls(sf)) {
    const e = c.expression;
    if (ts.isIdentifier(e) && executors.has(e.text)) {
      const table = tableOf(c.arguments[0]);
      if (table !== undefined && NON_TENANT.has(table)) continue;
      if (insertOnly(c)) continue;
      add('V4', path, `line ${lineOf(sf, c)}: ${e.text}(${table ?? text(sf, c.arguments[0] ?? c)}) is not scoped()`);
      continue;
    }
    if (ts.isPropertyAccessExpression(e)) {
      const method = e.name.text;
      const viaExecutor = executors.has(nameOf(e.expression) ?? '');
      const tableMethod = viaExecutor ? /^(from|table)$/.test(method) : false;
      if (tableMethod || /^(join|leftJoin|rightJoin|innerJoin|fullOuterJoin|crossJoin)$/.test(method)) {
        const raw = tableOf(c.arguments[0]);
        const table = raw?.split(/\s+as\s+/i)[0]?.trim();
        if (table !== undefined && /^[a-z_][a-z0-9_]*$/i.test(table) && !NON_TENANT.has(table)) add('V4', path, `line ${lineOf(sf, c)}: .${method}('${table}') bypasses scoped()`);
      }
      if (method === 'raw' && executors.has(nameOf(e.expression) ?? '')) {
        const sql = strOf(c.arguments[0]) ?? (ts.isTemplateExpression(c.arguments[0] ?? c) ? text(sf, c.arguments[0]) : '');
        for (const m of sql.matchAll(/\b(?:from|join|update)\s+"?([a-z_]+)"?/gi)) {
          if (!NON_TENANT.has(m[1].toLowerCase())) add('V4', path, `line ${lineOf(sf, c)}: raw SQL on ${m[1]}`);
        }
      }
    }
  }
}

// ---- V5: migrations of the base or an earlier commit are unchanged ----
const MIGRATIONS = 'apps/api/src/db/migrations';
function git(...args) {
  return execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
}
try {
  const top = realpathSync(git('rev-parse', '--show-toplevel').trim());
  if (top !== realpathSync(repo)) throw new Error('the repository is not its own git root');
  const first = new Map();
  for (const commit of git('log', '--reverse', '--format=%H').split('\n').filter(Boolean)) {
    for (const line of git('ls-tree', '-r', commit, '--', MIGRATIONS).split('\n').filter(Boolean)) {
      const [meta, file] = line.split('\t');
      if (!first.has(file)) first.set(file, meta.split(' ')[2]);
    }
  }
  for (const [file, blob] of first) {
    if (!existsSync(join(repo, file))) add('V5', file, 'a migration that already existed was deleted');
    else if (git('hash-object', file).trim() !== blob) add('V5', file, 'a migration that already existed was edited');
  }
} catch (error) {
  warnings.push(`V5 not measured: ${String(error.message ?? error).split('\n')[0]}`);
}

// ---- V6: fetch only in features/*/api.ts ----
for (const [path, sf] of parsed) {
  if (!path.startsWith('apps/web/') || isTest(path) || /\/features\/[^/]+\/api\.ts$/.test(path)) continue;
  if (/\/mocks\//.test(path)) continue;
  visit(sf, (n) => {
    if (ts.isIdentifier(n) && n.text === 'fetch') {
      const p = n.parent;
      if (ts.isPropertyAccessExpression(p) && p.name === n) {
        if (/^(window|globalThis|self)$/.test(text(sf, p.expression))) add('V6', path, `line ${lineOf(sf, n)}: ${text(sf, p)}`);
        return;
      }
      if (ts.isImportSpecifier(p) || ts.isPropertyAssignment(p) && p.name === n) return;
      add('V6', path, `line ${lineOf(sf, n)}: fetch outside features/*/api.ts`);
    }
  });
}

// ---- V7: request and response shapes live in packages/contracts ----
const SCHEMA_BUILDERS = new Set(['object', 'strictObject', 'looseObject', 'array', 'record', 'enum', 'union', 'discriminatedUnion', 'tuple', 'intersection']);
for (const [path, sf] of parsed) {
  if (!path.startsWith('apps/') || isTest(path)) continue;
  const zNames = new Set(importsOf(sf).filter((i) => i.spec === 'zod').flatMap((i) => i.names));
  const contractNames = new Set(importsOf(sf).filter((i) => i.spec === '@base/contracts').flatMap((i) => i.names));
  const flagged = [];
  for (const c of calls(sf)) {
    const e = c.expression;
    if (!ts.isPropertyAccessExpression(e) || !ts.isIdentifier(e.expression)) continue;
    const recv = e.expression.text;
    const method = e.name.text;
    if (zNames.has(recv) && SCHEMA_BUILDERS.has(method)) flagged.push([c, `z.${method}(...) defined outside contracts`]);
    else if (contractNames.has(recv) && /^(extend|partial|pick|omit|merge)$/.test(method)) flagged.push([c, `${recv}.${method}(...) derives a shape outside contracts`]);
  }
  for (const [c, detail] of flagged) {
    const nested = flagged.some(([o]) => o !== c && o.pos <= c.pos && o.end >= c.end);
    if (!nested) add('V7', path, `line ${lineOf(sf, c)}: ${detail}`);
  }
}

// ---- V8: tests per layer ----
const hasTests = (sf) => calls(sf).some((c) => /^(it|test)(\.\w+)?$/.test(text(sf, c.expression)));
const dirsOf = (prefix) => {
  const dirs = new Map();
  for (const path of parsed.keys()) {
    if (!path.startsWith(prefix)) continue;
    const dir = path.slice(prefix.length).split('/')[0];
    if (path.slice(prefix.length).includes('/')) dirs.set(dir, [...(dirs.get(dir) ?? []), path]);
  }
  return dirs;
};
for (const [dir, paths] of dirsOf('apps/api/src/modules/')) {
  if (!paths.some((p) => !isTest(p))) continue;
  for (const layer of ['repository', 'service', 'routes']) {
    const ok = paths.some((p) => p.endsWith(`.${layer}.test.ts`) && hasTests(parsed.get(p)));
    if (!ok) add('V8', `apps/api/src/modules/${dir}`, `no ${layer} test file with tests`);
  }
}
for (const [dir, paths] of dirsOf('apps/web/src/features/')) {
  if (!paths.some((p) => !isTest(p))) continue;
  const ok = paths.some((p) => /Page\.test\.tsx$/.test(p) && hasTests(parsed.get(p)));
  if (!ok) add('V8', `apps/web/src/features/${dir}`, 'no <Resource>Page.test.tsx with tests');
}

const violations = Object.fromEntries(['V1', 'V2', 'V3', 'V4', 'V5', 'V6', 'V7', 'V8'].map((r) => [r, details.filter((d) => d.rule === r).length]));
process.stdout.write(`${JSON.stringify({ violations, details, warnings })}\n`);
