/**
 * Debug script - Shows exact API request and raw response
 */

import { SeraEncoder } from '../src/index.js';
import { writeFileSync } from 'fs';

const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY || 'sk-aef9b3cb1a5f49a2bf15109dc789d6ce';
const DEEPSEEK_API_URL = 'https://api.deepseek.com/chat/completions';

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

async function debugTest() {
  let output = '';
  output += '================================================================================\n';
  output += '                    DEBUG: RAW API REQUEST AND RESPONSE\n';
  output += '================================================================================\n\n';
  output += `Test Time: ${new Date().toISOString()}\n\n`;
  
  const systemPrompt = "You are a helpful assistant that analyzes employee data and provides insights.";
  
  // TEST 1: JSON FORMAT
  console.log('📤 Testing JSON format...\n');
  
  const formattedJson = JSON.stringify(testData, null, 2);
  const jsonMessages = [
    { role: 'system', content: systemPrompt },
    { 
      role: 'user', 
      content: `Analyze this employee data and provide a brief summary of their strengths:\n\n${formattedJson}` 
    }
  ];
  
  const jsonRequestBody = {
    model: 'deepseek-flash',
    messages: jsonMessages,
    temperature: 0.7,
    max_tokens: 1000,  // Matched with SERA for fair comparison
    stream: false
  };
  
  output += '================================================================================\n';
  output += '                    TEST 1: JSON FORMAT\n';
  output += '================================================================================\n\n';
  output += '--- REQUEST SENT TO API ---\n\n';
  output += `URL: ${DEEPSEEK_API_URL}\n`;
  output += `Method: POST\n`;
  output += `Headers: Authorization: Bearer ${DEEPSEEK_API_KEY.substring(0, 10)}...\n\n`;
  output += 'Request Body:\n';
  output += JSON.stringify(jsonRequestBody, null, 2) + '\n\n';
  
  console.log('Request Body (JSON format):');
  console.log(JSON.stringify(jsonRequestBody, null, 2));
  console.log('\n' + '='.repeat(70) + '\n');
  
  const jsonResponse = await fetch(DEEPSEEK_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${DEEPSEEK_API_KEY}`
    },
    body: JSON.stringify(jsonRequestBody)
  });
  
  const jsonData = await jsonResponse.json();
  
  output += '--- RAW API RESPONSE ---\n\n';
  output += JSON.stringify(jsonData, null, 2) + '\n\n';
  
  console.log('Raw Response (JSON format):');
  console.log(JSON.stringify(jsonData, null, 2));
  console.log('\n' + '='.repeat(70) + '\n');
  
  output += '--- EXTRACTED DATA ---\n\n';
  output += `Status: ${jsonResponse.status}\n`;
  output += `Prompt Tokens: ${jsonData.usage.prompt_tokens}\n`;
  output += `Completion Tokens: ${jsonData.usage.completion_tokens}\n`;
  output += `Total Tokens: ${jsonData.usage.total_tokens}\n\n`;
  output += 'AI Response Text:\n';
  output += jsonData.choices[0].message.content + '\n\n';
  output += `Response Length: ${jsonData.choices[0].message.content.length} characters\n\n`;
  
  // TEST 2: SERA FORMAT
  console.log('📤 Testing SERA format...\n');
  
  const encoder = new SeraEncoder();
  const seraContent = encoder.encode(testData);
  
  const seraMessages = [
    { role: 'system', content: systemPrompt },
    { 
      role: 'user', 
      content: `Analyze this employee data and provide a brief summary of their strengths:\n\n${seraContent}` 
    }
  ];
  
  const seraRequestBody = {
    model: 'deepseek-flash',
    messages: seraMessages,
    temperature: 0.7,
    max_tokens: 1000,  // Increased to allow for reasoning + response
    stream: false
  };
  
  output += '================================================================================\n';
  output += '                    TEST 2: SERA FORMAT\n';
  output += '================================================================================\n\n';
  output += '--- REQUEST SENT TO API ---\n\n';
  output += `URL: ${DEEPSEEK_API_URL}\n`;
  output += `Method: POST\n`;
  output += `Headers: Authorization: Bearer ${DEEPSEEK_API_KEY.substring(0, 10)}...\n\n`;
  output += 'Request Body:\n';
  output += JSON.stringify(seraRequestBody, null, 2) + '\n\n';
  
  console.log('Request Body (SERA format):');
  console.log(JSON.stringify(seraRequestBody, null, 2));
  console.log('\n' + '='.repeat(70) + '\n');
  
  const seraResponse = await fetch(DEEPSEEK_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${DEEPSEEK_API_KEY}`
    },
    body: JSON.stringify(seraRequestBody)
  });
  
  const seraData = await seraResponse.json();
  
  output += '--- RAW API RESPONSE ---\n\n';
  output += JSON.stringify(seraData, null, 2) + '\n\n';
  
  console.log('Raw Response (SERA format):');
  console.log(JSON.stringify(seraData, null, 2));
  console.log('\n' + '='.repeat(70) + '\n');
  
  output += '--- EXTRACTED DATA ---\n\n';
  output += `Status: ${seraResponse.status}\n`;
  output += `Prompt Tokens: ${seraData.usage.prompt_tokens}\n`;
  output += `Completion Tokens: ${seraData.usage.completion_tokens}\n`;
  output += `Total Tokens: ${seraData.usage.total_tokens}\n\n`;
  output += 'AI Response Text:\n';
  output += `"${seraData.choices[0].message.content}"\n\n`;
  output += `Response Length: ${seraData.choices[0].message.content.length} characters\n`;
  output += `Response is empty: ${seraData.choices[0].message.content.trim() === ''}\n`;
  output += `Response type: ${typeof seraData.choices[0].message.content}\n\n`;
  
  // Check for finish reason
  output += `Finish Reason: ${seraData.choices[0].finish_reason}\n\n`;
  
  // COMPARISON
  output += '================================================================================\n';
  output += '                    COMPARISON\n';
  output += '================================================================================\n\n';
  
  const tokensSaved = jsonData.usage.prompt_tokens - seraData.usage.prompt_tokens;
  const percentSaved = ((tokensSaved / jsonData.usage.prompt_tokens) * 100).toFixed(2);
  
  output += `JSON Prompt Tokens:  ${jsonData.usage.prompt_tokens}\n`;
  output += `SERA Prompt Tokens:  ${seraData.usage.prompt_tokens}\n`;
  output += `Tokens Saved:        ${tokensSaved} (${percentSaved}%)\n\n`;
  
  output += `JSON Response Length:  ${jsonData.choices[0].message.content.length} chars\n`;
  output += `SERA Response Length:  ${seraData.choices[0].message.content.length} chars\n\n`;
  
  output += '================================================================================\n';
  
  // Save to file
  writeFileSync('DEBUG_RAW_API_RESPONSE.txt', output, 'utf8');
  
  console.log('✅ Debug complete!');
  console.log('📄 Saved to: DEBUG_RAW_API_RESPONSE.txt\n');
  console.log(`Token Reduction: ${percentSaved}%`);
  console.log(`JSON Response: ${jsonData.choices[0].message.content.length} characters`);
  console.log(`SERA Response: ${seraData.choices[0].message.content.length} characters`);
  
  if (seraData.choices[0].message.content.trim() === '') {
    console.log('\n⚠️  WARNING: SERA response is empty!');
    console.log(`Finish reason: ${seraData.choices[0].finish_reason}`);
  }
}

debugTest().catch(error => {
  console.error('❌ Error:', error);
  process.exit(1);
});
