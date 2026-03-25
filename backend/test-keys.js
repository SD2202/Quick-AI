require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const Anthropic = require('@anthropic-ai/sdk');
const OpenAI = require('openai');
const fs = require('fs');

async function testKeys() {
  const results = {};

  try {
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: 'test' }],
      max_tokens: 5
    });
    results.openai = '✅ Works';
  } catch (e) {
    results.openai = '❌ ' + e.message;
  }

  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    await model.generateContent('test');
    results.gemini = '✅ Works';
  } catch (e) {
    results.gemini = '❌ ' + e.message;
  }

  try {
    const anthropic = new Anthropic({ apiKey: process.env.CLAUDE_API_KEY });
    await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 5,
      messages: [{ role: 'user', content: 'test' }]
    });
    results.claude = '✅ Works';
  } catch (e) {
    results.claude = '❌ ' + e.message;
  }

  fs.writeFileSync('test-results.json', JSON.stringify(results, null, 2));
}

testKeys();
