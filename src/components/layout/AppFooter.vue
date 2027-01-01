<script setup lang="ts">
import { faGithub } from '@fortawesome/free-brands-svg-icons';
import { faBookOpen, faComments, faExclamation } from '@fortawesome/free-solid-svg-icons';
import { ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import FooterLink from './FooterLink.vue';
import IconButton from '@/components/IconButton.vue';
import { ApiError } from '@/api/http';
import { t } from '@/i18n';
import { useAsfStore } from '@/stores/asf';
import { useAuthStore } from '@/stores/auth';
import { useSettingsStore } from '@/stores/settings';
import isReleaseAvailable from '@/utils/isReleaseAvailable';
import { notify, notifyError } from '@/utils/notify';

const route = useRoute();
const router = useRouter();
const asf = useAsfStore();
const auth = useAuthStore();
const settings = useSettingsStore();

const commit = __APP_HASH__;
const newReleaseAvailable = ref(false);

const showReleases = () => router.push({ name: 'releases' });

async function checkForNewRelease() {
  const wasAvailable = newReleaseAvailable.value;

  try {
    newReleaseAvailable.value = await isReleaseAvailable();
    if (newReleaseAvailable.value && !wasAvailable && settings.notifyRelease && route.name !== 'releases') notify.info(t('update-available'), showReleases);
  } catch (error) {
    // ASF could not reach GitHub in time, which is nothing the user has to know
    if (error instanceof ApiError && error.status === 504) return;
    notifyError(error);
  }
}

// Checks once ASF is connected, and again if its version changes
watch(() => auth.authenticated && asf.updatesEnabled && asf.canUpdate && asf.version, (version, _, onCleanup) => {
  if (!version) return;
  // The check can wait until everything else is loaded
  const timer = setTimeout(checkForNewRelease, 3000);
  onCleanup(() => clearTimeout(timer));
}, { immediate: true });
</script>

<template>
  <footer class="footer">
    <div class="footer__links">
      <FooterLink
        name="GitHub"
        :icon="faGithub"
        to="https://github.com/JustArchiNET"
      />
      <FooterLink
        :name="t('discussions')"
        :icon="faComments"
        to="https://github.com/JustArchiNET/ArchiSteamFarm/discussions"
      />
      <FooterLink
        :name="t('wiki')"
        :icon="faBookOpen"
        to="https://github.com/JustArchiNET/ASF-ui/wiki"
      />
    </div>

    <div
      v-if="auth.authenticated"
      class="footer__statistic"
    >
      <IconButton
        v-if="newReleaseAvailable"
        class="footer__statistic-notify"
        :icon="faExclamation"
        :label="t('update-available')"
        @click="showReleases"
      />
      <span class="footer__statistic-name">ASF</span>
      <span class="footer__statistic-value">{{ asf.version }} - {{ asf.buildVariant }} - {{ commit }}</span>
    </div>
  </footer>
</template>

<style lang="scss">
.footer {
  align-items: center;
  background: var(--color-background-light);
  border-top: 1px solid var(--color-border);
  box-sizing: border-box;
  display: flex;
  font-size: 0.9em;
  grid-area: footer;
  height: var(--navigation-height);
  padding: 0 0.5em;
  width: 100%;
}

.footer__links {
  display: flex;
  height: 100%;
}

.footer__statistic {
  margin-left: auto;
  text-align: center;
}

.footer__statistic-name {
  color: var(--color-theme);
  font-weight: 700;
  margin-right: 0.28em;
}

.footer__statistic-notify {
  color: var(--color-text-info);
  padding-right: 0.2em;
  cursor: pointer;
}
</style>
