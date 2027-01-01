<script setup lang="ts">
import { computed, nextTick, onMounted, reactive, ref, shallowRef, useTemplateRef, watch } from 'vue';
import { runCommand } from '@/api/asf';
import completeCommand, { getCommandName } from '@/commands/completeCommand';
import loadCommands, { type Command } from '@/commands/loadCommands';
import useCommandHistory from '@/composables/useCommandHistory';
import { locale, t } from '@/i18n';
import { useAsfStore } from '@/stores/asf';
import { useBotsStore } from '@/stores/bots';
import { useSettingsStore } from '@/stores/settings';

interface Message {
  type: 'in' | 'out';
  time: string;
  text: string;
}

const asf = useAsfStore();
const bots = useBotsStore();
const settings = useSettingsStore();
const history = useCommandHistory();

const terminal = useTemplateRef('terminal');
const input = useTemplateRef('input');
const list = useTemplateRef('list');

const command = ref('');
const messages = ref<Message[]>([]);
const isListVisible = ref(false);

// Commands
const wikiCommands = shallowRef<Command[]>([]);

const asfCommands = computed<Command[]>(() => [
  ...wikiCommands.value.filter(({ syntax }) => syntax !== 'help'),
  { syntax: 'oa', description: t('terminal-command-oa') },
  { syntax: 'r', description: t('terminal-command-r') },
  { syntax: 'r^', description: t('terminal-command-r-mode') },
  { syntax: 'sa', description: t('terminal-command-sa') },
]);
const uiCommands = computed<Command[]>(() => [
  { syntax: 'commands', description: t('terminal-commands') },
  { syntax: 'help <Command>', description: t('terminal-help') },
  { syntax: 'clear', description: t('terminal-command-clear') },
  { syntax: 'clearhistory', description: t('terminal-command-clear-history') },
]);
const allCommands = computed(() => [...asfCommands.value, ...uiCommands.value].sort((a, b) => a.syntax.localeCompare(b.syntax)));
const completion = computed(() => completeCommand(command.value, allCommands.value, bots.bots.map(({ name }) => name)));

watch(locale, async () => {
  try {
    wikiCommands.value = await loadCommands(asf.version, locale.value);
  } catch (error) {
    // Everything can be sent without knowing the commands, only the suggestions are missing
    console.warn(error);
  }
}, { immediate: true });

// Running them
const getTime = () => new Date().toLocaleTimeString();
const getNames = (commands: Command[]) => commands.map(({ syntax }) => getCommandName(syntax)).sort().join(', ');

function getHelp(name?: string) {
  if (!name) return t('terminal-help-text');
  const found = allCommands.value.find(({ syntax }) => getCommandName(syntax) === name);
  if (!found) return t('terminal-no-help', { command: name });
  return [found.description, found.details].filter(Boolean).join('\n\n');
}

async function execute(command: string) {
  const [name, parameter] = command.split(' ');

  switch (name) {
    case 'commands':
      return t('terminal-available-commands', { commands: getNames(asfCommands.value), uiCommands: getNames(uiCommands.value) });
    case 'help':
      return getHelp(parameter);
    case 'clearhistory':
      history.clear();
      return t('terminal-command-cleared');
    default:
      return runCommand(command);
  }
}

async function send() {
  const sentCommand = command.value.trim();
  command.value = '';
  if (!sentCommand) return;

  history.add(sentCommand);
  if (getCommandName(sentCommand) === 'clear') return clear();

  const response = reactive<Message>({ type: 'in', time: '...', text: '...' });
  messages.value.push({ type: 'out', time: getTime(), text: sentCommand }, response);

  try {
    response.text = (await execute(sentCommand)).trim();
  } catch (error) {
    response.text = `Error: ${error instanceof Error ? error.message : error}`;
  }

  response.time = getTime();
}

function clear() {
  messages.value = [];
}

watch(messages, () => {
  if (terminal.value) terminal.value.scrollTop = terminal.value.scrollHeight;
}, { deep: true, flush: 'post' });

// Editing the input
async function moveCursor(position: number) {
  await nextTick();
  input.value?.setSelectionRange(position, position);
}

function setCommand(newCommand?: string) {
  if (newCommand !== undefined) command.value = newCommand;
  moveCursor(command.value.length);
}

let lastTabTime = 0;

function complete() {
  if (command.value) return setCommand(completion.value.completed);

  // Pressing it twice shows what is available
  const now = Date.now();
  if (now - lastTabTime <= 500) setCommand('commands');
  lastTabTime = now;
}

const keys: Record<string, () => void> = {
  Enter: send,
  Tab: complete,
  ArrowUp: () => setCommand(history.getOlder()),
  ArrowDown: () => setCommand(history.getNewer()),
  Escape: hideList,
};

// The same as in most terminals
const controlKeys: Record<string, () => void> = {
  a: () => moveCursor(0),
  k: () => { command.value = command.value.slice(0, input.value!.selectionStart!); },
  l: clear,
  u: () => {
    command.value = command.value.slice(input.value!.selectionStart!);
    moveCursor(0);
  },
};

function onKeyDown(event: KeyboardEvent) {
  const action = event.ctrlKey && !event.altKey ? controlKeys[event.key.toLowerCase()] : keys[event.key];
  if (!action) return;
  event.preventDefault();
  action();
}

// List of all commands
function hideList() {
  isListVisible.value = false;
  input.value?.focus();
}

async function onSignClick() {
  input.value?.focus();
  if (command.value.trim()) return send();

  isListVisible.value = !isListVisible.value;
  await nextTick();
  list.value?.scrollIntoView({ block: 'nearest' });
}

function selectCommand({ syntax }: Command) {
  const name = getCommandName(syntax);
  hideList();
  setCommand(name === syntax ? name : `${name} `);
}

function onTerminalClick() {
  isListVisible.value = false;
  // Focusing the input would remove the selection, so the text could not be copied
  if (!window.getSelection()?.toString()) input.value?.focus();
}

watch(command, () => {
  isListVisible.value = false;
});

onMounted(() => {
  messages.value.push({ type: 'in', time: getTime(), text: t('commands-default') });
  input.value?.focus();
});
</script>

<template>
  <main class="main-container main-container--fullheight main-container--terminal">
    <div class="container">
      <div
        ref="terminal"
        class="terminal"
        @click="onTerminalClick"
      >
        <div
          v-for="({ type, time, text }, index) in messages"
          :key="index"
          class="terminal-message"
        >
          <span
            v-if="settings.timestamps"
            class="terminal-message__time timestamp"
          >[{{ time }}]</span>
          <span
            class="terminal-message__sign"
            :class="`terminal-message__sign--${type}`"
          >{{ type === 'out' ? '>' : '<' }}</span>
          <span class="terminal-message__content">{{ text }}</span>
        </div>

        <div class="terminal__input-wrapper">
          <button
            v-tooltip="t(command.trim() ? 'commands-send' : 'commands-show')"
            type="button"
            class="terminal-message__sign sign-input"
            :aria-label="t(command.trim() ? 'commands-send' : 'commands-show')"
            @click.stop="onSignClick"
          >
            &gt;
          </button>
          <input
            ref="input"
            v-model="command"
            class="terminal__input"
            type="text"
            spellcheck="false"
            autocomplete="off"
            enterkeyhint="enter"
            :aria-label="t('commands')"
            @keydown="onKeyDown"
          >
          <input
            class="terminal__input terminal__input--autocomplete"
            type="text"
            :value="completion.hint"
            readonly
            tabindex="-1"
            aria-hidden="true"
          >
        </div>

        <div
          v-if="isListVisible"
          ref="list"
          class="command-list"
          @click.stop
          @keydown.esc="hideList"
        >
          <button
            v-for="item in allCommands"
            :key="item.syntax"
            type="button"
            class="command-list__item"
            @click="selectCommand(item)"
          >
            <span class="command-list__command">{{ item.syntax }}</span>
            <span class="command-list__description">{{ item.description }}</span>
          </button>
        </div>
      </div>
    </div>
  </main>
</template>

<style lang="scss">
.sign-input {
  cursor: pointer;
}

.timestamp {
  margin-right: 0.5em;
}

.command-list {
  border: 1px solid var(--color-text-disabled);
  cursor: default;
  margin-top: 0.5em;
  max-height: 20em;
  overflow-y: auto;
}

.command-list__item {
  background: transparent;
  border: none;
  color: var(--color-text);
  cursor: pointer;
  display: block;
  font-family: inherit;
  font-size: 100%;
  line-height: 1.3em;
  padding: 0.3em 0.5em;
  text-align: left;
  width: 100%;

  &:hover,
  &:focus {
    background: rgba(255, 255, 255, 0.1);
    outline: none;
  }
}

.command-list__command {
  color: var(--color-theme);
  margin-right: calc(0.5em + 1ch);
}

.command-list__description {
  color: var(--color-text-disabled);
}
</style>
