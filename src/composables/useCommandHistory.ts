import useStoredRef from './useStoredRef';

const maxLength = 20;

/** The last commands, newest first, and the position of the user while looking through them. */
export default function useCommandHistory() {
  const commands = useStoredRef<string[]>('command-history', []);
  let index = -1;

  function add(command: string) {
    index = -1;
    if (commands.value[0] !== command) commands.value = [command, ...commands.value].slice(0, maxLength);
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
