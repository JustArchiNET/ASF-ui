import useStoredRef from './useStoredRef';

const maxLength = 20;

// These contain passwords, which must not be kept in the browser. The prefix of a command is optional.
const secretRegex = /^\W*(?:input|encrypt|hash)\b/i;

/** The last commands without secrets, newest first, and the position of the user while looking through them. */
export default function useCommandHistory() {
  const commands = useStoredRef<string[]>('command-history', []);
  // Older versions of ASF-ui saved them
  if (commands.value.some(command => secretRegex.test(command))) commands.value = commands.value.filter(command => !secretRegex.test(command));

  let index = -1;

  function add(command: string) {
    index = -1;
    if (commands.value[0] !== command && !secretRegex.test(command)) commands.value = [command, ...commands.value].slice(0, maxLength);
  }

  /** Gets the next older command, nothing at the end. */
  function getOlder() {
    return index + 1 < commands.value.length ? commands.value[++index] : undefined;
  }

  /** Gets the next newer command. After the newest one comes an empty input. */
  function getNewer() {
    if (index === -1) return;
    index--;
    return commands.value[index] ?? '';
  }

  function clear() {
    index = -1;
    commands.value = [];
  }

  return { add, getOlder, getNewer, clear };
}
