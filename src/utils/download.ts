import type { Config } from '@/api/types';

// ASF sends 64-bit numbers as "s_" strings, config files contain them as regular numbers
const largeNumberRegex = /"s_(\w+)":\s*"(\d+)"/g;

function download(content: string, fileName: string) {
  const link = document.createElement('a');
  link.href = `data:text/plain;charset=utf-8,${encodeURIComponent(content)}`;
  link.download = fileName;
  link.click();
}

export function downloadConfig(config: Config, name: string) {
  download(JSON.stringify(config, null, 2).replace(largeNumberRegex, '"$1":$2'), `${name}.json`);
}

export function downloadLog(lines: string[]) {
  download(lines.join('\n'), 'log.txt');
}
