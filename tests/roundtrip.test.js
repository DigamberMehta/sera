/**
 * Round-trip tests - Encode then decode should restore original data
 */

import { test } from 'node:test';
import assert from 'node:assert';
import { SeraEncoder } from '../src/encoder.js';
import { SeraDecoder } from '../src/decoder.js';

function testRoundTrip(name, data) {
  test(`Round-trip: ${name}`, () => {
    const encoder = new SeraEncoder();
    const { encoded, fieldMapping } = encoder.encodeWithMetadata(data);
    
    const decoder = new SeraDecoder({ fieldMapping: fieldMapping || {} });
    const decoded = decoder.decode(encoded);
    
    assert.deepStrictEqual(decoded, data, 'Decoded data should match original');
  });
}

// Test various data structures
testRoundTrip('simple object', {
  name: "Alice",
  age: 30,
  active: true
});

testRoundTrip('nested objects', {
  user: {
    profile: {
      name: "Bob",
      email: "bob@example.com"
    }
  }
});

testRoundTrip('arrays', {
  numbers: [1, 2, 3, 4, 5],
  strings: ["a", "b", "c"],
  mixed: [1, "text", true, null]
});

testRoundTrip('null and booleans', {
  nullValue: null,
  trueValue: true,
  falseValue: false
});

testRoundTrip('special characters', {
  text: "key=value, {test}",
  multiline: "line1\nline2\ttab"
});

testRoundTrip('complex nested structure', {
  location: "Ladakh",
  weather: {
    temperature: 8,
    condition: "cloudy",
    wind_speed: 20
  },
  trip: {
    vehicle: "motorcycle",
    duration_days: 7,
    waypoints: ["Leh", "Nubra", "Pangong"]
  }
});

testRoundTrip('array of objects', {
  users: [
    { id: 1, name: "Alice" },
    { id: 2, name: "Bob" },
    { id: 3, name: "Charlie" }
  ]
});

testRoundTrip('empty structures', {
  emptyObject: {},
  emptyArray: [],
  nullValue: null
});

testRoundTrip('numbers', {
  integer: 42,
  float: 3.14159,
  negative: -100,
  scientific: 1.23e5
});

testRoundTrip('deeply nested', {
  level1: {
    level2: {
      level3: {
        level4: {
          value: "deep",
          array: [1, 2, 3]
        }
      }
    }
  }
});
