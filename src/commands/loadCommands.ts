import fetchWiki from '@/utils/fetchWiki';
import getCommandDetails from '@/utils/getCommandDetails';
import * as storage from '@/utils/storage';
import { parseHtml } from '@/utils/wiki';

const cacheDuration = 6 * 60 * 60 * 1000;

export interface Command {
  /** The command with its parameters, like "pause^ [Bots] <Seconds>" */
  syntax: string;
  description: string;
  /** Longer explanation, if the wiki has one */
  details?: string;
}

// Same format as in older versions of ASF-ui, they share this cache
interface CachedCommand {
  command: string;
  access: string;
  description: string;
  details?: string;
}

function parseCommands(html: string): CachedCommand[] {
  const wiki = parseHtml(html);
  // The table with all commands follows the first heading
  const table = wiki.querySelector('.markdown-heading > h2')?.parentElement?.nextElementSibling;
  if (!table) throw new Error('No commands in the wiki');

  return [...table.querySelectorAll('tbody tr')].map((row) => {
    const [command = '', access = '', description = ''] = row.textContent.trim().split('\n');
    return { command, access, description, details: getCommandDetails(wiki, row, command.split(' ')[0]!) };
  });
}

/** Reads all commands of ASF from the wiki. */
export default async function loadCommands(version: string | null, locale: string): Promise<Command[]> {
  const cacheKey = `cache:asf-commands:${locale}`;
  const cached = storage.get<{ timestamp: number; commands: CachedCommand[] }>(cacheKey);
  const isFresh = !!cached && cached.timestamp > Date.now() - cacheDuration && cached.commands.every(({ details }) => details !== undefined);

  const commands = isFresh ? cached.commands : parseCommands(await fetchWiki('Commands', version, locale));
  if (!isFresh) storage.set(cacheKey, { timestamp: Date.now(), commands });
  return commands.map(({ command, description, details }) => ({ syntax: command, description, details }));
}
