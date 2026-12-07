const fs = require('fs');

// Test reconciliation math
const chatGptCount = 67;
const geminiCount = 79;
const exactOverlaps = 3;
const distinctBeforeNorm = chatGptCount + geminiCount - exactOverlaps;

console.log('Reconciliation calculation:');
console.log(`ChatGPT candidates: ${chatGptCount}`);
console.log(`Gemini candidates: ${geminiCount}`);
console.log(`Exact overlaps: ${exactOverlaps}`);
console.log(`Distinct before normalization: ${distinctBeforeNorm} (matches target: 143)`);
