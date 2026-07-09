const fs = require('fs');
let content = fs.readFileSync('src/server/ai.ts', 'utf8');

const retryFunc = `
async function generateContentWithRetry(ai, options, maxRetries = 3) {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await ai.models.generateContent(options);
    } catch (err) {
      const isRetryable = err.status === 'UNAVAILABLE' || err.status === 'RESOURCE_EXHAUSTED' || (err.message && (err.message.includes('503') || err.message.includes('429')));
      if (!isRetryable || attempt === maxRetries - 1) {
        throw err;
      }
      console.log(\`Retryable error (\${err.status || err.message}), attempt \${attempt + 1}/\${maxRetries}. Waiting before retry...\`);
      await new Promise(r => setTimeout(r, 2000 * Math.pow(2, attempt)));
    }
  }
}
`;

if (!content.includes('generateContentWithRetry')) {
  content = content.replace('export function getGeminiClient(): GoogleGenAI {', retryFunc + '\nexport function getGeminiClient(): GoogleGenAI {');
  
  content = content.replace(/await ai\.models\.generateContent\(\{/g, 'await generateContentWithRetry(ai, {');
}

fs.writeFileSync('src/server/ai.ts', content);
