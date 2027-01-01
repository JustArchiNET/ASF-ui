import { computed, reactive, readonly, ref, watchEffect } from 'vue';
import { format, type MessageValues } from './formatter';
import type defaultMessages from './locale/default.json';
import isAprilFoolsDay from '@/utils/isAprilFoolsDay';
import * as storage from '@/utils/storage';

/** Every key of locale/default.json, so a misspelled key is a type error. */
export type MessageKey = keyof typeof defaultMessages;
type Messages = Partial<Record<MessageKey, string>>;

const fallbackLocale = 'en-US';

const loaders = new Map(Object.entries(import.meta.glob<Messages>('./locale/*.json', { import: 'default' })).map(([path, load]) => {
  const name = path.slice('./locale/'.length, -'.json'.length);
  return [name === 'default' ? fallbackLocale : name, load];
}));

export const availableLocales = [...loaders.keys()];

const messages = reactive<Record<string, Messages>>({});
const currentLocale = ref(fallbackLocale);

export const locale = readonly(currentLocale);

/** How much of the current locale is translated, from 0 to 100. */
export const translationPercent = computed(() => {
  const keys = Object.keys(messages[fallbackLocale] ?? {}) as MessageKey[];
  if (!keys.length) return 0;
  return keys.filter(key => messages[currentLocale.value]?.[key]).length / keys.length * 100;
});

/** Translates a message into the current locale, or English if it is not translated yet. Updates when used in a template. */
export function t(key: MessageKey, values?: MessageValues) {
  const messageLocale = [currentLocale.value, fallbackLocale].find(name => messages[name]?.[key]);
  return messageLocale ? format(messages[messageLocale]![key]!, values, messageLocale) : key;
}

const escapeHtml = (text: string) => text.replace(/[&<>"']/g, char => `&#${char.charCodeAt(0)};`);

/** Like t(), for messages that contain HTML. The values may come from anywhere, so they are only ever shown as text. */
export function tHtml(key: MessageKey, values: Record<string, string | number> = {}) {
  return t(key, Object.fromEntries(Object.entries(values).map(([name, value]) => [name, escapeHtml(String(value))])));
}

async function loadLocale(name: string) {
  const load = loaders.get(name);
  if (!load) throw new Error(`Locale "${name}" is not available`);
  messages[name] ??= await load();
}

export async function setLocale(name: string) {
  await loadLocale(name);
  currentLocale.value = name;
}

function getUserLocale() {
  const fooled = storage.get(`fooled-${new Date().getFullYear()}`, false);
  if (isAprilFoolsDay() && !fooled && loaders.has('lol-US')) return 'lol-US';

  const selectedLocale = storage.get<string>('locale');
  if (selectedLocale && loaders.has(selectedLocale)) return selectedLocale;

  // Prefer the exact locale, then the main region of the language (de-AT -> de-DE), then any other region
  const [language = ''] = navigator.language.split('-');
  return [navigator.language, `${language}-${language.toUpperCase()}`].find(name => loaders.has(name))
    ?? availableLocales.find(name => name.startsWith(`${language}-`))
    ?? fallbackLocale;
}

/** Loads the texts before the app is shown, so nobody sees untranslated keys. */
export async function setupI18n() {
  const results = await Promise.allSettled([loadLocale(fallbackLocale), setLocale(getUserLocale())]);
  for (const result of results) if (result.status === 'rejected') console.warn(result.reason);

  watchEffect(() => {
    document.documentElement.lang = currentLocale.value;
  });
}
