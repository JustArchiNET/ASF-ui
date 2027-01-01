import stylistic from '@stylistic/eslint-plugin';
import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript';
import pluginVue from 'eslint-plugin-vue';
import { globalIgnores } from 'eslint/config';

export default defineConfigWithVueTs(
  { name: 'app/files-to-lint', files: ['**/*.{ts,vue}'] },
  // e2e is removed after the migration
  globalIgnores(['dist', 'e2e', 'scripts/reverse-proxy']),

  pluginVue.configs['flat/recommended'],
  vueTsConfigs.recommended,
  stylistic.configs.customize({ semi: true, arrowParens: false, braceStyle: '1tbs' }),

  {
    name: 'app/rules',
    rules: {
      // Some translations contain links, and ASF delivers the wiki and changelogs as HTML
      'vue/no-v-html': 'off',
    },
  },
);
