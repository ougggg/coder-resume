// Isolated visual fixtures only: never overwrite real resume data or publish these outputs.
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const source = JSON.parse(readFileSync('src/data/projects.json', 'utf8'));
for (const count of [1, 3, 9]) {
  const root = resolve(`.astro/scenarios/case${count}`);
  mkdirSync(root, { recursive: true });
  cpSync('src', `${root}/src`, { recursive: true });
  cpSync('public', `${root}/public`, { recursive: true });
  const records = source.map((item, index) => ({ ...item, featured: count !== 1 || index === 0 }));
  for (let index = records.length; index < count; index++) {
    records.push({ ...source[index % source.length], id: `fixture-project-${index}`, number: String(index + 1).padStart(2, '0'),
      title: `布局测试 ${index + 1} · 较长项目名称与响应式验证`, featured: true,
      technologies: ['LongTechnologyNameForResponsiveValidation', ...source[index % source.length].technologies] });
  }
  writeFileSync(`${root}/src/data/projects.json`, JSON.stringify(records, null, 2));
  writeFileSync(`${root}/astro.config.mjs`, `import { defineConfig } from 'astro/config';\nexport default defineConfig({ output:'static', base:'/case${count}/' });\n`);
  const result = spawnSync(process.execPath, ['node_modules/astro/bin/astro.mjs', 'build', '--root', root], {
    stdio: 'inherit', env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' },
  });
  if (result.status !== 0) process.exit(result.status || 1);
  console.log(`Isolated scenario: ${count} featured records requested, ${records.length} total`);
}
