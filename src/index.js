/**
 * SERA - Semantic-Efficient Representation Architecture
 * Main exports
 */

export { SeraEncoder } from './encoder.js';
export { SeraDecoder } from './decoder.js';
export { SeraAdapter } from './adapter.js';
export { TokenCounter } from './tokenizer.js';

// Convenience function for quick encoding
export async function encode(data, options = {}) {
  const { SeraEncoder } = await import('./encoder.js');
  const encoder = new SeraEncoder(options);
  return encoder.encode(data);
}

// Convenience function for quick decoding
export async function decode(seraString, fieldMapping = {}) {
  const { SeraDecoder } = await import('./decoder.js');
  const decoder = new SeraDecoder({ fieldMapping });
  return decoder.decode(seraString);
}

// Convenience function with automatic format selection
export async function prepare(data, options = {}) {
  const { SeraAdapter } = await import('./adapter.js');
  const adapter = new SeraAdapter(options);
  await adapter.init();
  const result = await adapter.prepare(data);
  adapter.cleanup();
  return result;
}

