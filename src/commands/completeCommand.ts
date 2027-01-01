import type { Command } from './loadCommands';

interface Completion {
  /** What the terminal shows behind the input, aligned with what was already typed */
  hint: string;
  /** The input after pressing Tab */
  completed: string;
}

const aliases: Record<string, string> = { 'oa': 'owns ASF', 'sa': 'status ASF', 'r': 'redeem', 'r^': 'redeem^' };
const botGroups = ['ASF', '@ALL', '@FARMING', '@IDLE', '@OFFLINE', '@ONLINE'];

// Parameters that only accept certain values, by command and parameter
const parameterValues: Record<string, Record<string, string[]>> = {
  'transfer': { '<modes>': ['All', 'Background', 'Booster', 'Card', 'Emoticon', 'Foil', 'Gems', 'Unknown'] },
  'redeem^': { '<modes>': ['FAWK', 'FD', 'FF', 'FKMG', 'SAWK', 'SD', 'SF', 'SI', 'SKMG', 'V'] },
  'input': { '<type>': ['DeviceID', 'Login', 'Password', 'SteamGuard', 'SteamParentalCode', 'TwoFactorAuthentication'] },
  'privacy': { '<settings>': ['Private', 'FriendsOnly', 'Public'] },
};

export const getCommandName = (syntax: string) => syntax.split(' ')[0]!;

// "[Bots]" or "<GameIDs>" accept several values, separated by commas
const acceptsSeveral = (parameter: string) => parameter.at(-2) === 's';

// Prefers the same case, as the names of bots may only differ in it
const findByStart = (values: string[], start: string) => values.find(value => value.startsWith(start))
  ?? values.find(value => value.toLowerCase().startsWith(start.toLowerCase()));

/** Suggests how the input of the terminal could continue. */
export default function completeCommand(input: string, commands: Command[], botNames: string[]): Completion {
  const unchanged = { hint: '', completed: input };
  if (!input) return unchanged;

  const names = commands.map(({ syntax }) => getCommandName(syntax)).sort();
  const indent = ' '.repeat(input.length);
  const [name = '', ...values] = input.split(' ');

  // The name of the command
  if (!values.length) {
    const suggestion = names.find(name => name.startsWith(input));
    if (!suggestion) return unchanged;
    return { hint: indent + suggestion.slice(input.length), completed: aliases[suggestion] ?? suggestion };
  }

  const command = commands.find(({ syntax }) => getCommandName(syntax) === name);
  if (!command) return unchanged;

  const parameters = command.syntax.split(' ').slice(1);
  // The last parameter may be repeated if it accepts several values
  const last = parameters.at(-1);
  const parameter = parameters[values.length - 1] ?? (last && acceptsSeveral(last) ? last : undefined);
  if (!parameter) return unchanged;

  const nextParameters = parameters.slice(values.length);
  const key = parameter.toLowerCase();

  // Only the part after the last separator is completed, bots can also be a range like "first..last"
  const value = values.at(-1)!;
  const start = acceptsSeveral(parameter) ? value.lastIndexOf(',') + 1 : 0;
  const rangeStart = key === '[bots]' ? value.indexOf('..', start) : -1;
  const isRange = rangeStart !== -1;
  const current = value.slice(isRange ? value.lastIndexOf('..') + 2 : start);

  // Nothing typed yet, so the parameter itself is still shown
  if (!current) return { hint: indent + [parameter, ...nextParameters].join(' '), completed: input };

  let options = parameterValues[name]?.[key] ?? [];
  if (['[bot]', '[bots]', '<targetbot>'].includes(key)) options = isRange ? botNames : [...botNames, ...botGroups];
  else if (key === '<command>') options = names;

  const suggestion = findByStart(options, current);
  return {
    hint: [indent + (suggestion?.slice(current.length) ?? ''), ...nextParameters].join(' ').trimEnd(),
    completed: suggestion ? input.slice(0, input.length - current.length) + suggestion : input,
  };
}
