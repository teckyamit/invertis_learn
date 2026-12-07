const fs = require('fs');
const htmlA = fs.readFileSync('C:/Users/amitp/.gemini/antigravity/brain/b8f499ed-4ced-49c7-9a45-e44e4aa6579c/.user_uploaded/media_1795346342371_baa27ea4.html', 'utf8');

const urlRegex = /https?:\/\/[^\s"'<>]+/gi;
const matches = htmlA.match(urlRegex) || [];
console.log('Total URLs found in htmlA:', matches.length);
const uniqueUrls = [...new Set(matches)];
console.log('Unique URLs found in htmlA:', uniqueUrls.length);
uniqueUrls.forEach((u, i) => console.log((i+1) + ': ' + u));
