export interface AppLinksConfig {
  apple: { teamId: string | null; bundleIds: string[] };
  android: { package: string; sha256: string[] };
  paths: string[];
}
export function loadAppLinks(path?: URL | string): AppLinksConfig;
export function appleAssociation(config: AppLinksConfig): unknown;
export function androidAssociation(config: AppLinksConfig): unknown;
