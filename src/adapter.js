/**
 * SERA Adapter - Automatically selects best representation
 * Integrates encoding/decoding with token measurement
 */

import { SeraEncoder } from './encoder.js';
import { SeraDecoder } from './decoder.js';
import { TokenCounter } from './tokenizer.js';

export class SeraAdapter {
  constructor(options = {}) {
    this.options = {
      model: options.model || 'gpt-4',
      minReduction: options.minReduction || 5, // Minimum % reduction to use SERA
      enableMetadata: options.enableMetadata !== false,
      ...options
    };

    this.encoder = new SeraEncoder(options);
    this.tokenCounter = new TokenCounter(this.options.model);
    this.initialized = false;
  }

  /**
   * Initialize tokenizer
   */
  async init() {
    if (!this.initialized) {
      await this.tokenCounter.init();
      this.initialized = true;
    }
  }

  /**
   * Get decoder with field mapping
   */
  getDecoder(fieldMapping = {}) {
    return new SeraDecoder({ fieldMapping });
  }

  /**
   * Prepare data for LLM API with automatic format selection
   */
  async prepare(data) {
    if (!this.initialized) {
      await this.init();
    }

    // Generate all representations
    const formatted = JSON.stringify(data, null, 2);
    const minified = JSON.stringify(data);
    
    const { encoded: sera, fieldMapping } = this.encoder.encodeWithMetadata(data);

    // Count tokens for each representation
    const formattedTokens = this.tokenCounter.count(formatted);
    const minifiedTokens = this.tokenCounter.count(minified);
    const seraTokens = this.tokenCounter.count(sera);

    // Find best representation
    const representations = [
      { format: 'formatted', content: formatted, tokens: formattedTokens },
      { format: 'minified', content: minified, tokens: minifiedTokens },
      { format: 'sera', content: sera, tokens: seraTokens, fieldMapping }
    ].sort((a, b) => a.tokens - b.tokens);

    const best = representations[0];
    const baseline = representations.find(r => r.format === 'minified');
    
    const reductionPercent = ((baseline.tokens - best.tokens) / baseline.tokens) * 100;

    // Use SERA only if it provides meaningful reduction
    const shouldUseSera = best.format === 'sera' && reductionPercent >= this.options.minReduction;

    return {
      format: shouldUseSera ? 'sera' : 'minified',
      content: shouldUseSera ? best.content : baseline.content,
      fieldMapping: shouldUseSera && this.options.enableMetadata ? best.fieldMapping : null,
      stats: {
        formatted: formattedTokens,
        minified: minifiedTokens,
        sera: seraTokens,
        selected: shouldUseSera ? seraTokens : minifiedTokens,
        reductionPercent: shouldUseSera ? reductionPercent.toFixed(2) : '0.00',
        reductionTokens: shouldUseSera ? (baseline.tokens - best.tokens) : 0
      }
    };
  }

  /**
   * Decode SERA format back to JSON
   */
  decode(seraString, fieldMapping = {}) {
    const decoder = this.getDecoder(fieldMapping);
    return decoder.decode(seraString);
  }

  /**
   * Cleanup resources
   */
  cleanup() {
    if (this.tokenCounter) {
      this.tokenCounter.free();
    }
  }
}
