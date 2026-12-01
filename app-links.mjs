// Builds the Universal Links / App Links association files from app-links.json
// (Voya B6.2). Shared by the Vite build and `npm run check:links`.
import { readFileSync } from 'node:fs';

const TEAM_ID = /^[A-Z0-9]{10}$/;
const BUNDLE_ID = /^[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/;
const SHA256 = /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/;

export function loadAppLinks(path = new URL('./app-links.json', import.meta.url)) {
  const config = JSON.parse(readFileSync(path, 'utf8'));
  const problems = [];
  const { apple, android, paths } = config;
  if (apple.teamId !== null && !TEAM_ID.test(apple.teamId)) problems.push('apple.teamId must be 10 upper-case letters/digits, or null');
  if (!Array.isArray(apple.bundleIds) || !apple.bundleIds.every((b) => BUNDLE_ID.test(b))) problems.push('apple.bundleIds must be bundle identifiers');
  if (!BUNDLE_ID.test(android.package)) problems.push('android.package must be a package name');
  if (!Array.isArray(android.sha256) || !android.sha256.every((s) => SHA256.test(s))) problems.push('android.sha256 must be AA:BB:… SHA-256 fingerprints');
  if (!Array.isArray(paths) || !paths.every((p) => /^\/[A-Za-z0-9_/-]*\*?$/.test(p))) problems.push('paths must be site paths like /i/*');
  if (problems.length) throw new Error(`app-links.json is invalid:\n  - ${problems.join('\n  - ')}`);
  return config;
}

/** apple-app-site-association (no extension, served as application/json). */
export function appleAssociation(config) {
  const appIDs = config.apple.teamId ? config.apple.bundleIds.map((b) => `${config.apple.teamId}.${b}`) : [];
  return {
    applinks: {
      details: appIDs.length
        ? [{ appIDs, components: config.paths.map((p) => ({ '/': p, comment: 'Voya invitation links' })) }]
        : [],
    },
  };
}

/** Digital Asset Links for Android App Links. */
export function androidAssociation(config) {
  if (!config.android.sha256.length) return [];
  return [
    {
      relation: ['delegate_permission/common.handle_all_urls'],
      target: { namespace: 'android_app', package_name: config.android.package, sha256_cert_fingerprints: config.android.sha256 },
    },
  ];
}
