import { computed, shallowRef, watch } from 'vue';
import { getAsfCategories, getBotCategories } from '@/config/categories';
import { loadDescriptions } from '@/config/descriptions';
import { fetchConfigFields } from '@/config/schema';
import type { ConfigField, FieldOptions } from '@/config/types';
import { locale, t } from '@/i18n';
import { useAsfStore } from '@/stores/asf';
import { useSettingsStore } from '@/stores/settings';

// ASF never sends the value of these, so they look empty even if they are set
const secrets = {
  asf: ['IPCPassword', 'LicenseID', 'WebProxyPassword'],
  bot: ['SteamLogin', 'SteamPassword', 'SteamParentalCode', 'WebProxyPassword'],
};

interface Options {
  /** Whether the config already exists. Its secrets are kept until the user changes or clears them. */
  isExisting?: boolean;
  /** Additions to the fields with these names */
  extras?: () => Record<string, Partial<FieldOptions>>;
}

/** Everything the config editor needs to show an ASF or bot config. */
export default function useConfigFields(config: 'asf' | 'bot', { isExisting = false, extras }: Options = {}) {
  const asf = useAsfStore();
  const settings = useSettingsStore();

  const schema = shallowRef<ConfigField[]>([]);
  const descriptions = shallowRef<Record<string, string>>({});

  async function updateDescriptions() {
    try {
      descriptions.value = await loadDescriptions(asf.version, locale.value);
    } catch (error) {
      // They come from GitHub, the config can also be changed without them
      console.warn(error);
    }
  }

  async function load() {
    [schema.value] = await Promise.all([fetchConfigFields(config), updateDescriptions()]);
  }

  watch(locale, updateDescriptions);

  const fields = computed(() => {
    const extraProperties = extras?.();

    const fields = schema.value.map((field): ConfigField => ({
      ...field,
      description: descriptions.value[field.param] ?? t('description-not-found'),
      ...(isExisting && secrets[config].includes(field.param) && { placeholder: t('keep-unchanged'), clearable: true }),
      ...extraProperties?.[field.param],
    }));

    // Easier to find without categories
    return settings.displayCategories ? fields : fields.sort((a, b) => a.param.localeCompare(b.param));
  });

  const categories = computed(() => {
    if (!settings.displayCategories) return null;
    return config === 'asf' ? getAsfCategories() : getBotCategories();
  });

  return { fields, categories, load };
}
