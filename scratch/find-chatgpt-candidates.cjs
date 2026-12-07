const fs = require('fs');
const content = fs.readFileSync('request_9_full.txt', 'utf8');

// Find all URLs in request 9
const urlRegex = /https?:\/\/[^\s"'<>\)]+/gi;
const urls = content.match(urlRegex) || [];
console.log('Total URLs in request 9:', urls.length);
const uniqueUrls = [...new Set(urls)];
console.log('Unique URLs in request 9:', uniqueUrls.length);

uniqueUrls.forEach((u, i) => {
  console.log((i+1) + ': ' + u);
});
