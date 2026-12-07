const fs = require('fs');
const htmlB = fs.readFileSync('C:/Users/amitp/.gemini/antigravity/brain/b8f499ed-4ced-49c7-9a45-e44e4aa6579c/.user_uploaded/media_1795367352969_e887d8cc.html', 'utf8');

const match = htmlB.match(/const AUDIT_DATA = ({[\s\S]*?});/);
const auditData = JSON.parse(match[1]);

console.log('Gemini subjects length:', auditData.subjects.length);
auditData.subjects.forEach(s => {
  console.log(s.subjectCode || s.code, '|', s.title || s.name || s.subjectName);
});
