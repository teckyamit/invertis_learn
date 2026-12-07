/**
 * scratch/parse-chatgpt-baseline.cjs
 * Parses the pre-existing seed data and Report A baseline resources.
 */
const fs = require('fs');
const path = require('path');

const prevSeedFile = path.join(__dirname, '..', 'prev-seed-curated-cse-resources.js');
const prevSeedContent = fs.readFileSync(prevSeedFile, 'utf8');

const startIdx = prevSeedContent.indexOf('const curatedResourcesData = [');
const endIdx = prevSeedContent.indexOf('async function seedCuratedCseResources');
const arrStr = prevSeedContent.slice(startIdx + 'const curatedResourcesData = '.length, endIdx).trim().replace(/;$/, '');
const baselineBlocks = eval(arrStr);

console.log('Parsed baseline blocks:', baselineBlocks.length);

let totalNotes = 0;
let totalVideos = 0;
let totalPlacements = 0;

const noteUrls = new Set();
const videoUrls = new Set();

baselineBlocks.forEach(block => {
  const codes = block.targetCodes || [];
  (block.resources || []).forEach(r => {
    totalNotes++;
    noteUrls.add(r.url);
    totalPlacements += codes.length;
  });
  (block.videos || []).forEach(v => {
    totalVideos++;
    videoUrls.add(v.youtubeUrl);
    totalPlacements += codes.length;
  });
});

console.log(`Unique notes: ${noteUrls.size}, Unique videos: ${videoUrls.size}`);
console.log(`Total unique URLs: ${new Set([...noteUrls, ...videoUrls]).size}`);
console.log(`Total placements across subjects: ${totalPlacements}`);
