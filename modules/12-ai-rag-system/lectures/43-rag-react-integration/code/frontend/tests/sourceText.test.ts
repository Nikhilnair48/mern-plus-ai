import { test } from 'node:test';
import assert from 'node:assert/strict';
import { splitSourceText } from '../src/sourceText.ts';

test('paired emphasis is styled without changing words or punctuation', () => {
  assert.deepEqual(splitSourceText('A **Full Pass costs ₹349**.\nNext'), [
    { text: 'A ', bold: false }, { text: 'Full Pass costs ₹349', bold: true },
    { text: '.\nNext', bold: false }
  ]);
});
test('unpaired markers and unknown HTML remain literal', () => {
  const text = '**unfinished <img src=x onerror=alert(1)>\n[link](url)';
  assert.deepEqual(splitSourceText(text), [{ text, bold: false }]);
});
test('multiple paired markers retain whitespace', () => {
  assert.deepEqual(splitSourceText('**one** **two**').map(x=>x.text), ['one',' ','two']);
});
