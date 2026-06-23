#!/usr/bin/env node
// Build the public pack catalog (packs.json) from the authored single source
// (packs.config.json). Validates that every referenced skill body and plugin
// exists, that the catalog is internally consistent, and that nothing shipped
// leaks internal/host references (the project-agnostic contract). Both the CLI
// (bin/type1skills.cjs) and the website (src/App.tsx) read the generated
// packs.json.
//
//   node scripts/build-packs.mjs            # write packs.json
//   node scripts/build-packs.mjs --check    # fail (exit 1) if packs.json is stale
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CONFIG_PATH = join(ROOT, 'packs.config.json');
const OUT_PATH = join(ROOT, 'packs.json');
const SKILLS_DIR = join(ROOT, 'skills');
const PLUGINS_DIR = join(ROOT, 'plugins');

// Tokens that must never appear in a public, project-agnostic artifact.
const FORBIDDEN = [
  /dataserver/i,
  /workflow\/skills/i,
  /dataserver-autonomous-workflow/i,
  /run-skill-metrics/i,
  /memory\/(skill|test)/i,
  /\/Users\//,
];
const SANITIZE_EXTENSIONS = new Set(['.md', '.json', '.ts', '.tsx', '.js', '.cjs', '.mjs', '.html', '.css']);

const errors = [];
const fail = (message) => errors.push(message);

function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

function sanitize() {
  const files = [...walk(SKILLS_DIR), ...walk(PLUGINS_DIR)].filter((f) =>
    SANITIZE_EXTENSIONS.has(extname(f)),
  );
  for (const file of files) {
    const text = readFileSync(file, 'utf8');
    for (const pattern of FORBIDDEN) {
      if (pattern.test(text)) {
        fail(`sanitization: ${file.replace(`${ROOT}/`, '')} contains forbidden token ${pattern}`);
      }
    }
  }
}

function build() {
  const config = JSON.parse(readFileSync(CONFIG_PATH, 'utf8'));
  const skills = Array.isArray(config.skills) ? config.skills : [];
  const packs = config.packs && typeof config.packs === 'object' ? config.packs : {};
  const plugins = Array.isArray(config.plugins) ? config.plugins : [];

  const skillFiles = new Set(skills.map((s) => s.file));

  // skills
  for (const skill of skills) {
    if (!existsSync(join(SKILLS_DIR, skill.file))) {
      fail(`skill "${skill.name}" references missing body skills/${skill.file}`);
    }
    if (!packs[skill.package]) {
      fail(`skill "${skill.name}" install package ${skill.package} is not a declared pack`);
    }
  }
  const featured = skills.filter((s) => s.featured === true);
  if (featured.length !== 1) {
    fail(`exactly one skill must be featured; found ${featured.length}`);
  }

  // packs
  for (const [id, files] of Object.entries(packs)) {
    if (!Array.isArray(files) || files.length === 0) {
      fail(`pack ${id} must list at least one skill file`);
      continue;
    }
    for (const file of files) {
      if (!skillFiles.has(file)) {
        fail(`pack ${id} references ${file}, which is not a declared skill`);
      }
      if (!existsSync(join(SKILLS_DIR, file))) {
        fail(`pack ${id} references missing body skills/${file}`);
      }
    }
  }

  // plugins
  for (const plugin of plugins) {
    const pluginDir = join(PLUGINS_DIR, plugin.dir);
    const manifestPath = join(pluginDir, 'plugin.json');
    if (!existsSync(pluginDir) || !statSync(pluginDir).isDirectory()) {
      fail(`plugin ${plugin.package} references missing dir plugins/${plugin.dir}`);
      continue;
    }
    if (!existsSync(manifestPath)) {
      fail(`plugin ${plugin.package} is missing plugins/${plugin.dir}/plugin.json`);
      continue;
    }
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
    if (manifest.name !== plugin.package) {
      fail(`plugin ${plugin.package}: plugin.json name "${manifest.name}" does not match`);
    }
  }

  sanitize();

  // Derived pipeline rail: the ordered, de-duplicated stages of non-featured skills.
  const pipelineStages = [];
  for (const skill of skills) {
    if (!skill.featured && !pipelineStages.includes(skill.stage)) {
      pipelineStages.push(skill.stage);
    }
  }

  return {
    skills: skills.map((s) => ({
      name: s.name,
      file: s.file,
      stage: s.stage,
      package: s.package,
      featured: s.featured === true,
      description: s.description,
    })),
    packs,
    plugins: plugins.map((p) => ({
      package: p.package,
      dir: p.dir,
      name: p.name,
      description: p.description,
    })),
    pipelineStages,
  };
}

const check = process.argv.includes('--check');
const manifest = build();

if (errors.length > 0) {
  console.error('Pack catalog build failed:');
  for (const message of errors) console.error(`  - ${message}`);
  process.exit(1);
}

const serialized = `${JSON.stringify(manifest, null, 2)}\n`;
const current = existsSync(OUT_PATH) ? readFileSync(OUT_PATH, 'utf8') : null;

if (check) {
  if (current !== serialized) {
    console.error('packs.json is stale — run `npm run packs:build`.');
    process.exit(1);
  }
  console.log('pack catalog is up to date and project-agnostic.');
} else if (current !== serialized) {
  writeFileSync(OUT_PATH, serialized);
  console.log(`wrote ${OUT_PATH.replace(`${ROOT}/`, '')} (${manifest.skills.length} skills, ${Object.keys(manifest.packs).length} packs, ${manifest.plugins.length} plugins)`);
} else {
  console.log('pack catalog already up to date.');
}
