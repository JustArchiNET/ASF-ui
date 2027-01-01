export interface BootFiles {
  entry: string;
  styles: string[];
  integrity: Record<string, string>;
}

/**
 * Finds out where ASF serves the interface from and starts it from there.
 *
 * ASF may run below a path prefix (Kestrel PathBase) that it does not tell us about (#1635), and a page can be opened at
 * any depth, so "/ASF/bot/name/config" has to load its files from "/ASF/". We look for the main script in "/" first,
 * then in the current path and each of its parents.
 *
 * This function is copied into index.html as text, so it must not use anything from outside its own body.
 */
export async function boot({ entry, styles, integrity }: BootFiles) {
  const base = await findBase();

  if (!base) {
    console.error('ASF-ui could not find its files on this server');
    return;
  }

  for (const link of document.querySelectorAll('link[rel="icon"], link[rel="manifest"]')) {
    link.setAttribute('href', base + link.getAttribute('href')!.replace(/^\.?\//, ''));
  }

  // Extends the integrity check to scripts that are only loaded once they are needed
  const importMap = document.createElement('script');
  importMap.type = 'importmap';
  importMap.textContent = JSON.stringify({
    integrity: Object.fromEntries(Object.entries(integrity).map(([file, hash]) => [base + file, hash])),
  });
  document.head.append(importMap);

  await Promise.all(styles.map(file => load('link', { rel: 'stylesheet', href: base + file }, file)));
  await load('script', { type: 'module', src: base + entry }, entry);

  async function findBase() {
    const parts = window.location.pathname.split('/').filter(Boolean);
    const parents = parts.map((_, index) => `/${parts.slice(0, parts.length - index).join('/')}/`);

    for (const candidate of ['/', ...parents]) {
      try {
        // Also rejects servers that answer unknown paths with a page instead of an error, as the content would not match
        const response = await fetch(candidate + entry, { integrity: integrity[entry] });
        if (response.ok) return candidate;
      } catch {
        // Not here, continue with the next parent
      }
    }
  }

  function load(tag: 'link' | 'script', attributes: Record<string, string>, file: string) {
    return new Promise<void>((resolve) => {
      const element = document.createElement(tag);
      for (const [name, value] of Object.entries({ ...attributes, integrity: integrity[file]!, crossorigin: 'anonymous' })) element.setAttribute(name, value);
      element.onload = () => resolve();
      element.onerror = () => {
        console.error(`ASF-ui could not load ${file}`);
        resolve();
      };
      document.head.append(element);
    });
  }
}
