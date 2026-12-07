/**
 * Real-world comparison: Formatted JSON vs SERA format with DeepSeek API
 * Measures actual token usage and cost savings
 * 
 * Usage:
 *   DEEPSEEK_API_KEY=your_key_here npm run compare
 *   or
 *   export DEEPSEEK_API_KEY=your_key_here
 *   npm run compare
 */

import { SeraEncoder } from '../src/index.js';

const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY || 'sk-aef9b3cb1a5f49a2bf15109dc789d6ce';
const DEEPSEEK_API_URL = 'https://api.deepseek.com/chat/completions';

/**
 * Call DeepSeek API
 */
async function callDeepSeek(messages, model = 'deepseek-flash') {
  const response = await fetch(DEEPSEEK_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${DEEPSEEK_API_KEY}`
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.7,
      max_tokens: 500,
      stream: false
    })
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`DeepSeek API error: ${response.status} - ${error}`);
  }

  return await response.json();
}

/**
 * Test data - realistic user profile
 */
const testData = {
  user_profile: {
    user_id: "usr_789abc123",
    name: "Sarah Johnson",
    email: "sarah.johnson@company.com",
    role: "senior_developer",
    department: "engineering",
    hire_date: "2022-03-15",
    is_active: true,
    permissions: ["read", "write", "deploy", "admin"]
  },
  activity_metrics: {
    total_commits: 1247,
    pull_requests_created: 156,
    pull_requests_reviewed: 289,
    code_reviews_completed: 312,
    average_response_time_hours: 4.5,
    last_active: "2024-03-20T15:30:00Z"
  },
  projects: [
    {
      project_id: "proj_001",
      name: "Authentication Service",
      status: "active",
      role: "tech_lead",
      contribution_percentage: 45.2
    },
    {
      project_id: "proj_002",
      name: "API Gateway",
      status: "active",
      role: "contributor",
      contribution_percentage: 23.8
    },
    {
      project_id: "proj_003",
      name: "Database Migration Tool",
      status: "completed",
      role: "lead_developer",
      contribution_percentage: 67.5
    }
  ],
  technical_skills: {
    languages: ["JavaScript", "TypeScript", "Python", "Go", "Rust"],
    frameworks: ["Node.js", "React", "Vue", "FastAPI", "Express"],
    databases: ["PostgreSQL", "MongoDB", "Redis", "Elasticsearch"],
    tools: ["Docker", "Kubernetes", "Git", "Jenkins", "Terraform"]
  },
  performance_review: {
    overall_rating: 4.8,
    technical_expertise: 5.0,
    collaboration: 4.5,
    leadership: 4.9,
    innovation: 4.7,
    review_date: "2024-01-15",
    reviewer: "John Smith",
    comments: "Outstanding performance, excellent technical leadership and mentorship"
  }
};

/**
 * Save results to file
 */
import { writeFileSync } from 'fs';

/**
 * Run comparison test
 */
async function runComparison() {
  let outputLog = '';
  const log = (message) => {
    console.log(message);
    outputLog += message + '\n';
  };
  
  log('🚀 DeepSeek API Comparison: Formatted JSON vs SERA\n');
  log('='.repeat(70));
  
  if (!DEEPSEEK_API_KEY || DEEPSEEK_API_KEY === 'your_api_key_here') {
    log('\n❌ Error: DEEPSEEK_API_KEY not set!');
    log('\nPlease set your DeepSeek API key:');
    log('  DEEPSEEK_API_KEY=your_key npm run compare');
    log('\nOr get a key at: https://platform.deepseek.com/\n');
    process.exit(1);
  }
  
  log(`\n🔑 Using API key: ${DEEPSEEK_API_KEY.substring(0, 8)}...${DEEPSEEK_API_KEY.substring(DEEPSEEK_API_KEY.length - 4)}`);
  
  const systemPrompt = "You are a helpful assistant that analyzes employee data and provides insights.";
  
  // Test 1: Formatted JSON
  console.log('\n📤 Test 1: Sending FORMATTED JSON to DeepSeek API');
  console.log('-'.repeat(70));
  
  const formattedJson = JSON.stringify(testData, null, 2);
  const messagesRaw = [
    { role: 'system', content: systemPrompt },
    { 
      role: 'user', 
      content: `Analyze this employee data and provide a brief summary of their strengths:\n\n${formattedJson}` 
    }
  ];
  
  console.log(`Data size: ${formattedJson.length} bytes`);
  console.log(`\n📄 FULL JSON FORMAT:\n`);
  console.log(formattedJson);
  console.log('\n' + '-'.repeat(70));
  
  const startFormatted = Date.now();
  let responseFormatted;
  try {
    responseFormatted = await callDeepSeek(messagesRaw);
  } catch (error) {
    console.error('❌ Formatted JSON request failed:', error.message);
    return;
  }
  const timeFormatted = Date.now() - startFormatted;
  
  console.log(`✅ Response received in ${timeFormatted}ms`);
  console.log(`\nToken usage (Formatted JSON):`);
  console.log(`  • Prompt tokens:     ${responseFormatted.usage.prompt_tokens}`);
  console.log(`  • Completion tokens: ${responseFormatted.usage.completion_tokens}`);
  console.log(`  • Total tokens:      ${responseFormatted.usage.total_tokens}`);
  
  console.log(`\nLLM Response:`);
  console.log(responseFormatted.choices[0].message.content);
  
  // Test 2: SERA format
  console.log('\n\n📤 Test 2: Sending SERA FORMAT to DeepSeek API');
  console.log('-'.repeat(70));
  
  const encoder = new SeraEncoder();
  const seraContent = encoder.encode(testData);
  
  const messagesSera = [
    { role: 'system', content: systemPrompt },
    { 
      role: 'user', 
      content: `Analyze this employee data (in SERA format - a compact data representation) and provide a brief summary of their strengths:\n\n${seraContent}` 
    }
  ];
  
  console.log(`Data size: ${seraContent.length} bytes`);
  console.log(`\n📄 FULL SERA FORMAT:\n`);
  console.log(seraContent);
  console.log('\n' + '-'.repeat(70));
  
  const startSera = Date.now();
  let responseSera;
  try {
    responseSera = await callDeepSeek(messagesSera);
  } catch (error) {
    console.error('❌ SERA request failed:', error.message);
    return;
  }
  const timeSera = Date.now() - startSera;
  
  console.log(`\n✅ Response received in ${timeSera}ms`);
  console.log(`\nToken usage (SERA):`);
  console.log(`  • Prompt tokens:     ${responseSera.usage.prompt_tokens}`);
  console.log(`  • Completion tokens: ${responseSera.usage.completion_tokens}`);
  console.log(`  • Total tokens:      ${responseSera.usage.total_tokens}`);
  
  console.log(`\nLLM Response:`);
  console.log(responseSera.choices[0].message.content);
  
  // Comparison summary
  console.log('\n\n📊 COMPARISON SUMMARY');
  console.log('='.repeat(70));
  
  const tokensSaved = responseFormatted.usage.prompt_tokens - responseSera.usage.prompt_tokens;
  const percentSaved = ((tokensSaved / responseFormatted.usage.prompt_tokens) * 100).toFixed(2);
  const bytesSaved = formattedJson.length - seraContent.length;
  const bytesPercentSaved = ((bytesSaved / formattedJson.length) * 100).toFixed(2);
  
  console.log(`\n📏 Size Comparison:`);
  console.log(`  Formatted JSON: ${formattedJson.length} bytes`);
  console.log(`  SERA:           ${seraContent.length} bytes`);
  console.log(`  Saved:          ${bytesSaved} bytes (${bytesPercentSaved}%)`);
  
  console.log(`\n🔢 Token Comparison (Prompt):`);
  console.log(`  Formatted JSON: ${responseFormatted.usage.prompt_tokens} tokens`);
  console.log(`  SERA:           ${responseSera.usage.prompt_tokens} tokens`);
  console.log(`  Saved:          ${tokensSaved} tokens (${percentSaved}%)`);
  
  console.log(`\n⏱️  Latency Comparison:`);
  console.log(`  Formatted JSON: ${timeFormatted}ms`);
  console.log(`  SERA:           ${timeSera}ms`);
  console.log(`  Difference:     ${Math.abs(timeFormatted - timeSera)}ms ${timeFormatted > timeSera ? '(SERA faster)' : '(Formatted JSON faster)'}`);
  
  // Cost calculation (DeepSeek pricing)
  // DeepSeek-chat: $0.14 per 1M input tokens, $0.28 per 1M output tokens
  const inputCostPer1M = 0.14;
  const outputCostPer1M = 0.28;
  
  const costFormatted = (responseFormatted.usage.prompt_tokens / 1000000 * inputCostPer1M) +
                       (responseFormatted.usage.completion_tokens / 1000000 * outputCostPer1M);
  const costSera = (responseSera.usage.prompt_tokens / 1000000 * inputCostPer1M) +
                   (responseSera.usage.completion_tokens / 1000000 * outputCostPer1M);
  const costSaved = costFormatted - costSera;
  
  console.log(`\n💰 Cost Comparison (DeepSeek pricing):`);
  console.log(`  Input:  $${inputCostPer1M}/1M tokens`);
  console.log(`  Output: $${outputCostPer1M}/1M tokens`);
  console.log(`\n  Formatted JSON cost: $${costFormatted.toFixed(6)}`);
  console.log(`  SERA cost:           $${costSera.toFixed(6)}`);
  console.log(`  Saved per call:      $${costSaved.toFixed(6)}`);
  
  console.log(`\n📈 Projected Savings:`);
  console.log(`  1,000 calls/month:    $${(costSaved * 1000).toFixed(4)}`);
  console.log(`  10,000 calls/month:   $${(costSaved * 10000).toFixed(3)}`);
  console.log(`  100,000 calls/month:  $${(costSaved * 100000).toFixed(2)}`);
  console.log(`  1,000,000 calls/month: $${(costSaved * 1000000).toFixed(2)}`);
  
  console.log(`\n✅ Test completed successfully!`);
}

// Run the comparison
runComparison().catch(error => {
  console.error('\n❌ Test failed:', error);
  process.exit(1);
});
