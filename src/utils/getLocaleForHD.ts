import humanizeDuration from 'humanize-duration';
import { locale } from '@/i18n';

/** The current locale in the form humanize-duration expects, English if it does not support it. */
export default function getLocaleForHD() {
  const language = locale.value === 'zh-CN' || locale.value === 'zh-TW' ? locale.value.replace('-', '_') : locale.value.split('-')[0]!;
  return humanizeDuration.getSupportedLanguages().find(supported => supported === language) ?? 'en';
}
