import * as http from '../plugins/http';
import * as storage from './storage';

const RELEASE_CACHE_TTL = 60 * 60 * 1000;

export default async function fetchGitHubRelease(version = '') {
  const cacheKey = `cache:github-release:${version || 'prerelease'}`;
  const cached = storage.get(cacheKey);

  if (cached && cached.release && cached.timestamp > Date.now() - RELEASE_CACHE_TTL) {
    return cached.release;
  }

  const endpoint = version ? `www/github/release/${version}` : 'www/github/release';
  const release = await http.get(endpoint);

  if (release) {
    storage.set(cacheKey, { timestamp: Date.now(), release });
  }

  return release;
}
