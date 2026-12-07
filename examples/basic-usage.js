/**
 * SERA Basic Usage Examples
 */

import { SeraEncoder, SeraDecoder, SeraAdapter } from '../src/index.js';

console.log('🎯 SERA - Basic Usage Examples\n');

// Example 1: Simple Encoding/Decoding
console.log('Example 1: Simple Encoding/Decoding');
console.log('─'.repeat(60));

const data = {
  location: "Ladakh",
  weather: {
    temperature: 8,
    condition: "cloudy",
    wind_speed: 20
  },
  trip: {
    vehicle: "motorcycle",
    duration_days: 7
  }
};

const encoder = new SeraEncoder();
const { encoded, fieldMapping } = encoder.encodeWithMetadata(data);

console.log('Original JSON:');
console.log(JSON.stringify(data, null, 2));
console.log('\nSERA format:');
console.log(encoded);
console.log('\nField mapping:', fieldMapping);

const decoder = new SeraDecoder({ fieldMapping });
const decoded = decoder.decode(encoded);

console.log('\nDecoded back:');
console.log(JSON.stringify(decoded, null, 2));

console.log('\nVerification:', JSON.stringify(data) === JSON.stringify(decoded) ? '✓ Match' : '✗ Mismatch');

// Example 2: Automatic Format Selection
console.log('\n\nExample 2: Automatic Format Selection');
console.log('─'.repeat(60));

const adapter = new SeraAdapter({ model: 'gpt-4', minReduction: 5 });

(async () => {
  await adapter.init();

  const complexData = {
    user: {
      user_id: 123,
      name: "digamber",
      email: "digamber@example.com",
      is_active: true,
      tags: ["premium", "verified"]
    },
    metadata: {
      timestamp: 1710000000,
      version: "2.1.0"
    }
  };

  const result = await adapter.prepare(complexData);

  console.log('Selected format:', result.format.toUpperCase());
  console.log('\nToken statistics:');
  console.log(`  • Formatted: ${result.stats.formatted} tokens`);
  console.log(`  • Minified:  ${result.stats.minified} tokens`);
  console.log(`  • SERA:      ${result.stats.sera} tokens`);
  console.log(`  • Reduction: ${result.stats.reductionPercent}%`);
  
  console.log('\nContent to send to LLM:');
  console.log(result.content);

  adapter.cleanup();
})();

// Example 3: Edge Cases
console.log('\n\nExample 3: Edge Cases');
console.log('─'.repeat(60));

const edgeCases = {
  nullValue: null,
  booleanTrue: true,
  booleanFalse: false,
  emptyString: "",
  stringWithSpecialChars: "key=value, {nested}",
  arrayOfMixed: [1, "text", true, null, { key: "value" }],
  nestedArrays: [[1, 2], [3, 4], [5, 6]]
};

const encoded2 = encoder.encode(edgeCases);
console.log('Original:', JSON.stringify(edgeCases));
console.log('\nSERA:', encoded2);

const decoder2 = new SeraDecoder();
const decoded2 = decoder2.decode(encoded2);
console.log('\nDecoded:', JSON.stringify(decoded2));
console.log('\nVerification:', JSON.stringify(edgeCases) === JSON.stringify(decoded2) ? '✓ Match' : '✗ Mismatch');
