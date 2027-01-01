const keyRegex = /[0-9A-Z]{4,7}-[0-9A-Z]{4,7}-[0-9A-Z]{4,7}(?:(?:-[0-9A-Z]{4,7})?-[0-9A-Z]{4,7})?/;
const delimiters = [':', ';', '|', '-', ','];

// The name can be on either side of the key, with or without a delimiter between them
function parseLine(line: string) {
  const match = keyRegex.exec(line);
  if (!match) return { name: line };

  const [key] = match;
  const name = line.replace(key, '').trim();
  if (match.index === 0) return { key, name: (delimiters.includes(name.charAt(0)) ? name.slice(1) : name).trim() };
  return { key, name: (delimiters.includes(name.charAt(name.length - 1)) ? name.slice(0, -1) : name).trim() };
}

/** Finds keys and the names of their games, both on one line or on two lines in any order. Keys without a name get the key as their name. */
export default function parseGameKeys(text: string) {
  const lines = text.split('\n').map(line => line.trim()).filter(line => line).map(parseLine);
  const keys: Record<string, string> = {};

  for (let i = 0; i < lines.length; i++) {
    const { key, name } = lines[i]!;
    const next = lines[i + 1];

    if (key && name) {
      keys[key] = name;
    } else if (key && next?.name && !next.key) {
      keys[key] = next.name;
      i++; // The next line belongs to this key, so it must not become the name of another one
    } else if (key) {
      keys[key] = key;
    } else if (name && next?.key && !next.name) {
      keys[next.key] = name;
      i++;
    }
  }

  return keys;
}
