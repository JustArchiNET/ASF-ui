import { defineStore } from 'pinia';
import { ref } from 'vue';
import { getInterfaceSettings, saveInterfaceSettings } from '@/api/asf';
import * as storage from '@/utils/storage';

export const themes = ['blue', 'red', 'teal', 'purple', 'green', 'orange'] as const;
export type Theme = typeof themes[number];

/** Colors of the interface. ASF keeps them for all browsers, the local copy is used until ASF has answered. */
export const useThemeStore = defineStore('theme', () => {
  const theme = ref(storage.get<Theme>('layout:theme', 'blue'));
  const darkMode = ref(storage.get('layout:dark-mode', window.matchMedia('(prefers-color-scheme: dark)').matches));

  async function load() {
    try {
      const settings = await getInterfaceSettings();
      const savedTheme = themes.find(name => name === settings.theme);
      if (savedTheme) theme.value = savedTheme;
      if (typeof settings.darkMode === 'boolean') darkMode.value = settings.darkMode;
    } catch (error) {
      console.warn(error);
    }
  }

  async function save() {
    storage.set('layout:theme', theme.value);
    storage.set('layout:dark-mode', darkMode.value);

    try {
      await saveInterfaceSettings({ theme: theme.value, darkMode: darkMode.value });
    } catch (error) {
      console.warn(error);
    }
  }

  function changeTheme(name: Theme) {
    theme.value = name;
    return save();
  }

  function toggleDarkMode() {
    darkMode.value = !darkMode.value;
    return save();
  }

  return { theme, darkMode, load, changeTheme, toggleDarkMode };
});
