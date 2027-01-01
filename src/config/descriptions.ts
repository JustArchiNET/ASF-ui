import fetchWiki from '@/utils/fetchWiki';
import * as storage from '@/utils/storage';
import { getLocaleForWiki, parseHtml } from '@/utils/wiki';

const cacheDuration = 6 * 60 * 60 * 1000;

type Descriptions = Record<string, string>;

/** Reads the description of every config property from the wiki, as HTML. */
export async function loadDescriptions(version: string | null, locale: string) {
  const cacheKey = `cache:parameter-descriptions:${locale}`;
  const cached = storage.get<{ timestamp: number; descriptions: Descriptions }>(cacheKey);
  if (cached && cached.timestamp > Date.now() - cacheDuration) return cached.descriptions;

  const wiki = parseHtml(await fetchWiki('Configuration', version, locale));
  const descriptions: Descriptions = {};

  for (const name of wiki.querySelectorAll('h3 > code')) {
    const elements: Element[] = [];
    // The description is everything between the heading and the next line
    let element = name.parentElement?.parentElement?.nextElementSibling;
    while (element && element.tagName !== 'HR') {
      elements.push(element);
      element = element.nextElementSibling;
    }

    for (const link of elements.flatMap(element => [...element.querySelectorAll<HTMLAnchorElement>('a[href]')])) {
      if (link.getAttribute('href')!.startsWith('#')) link.href = `https://github.com/JustArchiNET/ArchiSteamFarm/wiki/Configuration${getLocaleForWiki(locale)}${link.hash}`;
      link.target = '_blank';
      link.rel = 'noreferrer noopener';
    }

    descriptions[name.textContent] = elements.map(element => element.outerHTML).join(' ');
  }

  storage.set(cacheKey, { timestamp: Date.now(), descriptions });
  return descriptions;
}
