import { state as asf, UPDATECHANNEL } from '../store/modules/asf';
import fetchGitHubRelease from './fetchGitHubRelease';

// eslint-disable-next-line no-undef
export const ui = { gitCommitHash: APP_HASH };

function isNewerVersion(remoteVersion, localVersion) {
  const remote = remoteVersion.split('.').map(Number);
  const local = localVersion.split('.').map(Number);

  for (let i = 0; i < Math.max(remote.length, local.length); i += 1) {
    const r = remote[i] || 0;
    const l = local[i] || 0;

    if (r !== l) return r > l;
  }

  return false;
}

export async function isReleaseAvailable() {
  const version = (asf.updateChannel === UPDATECHANNEL.PRERELEASE) ? '' : 'latest';
  const release = await fetchGitHubRelease(version);

  return isNewerVersion(release.Version, asf.version);
}
