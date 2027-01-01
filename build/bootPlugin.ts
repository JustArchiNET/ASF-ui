import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { Plugin } from 'vite';
import { boot, type BootFiles } from './boot.ts';

/** Replaces the script and style tags Vite adds to index.html with the boot script, see boot.ts for the reason. */
export function bootPlugin(): Plugin {
  return {
    name: 'asf-ui:boot',
    apply: 'build',
    // Hashes have to match the files on disk, so this can only run after they were written
    async writeBundle({ dir }, bundle) {
      const files = Object.values(bundle);
      const entry = files.find(file => file.type === 'chunk' && file.isEntry)?.fileName;
      if (!dir || !entry) this.error('No entry script found');

      const styles = files.map(file => file.fileName).filter(name => name.endsWith('.css'));
      const scripts = files.filter(file => file.type === 'chunk').map(file => file.fileName);
      const integrity: BootFiles['integrity'] = {};
      for (const file of [...scripts, ...styles]) {
        integrity[file] = `sha384-${createHash('sha384').update(await readFile(path.join(dir, file))).digest('base64')}`;
      }

      const indexPath = path.join(dir, 'index.html');
      const html = await readFile(indexPath, 'utf8');
      const stripped = html.replace(/\s*<script type="module"[^>]*><\/script>|\s*<link rel="(?:stylesheet|modulepreload)" crossorigin[^>]*>/g, '');
      if (stripped.includes(entry) || !stripped.includes('</body>')) this.error('index.html has an unexpected structure');

      const script = `<script>(${boot.toString()})(${JSON.stringify({ entry, styles, integrity } satisfies BootFiles)});</script>`;
      await writeFile(indexPath, stripped.replace('</body>', () => `  ${script}\n  </body>`));
    },
  };
}
