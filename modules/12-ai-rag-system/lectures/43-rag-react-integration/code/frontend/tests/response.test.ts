import test from 'node:test';
import assert from 'node:assert/strict';
import { isAskResponse } from '../src/types.ts';
const sample = {
  question:'When?', answer:'At 10 AM.', status:'generated', warning:'Not verified.',
  retrieved_sources:[{id:'BW-02-a',document:'02-schedule.md',heading:'Saturday',text:'Example text',distance:0.2}]
};
test('valid response includes actual passage text', () => assert.equal(isAskResponse(sample), true));
test('abstention is a valid response, not an HTTP failure', () => assert.equal(isAskResponse({...sample,status:'no_evidence',retrieved_sources:[]}), true));
test('old metadata-only response is rejected', () => assert.equal(isAskResponse({...sample,retrieved_sources:[{id:'a',document:'d',heading:'h',distance:1}]}), false));
test('empty or malformed payloads are rejected', () => { for (const value of [null,'',{},[],{...sample,answer:' '},{...sample,status:'verified'},{...sample,retrieved_sources:null}]) assert.equal(isAskResponse(value), false); });
test('duplicate source IDs are rejected', () => assert.equal(isAskResponse({...sample,retrieved_sources:[sample.retrieved_sources[0],sample.retrieved_sources[0]]}),false));
