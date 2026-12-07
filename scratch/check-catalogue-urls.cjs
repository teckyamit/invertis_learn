const fs = require('fs');
const cat = JSON.parse(fs.readFileSync('prisma/catalogue.json', 'utf8'));

const ext = cat.data.externalResource || [];
const vids = cat.data.videoLecture || [];

const allUrls = new Set();
const extUrls = new Set();
const vidUrls = new Set();

ext.forEach(e => {
  extUrls.add(e.url);
  allUrls.add(e.url);
});

vids.forEach(v => {
  vidUrls.add(v.youtubeUrl);
  allUrls.add(v.youtubeUrl);
});

console.log('Unique external note URLs in catalogue.json:', extUrls.size);
console.log('Unique video URLs in catalogue.json:', vidUrls.size);
console.log('Total unique resource URLs in catalogue.json:', allUrls.size);
console.log('Total placements in catalogue.json:', ext.length + vids.length);
