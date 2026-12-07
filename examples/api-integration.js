/**
 * Example: LLM API Integration with SERA
 * Demonstrates how to use SERA with OpenAI or similar APIs
 */

import { SeraAdapter } from '../src/index.js';

/**
 * Simulated LLM API call (replace with actual OpenAI/Anthropic/etc. API)
 */
async function callLLMAPI(messages, options = {}) {
  // This is a mock - replace with actual API call
  // Example: const response = await openai.chat.completions.create({ ... });
  
  return {
    response: "Mock LLM response",
    tokensUsed: options.estimatedTokens || 100
  };
}

/**
 * Send data to LLM with automatic SERA optimization
 */
async function sendToLLM(systemPrompt, userData) {
  console.log('🚀 Sending data to LLM with SERA optimization\n');
  
  const adapter = new SeraAdapter({ 
    model: 'gpt-4', 
    minReduction: 5 
  });

  await adapter.init();

  // Prepare the data
  const prepared = await adapter.prepare(userData);

  console.log('📊 Optimization Results:');
  console.log(`  Format selected: ${prepared.format.toUpperCase()}`);
  console.log(`  Token reduction: ${prepared.stats.reductionPercent}%`);
  console.log(`  Tokens saved:    ${prepared.stats.reductionTokens}`);
  console.log('');

  // Construct the prompt
  let userMessage;
  if (prepared.format === 'sera') {
    userMessage = `Here is user data in SERA format (a compact representation):\n\n${prepared.content}\n\nPlease analyze this data.`;
  } else {
    userMessage = `Here is user data:\n\n${prepared.content}\n\nPlease analyze this data.`;
  }

  const messages = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userMessage }
  ];

  console.log('📤 Sending to LLM API...');
  console.log('Message preview:');
  console.log(userMessage.slice(0, 200) + '...\n');

  // Call the API
  const response = await callLLMAPI(messages, {
    estimatedTokens: prepared.stats.selected
  });

  console.log('✅ Response received');
  console.log(`💰 Cost savings: ${prepared.stats.reductionTokens} tokens = ~$${(prepared.stats.reductionTokens / 1000 * 0.03).toFixed(4)}`);

  adapter.cleanup();

  return response;
}

// Example usage
const systemPrompt = "You are a helpful assistant that analyzes user data and provides insights.";

const userData = {
  user_profile: {
    user_id: "usr_789",
    name: "Bob Smith",
    email: "bob@example.com",
    subscription_tier: "premium",
    account_created: "2024-01-15",
    last_login: "2024-03-20T14:30:00Z"
  },
  activity: {
    total_sessions: 156,
    average_session_duration_minutes: 23,
    features_used: ["dashboard", "analytics", "reports", "exports"],
    most_used_feature: "analytics"
  },
  preferences: {
    theme: "dark",
    language: "en-US",
    notifications_enabled: true,
    email_frequency: "weekly"
  },
  billing: {
    current_plan: "pro",
    monthly_cost: 49.99,
    next_billing_date: "2024-04-01",
    payment_method: "card_ending_4242"
  }
};

sendToLLM(systemPrompt, userData)
  .then(() => console.log('\n✨ Done!'))
  .catch(console.error);
