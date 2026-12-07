/**
 * Simple API key test - Verify your DeepSeek API key works
 */

const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY || 'sk-aef9b3cb1a5f49a2bf15109dc789d6ce';
const DEEPSEEK_API_URL = 'https://api.deepseek.com/chat/completions';

async function testAPIKey() {
  console.log('🔑 Testing DeepSeek API Key\n');
  console.log('='.repeat(60));
  console.log(`API Key: ${DEEPSEEK_API_KEY.substring(0, 8)}...${DEEPSEEK_API_KEY.substring(DEEPSEEK_API_KEY.length - 4)}`);
  console.log(`Length:  ${DEEPSEEK_API_KEY.length} characters`);
  console.log(`Format:  ${DEEPSEEK_API_KEY.startsWith('sk-') ? '✓ Starts with sk-' : '✗ Does not start with sk-'}`);
  console.log(`Endpoint: ${DEEPSEEK_API_URL}`);
  console.log('='.repeat(60));
  
  console.log('\n📡 Testing API connection...\n');
  
  // Minimal test request
  const messages = [
    { role: 'user', content: 'Say "Hello!"' }
  ];
  
  try {
    const response = await fetch(DEEPSEEK_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`
      },
      body: JSON.stringify({
        model: 'deepseek-flash',
        messages: messages,
        max_tokens: 10,
        stream: false
      })
    });
    
    console.log(`Status: ${response.status} ${response.statusText}`);
    
    const data = await response.text();
    
    if (!response.ok) {
      console.log('\n❌ API Request Failed\n');
      console.log('Response:', data);
      
      try {
        const errorData = JSON.parse(data);
        console.log('\n💡 Troubleshooting:');
        
        if (errorData.error?.message?.includes('invalid')) {
          console.log('  1. Check if your API key is correct');
          console.log('  2. Verify the key is activated on https://platform.deepseek.com/');
          console.log('  3. Make sure you have credits/quota available');
          console.log('  4. Try generating a new API key');
        }
        
        if (errorData.error?.type === 'authentication_error') {
          console.log('\n  → This is an authentication error');
          console.log('  → Your key format looks correct but is not being accepted');
          console.log('  → Please verify on the DeepSeek dashboard');
        }
      } catch (e) {
        // Not JSON
      }
      
      return false;
    }
    
    const result = JSON.parse(data);
    console.log('\n✅ API Key is Valid!\n');
    console.log('Response:', result.choices[0].message.content);
    console.log('\nToken usage:');
    console.log(`  Prompt:     ${result.usage.prompt_tokens}`);
    console.log(`  Completion: ${result.usage.completion_tokens}`);
    console.log(`  Total:      ${result.usage.total_tokens}`);
    
    return true;
    
  } catch (error) {
    console.log('\n❌ Connection Error\n');
    console.log('Error:', error.message);
    console.log('\n💡 Possible issues:');
    console.log('  1. No internet connection');
    console.log('  2. Firewall blocking the request');
    console.log('  3. DeepSeek API endpoint is down');
    return false;
  }
}

console.log('DeepSeek API Key Test');
console.log('Usage: DEEPSEEK_API_KEY=your_key node examples/test-api-key.js\n');

testAPIKey().then(success => {
  if (success) {
    console.log('\n✨ Your API key works! You can now run: npm run compare');
  } else {
    console.log('\n⚠️  Please fix the API key issue before running the comparison.');
  }
});
