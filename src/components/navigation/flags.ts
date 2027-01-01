import { basePath } from '@/utils/basePath';

// One flag for every locale in src/i18n/locale, as only the listed files become part of the build
const images = import.meta.glob<string>(
  '/node_modules/svg-country-flags/png100px/{bg,ba,br,by,cn,cz,de,dk,es,fi,fr,ge,gr,hr,hu,id,il,ir,it,jp,kr,lt,lv,nl,no,pl,pt,ro,rs,ru,se,sk,th,tr,tw,ua,us,vn}.png',
  { eager: true, import: 'default' },
);

// Loaded when the language menu is opened for the first time
export function getFlag(locale: string) {
  if (locale === 'lol-US') return `${basePath}images/lol-US.png`;
  const country = locale === 'sr-CS' ? 'rs' : locale.split('-')[1]?.toLowerCase();
  return images[`/node_modules/svg-country-flags/png100px/${country}.png`];
}
