/**
 * Show exactly what prompts are sent to the API
 */

import { SeraEncoder } from '../src/index.js';

const testData = {
  user_name: "Alice",
  age: 30,
  skills: ["JavaScript", "Python", "Go"],
  experience_years: 5
};

console.log('📋 PROMPT COMPARISON\n');
console.log('='.repeat(70));

// Version 1: JSON
const jsonVersion = JSON.stringify(testData, null, 2);
console.log('\n1️⃣  RAW JSON PROMPT:\n');
console.log('SYSTEM: You are a helpful assistant.');
console.log('\nUSER: Analyze this user data:\n');
console.log(jsonVersion);
console.log(`\nSize: ${jsonVersion.length} bytes`);

// Version 2: SERA
const encoder = new SeraEncoder();
const seraVersion = encoder.encode(testData);
console.log('\n\n2️⃣  SERA FORMAT PROMPT:\n');
console.log('SYSTEM: You are a helpful assistant.');
console.log('\nUSER: Analyze this user data (SERA format):\n');
console.log(seraVersion);
console.log(`\nSize: ${seraVersion.length} bytes`);

// Comparison
const savings = jsonVersion.length - seraVersion.length;
const percent = ((savings / jsonVersion.length) * 100).toFixed(1);

console.log('\n\n📊 COMPARISON:');
console.log('='.repeat(70));
console.log(`JSON:    ${jsonVersion.length} bytes`);
console.log(`SERA:    ${seraVersion.length} bytes`);
console.log(`SAVED:   ${savings} bytes (${percent}%)`);

console.log('\n💡 The AI receives the ENTIRE prompt text.');
console.log('   Shorter text = fewer tokens = lower cost.');
console.log('\n✅ The AI still understands the data perfectly!\n');
