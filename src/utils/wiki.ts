/** Wiki pages exist once per language, the English ones have no suffix. */
export const getLocaleForWiki = (locale: string) => (locale !== 'en-US' ? `-${locale}` : '');

export const parseHtml = (html: string) => new DOMParser().parseFromString(html, 'text/html');
