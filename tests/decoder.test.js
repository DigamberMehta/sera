/**
 * Tests for SERA Decoder
 */

import { test } from 'node:test';
import assert from 'node:assert';
import { SeraDecoder } from '../src/decoder.js';

test('SeraDecoder - basic object decoding', () => {
  const decoder = new SeraDecoder();
  const sera = 'name=Alice\nage=30\nactive=t';

  const decoded = decoder.decode(sera);
  assert.strictEqual(decoded.name, 'Alice');
  assert.strictEqual(decoded.age, 30);
  assert.strictEqual(decoded.active, true);
});

test('SeraDecoder - nested object decoding', () => {
  const decoder = new SeraDecoder({ fieldMapping: { loc: 'location', wx: 'weather', temp: 'temperature', cond: 'condition' } });
  const sera = 'loc=NYC\nwx{temp=22,cond=sunny}';

  const decoded = decoder.decode(sera);
  assert.strictEqual(decoded.location, 'NYC');
  assert.strictEqual(decoded.weather.temperature, 22);
  assert.strictEqual(decoded.weather.condition, 'sunny');
});

test('SeraDecoder - array decoding', () => {
  const decoder = new SeraDecoder();
  const sera = 'tags=[a,b,c]\nnumbers=[1,2,3]';

  const decoded = decoder.decode(sera);
  assert.deepStrictEqual(decoded.tags, ['a', 'b', 'c']);
  assert.deepStrictEqual(decoded.numbers, [1, 2, 3]);
});

test('SeraDecoder - null and boolean values', () => {
  const decoder = new SeraDecoder();
  const sera = 'nullValue=~\ntrueValue=t\nfalseValue=f';

  const decoded = decoder.decode(sera);
  assert.strictEqual(decoded.nullValue, null);
  assert.strictEqual(decoded.trueValue, true);
  assert.strictEqual(decoded.falseValue, false);
});

test('SeraDecoder - quoted string with special characters', () => {
  const decoder = new SeraDecoder();
  const sera = 'text="key=value, {test}"';

  const decoded = decoder.decode(sera);
  assert.strictEqual(decoded.text, 'key=value, {test}');
});

test('SeraDecoder - array at root level', () => {
  const decoder = new SeraDecoder();
  const sera = '[1,2,3,4,5]';

  const decoded = decoder.decode(sera);
  assert.deepStrictEqual(decoded, [1, 2, 3, 4, 5]);
});

test('SeraDecoder - empty string', () => {
  const decoder = new SeraDecoder();
  const sera = '';

  const decoded = decoder.decode(sera);
  assert.deepStrictEqual(decoded, {});
});

test('SeraDecoder - mixed array types', () => {
  const decoder = new SeraDecoder();
  const sera = 'mixed=[1,"text",t,~]';

  const decoded = decoder.decode(sera);
  assert.deepStrictEqual(decoded.mixed, [1, 'text', true, null]);
});

test('SeraDecoder - escaped characters', () => {
  const decoder = new SeraDecoder();
  const sera = 'text="line1\\nline2\\ttab"';

  const decoded = decoder.decode(sera);
  assert.strictEqual(decoded.text, 'line1\nline2\ttab');
});

test('SeraDecoder - field mapping restoration', () => {
  const decoder = new SeraDecoder({ 
    fieldMapping: { 
      loc: 'location',
      temp: 'temperature'
    } 
  });
  const sera = 'loc=Paris\ntemp=18';

  const decoded = decoder.decode(sera);
  assert.strictEqual(decoded.location, 'Paris');
  assert.strictEqual(decoded.temperature, 18);
});
