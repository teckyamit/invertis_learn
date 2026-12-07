const fs = require('fs');
const cat = JSON.parse(fs.readFileSync('prisma/catalogue.json', 'utf8'));

const subMap = new Map();
(cat.data.subject || []).forEach(s => subMap.set(s.id, s));

const extBySub = {};
(cat.data.externalResource || []).forEach(e => {
  extBySub[e.subjectId] = (extBySub[e.subjectId] || 0) + 1;
});

const vidBySub = {};
(cat.data.videoLecture || []).forEach(v => {
  vidBySub[v.subjectId] = (vidBySub[v.subjectId] || 0) + 1;
});

const allSubsWithRes = new Set([...Object.keys(extBySub), ...Object.keys(vidBySub)]);
console.log('Subjects with resources in catalogue.json:', allSubsWithRes.size);

allSubsWithRes.forEach(subId => {
  const sub = subMap.get(subId);
  const code = sub ? sub.code : 'UNKNOWN';
  const name = sub ? sub.name : 'UNKNOWN';
  console.log(code + ' (' + name + '): ' + (extBySub[subId] || 0) + ' notes, ' + (vidBySub[subId] || 0) + ' vids');
});
