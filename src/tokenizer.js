/**
 * Tokenizer integration for measuring token efficiency
 * Uses tiktoken for GPT tokenization
 */

import { encoding_for_model } from 'tiktoken';

export class TokenCounter {
  constructor(model = 'gpt-4') {
    this.model = model;
    this.encoding = null;
  }

  /**
   * Initialize tokenizer (lazy loading)
   */
  async init() {
    if (!this.encoding) {
      this.encoding = encoding_for_model(this.model);
    }
  }

  /**
   * Count tokens in a string
   */
  count(text) {
    if (!this.encoding) {
      throw new Error('Tokenizer not initialized. Call init() first.');
    }
    const tokens = this.encoding.encode(text);
    return tokens.length;
  }

  /**
   * Compare token counts between different representations
   */
  compare(original, sera) {
    const originalTokens = this.count(original);
    const seraTokens = this.count(sera);
    const reduction = originalTokens - seraTokens;
    const reductionPercent = (reduction / originalTokens) * 100;

    return {
      original: originalTokens,
      sera: seraTokens,
      reduction,
      reductionPercent: reductionPercent.toFixed(2),
      compressionRatio: (originalTokens / seraTokens).toFixed(2)
    };
  }

  /**
   * Cleanup
   */
  free() {
    if (this.encoding) {
      this.encoding.free();
      this.encoding = null;
    }
  }
}
