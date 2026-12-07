/**
 * Cost Calculator - Calculate real savings across different LLM providers
 * Shows tangible ROI in dollars
 */

export class CostCalculator {
  constructor() {
    // Pricing as of 2024-2025 (per 1M tokens)
    this.pricing = {
      'gpt-4': { input: 30.00, output: 60.00 },
      'gpt-4-turbo': { input: 10.00, output: 30.00 },
      'gpt-3.5-turbo': { input: 0.50, output: 1.50 },
      'claude-3-opus': { input: 15.00, output: 75.00 },
      'claude-3-sonnet': { input: 3.00, output: 15.00 },
      'claude-3-haiku': { input: 0.25, output: 1.25 },
      'deepseek-chat': { input: 0.14, output: 0.28 },
      'deepseek-coder': { input: 0.14, output: 0.28 },
      'gemini-pro': { input: 0.50, output: 1.50 },
      'gemini-ultra': { input: 2.00, output: 6.00 },
    };
  }

  /**
   * Calculate cost for a single request
   */
  calculateRequestCost(model, inputTokens, outputTokens) {
    const prices = this.pricing[model] || this.pricing['gpt-4'];
    const inputCost = (inputTokens / 1000000) * prices.input;
    const outputCost = (outputTokens / 1000000) * prices.output;
    return {
      input: inputCost,
      output: outputCost,
      total: inputCost + outputCost
    };
  }

  /**
   * Calculate savings from SERA optimization
   */
  calculateSavings(model, originalTokens, seraTokens, outputTokens, callsPerMonth = 1000) {
    const originalCost = this.calculateRequestCost(model, originalTokens, outputTokens);
    const seraCost = this.calculateRequestCost(model, seraTokens, outputTokens);
    
    const savingsPerCall = originalCost.total - seraCost.total;
    const tokensSaved = originalTokens - seraTokens;
    const percentSaved = ((tokensSaved / originalTokens) * 100).toFixed(2);

    return {
      perRequest: {
        original: originalCost.total,
        sera: seraCost.total,
        saved: savingsPerCall,
        tokensSaved: tokensSaved,
        percentSaved: percentSaved
      },
      monthly: {
        calls: callsPerMonth,
        saved: savingsPerCall * callsPerMonth,
        tokensSaved: tokensSaved * callsPerMonth
      },
      yearly: {
        saved: savingsPerCall * callsPerMonth * 12,
        tokensSaved: tokensSaved * callsPerMonth * 12
      },
      breakdown: {
        inputSavings: (originalCost.input - seraCost.input) * callsPerMonth,
        outputSavings: 0 // SERA only optimizes input
      }
    };
  }

  /**
   * Calculate ROI for different company sizes
   */
  calculateROI(tokensSaved, percentSaved) {
    const scenarios = {
      startup: { monthlySpend: 5000, description: 'Small Startup' },
      growing: { monthlySpend: 25000, description: 'Growing Company' },
      enterprise: { monthlySpend: 85000, description: 'Mid-Size Enterprise' },
      large: { monthlySpend: 500000, description: 'Large Enterprise' }
    };

    const results = {};
    
    for (const [key, scenario] of Object.entries(scenarios)) {
      const monthlySavings = scenario.monthlySpend * (percentSaved / 100);
      const yearlySavings = monthlySavings * 12;
      
      results[key] = {
        description: scenario.description,
        monthlySpend: scenario.monthlySpend,
        monthlySavings: monthlySavings,
        yearlySavings: yearlySavings,
        threeYearSavings: yearlySavings * 3
      };
    }

    return results;
  }

  /**
   * Generate a detailed cost report
   */
  generateReport(comparisonData) {
    const { model, originalTokens, seraTokens, outputTokens, callsPerMonth } = comparisonData;
    
    const savings = this.calculateSavings(model, originalTokens, seraTokens, outputTokens, callsPerMonth);
    const percentSaved = parseFloat(savings.perRequest.percentSaved);
    const roi = this.calculateROI(savings.perRequest.tokensSaved, percentSaved);

    return {
      summary: {
        model,
        originalTokens,
        seraTokens,
        tokensSaved: savings.perRequest.tokensSaved,
        percentSaved: savings.perRequest.percentSaved + '%'
      },
      costs: {
        perRequest: savings.perRequest,
        monthly: savings.monthly,
        yearly: savings.yearly
      },
      roi,
      recommendation: this.getRecommendation(percentSaved, callsPerMonth)
    };
  }

  /**
   * Get recommendation based on savings
   */
  getRecommendation(percentSaved, callsPerMonth) {
    if (percentSaved >= 20) {
      return {
        verdict: 'Highly Recommended',
        reason: `${percentSaved.toFixed(1)}% token reduction provides significant cost savings`,
        action: 'Deploy SERA immediately for maximum ROI'
      };
    } else if (percentSaved >= 10) {
      return {
        verdict: 'Recommended',
        reason: `${percentSaved.toFixed(1)}% reduction is meaningful for high-volume applications`,
        action: callsPerMonth > 10000 ? 'Deploy for high-traffic endpoints' : 'Consider for scaling'
      };
    } else if (percentSaved >= 5) {
      return {
        verdict: 'Consider',
        reason: `${percentSaved.toFixed(1)}% reduction provides modest savings`,
        action: 'Test with production workloads before full deployment'
      };
    } else {
      return {
        verdict: 'Not Recommended',
        reason: `${percentSaved.toFixed(1)}% reduction may not justify the implementation overhead`,
        action: 'Use standard JSON for this use case'
      };
    }
  }

  /**
   * Format currency
   */
  formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  }

  /**
   * Format large numbers
   */
  formatNumber(num) {
    return new Intl.NumberFormat('en-US').format(num);
  }

  /**
   * Print a beautiful report to console
   */
  printReport(report) {
    console.log('\n' + '='.repeat(70));
    console.log('💰 SERA COST SAVINGS REPORT');
    console.log('='.repeat(70));

    console.log('\n📊 Summary:');
    console.log(`  Model:           ${report.summary.model}`);
    console.log(`  Original Tokens: ${this.formatNumber(report.summary.originalTokens)}`);
    console.log(`  SERA Tokens:     ${this.formatNumber(report.summary.seraTokens)}`);
    console.log(`  Tokens Saved:    ${this.formatNumber(report.summary.tokensSaved)} (${report.summary.percentSaved})`);

    console.log('\n💵 Cost Analysis:');
    console.log(`  Per Request:`);
    console.log(`    Original: ${this.formatCurrency(report.costs.perRequest.original)}`);
    console.log(`    SERA:     ${this.formatCurrency(report.costs.perRequest.sera)}`);
    console.log(`    Saved:    ${this.formatCurrency(report.costs.perRequest.saved)}`);

    console.log(`\n  Monthly (${this.formatNumber(report.costs.monthly.calls)} calls):`);
    console.log(`    Savings:  ${this.formatCurrency(report.costs.monthly.saved)}`);
    console.log(`    Tokens:   ${this.formatNumber(report.costs.monthly.tokensSaved)} saved`);

    console.log(`\n  Yearly:`);
    console.log(`    Savings:  ${this.formatCurrency(report.costs.yearly.saved)}`);
    console.log(`    Tokens:   ${this.formatNumber(report.costs.yearly.tokensSaved)} saved`);

    console.log('\n🏢 ROI by Company Size:');
    for (const [key, scenario] of Object.entries(report.roi)) {
      console.log(`\n  ${scenario.description}:`);
      console.log(`    Monthly Spend:   ${this.formatCurrency(scenario.monthlySpend)}`);
      console.log(`    Monthly Savings: ${this.formatCurrency(scenario.monthlySavings)}`);
      console.log(`    Yearly Savings:  ${this.formatCurrency(scenario.yearlySavings)}`);
      console.log(`    3-Year Savings:  ${this.formatCurrency(scenario.threeYearSavings)}`);
    }

    console.log('\n✅ Recommendation:');
    console.log(`  Verdict: ${report.recommendation.verdict}`);
    console.log(`  Reason:  ${report.recommendation.reason}`);
    console.log(`  Action:  ${report.recommendation.action}`);

    console.log('\n' + '='.repeat(70) + '\n');
  }
}
