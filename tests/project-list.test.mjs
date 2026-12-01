import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filterAndSortProjects } from '@/lib/project-list';

const projects = [
  { _id: 'a', title: 'Cockpit Review', client: 'Acme', issueIdPrefix: 'CDR', createdAt: '2026-01-10T00:00:00Z', description: 'Display study' },
  { _id: 'b', title: 'Alarm Panel', client: 'GridSecure', issueIdPrefix: 'ALM', createdAt: '2026-03-01T00:00:00Z', description: '' },
  { _id: 'c', title: 'Bridge Layout', client: 'Acme', issueIdPrefix: 'BRG', createdAt: '2026-02-01T00:00:00Z', description: 'Navigation' },
];
const stats = { a: { open: 1 }, b: { open: 5 }, c: { open: 3 } };

test('newest and oldest sort by creation date', () => {
  assert.deepEqual(filterAndSortProjects(projects, { sort: 'newest' }).map((p) => p._id), ['b', 'c', 'a']);
  assert.deepEqual(filterAndSortProjects(projects, { sort: 'oldest' }).map((p) => p._id), ['a', 'c', 'b']);
});

test('title sort is alphabetical', () => {
  assert.deepEqual(filterAndSortProjects(projects, { sort: 'title' }).map((p) => p._id), ['b', 'c', 'a']);
});

test('most open issues sorts by the open count', () => {
  assert.deepEqual(filterAndSortProjects(projects, { sort: 'open' }, stats).map((p) => p._id), ['b', 'c', 'a']);
});

test('search needs every word, across title, client, prefix and description', () => {
  assert.deepEqual(filterAndSortProjects(projects, { query: 'acme' }).map((p) => p._id), ['c', 'a']);
  assert.deepEqual(filterAndSortProjects(projects, { query: 'acme cockpit' }).map((p) => p._id), ['a']);
  assert.deepEqual(filterAndSortProjects(projects, { query: 'alm' }).map((p) => p._id), ['b']);
  assert.deepEqual(filterAndSortProjects(projects, { query: 'navigation' }).map((p) => p._id), ['c']);
});

test('an empty query keeps every project', () => {
  assert.equal(filterAndSortProjects(projects, { query: '   ' }).length, 3);
});

test('comparison rows add the team, closed share and file counts', async () => {
  const { buildComparisonRows, pickComparedIds } = await import('@/lib/comparison');
  const rows = buildComparisonRows(
    [{ _id: 'a', title: 'A', client: 'C', issueIdPrefix: 'A', hfAttributes: [1, 2], packages: [] }],
    { a: { total: 4, open: 1, closed: 3, transferred: 0, recommendations: 2, requirements: 5 } },
    { a: 2 },
    { a: 6 },
  );
  assert.equal(rows[0].team, 3);
  assert.equal(rows[0].closedPercent, 75);
  assert.equal(rows[0].files, 6);
  assert.equal(rows[0].hf, 2);
});

test('comparison picks only visible projects, without duplicates, up to four', async () => {
  const { pickComparedIds } = await import('@/lib/comparison');
  assert.deepEqual(pickComparedIds('a,b,a,zz', ['a', 'b', 'c']), ['a', 'b']);
  assert.deepEqual(pickComparedIds(['a', 'b', 'c', 'd', 'e'], ['a', 'b', 'c', 'd', 'e']), ['a', 'b', 'c', 'd']);
  assert.deepEqual(pickComparedIds(undefined, ['a']), []);
});
