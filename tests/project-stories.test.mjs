import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { projectStorySchema, projectStories, getProjectStory, orderProjectStories, assertStoryMatchesProject } from '../src/data/project-stories.ts';
import { projectsSchema } from '../src/data/schema.ts';

const projects = projectsSchema.parse(JSON.parse(readFileSync('src/data/projects.json', 'utf8')));
const sample = () => structuredClone(projectStories[0]);

test('each public diagram resolves to real project details', () => {
  for (const story of projectStories) {
    const project = projects.find(project => project.id === story.projectId);
    assert.ok(project, story.projectId);
    assert.doesNotThrow(() => assertStoryMatchesProject(story, project));
  }
  const missingSource = sample();
  missingSource.threads[0].sourceDetailIndex = 999;
  assert.throws(() => assertStoryMatchesProject(missingSource, projects.find(project => project.id === missingSource.projectId)));
});

test('diagram schema rejects duplicate nodes and broken edge/thread references', () => {
  const duplicate = sample();
  duplicate.lanes[0].nodes.push({ ...duplicate.lanes[0].nodes[0] });
  assert.equal(projectStorySchema.safeParse(duplicate).success, false);
  const brokenEdge = sample();
  brokenEdge.edges[0].to = 'nonexistent-node';
  assert.equal(projectStorySchema.safeParse(brokenEdge).success, false);
  const brokenThread = sample();
  brokenThread.threads[0].nodeIds.push('nonexistent-node');
  assert.equal(projectStorySchema.safeParse(brokenThread).success, false);
});

test('diagram counts are extensible without changing component geometry', () => {
  const extended = sample();
  extended.lanes.push({ id: 'extra-lane', label: 'Layout fixture', nodes: Array.from({ length: 8 }, (_, index) => ({ id: `extra-node-${index}`, label: `Node ${index}`, detail: 'Layout fixture only', kind: 'service' })) });
  extended.edges.push({ from: extended.lanes[0].nodes[0].id, to: 'extra-node-7' });
  assert.ok(projectStorySchema.safeParse(extended).success);
});

test('narrative ordering preserves all unknown projects without mutating input', () => {
  for (const count of [1, 3, 9]) {
    const unknown = Array.from({ length: count }, (_, index) => ({ ...projects[0], id: `future-project-${index}` }));
    const input = [...unknown, ...projects];
    const before = input.map(project => project.id);
    const ordered = orderProjectStories(input);
    assert.equal(ordered.length, input.length);
    assert.deepEqual(ordered.slice(0, 2).map(project => project.id), projectStories.map(story => story.projectId));
    assert.deepEqual(ordered.slice(2), unknown);
    assert.deepEqual(input.map(project => project.id), before);
    assert.equal(getProjectStory(unknown[0].id), undefined);
  }
});
