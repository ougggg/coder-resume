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

test('original content remains present after the two-region visual sample', () => {
  const text = bodyText(after);
  const originalBody = before.slice(before.indexOf('<section id="projects"')).split('</body>')[0].replace(/<!--[\s\S]*?-->/g, '').replace(/<script\b[\s\S]*?<\/script>/g, '');
  for (const fragment of originalBody.split(/<[^>]+>/)) {
    const normalized = fragment.replaceAll('&copy;', '©').replaceAll('&amp;', '&').replace(/\s+/g, '');
    if (normalized) assert.ok(text.includes(normalized), 'Missing original content: ' + normalized);
  }
  for (const path of ['src/data/projects.json', 'src/data/experience.json']) {
    const previous = execFileSync('git', ['show', '7f519d3:' + path], {encoding: 'utf8'});
    const current = JSON.parse(readFileSync(path, 'utf8')).map(({ featured, ...facts }) => facts);
    assert.deepEqual(current, JSON.parse(previous));
  }
});
test('IDs, anchor destinations and external links remain unchanged', () => {
  for (const attribute of ['id', 'aria-labelledby', 'href']) {
    const values = html => [...html.matchAll(new RegExp(`${attribute}="([^"]+)"`, 'g'))]
      .map(m => m[1]).filter(v => attribute !== 'href' || /^(#|https:|mailto:|tel:)/.test(v)).sort();
    for (const value of values(before)) assert.ok(values(after).includes(value), `Missing ${attribute}: ${value}`);
    if (attribute === 'id') assert.equal(new Set(values(after)).size, values(after).length, 'duplicate IDs');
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
    if (url.startsWith('data:font/woff2;base64,')) {
      assert.equal(Buffer.from(url.split(',')[1], 'base64').subarray(0, 4).toString(), 'wOF2');
      continue;
    }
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
