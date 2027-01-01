<script setup lang="ts">
import { faSpinner } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { getPlugins, updatePlugins } from '@/api/asf';
import type { PluginData } from '@/api/types';
import { t } from '@/i18n';
import { basePath } from '@/utils/basePath';
import { notify, notifyError } from '@/utils/notify';

interface Plugin {
  name: string;
  version: string;
  assemblyName?: string;
  isOfficial: boolean;
  canBeUpdated: boolean;
  webInterfaceUrl: string | null;
}

const router = useRouter();

const plugins = ref<Plugin[]>([]);
const loading = ref(true);
const loadingError = ref<string>();
const updating = ref<Plugin | null>(null);

const statusText = computed(() => loadingError.value ?? (!loading.value && !plugins.value.length ? t('plugins-not-loaded') : undefined));

function getWebInterfaceUrl({ WebPath = '' }: PluginData) {
  // Plugins implementing IWebInterface report the WebPath their files are served under, e.g. "/MyPlugin"
  // A WebPath of "/" replaces ASF-ui itself, so there is nothing to link to
  const webPath = WebPath.replace(/^\/+|\/+$/g, '');
  // The trailing slash matters, otherwise ASF-ui's router handles the address instead of the plugin
  return webPath ? `${basePath}${webPath}/` : null;
}

const createPlugin = (data: PluginData, index: number, isOfficial: boolean): Plugin => ({
  name: data.Name ?? t('plugin-unknown-name', { number: index }),
  version: data.Version ?? t('plugin-unknown-version'),
  assemblyName: data.AssemblyName,
  isOfficial,
  canBeUpdated: !isOfficial && !!data.SupportsUpdates,
  webInterfaceUrl: getWebInterfaceUrl(data),
});

async function load() {
  try {
    const [official, custom] = await Promise.all([getPlugins('official'), getPlugins('custom')]);
    plugins.value = [
      ...official.map((plugin, index) => createPlugin(plugin, index, true)),
      ...custom.map((plugin, index) => createPlugin(plugin, official.length + index, false)),
    ].sort((a, b) => a.name.localeCompare(b.name));
  } catch (error) {
    loadingError.value = error instanceof Error ? error.message : String(error);
  } finally {
    loading.value = false;
  }
}

async function updatePlugin(plugin: Plugin) {
  if (updating.value || !plugin.assemblyName) return;
  updating.value = plugin;

  notify.info(t('update-plugin-trying', { name: plugin.name }), () => router.push({ name: 'log' }));

  try {
    // The message also covers the case where no newer version was found, so it's not necessarily a success
    notify.info(await updatePlugins([plugin.assemblyName]));
  } catch (error) {
    notifyError(error);
  } finally {
    updating.value = null;
  }
}

load();
</script>

<template>
  <main class="main-container main-container--fullheight">
    <div class="container">
      <div class="plugins">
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
          v-if="statusText"
          class="subtitle"
        >
          {{ statusText }}
        </h3>

        <div
          v-for="plugin in plugins"
          :key="`${plugin.isOfficial}-${plugin.name}`"
          class="plugin"
        >
          <div class="plugin__title">
            <span class="plugin__name">{{ plugin.name }}</span>
            <span class="plugin__version">{{ plugin.version }}</span>
            <span
              v-if="plugin.isOfficial"
              class="plugin__label"
            >{{ t('official') }}</span>
            <div class="plugin__actions">
              <a
                v-if="plugin.webInterfaceUrl"
                class="button plugin__button"
                :href="plugin.webInterfaceUrl"
              >{{ t('plugin-web-interface') }}</a>
              <button
                v-if="plugin.canBeUpdated"
                class="button button--confirm plugin__button"
                :disabled="!!updating"
                @click="updatePlugin(plugin)"
              >
                <FontAwesomeIcon
                  v-if="updating === plugin"
                  :icon="faSpinner"
                  spin
                />
                <span v-else>{{ t('update') }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>

<style lang="scss">
.plugins {
  display: flex;
  flex-direction: column;
}

.plugin {
  border-bottom: 1px solid var(--color-background);
  margin-bottom: 1em;
  padding-bottom: 1em;

  &:last-child {
    border-bottom: none;
    margin-bottom: 0;
    padding-bottom: 0;
  }
}

.plugin__title {
  display: flex;
  align-items: baseline;

  @media screen and (max-width: 400px) {
    align-items: flex-start;
    flex-direction: column;
    gap: 4px;
  }
}

.plugin__name {
  font-size: 1.3em;
  font-weight: bold;
}

.plugin__version {
  padding-left: 0.8em;

  @media screen and (max-width: 400px) {
    padding-left: 0;
  }
}

.plugin__actions {
  display: flex;
  gap: 0.5em;
  margin-left: auto;
  padding-left: 0.8em;

  @media screen and (max-width: 400px) {
    margin-left: 0;
    padding-left: 0;
  }
}

.plugin__button {
  font-family: inherit;
  min-height: 2em;
  min-width: 6em; // Keeps the width stable while the spinner is shown
  padding: 0.25em 1em;
  text-decoration: none;
}

.plugin__label {
  color: #00a65a;
  background-color: var(--color-background-light);
  border: 2px solid currentColor;
  border-radius: 4px;
  display: inline-block;
  line-height: 1;
  margin-left: 0.8em;
  padding: 0.25em 0.5em;

  @media screen and (max-width: 400px) {
    margin-left: 0;
  }
}
</style>
