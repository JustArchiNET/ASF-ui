import { getWikiHistory, getWikiPage } from '@/api/asf';
import compareVersion from './compareVersion';
import fetchGitHubRelease from './fetchGitHubRelease';
import { getLocaleForWiki } from './wiki';

// An older ASF gets the page as it was when that version was released
async function getRevision(page: string, version: string) {
  const currentRelease = await fetchGitHubRelease();
  if (!currentRelease || compareVersion(version, currentRelease.Version) >= 0) return;

  const release = await fetchGitHubRelease(version);
  if (!release) return;

  const releasedAt = new Date(release.ReleasedAt).getTime();
  const revisions = Object.entries(await getWikiHistory(page))
    .map(([id, changedAt]) => ({ id, changedAt: new Date(changedAt).getTime() }))
    .sort((a, b) => b.changedAt - a.changedAt);

  return revisions.find(({ changedAt }) => changedAt < releasedAt)?.id;
}

/** Gets the HTML of a wiki page in the given language, matching the given ASF version. */
export default async function fetchWiki(page: string, version: string | null, locale: string) {
  const localizedPage = page + getLocaleForWiki(locale);
  return getWikiPage(localizedPage, version ? await getRevision(localizedPage, version) : undefined);
}
