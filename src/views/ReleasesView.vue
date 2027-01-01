<script setup lang="ts">
import { faSpinner } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import humanizeDuration from 'humanize-duration';
import linkifyHtml from 'linkify-html';
import { computed, ref } from 'vue';
import useAsfUpdate from '@/composables/useAsfUpdate';
import { t } from '@/i18n';
import { updateChannels, useAsfStore } from '@/stores/asf';
import compareVersion from '@/utils/compareVersion';
import fetchGitHubRelease from '@/utils/fetchGitHubRelease';
import getLocaleForHD from '@/utils/getLocaleForHD';
import renderGitHubReferences from '@/utils/renderGitHubReferences';

interface Release {
  version: string;
  stable: boolean;
  publishedAt: Date;
  changelog: string;
}

const asf = useAsfStore();
const { update } = useAsfUpdate();

const releases = ref<Release[]>([]);
const loading = ref(true);

/** The release ASF would update to. */
const installableRelease = computed(() => {
  if (!asf.version || !asf.updatesEnabled || !asf.canUpdate) return;
  const newest = releases.value.find(({ stable }) => stable || asf.updateChannel === updateChannels.preRelease);
  return newest && compareVersion(newest.version, asf.version) > 0 ? newest : undefined;
});

function getTimeText(releasedAt: Date) {
  const time = humanizeDuration(Date.now() - releasedAt.getTime(), {
    language: getLocaleForHD(),
    largest: 2,
    maxDecimalPoints: 0,
    conjunction: t('released-ago-conjunction'),
  });
  return t('released-ago', { time });
}

async function getRelease(version?: string): Promise<Release | undefined> {
  try {
    const release = await fetchGitHubRelease(version);
    if (!release) return;

    const changelog = linkifyHtml(renderGitHubReferences(release.ChangelogHTML), { ignoreTags: ['code'] })
      .replace(/<a href="/g, '<a target="_blank" rel="noreferrer noopener" href="');

    return {
      version: release.Version,
      stable: release.Stable,
      publishedAt: new Date(release.ReleasedAt),
      changelog: changelog || t('releases-changelog'),
    };
  } catch (error) {
    // The other releases can still be shown
    console.warn(error);
  }
}

async function load() {
  if (!asf.version) await asf.update(); // Opened directly, so nothing is loaded yet

  // The newest release, the newest stable one and the one in use, which can all be the same
  const newest = await getRelease();
  const found = [newest];
  if (!newest?.stable) found.push(await getRelease('latest'));
  const isKnown = found.some(release => release?.version === asf.version);
  const isNewerThanAll = !!newest && !!asf.version && compareVersion(asf.version, newest.version) > 0;
  if (asf.version && !isKnown && !isNewerThanAll) found.push(await getRelease(asf.version));

  const byVersion = new Map(found.filter(release => !!release).map(release => [release.version, release]));
  releases.value = [...byVersion.values()].sort((a, b) => compareVersion(b.version, a.version));
  loading.value = false;
}

load();
</script>

<template>
  <main class="main-container main-container--fullheight">
    <div class="container">
      <div class="releases">
        <h3
          v-if="loading"
          class="subtitle"
        >
          <FontAwesomeIcon
            :icon="faSpinner"
            size="lg"
            spin
          />
        </h3>

        <h3
          v-else-if="!releases.length"
          class="subtitle"
        >
          {{ t('releases-not-found') }}
        </h3>

        <div
          v-for="release in releases"
          :key="release.version"
          class="release"
        >
          <div class="release__title">
            <span class="release__version">v{{ release.version }}</span>
            <span
              class="release__badge"
              :class="release.stable ? 'release__badge--stable' : 'release__badge--prerelease'"
            >{{ t(release.stable ? 'stable' : 'pre-release') }}</span>
            <span
              v-if="release === installableRelease"
              class="release__badge release__badge--install"
              @click="update()"
            >{{ t('releases-install') }}</span>
            <span class="release__time">{{ getTimeText(release.publishedAt) }}</span>
          </div>

          <div
            class="release__changes"
            v-html="release.changelog"
          />

          <a
            class="release__changelog-link"
            target="_blank"
            rel="noreferrer noopener"
            :href="`https://github.com/JustArchiNET/ArchiSteamFarm/releases/tag/${release.version}`"
          >{{ t('changelog-full') }}</a>
        </div>
      </div>
    </div>
  </main>
</template>

<style lang="scss">
.releases {
  word-break: break-word;
}

.release {
  border-bottom: 1px solid var(--color-background);
  margin-bottom: 1em;
  padding-bottom: 1em;

  &:last-child {
    border-bottom: none;
    margin-bottom: 0;
    padding-bottom: 0;
  }
}

.release__title {
  align-items: center;
  display: flex;
  margin-top: 0;

  @media screen and (max-width: 400px) {
    align-items: flex-start;
    flex-direction: column;
    gap: 4px;
  }
}

.release__version {
  font-size: 1.3em;
  font-weight: bold;
}

.release__time {
  margin-left: auto;

  @media screen and (max-width: 400px) {
    margin-left: 0;
  }
}

.release__badge {
  background-color: var(--color-background-light);
  border: 2px solid currentColor;
  border-radius: 4px;
  display: inline-block;
  line-height: 1;
  margin-left: 0.5em;
  padding: 0.25em 0.5em;

  @media screen and (max-width: 400px) {
    margin-left: 0;
  }
}

.release__badge--prerelease {
  color: #a92616;
}

.release__badge--stable {
  color: #00a65a;
}

.release__badge--install {
  color: var(--color-text-info);
  cursor: pointer;
}

.release__changelog-link {
  color: var(--color-theme);
  font-weight: 600;
  text-decoration: none;
}

.release__changes {
  font-family: monospace, monospace;

  a {
    color: var(--color-theme);
    text-decoration: none;
  }

  ul {
    @media screen and (max-width: 450px) {
      margin-inline-end: 0.2em;
      margin-inline-start: 0.2em;
      padding-inline-start: 1.2em;
    }
  }

  details {
    margin-bottom: 1em;
  }

  summary {
    cursor: pointer;
  }
}
</style>
