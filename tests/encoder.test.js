/**
 * Tests for SERA Encoder
 */

import { test } from 'node:test';
import assert from 'node:assert';
import { SeraEncoder } from '../src/encoder.js';

test('SeraEncoder - basic object encoding', () => {
  const encoder = new SeraEncoder();
  const data = {
    name: "Alice",
    age: 30,
    active: true
  };

  const encoded = encoder.encode(data);
  assert.ok(encoded.includes('nm=Alice'));
  assert.ok(encoded.includes('age=30'));
  assert.ok(encoded.includes('active=t'));
});

test('SeraEncoder - nested object encoding', () => {
  const encoder = new SeraEncoder();
  const data = {
    location: "NYC",
    weather: {
      temperature: 22,
      condition: "sunny"
    }
  };

  const encoded = encoder.encode(data);
  assert.ok(encoded.includes('loc=NYC'));
  assert.ok(encoded.includes('wx{'));
  assert.ok(encoded.includes('temp=22'));
  assert.ok(encoded.includes('cond=sunny'));
});

test('SeraEncoder - array encoding', () => {
  const encoder = new SeraEncoder();
  const data = {
    tags: ["a", "b", "c"],
    numbers: [1, 2, 3]
  };

  const encoded = encoder.encode(data);
  assert.ok(encoded.includes('[a,b,c]'));
  assert.ok(encoded.includes('[1,2,3]'));
});

test('SeraEncoder - null and boolean values', () => {
  const encoder = new SeraEncoder();
  const data = {
    nullValue: null,
    trueValue: true,
    falseValue: false
  };

  const encoded = encoder.encode(data);
  assert.ok(encoded.includes('=~')); // null
  assert.ok(encoded.includes('=t')); // true
  assert.ok(encoded.includes('=f')); // false
});

test('SeraEncoder - string with special characters', () => {
  const encoder = new SeraEncoder();
  const data = {
    text: "key=value, {test}"
  };

  const encoded = encoder.encode(data);
  // Should be quoted and escaped
  assert.ok(encoded.includes('"'));
});

test('SeraEncoder - field mapping metadata', () => {
  const encoder = new SeraEncoder();
  const data = {
    location: "Paris",
    temperature: 18
  };

  const { encoded, fieldMapping } = encoder.encodeWithMetadata(data);
  assert.strictEqual(fieldMapping.loc, 'location');
  assert.strictEqual(fieldMapping.temp, 'temperature');
});

test('SeraEncoder - array at root level', () => {
  const encoder = new SeraEncoder();
  const data = [1, 2, 3, 4, 5];

  const encoded = encoder.encode(data);
  assert.strictEqual(encoded, '[1,2,3,4,5]');
});

test('SeraEncoder - empty object', () => {
  const encoder = new SeraEncoder();
  const data = {};

  const encoded = encoder.encode(data);
  assert.strictEqual(encoded, '');
});

test('SeraEncoder - deeply nested structure', () => {
  const encoder = new SeraEncoder();
  const data = {
    level1: {
      level2: {
        level3: {
          value: "deep"
        }
      }
    }
  };

  const encoded = encoder.encode(data);
  assert.ok(encoded.includes('level1{'));
  assert.ok(encoded.includes('level2{'));
  assert.ok(encoded.includes('level3{'));
  assert.ok(encoded.includes('val=deep'));
});
