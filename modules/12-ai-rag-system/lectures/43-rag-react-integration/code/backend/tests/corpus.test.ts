import test from 'node:test';
import assert from 'node:assert/strict';
import { readPassages } from '../src/knowledge.ts';

test('six source documents produce 24 stable passage identifiers', () => {
  const records = readPassages();
  assert.equal(records.length, 24);
  assert.equal(new Set(records.map(p => p.id)).size, 24);
  const workshop = records.find(p => p.id === 'BW-02-saturday-morning-13-march');
  assert.ok(workshop?.text.includes('10:00 AM to 11:30 AM'));
});
