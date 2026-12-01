// `npm run check:links`: validates app-links.json and, after a build, that
// dist/ holds the association files and the invitation fallback page.
import { existsSync, readFileSync } from 'node:fs';
import { androidAssociation, appleAssociation, loadAppLinks } from '../app-links.mjs';

const config = loadAppLinks();
const apple = appleAssociation(config);
const android = androidAssociation(config);
console.log(`apple appIDs: ${apple.applinks.details[0]?.appIDs.join(', ') || '(none yet: set apple.teamId)'}`);
console.log(`android: ${android.length ? config.android.package : '(none yet: set android.sha256)'}`);
if (existsSync('dist')) {
  for (const file of ['dist/.well-known/apple-app-site-association', 'dist/.well-known/assetlinks.json']) {
    JSON.parse(readFileSync(file, 'utf8'));
  }
  for (const file of ['dist/i/index.html', 'dist/404.html', 'dist/_headers', 'dist/_redirects']) {
    if (!existsSync(file)) throw new Error(`${file} is missing`);
  }
  const page = readFileSync('dist/i/index.html', 'utf8');
  if (!page.includes('no-referrer') || !page.includes('noindex')) throw new Error('the invitation page must send no referrer and be noindex');
  if (/(src|href)="https?:\/\//.test(page)) throw new Error('the invitation page must not load anything from another origin');
  console.log('dist: association files and invitation page present');
}
