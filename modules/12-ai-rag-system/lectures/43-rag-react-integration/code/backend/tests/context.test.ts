import test from 'node:test';
import assert from 'node:assert/strict';
import { buildContext } from '../src/rag.ts';

test('context labels actual source IDs and respects character budget', () => {
  const hits = [
    {id: 'BW-01-first', document: '01.md', heading: 'First', text: 'Alpha', sha256: 'a', distance: 0.1},
    {id: 'BW-02-second', document: '02.md', heading: 'Second', text: 'Beta', sha256: 'b', distance: 0.2}
  ];
  const result = buildContext(hits, 100);
  assert.equal(result.included.length, 2);
  assert.match(result.text, /\[SOURCE BW-01-first\]/);
  assert.ok(result.text.length <= 100);
  assert.match(result.text, /Alpha/);
  assert.match(result.text, /Beta/);
});

test('only passages actually included in context are reported as sources', () => {
  const hits = [
    {id:'BW-01-a', document:'a.md', heading:'A', text:'A'.repeat(20), sha256:'a', distance:0.1},
    {id:'BW-02-b', document:'b.md', heading:'B', text:'B'.repeat(20), sha256:'b', distance:0.2}
  ];
  const oneBlockLength = `[SOURCE BW-01-a]\n${hits[0].text}\n[END SOURCE]`.length;
  const result = buildContext(hits, oneBlockLength);
  assert.equal(result.included.length, 1);
  assert.equal(result.included[0].id, 'BW-01-a');
  assert.ok(!result.text.includes('BW-02-b'));
});

test('API sources expose only the included passage text and provenance', async () => {
  const { contextSources } = await import('../src/rag.ts');
  const first = {id:'BW-01-a', document:'a.md', heading:'A', text:'A'.repeat(20), sha256:'a', distance:0.1};
  const second = {id:'BW-02-b', document:'b.md', heading:'B', text:'B'.repeat(20), sha256:'b', distance:0.2};
  const context = buildContext([first, second], `[SOURCE ${first.id}]\n${first.text}\n[END SOURCE]`.length);
  assert.deepEqual(contextSources(context.included), [{id:first.id, document:first.document, heading:first.heading, text:first.text, distance:first.distance}]);
});
