const fs = require('fs');
const htmlB = fs.readFileSync('C:/Users/amitp/.gemini/antigravity/brain/b8f499ed-4ced-49c7-9a45-e44e4aa6579c/.user_uploaded/media_1795367352969_e887d8cc.html', 'utf8');

const start = htmlB.indexOf('const AUDIT_DATA =');
const end = htmlB.indexOf('};', start);
const jsonStr = htmlB.slice(start + 'const AUDIT_DATA ='.length, end + 1);
const auditData = JSON.parse(jsonStr);

const reg = auditData.resourceRegistry || [];
const regUrls = new Set();
reg.forEach(r => regUrls.add(r.url));

console.log('Report B resourceRegistry length:', reg.length);
console.log('Report B unique URLs:', regUrls.size);
