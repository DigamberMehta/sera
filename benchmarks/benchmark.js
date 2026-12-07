/**
 * SERA Benchmarking Suite
 * Measures token reduction, encoding/decoding overhead, and accuracy
 */

import { SeraAdapter } from '../src/adapter.js';
import { performance } from 'perf_hooks';

// Test datasets
const testDatasets = {
  simple: {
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
  },

  complex: {
    user_profile: {
      user_id: "usr_12345",
      name: "John Doe",
      email: "john.doe@example.com",
      age: 32,
      is_active: true,
      roles: ["admin", "developer", "reviewer"],
      metadata: {
        last_login: "2024-03-15T10:30:00Z",
        login_count: 147,
        preferences: {
          theme: "dark",
          notifications: true,
          language: "en-US"
        }
      }
    },
    transactions: [
      { id: "tx_001", amount: 150.50, currency: "USD", status: "completed" },
      { id: "tx_002", amount: 75.25, currency: "USD", status: "pending" },
      { id: "tx_003", amount: 200.00, currency: "EUR", status: "completed" }
    ],
    settings: {
      api_key: "sk_test_1234567890abcdef",
      rate_limit: 1000,
      timeout_ms: 5000,
      retry_policy: {
        max_attempts: 3,
        backoff_multiplier: 2,
        initial_delay_ms: 100
      }
    }
  },

  array_heavy: {
    data_points: Array.from({ length: 50 }, (_, i) => ({
      timestamp: 1710000000 + i * 60,
      value: Math.random() * 100,
      quality: i % 3 === 0 ? "good" : "fair"
    }))
  },

  nested_deep: {
    level_1: {
      level_2: {
        level_3: {
          level_4: {
            level_5: {
              value: "deeply nested",
              count: 42,
              tags: ["a", "b", "c"]
            }
          }
        }
      }
    }
  }
};

class BenchmarkRunner {
  constructor() {
    this.results = [];
    this.adapter = new SeraAdapter({ model: 'gpt-4', minReduction: 0 });
  }

  async init() {
    await this.adapter.init();
  }

  /**
   * Run encoding benchmark
   */
  async benchmarkEncoding(name, data) {
    console.log(`\n📊 Benchmarking: ${name}`);
    console.log('─'.repeat(60));

    // Measure encoding time
    const encodeStart = performance.now();
    const { format, content, fieldMapping, stats } = await this.adapter.prepare(data);
    const encodeTime = performance.now() - encodeStart;

    // Measure decoding time
    const decodeStart = performance.now();
    let decoded = null;
    if (format === 'sera') {
      decoded = this.adapter.decode(content, fieldMapping || {});
    } else {
      decoded = JSON.parse(content);
    }
    const decodeTime = performance.now() - decodeStart;

    // Verify accuracy (lossless reconstruction)
    const accuracy = JSON.stringify(data) === JSON.stringify(decoded) ? '✓ Lossless' : '✗ Data loss detected';

    // Calculate metrics
    const totalTime = encodeTime + decodeTime;
    const byteSavings = JSON.stringify(data).length - content.length;
    const byteSavingsPercent = (byteSavings / JSON.stringify(data).length * 100).toFixed(2);

    const result = {
      name,
      format,
      tokens: {
        formatted: stats.formatted,
        minified: stats.minified,
        sera: stats.sera,
        selected: stats.selected,
        reduction: stats.reductionTokens,
        reductionPercent: stats.reductionPercent
      },
      bytes: {
        original: JSON.stringify(data).length,
        encoded: content.length,
        savings: byteSavings,
        savingsPercent: byteSavingsPercent
      },
      time: {
        encode: encodeTime.toFixed(3),
        decode: decodeTime.toFixed(3),
        total: totalTime.toFixed(3)
      },
      accuracy
    };

    this.results.push(result);

    // Display results
    console.log(`Format selected: ${format.toUpperCase()}`);
    console.log(`\nToken counts:`);
    console.log(`  • Formatted JSON: ${stats.formatted} tokens`);
    console.log(`  • Minified JSON:  ${stats.minified} tokens`);
    console.log(`  • SERA:           ${stats.sera} tokens`);
    console.log(`  • Selected:       ${stats.selected} tokens (${format.toUpperCase()})`);
    console.log(`  • Reduction:      ${stats.reductionTokens} tokens (${stats.reductionPercent}%)`);
    
    console.log(`\nByte size:`);
    console.log(`  • Original:       ${result.bytes.original} bytes`);
    console.log(`  • Encoded:        ${result.bytes.encoded} bytes`);
    console.log(`  • Savings:        ${byteSavings} bytes (${byteSavingsPercent}%)`);
    
    console.log(`\nPerformance:`);
    console.log(`  • Encode time:    ${encodeTime.toFixed(3)}ms`);
    console.log(`  • Decode time:    ${decodeTime.toFixed(3)}ms`);
    console.log(`  • Total time:     ${totalTime.toFixed(3)}ms`);
    
    console.log(`\nAccuracy: ${accuracy}`);

    return result;
  }

  /**
   * Run all benchmarks
   */
  async runAll() {
    console.log('🚀 SERA Benchmarking Suite');
    console.log('='.repeat(60));

    await this.init();

    for (const [name, data] of Object.entries(testDatasets)) {
      await this.benchmarkEncoding(name, data);
    }

    this.printSummary();
    this.adapter.cleanup();
  }

  /**
   * Print summary statistics
   */
  printSummary() {
    console.log('\n\n📈 Summary Statistics');
    console.log('='.repeat(60));

    const totalReduction = this.results.reduce((sum, r) => sum + Number(r.tokens.reductionPercent), 0);
    const avgReduction = (totalReduction / this.results.length).toFixed(2);
    
    const totalBytesSaved = this.results.reduce((sum, r) => sum + r.bytes.savings, 0);
    const avgByteSavings = (totalBytesSaved / this.results.length).toFixed(0);

    const totalTime = this.results.reduce((sum, r) => sum + Number(r.time.total), 0);
    const avgTime = (totalTime / this.results.length).toFixed(3);

    const formatCounts = this.results.reduce((acc, r) => {
      acc[r.format] = (acc[r.format] || 0) + 1;
      return acc;
    }, {});
    const allAccurate = this.results.every(r => r.accuracy.includes('✓'));

    console.log(`Total benchmarks:        ${this.results.length}`);
    console.log(`Format selections:       ${Object.entries(formatCounts).map(([fmt, count]) => `${fmt.toUpperCase()}: ${count}`).join(', ')}`);
    console.log(`Average token reduction: ${avgReduction}%`);
    console.log(`Average byte savings:    ${avgByteSavings} bytes`);
    console.log(`Average total time:      ${avgTime}ms`);
    console.log(`Data integrity:          ${allAccurate ? '✓ All lossless' : '✗ Some data loss'}`);

    console.log('\n🎯 Cost Savings Estimation (based on GPT-4 pricing)');
    console.log('─'.repeat(60));
    
    const costPer1kTokens = 0.03; // GPT-4 input cost
    const totalOriginalTokens = this.results.reduce((sum, r) => sum + r.tokens.minified, 0);
    const totalSelectedTokens = this.results.reduce((sum, r) => sum + r.tokens.selected, 0);
    const tokensSaved = totalOriginalTokens - totalSelectedTokens;
    const costSavings = (tokensSaved / 1000) * costPer1kTokens;

    console.log(`Original tokens:         ${totalOriginalTokens}`);
    console.log(`Selected format tokens:  ${totalSelectedTokens}`);
    console.log(`Tokens saved:            ${tokensSaved}`);
    console.log(`Cost savings:            $${costSavings.toFixed(4)} (per run)`);
    console.log(`Projected monthly:       $${(costSavings * 1000).toFixed(2)} (1k API calls/month)`);
  }
}

// Run benchmarks
const runner = new BenchmarkRunner();
runner.runAll().catch(console.error);
