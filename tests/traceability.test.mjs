import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildTraceability } from '@/lib/traceability';

const links = [
  { _id: 'L1', code: 'HFDR-1', doorsId: 'DOORS-101', type: 'HFDR' },
];

test('flattens requirements with their links and evidence', () => {
  const issues = [
    {
      issueId: 'HF-001',
      title: 'Button too small',
      status: 'open',
      assignee: 'Ayesha',
      assigneeId: 'u1',
      recommendations: [
        {
          text: 'Enlarge the button',
          requirements: [
            { text: 'Min 44px target', status: 'open', linkIds: ['L1'], evidence: [{ fileId: 'f1' }] },
          ],
        },
      ],
    },
  ];
  const { rows, summary } = buildTraceability({ issues, links });
  assert.equal(rows.length, 1);
  assert.deepEqual(rows[0].links, [{ code: 'HFDR-1', doorsId: 'DOORS-101', type: 'HFDR' }]);
  assert.equal(rows[0].evidenceCount, 1);
  assert.deepEqual(rows[0].gaps, []);
  assert.equal(summary.withLinks, 1);
  assert.equal(summary.withEvidence, 1);
  assert.equal(summary.gaps, 0);
});

test('flags missing links, missing owner and closed-without-evidence', () => {
  const issues = [
    {
      issueId: 'HF-002',
      title: 'Unclear label',
      status: 'closed',
      assignee: '',
      assigneeId: '',
      recommendations: [
        { text: 'Rename', requirements: [{ text: 'Use plain words', status: 'closed', linkIds: [], evidence: [] }] },
      ],
    },
  ];
  const { rows } = buildTraceability({ issues, links });
  assert.deepEqual(rows[0].gaps.sort(), ['no_evidence', 'no_links', 'no_owner'].sort());
});

test('flags issues that have no requirements at all', () => {
  const issues = [{ issueId: 'HF-003', title: 'Empty', status: 'open', assignee: 'A', assigneeId: 'u', recommendations: [] }];
  const { rows, summary } = buildTraceability({ issues, links });
  assert.equal(rows.length, 0);
  assert.equal(summary.issuesWithoutRequirements, 1);
});

test('accepts linkIds given as populated objects', () => {
  const issues = [
    {
      issueId: 'HF-004',
      title: 'x',
      status: 'open',
      assignee: 'A',
      assigneeId: 'u',
      recommendations: [{ text: 'r', requirements: [{ text: 'q', status: 'open', linkIds: [{ _id: 'L1' }], evidence: [] }] }],
    },
  ];
  assert.equal(buildTraceability({ issues, links }).rows[0].links.length, 1);
});
