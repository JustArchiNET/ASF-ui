import { getRelease } from '@/api/asf';
import type { ReleaseData } from '@/api/types';
import * as storage from './storage';

const cacheDuration = 60 * 60 * 1000;

/** Gets a release by version, "latest" for the latest stable one, or nothing for the newest one including pre-releases. */
export default async function fetchGitHubRelease(version = '') {
  const cacheKey = `cache:github-release:${version || 'prerelease'}`;
  const cached = storage.get<{ timestamp: number; release?: ReleaseData }>(cacheKey);
  if (cached?.release && cached.timestamp > Date.now() - cacheDuration) return cached.release;

  const release = await getRelease(version);
  if (release) storage.set(cacheKey, { timestamp: Date.now(), release });
  return release;
}
