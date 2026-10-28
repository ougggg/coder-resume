import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { projectsSchema, experiencesSchema } from '../src/data/schema.ts';

const baseline = 'c4ba11edc11d575eedb5112cbb8b8db704ba5641';
const original = path => execFileSync('git', ['show', `${baseline}:${path}`], { maxBuffer: 8 * 1024 * 1024 });
const before = original('index.html').toString();
const after = readFileSync('dist/index.html', 'utf8');
const bodyText = html => html.split('<body>')[1].split('</body>')[0]
  .replace(/<!--[\s\S]*?-->/g, '').replace(/<script\b[\s\S]*?<\/script>/g, '')
  .replace(/<[^>]+>/g, '').replaceAll('&copy;', '©').replaceAll('&amp;', '&').replace(/\s+/g, '');

test('all visible and disclosure content survives migration', () => {
  assert.equal(bodyText(after), bodyText(before));
});
test('IDs, anchor destinations and external links remain unchanged', () => {
  for (const attribute of ['id', 'aria-labelledby', 'href']) {
    const values = html => [...html.matchAll(new RegExp(`${attribute}="([^"]+)"`, 'g'))]
      .map(m => m[1]).filter(v => attribute !== 'href' || /^(#|https:|mailto:|tel:)/.test(v)).sort();
    assert.deepEqual(values(after), values(before));
  }
});
test('original styles and binary assets are preserved', () => {
  for (const path of ['style.css', 'assets/fairyland.webp', 'assets/fairyland.png', 'assets/fonts/noto-serif-sc-400-subset.woff2']) {
    for (const directory of ['public', 'dist']) {
      const actual = readFileSync(`${directory}/${path}`);
      if (path.endsWith('.css')) assert.equal(actual.toString().replaceAll('\r\n', '\n'), original(path).toString().replaceAll('\r\n', '\n'));
      else assert.ok(actual.equals(original(path)), `changed asset: ${path}`);
    }
  }
});
test('built local entry resources exist for root and subdirectory builds', () => {
  const base = process.env.SITE_BASE || '/';
  for (const [, url] of after.matchAll(/(?:href|src)="([^"#]+)"/g)) {
    if (/^(https?:|mailto:|tel:)/.test(url)) continue;
    assert.ok(url.startsWith(base), `wrong base: ${url}`);
    assert.ok(existsSync(`dist/${url.slice(base.length)}`), `missing: ${url}`);
  }
  assert.match(after, /<noscript><style>/);
  assert.match(after, /type="module"/);
});
test('schemas reject missing facts, duplicates and invalid chronology', () => {
  const projects = JSON.parse(readFileSync('src/data/projects.json', 'utf8'));
  const experiences = JSON.parse(readFileSync('src/data/experience.json', 'utf8'));
  assert.ok(projectsSchema.safeParse(projects).success);
  assert.ok(experiencesSchema.safeParse(experiences).success);
  assert.equal(projectsSchema.safeParse([projects[0], projects[0]]).success, false);
  assert.equal(projectsSchema.safeParse([{ ...projects[0], title: '' }]).success, false);
  assert.equal(projectsSchema.safeParse([{ ...projects[0], technologies: [] }]).success, false);
  for (const period of ['2025.13 - 至今', '2025.09 - 2025.01']) {
    assert.equal(experiencesSchema.safeParse([{ ...experiences[0], period }]).success, false);
  }
});
