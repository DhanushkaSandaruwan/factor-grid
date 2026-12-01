import { test } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { toSerializable } from '@/lib/issue-serializer';

/** Find values Next.js refuses to pass to client components (anything not a plain object, array, Date or primitive). */
function findNonPlain(value, path = 'root', found = []) {
  if (value === null || typeof value !== 'object') return found;
  if (value instanceof Date || Array.isArray(value)) {
    if (Array.isArray(value)) value.forEach((item, i) => findNonPlain(item, `${path}[${i}]`, found));
    return found;
  }
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) found.push(path);
  for (const [key, child] of Object.entries(value)) findNonPlain(child, `${path}.${key}`, found);
  return found;
}

test('serialized issue contains only client-safe values', () => {
  const id = () => new mongoose.Types.ObjectId();
  const issue = {
    _id: id(),
    project: id(),
    issueId: 'HF-001',
    title: 'Button too small',
    packages: [],
    createdBy: 'user_1',
    standards: ['ISO 9241-210'],
    riskAttributeValues: new Map([['Likelihood', 2]]),
    actionAttributeValues: new Map(),
    hfAttributeValues: new Map(),
    recommendations: [
      {
        _id: id(),
        text: 'Enlarge',
        requirements: [
          {
            _id: id(),
            text: 'Min 44px',
            status: 'open',
            linkIds: [id()],
            evidence: [{ _id: id(), fileId: id(), filename: 'a.png', contentType: 'image/png', size: 10 }],
          },
        ],
      },
    ],
  };
  const serialized = toSerializable(issue);
  assert.deepEqual(findNonPlain(serialized), []);
  assert.equal(typeof serialized.recommendations[0].requirements[0].evidence[0]._id, 'string');
});
