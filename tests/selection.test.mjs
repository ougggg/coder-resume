import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { projectsSchema } from '../src/data/schema.ts';
import { selectFeatured, projectTechnologies } from '../src/data/selection.ts';

const real = JSON.parse(readFileSync('src/data/projects.json', 'utf8'));
const fixtures = count => projectsSchema.parse(Array.from({ length: count }, (_, index) => ({
  ...real[index % real.length], id: `test-project-${index}`, featured: true,
})));

for (const count of [1, 3, 9]) {
  test(`${count} featured records preserve data order with a three-project homepage limit`, () => {
    const input = fixtures(count);
    assert.deepEqual(selectFeatured(input), input.slice(0, 3));
    assert.equal(input.length, count, 'selection must not truncate the complete collection');
  });
}
test('featured flags and empty selection fallback are independent of project IDs', () => {
  const input = fixtures(9);
  input.forEach((item, index) => { item.featured = index >= 5; });
  assert.deepEqual(selectFeatured(input).map(item => item.id), input.slice(5, 8).map(item => item.id));
  input.forEach(item => { item.featured = false; });
  assert.deepEqual(selectFeatured(input), input.slice(0, 3));
  assert.deepEqual(selectFeatured([]), []);
});
test('technology nodes come only from data and tolerate long names and duplicates', () => {
  const project = fixtures(1)[0];
  project.technologies = ['Long technology label for wrapping validation', 'Redis', 'Redis'];
  assert.deepEqual(projectTechnologies(project), project.technologies.slice(0, 2));
});
