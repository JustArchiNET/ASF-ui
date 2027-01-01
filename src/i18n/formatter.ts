/** Values for the placeholders of a message: "{name}", "{0}" or "{PLURAL:n|bot|bots}". */
export type MessageValues = Record<string, string | number> | (string | number)[];

interface Token {
  type: 'text' | 'value' | 'plural';
  content: string;
}

const cache = new Map<string, Token[]>();

// The order in which Crowdin lists the plural forms of a language
const pluralCategories = ['zero', 'one', 'two', 'few', 'many', 'other'] as const;

function getPluralIndex(locale: string, value: number) {
  const rules = new Intl.PluralRules(locale);
  const available = rules.resolvedOptions().pluralCategories;
  return pluralCategories.filter(category => available.includes(category)).indexOf(rules.select(value));
}

function parse(message: string) {
  const tokens: Token[] = [];
  let text = '';
  let position = 0;

  const addText = () => {
    if (text) tokens.push({ type: 'text', content: text });
    text = '';
  };

  while (position < message.length) {
    const char = message[position++];
    if (char !== '{') {
      text += char;
      continue;
    }

    addText();

    // Plural forms can contain placeholders themselves, so look for the bracket that belongs to this one
    const start = position;
    for (let depth = 1; depth > 0 && position < message.length; position++) {
      if (message[position] === '{') depth++;
      if (message[position] === '}') depth--;
    }

    const content = message.slice(start, position - 1);
    tokens.push({ type: content.startsWith('PLURAL:') ? 'plural' : 'value', content });
  }

  addText();
  return tokens;
}

function getValue(name: string, values: MessageValues) {
  return (values as Record<string, string | number>)[name.trim()];
}

// PLURAL:<name>|<singular>|<plural 1>|<plural 2>
function formatPlural(content: string, values: MessageValues, locale: string) {
  const [selector = '', ...forms] = content.split('|');
  const value = Number.parseInt(String(getValue(selector.slice('PLURAL:'.length), values)), 10);
  // The plural rules do not know LOLCAT
  const index = getPluralIndex(locale === 'lol-US' ? 'en-US' : locale, value);
  return format(forms[Math.min(index, forms.length - 1)] ?? '', values, locale);
}

export function format(message: string, values: MessageValues = {}, locale = 'en-US'): string {
  let tokens = cache.get(message);
  if (!tokens) {
    tokens = parse(message);
    cache.set(message, tokens);
  }

  return tokens.map(({ type, content }) => {
    if (type === 'text') return content;
    if (type === 'plural') return formatPlural(content, values, locale);
    return getValue(content, values);
  }).join('');
}
