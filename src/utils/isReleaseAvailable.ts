import { updateChannels, useAsfStore } from '@/stores/asf';
import compareVersion from './compareVersion';
import fetchGitHubRelease from './fetchGitHubRelease';

/** Whether there is a newer ASF in the update channel that is selected in its config. */
export default async function isReleaseAvailable() {
  const asf = useAsfStore();
  const release = await fetchGitHubRelease(asf.updateChannel === updateChannels.preRelease ? '' : 'latest');
  return !!release && !!asf.version && compareVersion(release.Version, asf.version) > 0;
}
