<template>
  <div class="plugins">
    <h3 v-if="loading" class="subtitle">
      <FontAwesomeIcon icon="spinner" size="lg" spin></FontAwesomeIcon>
    </h3>

    <h3 v-if="statusText" class="subtitle">
      {{ statusText }}
    </h3>

    <div v-for="(plugin, i) in plugins" v-else :key="i" class="plugin">
      <div class="plugin__title">
        <span class="plugin__name">{{ plugin.Name }}</span>
        <span class="plugin__version">{{ plugin.Version }}</span>
        <span v-if="plugin.IsOfficialPlugin" class="plugin__label">{{ $t('official') }}</span>
        <a v-if="webInterfaceUrl(plugin)" class="plugin__link" :href="webInterfaceUrl(plugin)">{{ $t('plugin-web-interface') }}</a>
      </div>
    </div>

    <div v-if="!loading && plugins.length" class="form-item">
      <div class="form-item__buttons">
        <button class="button button--confirm" :disabled="updating" @click="updatePlugins">
          <FontAwesomeIcon v-if="updating" icon="spinner" spin></FontAwesomeIcon>
          <span v-else>{{ $t('update-plugins') }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script>
  export default {
    name: 'AsfPlugins',
    data() {
      return {
        loading: true,
        updating: false,
        error: null,
        plugins: [],
      };
    },
    computed: {
      statusText() {
        if (this.error) return this.error;
        if (!this.loading && !this.plugins.length) return this.$t('plugins-not-loaded');
      },
    },
    async created() {
      try {
        const officialPlugins = await this.$http.get('Plugins', { official: true, custom: false });
        officialPlugins.forEach(plugin => {
          plugin.IsOfficialPlugin = true;
        });

        const customPlugins = await this.$http.get('Plugins', { official: false, custom: true });
        customPlugins.forEach(plugin => {
          plugin.IsOfficialPlugin = false;
        });

        this.plugins = [...officialPlugins, ...customPlugins];

        this.plugins.sort((a, b) => {
          const nameA = a.Name.toLowerCase();
          const nameB = b.Name.toLowerCase();
          return nameA.localeCompare(nameB);
        });

        this.plugins.forEach((plugin, i) => {
          if (!Object.prototype.hasOwnProperty.call(plugin, 'Name')) plugin.Name = this.$t('plugin-unknown-name', { number: i });
          if (!Object.prototype.hasOwnProperty.call(plugin, 'Version')) plugin.Version = this.$t('plugin-unknown-version');
        });
      } catch (err) {
        this.error = err.message;
      } finally {
        this.loading = false;
      }
    },
    methods: {
      async updatePlugins() {
        if (this.updating) return;
        this.updating = true;

        const notification = this.$snotify.info(this.$t('update-plugins-trying'), this.$t('info'));
        notification.on('click', () => this.$router.push({ name: 'log' }));

        try {
          const response = await this.$http.post('plugins/update', {});
          this.$success(response || this.$t('update-complete'));
        } catch (err) {
          this.$error(err.message);
        } finally {
          this.updating = false;
        }
      },
      webInterfaceUrl(plugin) {
        // Plugins implementing IWebInterface report the WebPath their files are served under, e.g. "/MyPlugin"
        // A WebPath of "/" replaces ASF-ui itself, so there is nothing to link to
        const webPath = (plugin.WebPath ?? '').replace(/^\/+|\/+$/g, '');
        if (!webPath) return null;

        // The trailing slash matters, otherwise ASF-ui's router handles the address instead of the plugin
        return `${window.__BASE_PATH__ ?? '/'}${webPath}/`;
      },
    },
  };
</script>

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

  .plugin__link {
    color: var(--color-theme);
    font-weight: 600;
    margin-left: auto;
    padding-left: 0.8em;
    text-decoration: none;

    @media screen and (max-width: 400px) {
      margin-left: 0;
      padding-left: 0;
    }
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
