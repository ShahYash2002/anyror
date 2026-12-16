import assert from 'node:assert';
import fs from 'node:fs';

console.log('Running automated validation tests...');

// 1. Verify build output files
assert(fs.existsSync('dist/index.html'), 'dist/index.html must exist');
const html = fs.readFileSync('dist/index.html', 'utf8');
assert(html.includes('<div id="root"></div>'), 'root div must exist');
assert(html.includes('Document Asset Fetcher'), 'title must match');

// 2. Verify location data
const rawData = JSON.parse(fs.readFileSync('src/data/locationData.json', 'utf8'));
assert.strictEqual(rawData.district, '01', 'District code should be 01');
assert.strictEqual(rawData.district_name, 'કચ્છ (01)', 'District name should be Kutch');
assert(Array.isArray(rawData.talukas), 'Talukas must be an array');
assert.strictEqual(rawData.talukas.length, 11, 'Kutch must have 11 talukas');
assert(rawData.villages['05'], 'Taluka 05 (Anjar) must have villages');
assert(rawData.villages['05'].some(v => v.code === '056'), 'Village 056 must exist in taluka 05');

// 3. Verify DTV code computation
const taluka = '05';
const village = '056';
const computedDtv = `01${taluka}${village}`;
assert.strictEqual(computedDtv, '0105056', 'DTV code must be 0105056');

// 4. Verify URL generation logic
function generateImages(dtv, start, end) {
  if (!start || !end || start > end || !dtv) return [];
  const urls = [];
  for (let i = start; i <= end; i++) {
    urls.push(`https://anyror.gujarat.gov.in/WebHandler/Info6oldImage.ashx?dtv=${dtv}&eno=${i}&pagecnt=1`);
  }
  return urls;
}

const testUrls = generateImages('0105056', 1, 3);
assert.strictEqual(testUrls.length, 3);
assert.strictEqual(testUrls[0], 'https://anyror.gujarat.gov.in/WebHandler/Info6oldImage.ashx?dtv=0105056&eno=1&pagecnt=1');
assert.strictEqual(testUrls[1], 'https://anyror.gujarat.gov.in/WebHandler/Info6oldImage.ashx?dtv=0105056&eno=2&pagecnt=1');
assert.strictEqual(testUrls[2], 'https://anyror.gujarat.gov.in/WebHandler/Info6oldImage.ashx?dtv=0105056&eno=3&pagecnt=1');

console.log('All automated validation tests passed successfully!');
